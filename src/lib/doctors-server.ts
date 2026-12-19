import { doctors as staticDoctors, specialities, specialityBySlug, type Doctor } from "./data";
import { readDoctorOverrides } from "./store";
import { getSupabaseAdmin } from "./supabase";

/** A row of public.doctors. New columns come from migration-003. */
export type DoctorRow = {
  slug: string; name: string | null; speciality: string | null; speciality_slug: string | null;
  qualifications: string | null; experience_years: number | null; image: string | null;
  languages: string[] | null; bio: string | null; expertise: string[] | null;
  available: boolean | null; available_days: string[] | null; slots: string[] | null;
  fee: string | null;
};

const nonEmpty = (v: string | null | undefined): v is string => typeof v === "string" && v.trim().length > 0;
const nonEmptyArr = (v: string[] | null | undefined): v is string[] => Array.isArray(v) && v.length > 0;

/** A Supabase row becomes a full Doctor. Used for rows with no static seed. */
export function rowToDoctor(r: DoctorRow): Doctor {
  return {
    slug: r.slug,
    name: r.name ?? r.slug,
    speciality: r.speciality ?? "",
    specialitySlug: r.speciality_slug ?? "",
    qualifications: r.qualifications ?? "",
    experienceYears: r.experience_years ?? 0,
    image: r.image ?? "",
    languages: r.languages ?? [],
    bio: r.bio ?? "",
    expertise: r.expertise ?? [],
    consultationFee: nonEmpty(r.fee) ? r.fee : "Consultation fee on enquiry",
    availableDays: nonEmptyArr(r.available_days) ? daysToString(r.available_days) : "",
    slots: nonEmptyArr(r.slots) ? r.slots : undefined,
  };
}

/**
 * Overlay one Supabase row onto its static seed record. A Supabase field
 * wins only when it is actually set (non-null, non-empty string, non-empty
 * array) — so a freshly seeded row (empty available_days/slots, null fee)
 * never wipes the static seed's values.
 */
export function overlayDoctor(base: Doctor, row: DoctorRow | undefined): Doctor {
  if (!row) return base;
  const next: Doctor = { ...base };
  if (nonEmpty(row.name)) next.name = row.name;
  if (nonEmpty(row.speciality)) next.speciality = row.speciality;
  if (nonEmpty(row.speciality_slug)) next.specialitySlug = row.speciality_slug;
  if (nonEmpty(row.qualifications)) next.qualifications = row.qualifications;
  if (row.experience_years !== null && row.experience_years !== undefined) next.experienceYears = row.experience_years;
  if (nonEmpty(row.image)) next.image = row.image;
  if (nonEmptyArr(row.languages)) next.languages = row.languages;
  if (nonEmpty(row.bio)) next.bio = row.bio;
  if (nonEmptyArr(row.expertise)) next.expertise = row.expertise;
  if (nonEmpty(row.fee)) next.consultationFee = row.fee;
  if (nonEmptyArr(row.available_days)) next.availableDays = daysToString(row.available_days);
  if (nonEmptyArr(row.slots)) next.slots = row.slots;
  return next;
}

/** Map a full Doctor record to a public.doctors row for upsert. */
export function doctorToRow(d: Doctor, available?: boolean) {
  return {
    slug: d.slug,
    name: d.name,
    speciality: d.speciality,
    speciality_slug: d.specialitySlug,
    qualifications: d.qualifications,
    experience_years: d.experienceYears,
    image: d.image || null,
    languages: d.languages ?? [],
    bio: d.bio ?? "",
    expertise: d.expertise ?? [],
    available_days: stringToDays(d.availableDays ?? ""),
    slots: d.slots ?? [],
    fee: d.consultationFee || null,
    ...(available !== undefined ? { available } : {}),
  };
}

/**
 * Upsert one doctor row in Supabase. Throws on failure. Columns omitted
 * from the payload (notably `available` when not passed) keep their existing
 * values on conflict, so an edit never resets the availability toggle.
 */
export async function upsertDoctorToSupabase(d: Doctor, available?: boolean): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) throw new Error("Supabase is not configured.");
  const { error } = await sb.from("doctors").upsert(doctorToRow(d, available), { onConflict: "slug" });
  if (error) throw new Error(`Supabase doctor save failed: ${error.message}`);
}

/**
 * Merged doctor list — the single source of truth for every server component
 * and API route that reads doctors.
 *
 * - Static seed list lives in src/lib/data.ts (never deleted).
 * - When Supabase is configured, public.doctors rows overlay the seed by
 *   slug (non-empty fields win) and Supabase-only rows are appended.
 * - When it is not configured, admin edits/creates live in data/doctors.json
 *   as full Doctor records (unchanged local path).
 * - Public pages are revalidated from the admin doctors API after each save,
 *   so an edit shows on the public site without a rebuild.
 */
export async function getDoctors(): Promise<Doctor[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      const { data, error } = await sb.from("doctors").select("*");
      if (error) throw new Error(error.message);
      const rows = (data ?? []) as DoctorRow[];
      const bySlug = new Map(rows.map((r) => [r.slug, r]));
      const merged = staticDoctors.map((d) => overlayDoctor(d, bySlug.get(d.slug)));
      const extra = rows
        .filter((r) => !staticDoctors.some((s) => s.slug === r.slug))
        .map((r) => rowToDoctor(r));
      return [...merged, ...extra];
    } catch (e) {
      // READ fallback only: a Supabase read failure (wrong key, missing
      // grants, unreachable project) must never fail the build or the
      // public pages — show the seed doctors and warn loudly instead.
      // Writes (admin doctor save) still fail loudly; see the API routes.
      console.warn(
        `Supabase doctors read failed, falling back to seed data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }
  const overrides = await readDoctorOverrides();
  const bySlug = new Map(overrides.map((d) => [d.slug, d]));
  const merged = staticDoctors.map((d) => bySlug.get(d.slug) ?? d);
  const extra = overrides.filter((d) => !staticDoctors.some((s) => s.slug === d.slug));
  return [...merged, ...extra];
}

export async function getDoctorBySlug(slug: string): Promise<Doctor | undefined> {
  return (await getDoctors()).find((d) => d.slug === slug);
}

/**
 * Doctors for a speciality. Matches by specialitySlug OR by the speciality's
 * static doctorSlugs, so admin-created doctors (not in the static list) still
 * appear on the speciality page and in department counts.
 */
export async function getDoctorsForSpeciality(slug: string): Promise<Doctor[]> {
  const spec = specialityBySlug(slug);
  if (!spec) return [];
  const all = await getDoctors();
  return all.filter((d) => d.specialitySlug === slug || spec.doctorSlugs.includes(d.slug));
}

export async function getSpecialitiesForDoctor(doctorSlug: string) {
  const doctor = await getDoctorBySlug(doctorSlug);
  return specialities.filter(
    (s) => s.doctorSlugs.includes(doctorSlug) || (doctor !== undefined && doctor.specialitySlug === s.slug),
  );
}

export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "doctor";
}

/** Booking is never offered on Sundays, so only Mon–Sat are editable. */
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export function daysToString(days: string[]): string {
  const ordered = WEEKDAYS.filter((d) => days.includes(d));
  if (ordered.length === WEEKDAYS.length) return "Mon–Sat";
  return ordered.join(", ");
}

export function stringToDays(value: string): string[] {
  if (value.trim() === "Mon–Sat") return [...WEEKDAYS];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => (WEEKDAYS as readonly string[]).includes(s));
}
