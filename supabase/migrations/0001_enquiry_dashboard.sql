-- Kens Metal Enquiry Management Dashboard — initial schema and security policies.
-- Apply with the Supabase SQL editor or `supabase db push`. No secrets belong in this file.

create extension if not exists pgcrypto;

-- Staff allowlist. Only rows here may read private enquiry data.
create table if not exists public.app_staff (
  email text primary key,
  role text not null default 'staff',
  created_at timestamptz not null default now()
);
alter table public.app_staff enable row level security;

create or replace function public.is_staff()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_staff s
    where lower(s.email) = lower((select email from auth.users where id = auth.uid()))
  );
$$;

-- Collision-safe, readable references such as KM-2026-00001.
create table if not exists public.enquiry_reference_counters (
  year integer primary key,
  next_value integer not null default 1
);
alter table public.enquiry_reference_counters enable row level security;

create or replace function public.next_enquiry_reference()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  current_year integer := extract(year from now())::integer;
  next_number integer;
begin
  insert into public.enquiry_reference_counters (year, next_value)
  values (current_year, 2)
  on conflict (year) do update set next_value = public.enquiry_reference_counters.next_value + 1
  returning next_value - 1 into next_number;
  return 'KM-' || current_year || '-' || lpad(next_number::text, 5, '0');
end;
$$;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  client_request_id uuid,
  status text not null default 'New' check (status in (
    'New', 'Under Review', 'Awaiting Customer', 'Quotation in Progress',
    'Quotation Sent', 'Won', 'Lost'
  )),
  project_type text not null,
  project_label text not null,
  title text not null default '',
  description text not null default '',
  details text not null default '',
  customer_name text not null,
  phone text not null,
  email text not null default '',
  company text not null default '',
  location text not null default '',
  specifications jsonb not null default '[]'::jsonb,
  urgent boolean not null default false,
  pdf_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists enquiries_client_request_id_key on public.enquiries (client_request_id)
  where client_request_id is not null;
create index if not exists enquiries_created_at_idx on public.enquiries (created_at desc);
create index if not exists enquiries_status_idx on public.enquiries (status);

create or replace function public.set_enquiry_reference()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.reference is null or new.reference = '' then
    new.reference := public.next_enquiry_reference();
  end if;
  return new;
end;
$$;
drop trigger if exists enquiries_set_reference on public.enquiries;
create trigger enquiries_set_reference before insert on public.enquiries
for each row execute function public.set_enquiry_reference();

create table if not exists public.enquiry_files (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists enquiry_files_enquiry_idx on public.enquiry_files (enquiry_id);

create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  body text not null,
  author_email text,
  created_at timestamptz not null default now()
);
create index if not exists enquiry_notes_enquiry_idx on public.enquiry_notes (enquiry_id);

create table if not exists public.enquiry_follow_ups (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  due_at timestamptz not null,
  note text not null default '',
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists follow_ups_due_idx on public.enquiry_follow_ups (due_at);

create table if not exists public.enquiry_activity (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  action text not null,
  detail text not null default '',
  actor_email text,
  created_at timestamptz not null default now()
);
create index if not exists activity_enquiry_idx on public.enquiry_activity (enquiry_id, created_at desc);

create or replace function public.log_enquiry_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.enquiry_activity (enquiry_id, action, detail)
  values (new.id, 'Enquiry created', new.reference);
  return new;
end;
$$;
drop trigger if exists enquiries_log_created on public.enquiries;
create trigger enquiries_log_created after insert on public.enquiries
for each row execute function public.log_enquiry_created();

-- Row Level Security: staff only for private data; anonymous visitors may insert a new enquiry only.
alter table public.enquiries enable row level security;
alter table public.enquiry_files enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.enquiry_follow_ups enable row level security;
alter table public.enquiry_activity enable row level security;

drop policy if exists "staff read enquiries" on public.enquiries;
create policy "staff read enquiries" on public.enquiries for select to authenticated using (public.is_staff());
drop policy if exists "staff update enquiries" on public.enquiries;
create policy "staff update enquiries" on public.enquiries for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists "public creates enquiries" on public.enquiries;
create policy "public creates enquiries" on public.enquiries for insert to anon, authenticated
  with check (
    client_request_id is not null
    and char_length(btrim(customer_name)) > 0
    and char_length(btrim(phone)) > 0
    and char_length(btrim(project_type)) > 0
    and status = 'New'
  );

drop policy if exists "staff read files" on public.enquiry_files;
create policy "staff read files" on public.enquiry_files for select to authenticated using (public.is_staff());
drop policy if exists "public adds file metadata" on public.enquiry_files;
create policy "public adds file metadata" on public.enquiry_files for insert to anon, authenticated
  with check (storage_path like 'KM-%/%' and char_length(file_name) > 0);

drop policy if exists "staff manage notes" on public.enquiry_notes;
create policy "staff manage notes" on public.enquiry_notes for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists "staff manage follow ups" on public.enquiry_follow_ups;
create policy "staff manage follow ups" on public.enquiry_follow_ups for all to authenticated
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists "staff read activity" on public.enquiry_activity;
create policy "staff read activity" on public.enquiry_activity for select to authenticated using (public.is_staff());
drop policy if exists "staff add activity" on public.enquiry_activity;
create policy "staff add activity" on public.enquiry_activity for insert to authenticated with check (public.is_staff());

-- Private storage bucket: no public URLs, staff-only reads, scoped uploads.
insert into storage.buckets (id, name, public)
values ('enquiry-files', 'enquiry-files', false)
on conflict (id) do nothing;

drop policy if exists "staff read enquiry files" on storage.objects;
create policy "staff read enquiry files" on storage.objects for select to authenticated
  using (bucket_id = 'enquiry-files' and public.is_staff());
drop policy if exists "public uploads enquiry files" on storage.objects;
create policy "public uploads enquiry files" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'enquiry-files'
    and (storage.foldername(name))[1] ~ '^KM-[0-9]{4}-[0-9]{5}$'
  );

-- Realtime, if the publication exists in the project.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'enquiries'
  ) then
    alter publication supabase_realtime add table public.enquiries;
  end if;
end $$;
