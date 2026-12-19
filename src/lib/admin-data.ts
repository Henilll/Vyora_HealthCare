import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";
import { formatShortDay } from "@/lib/dates";

/** Shared admin-only derivations. All values come from real props — nothing invented. */

export type Patient = {
  id: string; // phone is the stable key in this demo (no patient table exists)
  name: string;
  phone: string;
  email?: string;
  appointmentCount: number;
  firstSeen: string;
  lastSeen: string;
  lastDoctor: string;
  lastSpeciality: string;
};

export function patientsFromAppointments(appointments: Appointment[]): Patient[] {
  const map = new Map<string, Patient>();
  for (const a of [...appointments].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
    const existing = map.get(a.phone);
    if (!existing) {
      map.set(a.phone, {
        id: a.phone, name: a.patientName, phone: a.phone, email: a.email,
        appointmentCount: 1, firstSeen: a.createdAt, lastSeen: a.createdAt,
        lastDoctor: a.doctorName, lastSpeciality: a.speciality,
      });
    } else {
      existing.appointmentCount += 1;
      existing.lastSeen = a.createdAt;
      existing.lastDoctor = a.doctorName;
      existing.lastSpeciality = a.speciality;
      if (!existing.email && a.email) existing.email = a.email;
    }
  }
  return [...map.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function localISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Counts per day for the last `days` days, oldest first. Keys are ISO dates. */
export function dailyCounts(appointments: Appointment[], days: number, end = new Date()): { key: string; label: string; count: number }[] {
  const out: { key: string; label: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(d.getDate() - i);
    const key = localISO(d);
    out.push({
      key,
      label: formatShortDay(d),
      count: appointments.filter((a) => a.date === key).length,
    });
  }
  return out;
}

/** Trend vs the previous equal-length period, from real data. Returns null when there is nothing to compare. */
export function trendVsPrevious(appointments: Appointment[], days: number, end = new Date()): { current: number; previous: number; pct: number | null } {
  const current = dailyCounts(appointments, days, end).reduce((s, d) => s + d.count, 0);
  const prevEnd = new Date(end);
  prevEnd.setDate(prevEnd.getDate() - days);
  const previous = dailyCounts(appointments, days, prevEnd).reduce((s, d) => s + d.count, 0);
  if (previous === 0) return { current, previous, pct: null };
  return { current, previous, pct: Math.round(((current - previous) / previous) * 100) };
}

export function appointmentsByDepartment(appointments: Appointment[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const a of appointments) map.set(a.speciality, (map.get(a.speciality) ?? 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

export function topDoctors(appointments: Appointment[], doctors: Doctor[]): { doctor: Doctor; count: number }[] {
  const map = new Map<string, number>();
  for (const a of appointments) map.set(a.doctorSlug, (map.get(a.doctorSlug) ?? 0) + 1);
  return doctors
    .map((doctor) => ({ doctor, count: map.get(doctor.slug) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.doctor.name.localeCompare(b.doctor.name));
}

export function recentActivity(appointments: Appointment[], enquiries: Enquiry[]): { id: string; kind: "appointment" | "enquiry"; text: string; at: string }[] {
  const items: { id: string; kind: "appointment" | "enquiry"; text: string; at: string }[] = [
    ...appointments.map((a) => ({
      id: `appt-${a.id}`, kind: "appointment" as const,
      text: `${a.patientName} — ${a.doctorName} (${a.speciality}), ${a.date} ${a.slot} · ${a.status}`,
      at: a.createdAt,
    })),
    ...enquiries.map((e) => ({
      id: `enq-${e.id}`, kind: "enquiry" as const,
      text: `Enquiry from ${e.name} (${e.kind})`,
      at: e.createdAt,
    })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
}

export function initials(name: string): string {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

export function toCsv(rows: Record<string, string | number | undefined>[], columns: { key: string; label: string }[]): string {
  const esc = (v: string | number | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = columns.map((c) => esc(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => esc(r[c.key])).join(",")).join("\n");
  return [head, body].filter(Boolean).join("\n");
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * SAMPLE revenue figures — illustrative only, for the chart shape. There is NO billing
 * data in this project (consultation fee is "on enquiry", no amounts, no billing table),
 * so these numbers must always be shown with the "Sample data" badge, never as real revenue.
 */
export const SAMPLE_REVENUE_MONTHS = [
  { label: "Jul", amount: 184000 }, { label: "Aug", amount: 212000 }, { label: "Sep", amount: 198000 },
  { label: "Oct", amount: 241000 }, { label: "Nov", amount: 227000 }, { label: "Dec", amount: 265000 },
];
