import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase access.
 *
 * - getSupabase() is the ANON client (public key). It can only INSERT
 *   appointments/enquiries — RLS forbids anon SELECT on them, and admin
 *   SELECT needs auth.users + admin_profiles, which this app's cookie auth
 *   (vyora_admin) does not use. Keep it for its current uses only.
 * - getSupabaseAdmin() is the SERVICE-ROLE client. ALL server-side reads
 *   and writes (appointments, enquiries, doctors, availability, settings)
 *   go through it whenever SUPABASE_SERVICE_ROLE_KEY is set, because the
 *   service role bypasses RLS. It is SERVER-ONLY: only route handlers and
 *   server lib modules import this file with values (client components only
 *   ever `import type` from the store, which is erased at compile time).
 *   Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 * - When neither is configured the site runs on the local JSON files in
 *   data/ — local dev only. On Vercel the filesystem is read-only, so
 *   production MUST set the service-role key (see README "Deploy to Vercel").
 */
let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key);
  return client;
}
export const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let adminClient: SupabaseClient | null = null;
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!adminClient) {
    adminClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return adminClient;
}
export const supabaseAdminConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);
