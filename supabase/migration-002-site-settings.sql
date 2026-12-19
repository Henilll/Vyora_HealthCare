-- Vyora Clinical Solution — migration 002: site settings
-- Run AFTER supabase/schema.sql, in the Supabase SQL editor.
-- The hospital's public identity (name, phone, WhatsApp, emergency number,
-- email, address, hours, city) edited in Admin → Settings lives here as ONE
-- row (id = 1) holding the overrides JSON. The app merges it over the config
-- defaults at request time, so an admin save shows with no rebuild.
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.site_settings enable row level security;
-- Deliberately NO public policies: nobody reads or writes this table through
-- the anon key. All access goes through the service-role key
-- (SUPABASE_SERVICE_ROLE_KEY) from the server, which bypasses RLS.
-- The single row is created on the first admin save (upsert id = 1).
-- Table privileges (RLS policies alone do not grant access — without these
-- grants even a valid key gets "permission denied for table ..."). Safe to re-run.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.doctors, public.specialities to anon, authenticated, service_role;
grant select, insert on public.appointments, public.enquiries to anon, authenticated, service_role;
grant select, insert, update, delete on public.doctors, public.specialities, public.appointments, public.enquiries to service_role;
grant select, insert, update, delete on public.site_settings to service_role;
