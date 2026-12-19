import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readAvailability, writeAvailability } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getDoctorBySlug, upsertDoctorToSupabase } from "@/lib/doctors-server";
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { slug, available } = await req.json().catch(() => ({}));
  if (typeof slug !== "string" || typeof available !== "boolean") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const sb = getSupabaseAdmin();
  if (sb) {
    // --- Supabase path: availability lives on the doctors table. The doctor
    // record is upserted with the new flag, so a doctor that only exists in
    // the static seed gets a row the first time it is toggled. ---
    const doctor = await getDoctorBySlug(slug);
    if (!doctor) return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
    try {
      await upsertDoctorToSupabase(doctor, available);
    } catch {
      return NextResponse.json({ error: "Could not update availability. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  }
  // --- Local path (unchanged). ---
  let av;
  try {
    av = await readAvailability();
  } catch {
    return NextResponse.json({ error: "Could not load availability. Please try again." }, { status: 500 });
  }
  av[slug] = available;
  try {
    await writeAvailability(av);
  } catch {
    return NextResponse.json({ error: "Could not update availability. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
