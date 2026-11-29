-- Enquiry lifecycle upgrade for the staff dashboard.
-- Preserves existing enquiries, files, and security policies.

-- Record previous/new status for status-change activity.
alter table public.enquiry_activity
  add column if not exists previous_status text;

alter table public.enquiry_activity
  add column if not exists new_status text;

-- Normalize legacy "New" status for future inserts and updates.
create or replace function public.normalise_enquiry_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'New' then
    new.status := 'Received';
  end if;
  return new;
end;
$$;

drop trigger if exists enquiries_normalise_status on public.enquiries;

create trigger enquiries_normalise_status
before insert or update on public.enquiries
for each row execute function public.normalise_enquiry_status();

-- Remove only the confirmed legacy status constraint.
alter table public.enquiries
  drop constraint if exists enquiries_status_check;

-- Migrate existing records to the new lifecycle.
update public.enquiries set status = 'Received'
  where status = 'New';

update public.enquiries set status = 'Quotation Sent'
  where status = 'Awaiting Customer';

update public.enquiries set status = 'Approved'
  where status = 'Won';

update public.enquiries set status = 'Declined'
  where status = 'Lost';

-- Enforce the new lifecycle.
alter table public.enquiries
  add constraint enquiries_status_lifecycle_check
  check (status in (
    'Received',
    'Under Review',
    'Quotation in Progress',
    'Quotation Sent',
    'Approved',
    'In Production',
    'Completed',
    'Declined'
  ));
