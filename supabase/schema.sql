-- Vyora Clinical Solution — Supabase schema
-- Run in the Supabase SQL editor, then set NEXT_PUBLIC_SUPABASE_URL /
-- NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY in .env.local
-- (and in Vercel — see README "Deploy to Vercel"). The service-role key is
-- server-only: all server-side reads/writes go through it, because the anon
-- key cannot SELECT appointments/enquiries (RLS) and admin SELECT needs
-- Supabase Auth, which this app's cookie auth does not use.
-- If this project was created from an older schema.sql, also run
-- supabase/migration-002-site-settings.sql and
-- supabase/migration-003-doctor-fields.sql (in that order).
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, speciality text not null,
  speciality_slug text not null, qualifications text, experience_years int,
  image text, languages text[] default '{}', bio text, expertise text[] default '{}',
  available boolean default true, available_days text[] default '{}',
  slots text[] default '{}', fee text, created_at timestamptz default now()
);
create table if not exists public.specialities (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, image text, tagline text,
  description text, services text[] default '{}', created_at timestamptz default now()
);
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null, speciality text, doctor_slug text, doctor_name text,
  date date not null, slot text not null, patient_name text not null,
  phone text not null, email text, status text not null default 'Pending'
  check (status in ('Pending','Confirmed','Completed','Cancelled')),
  created_at timestamptz default now(),
  unique (phone, doctor_slug, date, slot)
);
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null, name text not null, phone text not null, email text,
  message text not null, created_at timestamptz default now()
);
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin', created_at timestamptz default now()
);
-- Hospital identity overrides (Admin → Settings). One row, id = 1, holding
-- the overrides JSON merged over the config defaults. See migration-002.
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.doctors enable row level security;
alter table public.specialities enable row level security;
alter table public.appointments enable row level security;
alter table public.enquiries enable row level security;
alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
-- No public policies on site_settings: it is only ever touched through the
-- service-role key from the server, which bypasses RLS.
-- Public can read doctors and specialities
create policy "public read doctors" on public.doctors for select using (true);
create policy "public read specialities" on public.specialities for select using (true);
-- Anonymous users may insert appointment requests and enquiries, but not read them
create policy "anon insert appointments" on public.appointments for insert with check (true);
create policy "anon insert enquiries" on public.enquiries for insert with check (true);
-- Only authenticated admins may read/update appointments and enquiries
create policy "admin read appointments" on public.appointments for select using (
  exists (select 1 from public.admin_profiles where id = auth.uid() and role = 'admin'));
create policy "admin update appointments" on public.appointments for update using (
  exists (select 1 from public.admin_profiles where id = auth.uid() and role = 'admin'));
create policy "admin read enquiries" on public.enquiries for select using (
  exists (select 1 from public.admin_profiles where id = auth.uid() and role = 'admin'));
create policy "admin read own profile" on public.admin_profiles for select using (id = auth.uid());
-- Table privileges. RLS policies alone do NOT grant access: without these
-- grants even a valid key gets "permission denied for table doctors".
-- (The JS client connects as the anon / authenticated / service_role roles,
-- so each role needs explicit grants.) Safe to re-run.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.doctors, public.specialities to anon, authenticated, service_role;
grant select, insert on public.appointments, public.enquiries to anon, authenticated, service_role;
grant select, insert, update, delete on public.doctors, public.specialities, public.appointments, public.enquiries to service_role;
grant select, insert, update, delete on public.site_settings to service_role;
-- Seed doctors (sample profiles — replace with verified data before publishing)
insert into public.doctors (slug, name, speciality, speciality_slug, qualifications, experience_years, image, languages) values
('dr-ananya-sharma','Dr Ananya Sharma','Cardiology','cardiology','MBBS, MD, DM (Cardiology)',18,'/images/doctors/dr-ananya-sharma.webp',array['English','Hindi']),
('dr-rohan-mehta','Dr Rohan Mehta','Neurology','neurology','MBBS, MD, DM (Neurology)',16,'/images/doctors/dr-rohan-mehta.webp',array['English','Hindi','Gujarati']),
('dr-vikram-singh','Dr Vikram Singh','Orthopaedics','orthopaedics','MBBS, MS (Orthopaedics)',21,'/images/doctors/dr-vikram-singh.webp',array['English','Hindi']),
('dr-meera-iyer','Dr Meera Iyer','Oncology','oncology','MBBS, MD, DM (Oncology)',15,'/images/doctors/dr-meera-iyer.webp',array['English','Hindi','Tamil']),
('dr-arjun-patel','Dr Arjun Patel','Gastroenterology','gastroenterology','MBBS, MD, DM (Gastroenterology)',12,'/images/doctors/dr-arjun-patel.webp',array['English','Hindi']),
('dr-kavya-reddy','Dr Kavya Reddy','Paediatrics','paediatrics','MBBS, MD (Paediatrics)',9,'/images/doctors/dr-kavya-reddy.webp',array['English','Hindi','Telugu']),
('dr-sameer-khan','Dr Sameer Khan','Nephrology','nephrology','MBBS, MD, DM (Nephrology)',17,'/images/doctors/dr-sameer-khan.webp',array['English','Hindi','Urdu']),
('dr-nisha-gupta','Dr Nisha Gupta','Gynaecology','gynaecology','MBBS, MS (Obstetrics & Gynaecology)',14,'/images/doctors/dr-nisha-gupta.webp',array['English','Hindi'])
on conflict (slug) do nothing;
