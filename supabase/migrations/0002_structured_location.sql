-- Extend enquiries with structured location values from the Quote Builder.
-- Existing records keep their combined `location` text and get empty structured fields.
alter table public.enquiries add column if not exists county text not null default '';
alter table public.enquiries add column if not exists town text not null default '';
alter table public.enquiries add column if not exists site_location text not null default '';

comment on column public.enquiries.county is 'Selected Kenya county';
comment on column public.enquiries.town is 'Selected town or city within the county';
comment on column public.enquiries.site_location is 'Customer-supplied estate, building, plot, street, landmark or site name';
