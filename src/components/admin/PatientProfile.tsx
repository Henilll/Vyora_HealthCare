"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { formatDayMonthYear } from "@/lib/dates";
import { AdminBadge, AdminTabs, EmptyState, SkeletonTable } from "@/components/admin/ui";
import { initials, type Patient } from "@/lib/admin-data";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatDayMonthYear(d);
}

export default function PatientProfile({ patient, appointments, allAppointments, enquiries, doctors }: {
  patient: Patient;
  appointments: Appointment[]; // this patient's appointments, newest first
  allAppointments: Appointment[];
  enquiries: Enquiry[];
  doctors: Doctor[];
}) {
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState("overview");
  useEffect(() => { setMounted(true); }, []);

  const shellProps = {
    active: "patients" as const,
    title: patient.name,
    crumbs: [
      { label: "Admin", href: "/admin" },
      { label: "Patients", href: "/admin/patients" },
      { label: patient.name },
    ],
    appointments: allAppointments, enquiries, doctors,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "appointments", label: `Appointments (${appointments.length})` },
    { id: "reports", label: "Reports" },
    { id: "billing", label: "Billing" },
  ];

  return (
    <AdminShell {...shellProps}>
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-lg font-extrabold text-white dark:bg-coral" aria-hidden>
          {initials(patient.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-heading text-xl font-extrabold text-navy dark:text-[var(--admin-text)]">{patient.name}</p>
          <p className="text-sm text-muted">{patient.phone}{patient.email ? ` · ${patient.email}` : ""}</p>
          <p className="mt-1 text-sm text-muted">
            {patient.appointmentCount} appointment{patient.appointmentCount === 1 ? "" : "s"} · first seen {fmtDate(patient.firstSeen)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <AdminTabs tabs={tabs} active={tab} onChange={setTab} />
      </div>

      <div className="mt-5">
        {tab === "overview" && (
          <div className="rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
            <h2 className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">Patient details</h2>
            <p className="mt-1 text-xs text-muted">All details below come from this patient&apos;s appointment requests.</p>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {([
                ["Name", patient.name],
                ["Phone", patient.phone],
                ["Email", patient.email ?? "Not provided"],
                ["Total appointments", String(patient.appointmentCount)],
                ["First seen", fmtDate(patient.firstSeen)],
                ["Last seen", fmtDate(patient.lastSeen)],
                ["Last doctor", patient.lastDoctor],
                ["Last department", patient.lastSpeciality],
              ] as const).map(([label, value]) => (
                <div key={label} className="border-b border-line pb-2 dark:border-[var(--admin-border)]">
                  <dt className="font-semibold text-muted">{label}</dt>
                  <dd className="mt-0.5 break-words font-semibold text-navy dark:text-[var(--admin-text)]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {tab === "appointments" && (
          appointments.length === 0 ? (
            <EmptyState title="No appointments" body="This patient has no appointment requests." />
          ) : (
            <ul className="space-y-3">
              {appointments.map((a) => (
                <li key={a.id} className="rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-navy dark:text-[var(--admin-text)]">{a.reference} · {a.doctorName}</p>
                      <p className="mt-0.5 text-sm text-muted">{a.speciality} · {fmtDate(a.date)} · {a.slot}</p>
                    </div>
                    <AdminBadge tone={a.status}>{a.status}</AdminBadge>
                  </div>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === "reports" && (
          <EmptyState title="No reports uploaded in this demo" body="There is no report-upload feature in this demo, so no reports exist for this patient." />
        )}

        {tab === "billing" && (
          <EmptyState title="Billing not connected — sample" body="Billing is not connected, so no bills or invoices exist for this patient. No amounts are shown." />
        )}
      </div>
    </AdminShell>
  );
}
