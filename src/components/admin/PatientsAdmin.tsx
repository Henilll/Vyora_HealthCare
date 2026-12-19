"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, Table2 } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { formatDayMonthYear } from "@/lib/dates";
import {
  AdminButton, AdminInput, EmptyState, SkeletonTable,
} from "@/components/admin/ui";
import { initials, patientsFromAppointments, type Patient } from "@/lib/admin-data";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatDayMonthYear(d);
}

function PatientAvatar({ patient, size = "md" }: { patient: Patient; size?: "md" | "lg" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-navy font-heading font-extrabold text-white dark:bg-coral ${size === "lg" ? "h-12 w-12 text-sm" : "h-10 w-10 text-xs"}`}
      aria-hidden
    >
      {initials(patient.name)}
    </span>
  );
}

export default function PatientsAdmin({ appointments, enquiries, doctors }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[];
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"cards" | "table">("cards");

  const patients = useMemo(() => patientsFromAppointments(appointments), [appointments]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => [p.name, p.phone].some((v) => v.toLowerCase().includes(q)));
  }, [patients, search]);

  const shellProps = {
    active: "patients" as const,
    title: "Patients",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Patients" }],
    appointments, enquiries, doctors,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  const profileHref = (p: Patient) => `/admin/patients/${encodeURIComponent(p.phone)}`;

  return (
    <AdminShell {...shellProps}>
      <p className="text-sm text-muted">
        Patients are derived from appointment requests — there is no separate patient table. Select a patient to see their full history.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="patient-search" className="sr-only">Search patients by name or phone</label>
          <AdminInput id="patient-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or phone…" />
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-mist p-1 dark:bg-[var(--admin-surface-2)]" role="group" aria-label="View">
          <button type="button" onClick={() => setView("cards")} aria-pressed={view === "cards"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "cards" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
            <LayoutGrid className="h-4 w-4" aria-hidden /> Cards
          </button>
          <button type="button" onClick={() => setView("table")} aria-pressed={view === "table"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "table" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
            <Table2 className="h-4 w-4" aria-hidden /> Table
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">{filtered.length} of {patients.length} patients shown</p>

      {patients.length === 0 ? (
        <div className="mt-3">
          <EmptyState title="No patients yet" body="Patients appear here once an appointment request is submitted from the Book Appointment page." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="No patients match your search"
            body="Try a different name or phone number."
            action={<AdminButton variant="secondary" onClick={() => setSearch("")}>Clear search</AdminButton>}
          />
        </div>
      ) : view === "cards" ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <li key={p.phone}>
              <Link
                href={profileHref(p)}
                className="block rounded-2xl border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]"
              >
                <span className="flex items-center gap-3">
                  <PatientAvatar patient={p} size="lg" />
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-navy dark:text-[var(--admin-text)]">{p.name}</span>
                    <span className="block text-sm text-muted">{p.phone}</span>
                  </span>
                </span>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-semibold text-muted">Appointments</dt><dd>{p.appointmentCount}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-semibold text-muted">Last seen</dt><dd>{fmtDate(p.lastSeen)}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-semibold text-muted">Last doctor</dt><dd className="min-w-0 truncate">{p.lastDoctor} · {p.lastSpeciality}</dd></div>
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 overflow-auto rounded-2xl border border-line bg-white shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]" style={{ maxHeight: 640 }}>
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-mist dark:bg-[var(--admin-surface-2)]">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Patient</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Phone</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Appointments</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">First seen</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Last seen</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Last doctor</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.phone} className="border-t border-line hover:bg-mist/60 dark:border-[var(--admin-border)] dark:hover:bg-[var(--admin-surface-2)]">
                  <td className="px-4 py-3">
                    <Link href={profileHref(p)} className="flex items-center gap-3 font-bold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-[var(--admin-text)]">
                      <PatientAvatar patient={p} />
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{p.phone}</td>
                  <td className="px-4 py-3">{p.appointmentCount}</td>
                  <td className="px-4 py-3">{fmtDate(p.firstSeen)}</td>
                  <td className="px-4 py-3">{fmtDate(p.lastSeen)}</td>
                  <td className="px-4 py-3">{p.lastDoctor} · {p.lastSpeciality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
