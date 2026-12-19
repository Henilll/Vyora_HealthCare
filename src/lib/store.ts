import { promises as fs } from "fs";
import path from "path";
import { getSupabaseAdmin } from "./supabase";
export type AppointmentStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";
export type Appointment = { id: string; reference: string; speciality: string; doctorSlug: string; doctorName: string; date: string; slot: string; patientName: string; phone: string; email?: string; status: AppointmentStatus; createdAt: string };
export type Enquiry = { id: string; kind: string; name: string; phone: string; email?: string; message: string; createdAt: string };
export type Availability = Record<string, boolean>;
const dataDir = path.join(process.cwd(), "data");
async function readJson<T>(file: string, fallback: T): Promise<T> {
  try { return JSON.parse(await fs.readFile(path.join(dataDir, file), "utf8")) as T; } catch { return fallback; }
}
async function writeJson(file: string, value: unknown) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(path.join(dataDir, file), JSON.stringify(value, null, 2));
}

/**
 * Reads are Supabase-first when the service-role key is configured
 * (production on Vercel, where the filesystem is read-only). A Supabase
 * read failure FALLS BACK to the local JSON files (with a loud warning) —
 * a wrong key or missing grant must never fail the build (e.g. the
 * /sitemap.xml prerender) or take the public pages down. Writes are the
 * opposite: they stay strict and fail loudly (see the API routes) — a
 * booking must never silently vanish. When Supabase is not configured,
 * the local JSON files are used exactly as before.
 */
type AppointmentRow = {
  id: string; reference: string; speciality: string | null; doctor_slug: string;
  doctor_name: string; date: string; slot: string; patient_name: string;
  phone: string; email: string | null; status: AppointmentStatus; created_at: string;
};
type EnquiryRow = {
  id: string; kind: string; name: string; phone: string; email: string | null;
  message: string; created_at: string;
};

function mapAppointmentRow(r: AppointmentRow): Appointment {
  return {
    id: String(r.id), reference: r.reference, speciality: r.speciality ?? "",
    doctorSlug: r.doctor_slug, doctorName: r.doctor_name, date: r.date, slot: r.slot,
    patientName: r.patient_name, phone: r.phone,
    email: r.email ?? undefined, status: r.status, createdAt: r.created_at,
  };
}
function mapEnquiryRow(r: EnquiryRow): Enquiry {
  return {
    id: String(r.id), kind: r.kind, name: r.name, phone: r.phone,
    email: r.email ?? undefined, message: r.message, createdAt: r.created_at,
  };
}

export async function readAppointments(): Promise<Appointment[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      const { data, error } = await sb
        .from("appointments")
        .select("id, reference, speciality, doctor_slug, doctor_name, date, slot, patient_name, phone, email, status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return ((data ?? []) as AppointmentRow[]).map(mapAppointmentRow);
    } catch (e) {
      console.warn(
        `Supabase appointments read failed, falling back to local data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }
  return readJson<Appointment[]>("appointments.json", []);
}
/** Local JSON write. THROWS on failure — callers decide how to report it.
    In Supabase mode the routes treat this as a best-effort mirror only. */
export const writeAppointments = (v: Appointment[]) => writeJson("appointments.json", v);
export async function readEnquiries(): Promise<Enquiry[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      const { data, error } = await sb
        .from("enquiries")
        .select("id, kind, name, phone, email, message, created_at")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return ((data ?? []) as EnquiryRow[]).map(mapEnquiryRow);
    } catch (e) {
      console.warn(
        `Supabase enquiries read failed, falling back to local data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }
  return readJson<Enquiry[]>("enquiries.json", []);
}
export const writeEnquiries = (v: Enquiry[]) => writeJson("enquiries.json", v);
export async function readAvailability(): Promise<Availability> {
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      // Availability lives on the doctors table (available boolean).
      const { data, error } = await sb.from("doctors").select("slug, available");
      if (error) throw new Error(error.message);
      const out: Availability = {};
      for (const r of (data ?? []) as { slug: string; available: boolean | null }[]) {
        out[r.slug] = r.available !== false;
      }
      return out;
    } catch (e) {
      console.warn(
        `Supabase availability read failed, falling back to local data: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  }
  return readJson<Availability>("doctor-availability.json", {});
}
export const writeAvailability = (v: Availability) => writeJson("doctor-availability.json", v);
export type DoctorOverride = import("./data").Doctor;
export const readDoctorOverrides = () => readJson<DoctorOverride[]>("doctors.json", []);
export const writeDoctorOverrides = (v: DoctorOverride[]) => writeJson("doctors.json", v);
export type HospitalSettingsOverrides = Partial<import("./settings").HospitalSettings>;
/* Hospital settings overrides (Admin → Settings). Absent file = defaults from config. */
export const readHospitalSettings = () => readJson<HospitalSettingsOverrides>("settings.json", {});
export const writeHospitalSettings = (v: HospitalSettingsOverrides) => writeJson("settings.json", v);
export async function deleteHospitalSettings() {
  try { await fs.unlink(path.join(dataDir, "settings.json")); } catch { /* already absent */ }
}
