-- Secure public enquiry submission without granting anonymous SELECT or UPDATE.
-- Apply in the Supabase SQL editor after 0001 (and 0002, if structured location columns are wanted).
--
-- Design:
--  * The browser uploads files into the private bucket under incoming/<client_request_id>/
--    and then calls submit_enquiry. Duplicate detection happens inside that RPC only.
--  * One SECURITY DEFINER RPC validates all metadata, verifies the staged objects exist,
--    inserts the enquiry AND its file metadata atomically, and returns only
--    reference/id/created. No anonymous RETURNING, SELECT, UPDATE or direct metadata INSERT.
--  * Duplicate submissions (including concurrent ones) are resolved by the unique
--    client_request_id constraint and never leak a raw database error.
--
-- SECURITY LIMITATION: anonymous Storage uploads cannot be strongly authorized without
-- a per-user identity or signed upload URLs. The UUID folder is NOT authentication.
-- The bucket-level MIME/size limits and the strict path pattern below reduce abuse, but a
-- determined anonymous client can still create junk objects in a folder whose UUID it knows.
-- For stronger guarantees, move submission/uploading into an Edge Function that issues
-- short-lived signed upload URLs (or performs the upload server-side with the service role).

-- Remove the previous PDF attach helper. It accepted an enquiry UUID from the browser and
-- relied on UUID secrecy for authorization; it is no longer needed.
drop function if exists public.attach_enquiry_pdf(uuid, text);

create or replace function public.submit_enquiry(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  client_id uuid;
  existing_reference text;
  existing_id uuid;
  new_reference text;
  new_id uuid;
  staged_prefix text;
  file_row jsonb;
  staged_path text;
  safe_name text;
  safe_mime text;
  safe_size bigint;
  pdf_path text;
  pdf_name text;
  pdf_size bigint;
  object_exists boolean;
  allowed_mimes text[] := array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  has_location_columns boolean;
begin
  begin
    client_id := nullif(payload->>'client_request_id', '')::uuid;
  exception when others then
    raise exception 'Invalid client request id';
  end;

  if client_id is null then
    raise exception 'Missing client request id';
  end if;
  if nullif(btrim(coalesce(payload->>'customer_name', '')), '') is null then
    raise exception 'Customer name is required';
  end if;
  if nullif(btrim(coalesce(payload->>'phone', '')), '') is null then
    raise exception 'Phone number is required';
  end if;
  if nullif(btrim(coalesce(payload->>'project_type', '')), '') is null then
    raise exception 'Project type is required';
  end if;

  staged_prefix := 'incoming/' || client_id::text || '/';

  if jsonb_typeof(coalesce(payload->'files', '[]'::jsonb)) <> 'array' then
    raise exception 'Invalid file list';
  end if;

  -- Validate every staged file and confirm the object really exists in the private bucket.
  for file_row in select value from jsonb_array_elements(coalesce(payload->'files', '[]'::jsonb)) loop
    if jsonb_typeof(file_row) <> 'object' then
      raise exception 'Invalid file metadata';
    end if;
    staged_path := coalesce(file_row->>'storage_path', '');
    if staged_path not like staged_prefix || '%'
       or staged_path ~ ('^incoming/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]{1,120}$') is not true then
      raise exception 'Invalid file path for this submission';
    end if;
    safe_name := regexp_replace(coalesce(file_row->>'file_name', ''), '[^A-Za-z0-9._-]', '_', 'g');
    safe_name := left(safe_name, 120);
    if safe_name = '' then
      raise exception 'Invalid file name';
    end if;
    safe_mime := lower(coalesce(file_row->>'mime_type', ''));
    if not (safe_mime = any(allowed_mimes)) then
      raise exception 'Unsupported file type';
    end if;
    begin
      safe_size := nullif(file_row->>'size_bytes', '')::bigint;
    exception when others then
      raise exception 'Invalid file size';
    end;
    if safe_size is null or safe_size <= 0 or safe_size > 10485760 then
      raise exception 'Invalid file size';
    end if;
    select exists (
      select 1 from storage.objects
      where bucket_id = 'enquiry-files' and name = staged_path
    ) into object_exists;
    if not object_exists then
      raise exception 'A staged file was not found';
    end if;
  end loop;

  pdf_path := nullif(payload->>'pdf_path', '');
  if pdf_path is not null then
    if pdf_path not like staged_prefix || '%'
       or pdf_path ~ ('^incoming/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]{1,120}$') is not true then
      raise exception 'Invalid PDF path for this submission';
    end if;
    pdf_name := regexp_replace(coalesce(payload->>'pdf_file_name', ''), '[^A-Za-z0-9._-]', '_', 'g');
    pdf_name := left(coalesce(nullif(pdf_name, ''), 'project-request.pdf'), 120);
    begin
      pdf_size := nullif(payload->>'pdf_size_bytes', '')::bigint;
    exception when others then
      raise exception 'Invalid PDF size';
    end;
    if pdf_size is null or pdf_size <= 0 or pdf_size > 10485760 then
      raise exception 'Invalid PDF size';
    end if;
    select exists (
      select 1 from storage.objects
      where bucket_id = 'enquiry-files' and name = pdf_path
    ) into object_exists;
    if not object_exists then
      raise exception 'The staged PDF was not found';
    end if;
  end if;

  -- Fast path for retries before doing any work.
  select reference, id into existing_reference, existing_id
  from public.enquiries
  where client_request_id = client_id;
  if found then
    return jsonb_build_object('reference', existing_reference, 'id', existing_id, 'created', false);
  end if;

  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and column_name = 'county'
  ) into has_location_columns;

  begin
    -- The counter update is inside this block, so a duplicate rolls it back and no
    -- reference number is burned. next_enquiry_reference() is collision-safe under
    -- concurrency because it uses an atomic ON CONFLICT ... UPDATE ... RETURNING.
    new_reference := public.next_enquiry_reference();

    if has_location_columns then
      insert into public.enquiries (
        reference, client_request_id, status, project_type, project_label,
        title, description, customer_name, phone, email, company, location,
        county, town, site_location, specifications, urgent, pdf_path
      ) values (
        new_reference,
        client_id,
        'Received',
        payload->>'project_type',
        coalesce(payload->>'project_label', payload->>'project_type'),
        coalesce(payload->>'title', ''),
        coalesce(payload->>'description', ''),
        payload->>'customer_name',
        payload->>'phone',
        coalesce(payload->>'email', ''),
        coalesce(payload->>'company', ''),
        coalesce(payload->>'location', ''),
        coalesce(payload->>'county', ''),
        coalesce(payload->>'town', ''),
        coalesce(payload->>'site_location', ''),
        coalesce(payload->'specifications', '[]'::jsonb),
        coalesce((payload->>'urgent')::boolean, false),
        pdf_path
      ) returning id into new_id;
    else
      -- Older databases without migration 0002: structured values remain in
      -- specifications/location, inserted by the Quote Builder for exactly this case.
      insert into public.enquiries (
        reference, client_request_id, status, project_type, project_label,
        title, description, customer_name, phone, email, company, location,
        specifications, urgent, pdf_path
      ) values (
        new_reference,
        client_id,
        'Received',
        payload->>'project_type',
        coalesce(payload->>'project_label', payload->>'project_type'),
        coalesce(payload->>'title', ''),
        coalesce(payload->>'description', ''),
        payload->>'customer_name',
        payload->>'phone',
        coalesce(payload->>'email', ''),
        coalesce(payload->>'company', ''),
        coalesce(payload->>'location', ''),
        coalesce(payload->'specifications', '[]'::jsonb),
        coalesce((payload->>'urgent')::boolean, false),
        pdf_path
      ) returning id into new_id;
    end if;
  exception when unique_violation then
    -- Concurrent duplicate with the same client_request_id: return the winning
    -- enquiry instead of leaking a raw database error.
    select reference, id into existing_reference, existing_id
    from public.enquiries
    where client_request_id = client_id;
    if found then
      return jsonb_build_object('reference', existing_reference, 'id', existing_id, 'created', false);
    end if;
    -- A collision on reference would be a different unique violation; surface it.
    raise;
  end;

  -- All values here were validated/sanitized above; no client-provided raw name/MIME/size.
  for file_row in select value from jsonb_array_elements(coalesce(payload->'files', '[]'::jsonb)) loop
    staged_path := file_row->>'storage_path';
    safe_name := left(regexp_replace(coalesce(file_row->>'file_name', ''), '[^A-Za-z0-9._-]', '_', 'g'), 120);
    safe_mime := lower(coalesce(file_row->>'mime_type', ''));
    safe_size := (file_row->>'size_bytes')::bigint;
    insert into public.enquiry_files (
      enquiry_id, storage_path, file_name, mime_type, size_bytes
    ) values (new_id, staged_path, safe_name, safe_mime, safe_size);
  end loop;

  if pdf_path is not null then
    insert into public.enquiry_files (
      enquiry_id, storage_path, file_name, mime_type, size_bytes
    ) values (
      new_id,
      pdf_path,
      pdf_name,
      'application/pdf',
      pdf_size
    );
  end if;

  return jsonb_build_object('reference', new_reference, 'id', new_id, 'created', true);
end;
$$;

-- Only the RPC may create file metadata for public submissions.
drop policy if exists "public adds file metadata" on public.enquiry_files;

-- Bucket-level limits are enforced by Storage itself, before any object is accepted.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit'
  ) then
    execute 'update storage.buckets set file_size_limit = 10485760 where id = ''enquiry-files''';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types'
  ) then
    execute 'update storage.buckets set allowed_mime_types = array[''image/jpeg'',''image/png'',''image/webp'',''application/pdf'']::text[] where id = ''enquiry-files''';
  end if;
end $$;

-- Private staging uploads: strict single-segment safe filename inside the request folder.
-- This is abuse reduction, NOT authorization; UUID folders are not an identity.
drop policy if exists "public uploads staged enquiry files" on storage.objects;
create policy "public uploads staged enquiry files" on storage.objects for insert to anon, authenticated
with check (
  bucket_id = 'enquiry-files'
  and name ~ '^incoming/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]{1,120}$'
);

revoke all on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;
