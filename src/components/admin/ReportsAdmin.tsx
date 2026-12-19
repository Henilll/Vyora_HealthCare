"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Download, FileText } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import {
  AdminBadge, AdminButton, SkeletonTable, ToastStack, useToasts,
} from "@/components/admin/ui";
import { downloadText, toCsv } from "@/lib/admin-data";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";

const APPT_COLUMNS = [
  { key: "reference", label: "Reference" },
  { key: "patient", label: "Patient" },
  { key: "phone", label: "Phone" },
  { key: "doctor", label: "Doctor" },
  { key: "speciality", label: "Department" },
  { key: "date", label: "Date" },
  { key: "slot", label: "Slot" },
  { key: "status", label: "Status" },
];

export default function ReportsAdmin({ appointments, enquiries, doctors }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[];
}) {
  const { toasts, showToast, dismissToast } = useToasts();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  function exportAppointmentsCsv() {
    downloadText(
      "appointments.csv",
      toCsv(
        appointments.map((a) => ({
          reference: a.reference, patient: a.patientName, phone: a.phone,
          doctor: a.doctorName, speciality: a.speciality, date: a.date, slot: a.slot, status: a.status,
        })),
        APPT_COLUMNS,
      ),
    );
    showToast(`Exported ${appointments.length} appointment${appointments.length === 1 ? "" : "s"} to CSV.`);
  }

  const shellProps = {
    active: "reports" as const,
    title: "Reports",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Reports" }],
    appointments, enquiries, doctors,
    primaryAction: (
      <AdminButton variant="secondary" onClick={exportAppointmentsCsv}>
        <Download className="h-4 w-4" aria-hidden /> Export CSV
      </AdminButton>
    ),
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  const reportTypes: { name: string; description: string; available: boolean }[] = [
    { name: "Appointments export (CSV)", description: `All ${appointments.length} appointment requests, with reference, patient, phone, doctor, department, date, slot and status.`, available: true },
    { name: "Invoices (CSV)", description: "Billing is not connected, so no invoices exist to export.", available: false },
    { name: "Revenue report", description: "Billing is not connected, so there is no real revenue to report. Only sample figures exist on the Billing page.", available: false },
    { name: "Patient list export (CSV)", description: "Not built yet — the patient list on the Patients page is the current way to review patients.", available: false },
    { name: "Doctor performance report", description: "Not built yet — appointment counts per doctor are visible on the Dashboard.", available: false },
  ];

  return (
    <AdminShell {...shellProps}>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <p className="text-sm text-muted">
        Only the reports listed as available below can be generated. Anything else is honestly marked as not available yet —
        no report is faked from sample data.
      </p>
      <ul className="mt-5 space-y-3">
        {reportTypes.map((r) => (
          <li key={r.name} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coral-light text-coral-dark" aria-hidden>
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-navy dark:text-[var(--admin-text)]">{r.name}</p>
                <p className="mt-0.5 text-sm text-muted">{r.description}</p>
              </div>
            </div>
            {r.available ? (
              <span className="flex items-center gap-2">
                <AdminBadge tone="success"><CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden /> Available</AdminBadge>
                <AdminButton variant="primary" onClick={exportAppointmentsCsv}>
                  <Download className="h-4 w-4" aria-hidden /> Download CSV
                </AdminButton>
              </span>
            ) : (
              <AdminBadge tone="neutral">Not available yet</AdminBadge>
            )}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
