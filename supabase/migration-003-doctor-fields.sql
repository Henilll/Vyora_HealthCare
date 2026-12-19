-- Vyora Clinical Solution — migration 003: doctor detail fields
-- Run AFTER migration-002, in the Supabase SQL editor.
-- The admin doctor editor stores these fields; the original schema.sql only
-- had bio and expertise, so this adds the rest (and re-adds bio/expertise
-- idempotently, in case the project was created from an older schema).
alter table public.doctors add column if not exists bio text;
alter table public.doctors add column if not exists expertise text[] default '{}';
alter table public.doctors add column if not exists available_days text[] default '{}';
alter table public.doctors add column if not exists slots text[] default '{}';
alter table public.doctors add column if not exists fee text;
-- available_days / slots are text arrays, e.g. '{"Mon","Wed","Fri"}' and
-- '{"09:00","10:00"}'. An empty array means "not set" — the app then keeps
-- the static seed value for that doctor instead of overwriting it.
-- Table privileges (RLS policies alone do not grant access — without these
-- grants even a valid key gets "permission denied for table ..."). Safe to re-run.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.doctors, public.specialities to anon, authenticated, service_role;
grant select, insert on public.appointments, public.enquiries to anon, authenticated, service_role;
grant select, insert, update, delete on public.doctors, public.specialities, public.appointments, public.enquiries to service_role;
grant select, insert, update, delete on public.site_settings to service_role;
