import { NextResponse } from "next/server";
import { z } from "zod";
import { readAppointments, writeAppointments, type Appointment } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getDoctors } from "@/lib/doctors-server";
import { TIME_SLOTS } from "@/lib/data";
const schema = z.object({
  speciality: z.string().min(1), doctorSlug: z.string().min(1), doctorName: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), slot: z.string().min(1),
  patientName: z.string().min(2), phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email().optional().or(z.literal("")),
});
function reference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = ""; for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `VYR-${s}`;
}
const SAVE_ERROR = "We could not save your appointment request. Please try again, or call the hospital directly.";
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form — name, a valid 10-digit Indian phone number, doctor, date and time are required." }, { status: 400 });
  const v = parsed.data;
  const doctor = (await getDoctors()).find((d) => d.slug === v.doctorSlug);
  if (!doctor) return NextResponse.json({ error: "Doctor not found. Please choose a doctor from the list." }, { status: 400 });
  const allowedSlots = doctor.slots && doctor.slots.length > 0 ? doctor.slots : TIME_SLOTS;
  if (!allowedSlots.includes(v.slot)) return NextResponse.json({ error: `That time slot is not offered by ${doctor.name}. Please choose one of: ${allowedSlots.join(", ")}.` }, { status: 400 });
  const appt: Appointment = { id: `appt-${Date.now()}`, reference: reference(), speciality: v.speciality, doctorSlug: v.doctorSlug, doctorName: v.doctorName, date: v.date, slot: v.slot, patientName: v.patientName, phone: v.phone, email: v.email || undefined, status: "Pending", createdAt: new Date().toISOString() };

  const sb = getSupabaseAdmin();
  if (sb) {
    // --- Supabase path (production on Vercel): the service-role client
    // bypasses RLS, so reads/writes work without Supabase Auth. ---
    const { data: dup, error: dupErr } = await sb
      .from("appointments")
      .select("reference")
      .eq("phone", v.phone).eq("doctor_slug", v.doctorSlug).eq("date", v.date).eq("slot", v.slot)
      .neq("status", "Cancelled")
      .maybeSingle();
    if (dupErr) return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
    if (dup) return NextResponse.json({ error: `An appointment request already exists for this doctor, date and time (reference ${dup.reference}). Please choose a different slot.` }, { status: 409 });
    // The table has a unique (phone, doctor_slug, date, slot) constraint, so
    // a Cancelled request for the same slot would block a re-booking — clear
    // it first (the duplicate check above already excludes Cancelled rows).
    await sb.from("appointments").delete()
      .eq("phone", v.phone).eq("doctor_slug", v.doctorSlug).eq("date", v.date).eq("slot", v.slot)
      .eq("status", "Cancelled");
    const { error } = await sb.from("appointments").insert({
      reference: appt.reference, speciality: appt.speciality, doctor_slug: appt.doctorSlug,
      doctor_name: appt.doctorName, date: appt.date, slot: appt.slot,
      patient_name: appt.patientName, phone: appt.phone, email: appt.email ?? null, status: appt.status,
    });
    if (error) {
      // A concurrent duplicate hits the unique constraint — report it as
      // the same 409 the local path returns, not a false 500.
      if (error.code === "23505") {
        const { data: existing } = await sb.from("appointments").select("reference")
          .eq("phone", v.phone).eq("doctor_slug", v.doctorSlug).eq("date", v.date).eq("slot", v.slot)
          .maybeSingle();
        if (existing) return NextResponse.json({ error: `An appointment request already exists for this doctor, date and time (reference ${existing.reference}). Please choose a different slot.` }, { status: 409 });
      }
      return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
    }
    // Best-effort local mirror only — on Vercel the write fails (read-only
    // filesystem) and is swallowed; Supabase is the source of truth.
    try { await writeAppointments([...(await readAppointments()), appt]); } catch { /* ignore */ }
    return NextResponse.json({ ok: true, reference: appt.reference }, { status: 201 });
  }

  // --- Local path (unchanged): local JSON is the source of truth. ---
  let existing: Appointment[];
  try {
    existing = await readAppointments();
  } catch {
    return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
  }
  const dup = existing.find((a) => a.phone === v.phone && a.doctorSlug === v.doctorSlug && a.date === v.date && a.slot === v.slot && a.status !== "Cancelled");
  if (dup) return NextResponse.json({ error: `An appointment request already exists for this doctor, date and time (reference ${dup.reference}). Please choose a different slot.` }, { status: 409 });
  try {
    await writeAppointments([...existing, appt]);
  } catch {
    return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
  }
  return NextResponse.json({ ok: true, reference: appt.reference }, { status: 201 });
}
export async function GET() { return NextResponse.json({ error: "Not available" }, { status: 405 }); }
