import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { hospitalSettingsSchema } from "@/lib/settings";
import {
  getHospitalSettings,
  readSiteSettingsOverrides,
  writeSiteSettingsOverrides,
  deleteSiteSettingsOverrides,
} from "@/lib/settings-server";

function revalidatePublicSite() {
  // Root layout is force-dynamic, so pages already re-render per request;
  // revalidate anyway so any cached static copies are purged too.
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/doctors");
  revalidatePath("/book-appointment");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  return NextResponse.json({ ok: true, settings: await getHospitalSettings() });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body: unknown = await req.json().catch(() => ({}));
  const parsed = hospitalSettingsSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first ? `${String(first.path[0] ?? "settings")}: ${first.message}` : "Invalid settings." },
      { status: 400 },
    );
  }
  // Drop explicit undefined keys so an absent field never wipes a saved one.
  const incoming = Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== undefined));
  let existing;
  try {
    existing = await readSiteSettingsOverrides();
  } catch {
    return NextResponse.json({ error: "Could not load the current settings. Please try again." }, { status: 500 });
  }
  try {
    // Supabase path (production): upserts the single site_settings row.
    // Local path (unchanged): merges into data/settings.json.
    await writeSiteSettingsOverrides({ ...existing, ...incoming });
  } catch {
    return NextResponse.json({ error: "Could not save the settings. Please try again." }, { status: 500 });
  }
  revalidatePublicSite();
  return NextResponse.json({ ok: true, settings: await getHospitalSettings() });
}

export async function DELETE() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  try {
    // Supabase path: deletes the site_settings row (defaults carry).
    // Local path (unchanged): deletes data/settings.json.
    await deleteSiteSettingsOverrides();
  } catch {
    return NextResponse.json({ error: "Could not reset the settings. Please try again." }, { status: 500 });
  }
  revalidatePublicSite();
  return NextResponse.json({ ok: true, settings: await getHospitalSettings() });
}
