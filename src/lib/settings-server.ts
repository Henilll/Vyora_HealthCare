import { readHospitalSettings } from "./store";
import { getSupabaseAdmin } from "./supabase";
import { defaultSettings, mergeSettings, type HospitalSettings, type HospitalSettingsOverrides } from "./settings";

/**
 * Server-only: reads the runtime overrides and merges them over the config
 * defaults. Called per request (the root layout is force-dynamic), so an
 * admin save shows on the public site with no rebuild.
 *
 * - When Supabase is configured, the single row (id = 1) of public.site_settings
 *   holds the overrides (migration-002). A Supabase read failure FALLS BACK
 *   to data/settings.json (with a loud warning) — a wrong key or missing
 *   grant must never fail the build or show a broken public site. Writes
 *   still fail loudly; see writeSiteSettingsOverrides below.
 * - When it is not configured, data/settings.json is used exactly as before.
 *   When data/settings.json does not exist yet, the defaults carry.
 */
export async function readSiteSettingsOverrides(): Promise<HospitalSettingsOverrides> {
  const sb = getSupabaseAdmin();
  if (!sb) return readHospitalSettings();
  try {
    const { data, error } = await sb.from("site_settings").select("settings").eq("id", 1).maybeSingle();
    if (error) throw new Error(error.message);
    return (data?.settings ?? {}) as HospitalSettingsOverrides;
  } catch (e) {
    console.warn(
      `Supabase settings read failed, falling back to local data: ${e instanceof Error ? e.message : String(e)}`,
    );
    return readHospitalSettings();
  }
}

export async function getHospitalSettings(): Promise<HospitalSettings> {
  const overrides = await readSiteSettingsOverrides();
  return mergeSettings(overrides);
}

export async function writeSiteSettingsOverrides(overrides: HospitalSettingsOverrides): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const { writeHospitalSettings } = await import("./store");
    await writeHospitalSettings(overrides);
    return;
  }
  const { error } = await sb
    .from("site_settings")
    .upsert({ id: 1, settings: overrides, updated_at: new Date().toISOString() }, { onConflict: "id" });
  if (error) throw new Error(`Supabase settings save failed: ${error.message}`);
}

export async function deleteSiteSettingsOverrides(): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const { deleteHospitalSettings } = await import("./store");
    await deleteHospitalSettings();
    return;
  }
  const { error } = await sb.from("site_settings").delete().eq("id", 1);
  if (error) throw new Error(`Supabase settings reset failed: ${error.message}`);
}

export { defaultSettings };
export type { HospitalSettings };
