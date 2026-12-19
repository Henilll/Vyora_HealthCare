# Vyora Clinical Solution

Patient booking. Hospital operations. One clinical solution.

> **Working tagline** — the line above is a working tagline, not confirmed as official. Replace it in `src/lib/config.ts` when the official tagline is confirmed.

Vyora Clinical Solution is a premium hospital website + admin dashboard — Next.js 15 App Router, TypeScript, Tailwind CSS, React Hook Form + Zod, Supabase (optional), lucide-react.

**Demo disclosure:** all doctors, credentials, testimonials and the address are fictional sample content. Every doctor card/profile is labelled "Sample profile — verify before publishing". No real hospital statistics, reviews or ratings are claimed. The phone, WhatsApp and emergency numbers are the owner's real number (+91 97140 33439) and are live — change them from Admin → Settings, never by editing code.

## Design
Brand: near-black `#111317` + Vyora orange `#D7551D` (hover `#B8430F`), soft cream `#FBF7F0` backgrounds, teal `#319A9A` only as a secondary accent (booking success states, focus rings). Headings Fraunces (display) + Manrope, body Inter (next/font/google). Logo: `public/images/brand/vyora-logo.webp` (orange "V" on near-black) — used as the header, footer, admin login/sidebar mark and favicon. No neon, no heavy gradients, no emojis, no cartoon art.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (stop the dev server first, then rm -rf .next — building while dev runs corrupts .next)
npm start          # serve the production build
```

## Pages
`/`, `/about`, `/doctors`, `/doctors/[slug]`, `/specialities`, `/specialities/[slug]`, `/facilities`, `/patient-guide`, `/book-appointment`, `/contact`, `/international-patients`, `/privacy`, `/admin` (+ `/admin/login`).

## Booking
Speciality → doctor → date (next 14 days, no Sundays) → time slot → patient name + 10-digit Indian phone + optional email → review → submit → confirmation with reference `VYR-XXXXXX` and a downloadable `.ics` calendar file. Time slots are per-doctor: a doctor offers the slots set for them in the admin panel (default: all 8 slots 09:00–17:00). Duplicate requests (same phone + doctor + date + slot) are rejected with 409, and a slot a doctor does not offer is rejected with 400. Requests are stored in Supabase when it is configured, otherwise in `data/appointments.json` (local dev only). "Appointment requests are subject to hospital confirmation" is shown throughout. No symptoms or medical history are collected.

## Doctors — real admin editing
Doctors seed from `src/lib/data.ts`, but the admin panel can edit and create real doctors:

- **Edit** (`/admin/doctors` → Edit): name, speciality, qualifications, experience (0–60 yrs), available days (Mon–Sat checkboxes), time slots (all 8, 09:00–17:00 checkboxes), languages, bio, areas of expertise, consultation fee, availability toggle.
- **Add doctor**: same form; the page URL is auto-generated from the name (`Dr Jane Doe` → `/doctors/dr-jane-doe`).
- Edits are stored in Supabase (`public.doctors`, upsert by slug) when it is configured, otherwise in `data/doctors.json` (full doctor records that override/extend the seed list), and appear on the public site immediately — public doctor pages are revalidated on save. There is no doctor delete (bookings reference doctor slugs).
- New doctors have no portrait — the public site shows an initials avatar instead of reusing another doctor's photo. Existing doctors keep their AI-generated portraits in `public/images/doctors/`.

## Admin
Visit `/admin` — you are redirected to `/admin/login`. The password comes from the `ADMIN_PASSWORD` environment variable; it is never hardcoded in source and never written in this README — **set a strong value in production**. The dashboard shows overview counts, trends, appointments with status changes (Pending / Confirmed / Completed / Cancelled), enquiries, doctor availability toggles (stored on the `doctors` table in Supabase when configured, otherwise in `data/doctor-availability.json`), patients, departments, billing (sample-labelled), reports and settings. Dark mode, Ctrl+K command palette, notifications and a real Log out (clears the `vyora_admin` cookie) are built in.

## Hospital settings — editable from the admin panel
Admin → Settings edits the hospital's name, short name, tagline, phone, WhatsApp number, emergency number, email, address, working hours and city — no code change or rebuild needed. Values are stored as overrides in Supabase (`public.site_settings`, one row, id = 1) when it is configured, otherwise in `data/settings.json` (absent file = defaults from `src/lib/config.ts`); the root layout reads them on every request and passes them to the header, footer and floating actions, so a save shows on the public site immediately. "Reset to defaults" deletes the stored overrides. The phone/WhatsApp/emergency defaults are the owner's real number (+91 97140 33439).

## Data storage
- **Production (Supabase configured):** all reads and writes go through Supabase via the service-role key — appointments, enquiries, doctors (incl. availability, days, slots, fee), and site settings. The local JSON files are not used.
- **Local dev (no Supabase env vars):** local JSON in `data/` is the source of truth — `appointments.json`, `enquiries.json`, `doctor-availability.json`, `doctors.json` (admin doctor overrides/creates), `settings.json` (admin hospital-settings overrides). No database is required.
- Why the service-role key: the anon key cannot SELECT appointments/enquiries (RLS allows anon INSERT only) and admin SELECT needs Supabase Auth (`auth.users` + `admin_profiles`), which this app's cookie auth (`vyora_admin`) does not use. So every server-side read/write uses `SUPABASE_SERVICE_ROLE_KEY`, which bypasses RLS. It is server-only — never import it in a client component.

## Supabase
1. Create a Supabase project.
2. Run these in the Supabase SQL editor, **in this order**: `supabase/schema.sql`, then `supabase/migration-002-site-settings.sql`, then `supabase/migration-003-doctor-fields.sql`. (Fresh projects only need `schema.sql` — the two migrations are already folded into it — but running them too is harmless; they are idempotent.)
3. Set in `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (from Project Settings → API).
4. Without these variables the site works fully on local file storage — it never crashes. On Vercel the filesystem is read-only, so production MUST have the service-role key set, or booking submissions, admin settings saves and doctor edits will fail.

## Deploy to Vercel
1. **Supabase first:** create the project and run the SQL files in order — `supabase/schema.sql`, `supabase/migration-002-site-settings.sql`, `supabase/migration-003-doctor-fields.sql` — in the Supabase SQL editor. (Tables: doctors, specialities, appointments, enquiries, admin_profiles, site_settings, with RLS: public read for doctors/specialities, anon insert-only for appointments/enquiries, admin-only read/update; `site_settings` has no public policies — only the service role touches it.)
2. **Push the code to GitHub** (this repo is the folder `aurevia-hospital/`; the zip ships without `.env.local` — never commit it).
3. **Vercel → Add New → Project → Import** the GitHub repo. Framework preset: **Next.js** (auto-detected). Leave the build settings at their defaults (`npm run build`, output handled by Next.js). Root directory: the repo root, unless you pushed the folder as a subdirectory — then set the root directory to it.
4. **Environment variables** (Vercel → Project → Settings → Environment Variables, all environments unless noted):
   - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key (**server-only, secret — never expose it in client code or screenshots**)
   - `ADMIN_PASSWORD` — a strong admin password (the demo value in `.env.example` must NOT be used in production)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER=919714033439` — the owner's WhatsApp number (the config default is already this number, but set it explicitly)
   - Optional, only if used: `RESEND_API_KEY`, `WHATSAPP_TOKEN` — email/WhatsApp sending is not live without keys.
5. **Deploy.** Vercel builds and gives you a `https://<project>.vercel.app` URL. Test on the live URL: submit a booking (check it appears in Admin → Appointments), save a setting in Admin → Settings (check the public site shows it), and toggle a doctor's availability.
6. **Custom domain (optional):** Vercel → Project → Settings → Domains → add your domain and follow the DNS instructions.
7. **Notes:** local JSON in `data/` is dev-only and is never read in production once Supabase is configured. The admin login stays cookie-based (`ADMIN_PASSWORD` env var) — Supabase Auth is not used. If the live site ever shows a 500 on booking or admin saves, check first that the three SQL files ran and that `SUPABASE_SERVICE_ROLE_KEY` is set in Vercel.
8. **Troubleshooting — build fails with `permission denied for table doctors` (e.g. while prerendering `/sitemap.xml`):** this means the key in Vercel's `SUPABASE_SERVICE_ROLE_KEY` is not a service-role key — most commonly the anon/publishable key was pasted there by mistake — or the SQL was run in a different Supabase project than the URL points to. Fix: in Supabase go to Project Settings → API and copy the **service_role (Secret)** key (not the anon/public one); check it starts with `sb_secret_` (new format) or paste it at jwt.io and confirm the payload has `"role": "service_role"`. Paste that value into Vercel → Settings → Environment Variables → `SUPABASE_SERVICE_ROLE_KEY`, then redeploy. Also re-run the three SQL files (they now include explicit `GRANT`s — RLS policies alone do not grant table access, which is the other way this error appears). Note the app now survives this misconfiguration at build time (it logs a warning and falls back to the seed data), but bookings will still 500 until the right key is set — the build passing does not mean Supabase is working.

## Images
All photography is in `public/images/hospital/` and `public/images/doctors/` (AI-generated, cropped, badges removed). Do not use anything in `public/images/*/originals/` — those contain wrong names / Apollo branding.
