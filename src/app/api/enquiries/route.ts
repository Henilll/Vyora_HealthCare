import { NextResponse } from "next/server";
import { z } from "zod";
import { readEnquiries, writeEnquiries, type Enquiry } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
const schema = z.object({
  kind: z.string().min(1), name: z.string().min(2), phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z.string().email().optional().or(z.literal("")), message: z.string().min(10),
});
const SAVE_ERROR = "We could not save your enquiry. Please try again, or call the hospital directly.";
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  const v = parsed.data;
  const enq: Enquiry = { id: `enq-${Date.now()}`, kind: v.kind, name: v.name, phone: v.phone, email: v.email || undefined, message: v.message, createdAt: new Date().toISOString() };
  const sb = getSupabaseAdmin();
  if (sb) {
    // --- Supabase path (production on Vercel): insert via the service-role
    // client, which bypasses RLS. A failed insert is an honest 500, never
    // a false 201. ---
    const { error } = await sb.from("enquiries").insert({
      kind: enq.kind, name: enq.name, phone: enq.phone, email: enq.email ?? null, message: enq.message,
    });
    if (error) return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
    // Best-effort local mirror only — fails silently on Vercel (read-only fs).
    try { await writeEnquiries([...(await readEnquiries()), enq]); } catch { /* ignore */ }
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  // --- Local path (unchanged): local JSON is the source of truth. ---
  let existing: Enquiry[];
  try {
    existing = await readEnquiries();
  } catch {
    return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
  }
  try {
    await writeEnquiries([...existing, enq]);
  } catch {
    return NextResponse.json({ error: SAVE_ERROR }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
