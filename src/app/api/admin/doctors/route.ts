import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { readDoctorOverrides, writeDoctorOverrides, type DoctorOverride } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getDoctors, slugify, daysToString, upsertDoctorToSupabase } from "@/lib/doctors-server";
import { TIME_SLOTS, specialityBySlug, type Doctor } from "@/lib/data";

const WEEKDAY_VALUES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const patchSchema = z.object({
  name: z.string().min(2, "Enter the doctor's full name.").optional(),
  specialitySlug: z.string().min(1, "Choose a speciality.").optional(),
  qualifications: z.string().min(1, "Enter qualifications, e.g. MBBS, MD.").optional(),
  experienceYears: z.number().int().min(0).max(60).optional(),
  availableDays: z.array(z.enum(WEEKDAY_VALUES)).min(1, "Choose at least one available day.").optional(),
  slots: z.array(z.string()).min(1, "Choose at least one time slot.").optional(),
  languages: z.array(z.string().min(1)).optional(),
  bio: z.string().optional(),
  expertise: z.array(z.string().min(1)).optional(),
  consultationFee: z.string().min(1).optional(),
  image: z.string().optional(),
});

const createSchema = z.object({
  name: z.string().min(2, "Enter the doctor's full name."),
  specialitySlug: z.string().min(1, "Choose a speciality."),
  qualifications: z.string().min(1, "Enter qualifications, e.g. MBBS, MD."),
  experienceYears: z.number().int().min(0).max(60),
  availableDays: z.array(z.enum(WEEKDAY_VALUES)).min(1, "Choose at least one available day."),
  slots: z.array(z.string()).min(1, "Choose at least one time slot.").optional(),
  languages: z.array(z.string().min(1)).optional(),
  bio: z.string().optional(),
  expertise: z.array(z.string().min(1)).optional(),
  consultationFee: z.string().min(1).optional(),
});

function validSlots(slots: string[]): string[] | null {
  if (slots.length === 0 || slots.some((s) => !TIME_SLOTS.includes(s))) return null;
  return TIME_SLOTS.filter((t) => slots.includes(t));
}

/** Revalidate every public page that lists doctors after a save. */
function revalidateDoctorPages(slug: string, specialitySlug: string) {
  for (const p of ["/", "/doctors", `/doctors/${slug}`, "/specialities", `/specialities/${specialitySlug}`, "/book-appointment", "/admin/doctors"]) {
    revalidatePath(p);
  }
}

function toRecord(existing: Doctor, patch: z.infer<typeof patchSchema>): Doctor {
  const next: Doctor = { ...existing };
  if (patch.name !== undefined) next.name = patch.name.trim();
  if (patch.specialitySlug !== undefined) {
    const spec = specialityBySlug(patch.specialitySlug);
    if (!spec) throw new Error("Unknown speciality.");
    next.specialitySlug = spec.slug;
    next.speciality = spec.name;
  }
  if (patch.qualifications !== undefined) next.qualifications = patch.qualifications.trim();
  if (patch.experienceYears !== undefined) next.experienceYears = patch.experienceYears;
  if (patch.availableDays !== undefined) next.availableDays = daysToString([...patch.availableDays]);
  if (patch.slots !== undefined) {
    const slots = validSlots(patch.slots);
    if (slots === null) throw new Error("Choose only valid time slots.");
    next.slots = slots;
  }
  if (patch.languages !== undefined) next.languages = patch.languages;
  if (patch.bio !== undefined) next.bio = patch.bio;
  if (patch.expertise !== undefined) next.expertise = patch.expertise;
  if (patch.consultationFee !== undefined) next.consultationFee = patch.consultationFee.trim();
  if (patch.image !== undefined) next.image = patch.image;
  return next;
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  return NextResponse.json({ doctors: await getDoctors() });
}

/** PATCH { slug, patch } — update one doctor. Persists a full override record. */
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const parsed = patchSchema.safeParse(body?.patch ?? null);
  if (!slug || !parsed.success) {
    return NextResponse.json({ error: parsed.success ? "Doctor slug is required." : "Please check the doctor details — name, speciality, experience (0–60 years), at least one available day and one time slot are required." }, { status: 400 });
  }
  const all = await getDoctors();
  const existing = all.find((d) => d.slug === slug);
  if (!existing) return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
  let updated: Doctor;
  try {
    updated = toRecord(existing, parsed.data);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Invalid doctor details." }, { status: 400 });
  }
  if (getSupabaseAdmin()) {
    // --- Supabase path: upsert the full doctor row (service role). ---
    try {
      await upsertDoctorToSupabase(updated);
    } catch {
      return NextResponse.json({ error: "Could not save the doctor. Please try again." }, { status: 500 });
    }
  } else {
    // --- Local path (unchanged): persist a full override record. ---
    const overrides = await readDoctorOverrides();
    const idx = overrides.findIndex((d) => d.slug === slug);
    if (idx >= 0) overrides[idx] = updated as DoctorOverride;
    else overrides.push(updated as DoctorOverride);
    try {
      await writeDoctorOverrides(overrides);
    } catch {
      return NextResponse.json({ error: "Could not save the doctor. Please try again." }, { status: 500 });
    }
  }
  revalidateDoctorPages(slug, updated.specialitySlug);
  return NextResponse.json({ ok: true, doctor: updated });
}

/** POST — create a real doctor. Slug is auto-generated from the name. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body ?? null);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the doctor details — name, speciality, qualifications, experience (0–60 years), at least one available day and one time slot are required." }, { status: 400 });
  }
  const v = parsed.data;
  const spec = specialityBySlug(v.specialitySlug);
  if (!spec) return NextResponse.json({ error: "Unknown speciality." }, { status: 400 });
  // Names are usually entered as "Dr Jane Doe" — slugify gives "dr-jane-doe",
  // so strip a leading "dr-" before adding the prefix (avoids "dr-dr-…").
  const slug = `dr-${slugify(v.name).replace(/^dr-/, "")}`;
  const all = await getDoctors();
  if (all.some((d) => d.slug === slug)) {
    return NextResponse.json({ error: `A doctor with the URL “${slug}” already exists — use a different name.` }, { status: 409 });
  }
  const slots = v.slots === undefined ? undefined : validSlots(v.slots);
  if (slots === null) {
    return NextResponse.json({ error: "Choose only valid time slots." }, { status: 400 });
  }
  const doctor: Doctor = {
    slug,
    name: v.name.trim(),
    speciality: spec.name,
    specialitySlug: spec.slug,
    qualifications: v.qualifications.trim(),
    experienceYears: v.experienceYears,
    // New doctors have no portrait — the public site shows an initials avatar.
    image: "",
    languages: v.languages ?? [],
    bio: v.bio ?? "",
    expertise: v.expertise ?? [],
    consultationFee: v.consultationFee ?? "Consultation fee on enquiry",
    availableDays: daysToString([...v.availableDays]),
    slots: slots ?? [...TIME_SLOTS],
  };
  if (getSupabaseAdmin()) {
    // --- Supabase path: insert the doctor row (service role). ---
    try {
      await upsertDoctorToSupabase(doctor);
    } catch {
      return NextResponse.json({ error: "Could not save the doctor. Please try again." }, { status: 500 });
    }
  } else {
    // --- Local path (unchanged). ---
    const overrides = await readDoctorOverrides();
    overrides.push(doctor as DoctorOverride);
    try {
      await writeDoctorOverrides(overrides);
    } catch {
      return NextResponse.json({ error: "Could not save the doctor. Please try again." }, { status: 500 });
    }
  }
  revalidateDoctorPages(slug, spec.slug);
  return NextResponse.json({ ok: true, doctor }, { status: 201 });
}
