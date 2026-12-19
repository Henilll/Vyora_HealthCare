"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { formatIndianNumber } from "@/lib/dates";
import { EmptyState, SampleBadge, SkeletonTable } from "@/components/admin/ui";
import { SAMPLE_REVENUE_MONTHS } from "@/lib/admin-data";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";

export default function BillingAdmin({ appointments, enquiries, doctors }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[];
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const shellProps = {
    active: "billing" as const,
    title: "Billing",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Billing" }],
    appointments, enquiries, doctors,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  const max = Math.max(1, ...SAMPLE_REVENUE_MONTHS.map((m) => m.amount));
  const inr = (n: number) => `₹${formatIndianNumber(n)}`;

  return (
    <AdminShell {...shellProps}>
      <EmptyState
        title="Billing not connected"
        body="There is no billing system connected to this demo hospital — no invoices, no payments and no real revenue data exist. The chart below is sample figures only, shown to illustrate the layout."
      />

      <section aria-labelledby="sample-revenue-heading" className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="sample-revenue-heading" className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">Monthly revenue — sample</h2>
          <SampleBadge />
        </div>
        <p className="mt-2 text-sm text-muted">
          Sample figures — billing is not connected. No invoices exist.
        </p>
        <div className="mt-5 flex items-end gap-2 sm:gap-3" role="img" aria-label={`Sample monthly revenue bar chart: ${SAMPLE_REVENUE_MONTHS.map((m) => `${m.label}: ${inr(m.amount)}`).join(", ")}.`}>
          {SAMPLE_REVENUE_MONTHS.map((m) => (
            <div key={m.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className="text-xs font-bold text-navy dark:text-[var(--admin-text)] sm:text-sm">{inr(m.amount)}</span>
              <div
                className="w-full max-w-14 rounded-t-lg bg-coral"
                style={{ height: Math.max(12, Math.round((m.amount / max) * 160)) }}
              />
              <span className="text-xs font-semibold text-muted">{m.label}</span>
            </div>
          ))}
        </div>
        <table className="sr-only">
          <caption>Sample monthly revenue figures</caption>
          <thead><tr><th scope="col">Month</th><th scope="col">Sample revenue</th></tr></thead>
          <tbody>
            {SAMPLE_REVENUE_MONTHS.map((m) => (
              <tr key={m.label}><th scope="row">{m.label}</th><td>{inr(m.amount)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </AdminShell>
  );
}
