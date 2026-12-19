import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { readAppointments, writeAppointments, type AppointmentStatus } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
const statuses: AppointmentStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { id, status } = await req.json().catch(() => ({}));
  if (!statuses.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const sb = getSupabaseAdmin();
  if (sb) {
    // --- Supabase path: update by id (the uuid) via the service role. ---
    const { data, error } = await sb.from("appointments").update({ status }).eq("id", id).select("id").maybeSingle();
    if (error) return NextResponse.json({ error: "Could not update the appointment. Please try again." }, { status: 500 });
    if (!data) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  }
  // --- Local path (unchanged). ---
  let list;
  try {
    list = await readAppointments();
  } catch {
    return NextResponse.json({ error: "Could not load appointments. Please try again." }, { status: 500 });
  }
  const item = list.find((a) => a.id === id);
  if (!item) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  item.status = status;
  try {
    await writeAppointments(list);
  } catch {
    return NextResponse.json({ error: "Could not update the appointment. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
