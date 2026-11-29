-- Secure public enquiry submission without granting anonymous SELECT on enquiries.
-- Apply this migration in the Supabase SQL editor before using the public Quote Builder.
-- The helper is SECURITY DEFINER, validates all required fields, generates the reference
-- through the existing database trigger helper, and returns only the new reference/id.

create or replace function public.submit_enquiry(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  client_id uuid;
  existing_reference text;
  existing_id uuid;
  new_reference text;
  new_id uuid;
begin
  client_id := nullif(payload->>'client_request_id', '')::uuid;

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

  -- Retry-safe: the unique client_request_id prevents duplicate enquiries.
  select reference, id into existing_reference, existing_id
  from public.enquiries
  where client_request_id = client_id;

  if found then
    return jsonb_build_object(
      'reference', existing_reference,
      'id', existing_id,
      'created', false
    );
  end if;

  new_reference := public.next_enquiry_reference();

  insert into public.enquiries (
    reference, client_request_id, status, project_type, project_label,
    title, description, customer_name, phone, email, company, location,
    specifications, urgent
  ) values (
    new_reference,
    client_id,
    'New',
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
    coalesce((payload->>'urgent')::boolean, false)
  ) returning id into new_id;

  return jsonb_build_object(
    'reference', new_reference,
    'id', new_id,
    'created', true
  );
end;
$$;

-- Attach the generated PDF after upload, without granting anonymous UPDATE on enquiries.
create or replace function public.attach_enquiry_pdf(p_enquiry_id uuid, p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  enquiry_reference text;
begin
  select reference into enquiry_reference from public.enquiries where id = p_enquiry_id;
  if enquiry_reference is null then
    raise exception 'Enquiry not found';
  end if;
  if p_path is null or p_path not like enquiry_reference || '/%' then
    raise exception 'Invalid PDF path for this enquiry';
  end if;
  update public.enquiries
  set pdf_path = p_path, updated_at = now()
  where id = p_enquiry_id;
end;
$$;

revoke all on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;

revoke all on function public.attach_enquiry_pdf(uuid, text) from public;
grant execute on function public.attach_enquiry_pdf(uuid, text) to anon, authenticated;
