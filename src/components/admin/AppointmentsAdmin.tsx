"use client";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Download, MoreHorizontal, Table2 } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { MONTHS_LONG, formatDateTime, formatDayMonthYear } from "@/lib/dates";
import {
  AdminBadge, AdminButton, AdminDrawer, AdminInput, AdminModal, AdminSelect,
  EmptyState, SkeletonTable, ToastStack, useToasts,
} from "@/components/admin/ui";
import { downloadText, initials, toCsv } from "@/lib/admin-data";
import type { Appointment, AppointmentStatus, Enquiry } from "@/lib/store";
import type { Doctor, Speciality } from "@/lib/data";

const statuses: AppointmentStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];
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

function apptToRow(a: Appointment) {
  return {
    reference: a.reference, patient: a.patientName, phone: a.phone,
    doctor: a.doctorName, speciality: a.speciality, date: a.date, slot: a.slot, status: a.status,
  };
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatDayMonthYear(d);
}

function fmtDateTime(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : formatDateTime(d);
}

export default function AppointmentsAdmin({ appointments, enquiries, doctors, specialities }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[]; specialities: Speciality[];
}) {
  const { toasts, showToast, dismissToast } = useToasts();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [sortNewest, setSortNewest] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [view, setView] = useState<"table" | "calendar">("table");
  const [selected, setSelected] = useState<string[]>([]);
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<{ id: string; reference: string } | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState<AppointmentStatus | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [dayFilter, setDayFilter] = useState<string | null>(null);

  async function patchStatus(id: string, status: AppointmentStatus): Promise<boolean> {
    const res = await fetch("/api/admin/appointments", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }),
    });
    return res.ok;
  }

  async function changeStatus(id: string, status: AppointmentStatus) {
    const ok = await patchStatus(id, status);
    if (ok) {
      showToast(`Appointment updated to ${status}.`);
      window.location.reload();
    } else {
      showToast("Could not update — please try again.", "error");
    }
  }

  function requestStatusChange(a: Appointment, status: AppointmentStatus) {
    setOpenMenuId(null);
    if (status === a.status) return;
    if (status === "Cancelled") {
      setPendingCancel({ id: a.id, reference: a.reference });
      return;
    }
    void changeStatus(a.id, status);
  }

  async function runBulk(status: AppointmentStatus) {
    setBulkConfirm(null);
    if (selected.length === 0) return;
    setBulkBusy(true);
    const results = await Promise.all(selected.map((id) => patchStatus(id, status)));
    const okCount = results.filter(Boolean).length;
    setBulkBusy(false);
    if (okCount === selected.length) {
      showToast(`${okCount} appointment${okCount === 1 ? "" : "s"} marked ${status}.`);
      window.location.reload();
    } else if (okCount > 0) {
      showToast(`${okCount} of ${selected.length} updated to ${status}; ${selected.length - okCount} failed.`, "error");
      window.location.reload();
    } else {
      showToast("Could not update — please try again.", "error");
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = appointments.filter((a) => {
      const matchesSearch = !q || [a.patientName, a.reference, a.doctorName].some((v) => v.toLowerCase().includes(q));
      const matchesStatus = statusFilter === "All" || a.status === statusFilter;
      const matchesFrom = !dateFrom || a.date >= dateFrom;
      const matchesTo = !dateTo || a.date <= dateTo;
      const matchesDoctor = doctorFilter === "All" || a.doctorSlug === doctorFilter;
      const matchesDept = deptFilter === "All" || a.speciality === deptFilter;
      const matchesDay = !dayFilter || a.date === dayFilter;
      return matchesSearch && matchesStatus && matchesFrom && matchesTo && matchesDoctor && matchesDept && matchesDay;
    });
    return [...list].sort((x, y) => {
      const dx = Date.parse(x.date) || 0;
      const dy = Date.parse(y.date) || 0;
      return sortNewest ? dy - dx || y.createdAt.localeCompare(x.createdAt) : dx - dy || x.createdAt.localeCompare(y.createdAt);
    });
  }, [appointments, search, statusFilter, dateFrom, dateTo, doctorFilter, deptFilter, dayFilter, sortNewest]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const filtersActive = search.trim() !== "" || statusFilter !== "All" || dateFrom !== "" || dateTo !== "" || doctorFilter !== "All" || deptFilter !== "All" || dayFilter !== null;

  function clearFilters() {
    setSearch(""); setStatusFilter("All"); setDateFrom(""); setDateTo("");
    setDoctorFilter("All"); setDeptFilter("All"); setDayFilter(null); setPage(1);
  }

  function exportCsv() {
    downloadText("appointments.csv", toCsv(filtered.map(apptToRow), APPT_COLUMNS));
    showToast(`Exported ${filtered.length} appointment${filtered.length === 1 ? "" : "s"} to CSV.`);
  }

  // Calendar month grid from the same appointments prop.
  const calDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1);
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const lead = first.getDay(); // Sunday-first grid
    const cells: (string | null)[] = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return cells;
  }, [calYear, calMonth]);
  const countsByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of appointments) map.set(a.date, (map.get(a.date) ?? 0) + 1);
    return map;
  }, [appointments]);
  const calLabel = `${MONTHS_LONG[calMonth]} ${calYear}`;
  function shiftMonth(delta: number) {
    const d = new Date(calYear, calMonth + delta, 1);
    setCalYear(d.getFullYear());
    setCalMonth(d.getMonth());
  }

  const allPageSelected = pageItems.length > 0 && pageItems.every((a) => selected.includes(a.id));
  function toggleSelect(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
  function toggleSelectAll() {
    setSelected((s) => {
      const pageIds = pageItems.map((a) => a.id);
      return allPageSelected ? s.filter((id) => !pageIds.includes(id)) : [...new Set([...s, ...pageIds])];
    });
  }

  const shellProps = {
    active: "appointments" as const,
    title: "Appointments",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Appointments" }],
    appointments, enquiries, doctors,
    primaryAction: <AdminButton variant="secondary" onClick={exportCsv}><Download className="h-4 w-4" aria-hidden /> Export CSV</AdminButton>,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={6} />
      </AdminShell>
    );
  }

  const statusSelect = (a: Appointment, variant: "table" | "card" | "drawer") => (
    <select
      id={`status-${a.id}-${variant}`}
      value={a.status}
      onChange={(e) => requestStatusChange(a, e.target.value as AppointmentStatus)}
      aria-label={`Status for ${a.reference}`}
      className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]"
    >
      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );

  const actionsMenu = (a: Appointment) => (
    <div className="relative">
      <AdminButton
        variant="ghost"
        className="px-2 py-1.5"
        aria-label={`Actions for ${a.reference}`}
        aria-expanded={openMenuId === a.id}
        onClick={() => setOpenMenuId(openMenuId === a.id ? null : a.id)}
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden />
      </AdminButton>
      {openMenuId === a.id && (
        <div role="menu" aria-label={`Actions for ${a.reference}`} className="absolute right-0 z-40 mt-1 w-52 rounded-xl border border-[var(--admin-border)] bg-white p-1.5 shadow-lift dark:bg-[var(--admin-surface)]">
          <button type="button" role="menuitem" onClick={() => { setOpenMenuId(null); setDetail(a); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
            View details
          </button>
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted">Change status</p>
          {statuses.filter((s) => s !== a.status).map((s) => (
            <button key={s} type="button" role="menuitem" onClick={() => requestStatusChange(a, s)} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
              Mark {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <AdminShell {...shellProps}>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {/* Filters */}
      <div className="rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor="appt-search" className="sr-only">Search appointments by patient, reference or doctor</label>
            <AdminInput id="appt-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search patient, reference, doctor…" />
          </div>
          <AdminSelect value={doctorFilter} onChange={(e) => { setDoctorFilter(e.target.value); setPage(1); }} aria-label="Filter by doctor">
            <option value="All">All doctors</option>
            {doctors.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
          </AdminSelect>
          <AdminSelect value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }} aria-label="Filter by department">
            <option value="All">All departments</option>
            {specialities.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}
          </AdminSelect>
          <label className="flex items-center gap-1.5 text-sm font-semibold text-muted">
            From
            <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} aria-label="From date" className="rounded-xl border border-line bg-white px-2 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" />
          </label>
          <label className="flex items-center gap-1.5 text-sm font-semibold text-muted">
            To
            <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} aria-label="To date" className="rounded-xl border border-line bg-white px-2 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" />
          </label>
          <div className="flex items-center gap-1 rounded-xl bg-mist p-1 dark:bg-[var(--admin-surface-2)]" role="group" aria-label="View">
            <button type="button" onClick={() => setView("table")} aria-pressed={view === "table"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "table" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
              <Table2 className="h-4 w-4" aria-hidden /> Table
            </button>
            <button type="button" onClick={() => setView("calendar")} aria-pressed={view === "calendar"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "calendar" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
              <CalendarDays className="h-4 w-4" aria-hidden /> Calendar
            </button>
          </div>
          <AdminButton variant="secondary" onClick={() => setSortNewest((v) => !v)}>
            {sortNewest ? "Newest first" : "Oldest first"}
          </AdminButton>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter appointments by status">
          {(["All", ...statuses] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setStatusFilter(s); setPage(1); }}
              aria-pressed={statusFilter === s}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${statusFilter === s ? "bg-navy text-white dark:bg-coral dark:text-white" : "border border-line bg-white text-navy hover:bg-mist dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]"}`}
            >
              {s}
            </button>
          ))}
          {dayFilter && (
            <button type="button" onClick={() => { setDayFilter(null); setPage(1); }} className="rounded-full bg-coral-light px-3.5 py-1.5 text-sm font-bold text-coral-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral">
              {fmtDate(dayFilter)} × clear
            </button>
          )}
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-muted underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Calendar view */}
      {view === "calendar" && (
        <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">{calLabel}</h2>
            <div className="flex gap-2">
              <AdminButton variant="secondary" className="px-3" onClick={() => shiftMonth(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" aria-hidden /></AdminButton>
              <AdminButton variant="secondary" onClick={() => { const n = new Date(); setCalYear(n.getFullYear()); setCalMonth(n.getMonth()); }}>Today</AdminButton>
              <AdminButton variant="secondary" className="px-3" onClick={() => shiftMonth(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" aria-hidden /></AdminButton>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted" aria-hidden>
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className="py-1">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`${calLabel} calendar`}>
            {calDays.map((iso, i) => {
              if (!iso) return <span key={`blank-${i}`} />;
              const count = countsByDay.get(iso) ?? 0;
              const dayNum = Number(iso.slice(-2));
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  aria-label={`${fmtDate(iso)}, ${count} appointment${count === 1 ? "" : "s"}`}
                  aria-pressed={dayFilter === iso}
                  onClick={() => { setDayFilter(dayFilter === iso ? null : iso); setPage(1); }}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-lg px-1 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${dayFilter === iso ? "bg-navy text-white dark:bg-coral" : "hover:bg-mist dark:hover:bg-[var(--admin-surface-2)]"}`}
                >
                  <span>{dayNum}</span>
                  {count > 0 && (
                    <span className="mt-0.5 flex items-center gap-0.5" aria-hidden>
                      {Array.from({ length: Math.min(count, 3) }).map((_, k) => (
                        <span key={k} className={`h-1.5 w-1.5 rounded-full ${dayFilter === iso ? "bg-white" : "bg-coral"}`} />
                      ))}
                      {count > 3 && <span className={`text-[10px] font-bold ${dayFilter === iso ? "text-white" : "text-coral-dark"}`}>+{count - 3}</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted">Click a day to filter the list below. Dots show how many appointments fall on that day.</p>
        </div>
      )}

      {/* Bulk bar */}
      {selected.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-navy/20 bg-navy px-4 py-3 text-sm font-semibold text-white dark:bg-coral dark:border-coral" role="status">
          <span>{selected.length} selected</span>
          <span className="flex flex-wrap gap-2">
            <button type="button" disabled={bulkBusy} onClick={() => setBulkConfirm("Confirmed")} className="rounded-lg bg-white/15 px-3 py-1.5 font-bold hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50">Mark Confirmed</button>
            <button type="button" disabled={bulkBusy} onClick={() => setBulkConfirm("Completed")} className="rounded-lg bg-white/15 px-3 py-1.5 font-bold hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50">Mark Completed</button>
            <button type="button" disabled={bulkBusy} onClick={() => setBulkConfirm("Cancelled")} className="rounded-lg bg-danger px-3 py-1.5 font-bold hover:bg-danger-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50">Cancel</button>
          </span>
          <button type="button" onClick={() => setSelected([])} className="ml-auto underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Clear selection</button>
        </div>
      )}

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {appointments.length === 0 ? "No appointment requests yet." : `${filtered.length} of ${appointments.length} shown`}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title={appointments.length === 0 ? "No appointments yet" : "No appointments match your filters"}
            body={appointments.length === 0 ? "Requests submitted from the Book Appointment page appear here." : "Try a different patient name, reference, doctor, department, date or status."}
            action={filtersActive ? <AdminButton variant="secondary" onClick={clearFilters}>Clear filters</AdminButton> : undefined}
          />
        </div>
      ) : (
        <>
          {/* Table — md and up */}
          <div className="mt-3 hidden overflow-auto rounded-2xl border border-line bg-white shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] md:block" style={{ maxHeight: 640 }}>
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-mist dark:bg-[var(--admin-surface-2)]">
                <tr>
                  <th scope="col" className="w-10 px-3 py-3">
                    <input type="checkbox" checked={allPageSelected} onChange={toggleSelectAll} aria-label="Select all appointments on this page" className="h-4 w-4 accent-coral" />
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Patient</th>
                  <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Doctor</th>
                  <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Date / Time</th>
                  <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Status</th>
                  <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((a) => (
                  <tr key={a.id} className="border-t border-line hover:bg-mist/60 dark:border-[var(--admin-border)] dark:hover:bg-[var(--admin-surface-2)]">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggleSelect(a.id)} aria-label={`Select ${a.reference}`} className="h-4 w-4 accent-coral" />
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-xs font-extrabold text-white dark:bg-coral" aria-hidden>{initials(a.patientName)}</span>
                        <span className="min-w-0">
                          <span className="block font-bold text-navy dark:text-[var(--admin-text)]">{a.patientName}</span>
                          <span className="block truncate text-xs text-muted">{a.phone}</span>
                          <span className="block truncate text-xs text-muted">{a.reference}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3">{a.doctorName}<br /><span className="text-muted">{a.speciality}</span></td>
                    <td className="px-4 py-3">{fmtDate(a.date)} · {a.slot}</td>
                    <td className="px-4 py-3">
                      <AdminBadge tone={a.status}>{a.status}</AdminBadge>
                      <span className="mt-1.5 block">{statusSelect(a, "table")}</span>
                    </td>
                    <td className="px-4 py-3">{actionsMenu(a)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Stacked cards — below md */}
          <ul className="mt-3 space-y-3 md:hidden">
            {pageItems.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex min-w-0 items-center gap-3">
                    <input type="checkbox" checked={selected.includes(a.id)} onChange={() => toggleSelect(a.id)} aria-label={`Select ${a.reference}`} className="h-4 w-4 shrink-0 accent-coral" />
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-xs font-extrabold text-white dark:bg-coral" aria-hidden>{initials(a.patientName)}</span>
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-navy dark:text-[var(--admin-text)]">{a.patientName}</span>
                      <span className="block text-sm text-muted">{a.phone} · {a.reference}</span>
                    </span>
                  </label>
                  <AdminBadge tone={a.status}>{a.status}</AdminBadge>
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2"><dt className="w-16 shrink-0 font-semibold text-muted">Doctor</dt><dd>{a.doctorName} · {a.speciality}</dd></div>
                  <div className="flex gap-2"><dt className="w-16 shrink-0 font-semibold text-muted">When</dt><dd>{fmtDate(a.date)} · {a.slot}</dd></div>
                </dl>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {statusSelect(a, "card")}
                  <AdminButton variant="secondary" className="px-3 py-1.5" onClick={() => setDetail(a)}>View details</AdminButton>
                </div>
              </li>
            ))}
          </ul>

          {/* Pagination + rows per page */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <label className="flex items-center gap-2 font-semibold text-muted">
              Rows per page
              <AdminSelect value={String(pageSize)} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} aria-label="Rows per page">
                {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </AdminSelect>
            </label>
            {pageCount > 1 && (
              <nav aria-label="Appointments pages" className="flex items-center gap-3">
                <AdminButton variant="secondary" disabled={safePage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
                </AdminButton>
                <p aria-live="polite" className="font-semibold text-muted">Page {safePage} of {pageCount}</p>
                <AdminButton variant="secondary" disabled={safePage === pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))}>
                  Next <ChevronRight className="h-4 w-4" aria-hidden />
                </AdminButton>
              </nav>
            )}
          </div>
        </>
      )}

      {/* Detail drawer — only fields that exist on the appointment */}
      {detail && (
        <AdminDrawer title={`Appointment ${detail.reference}`} onClose={() => setDetail(null)}>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-navy font-heading text-sm font-extrabold text-white dark:bg-coral" aria-hidden>{initials(detail.patientName)}</span>
              <div>
                <p className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">{detail.patientName}</p>
                <AdminBadge tone={detail.status}>{detail.status}</AdminBadge>
              </div>
            </div>
            <dl className="space-y-2.5">
              {([
                ["Reference", detail.reference],
                ["Patient", detail.patientName],
                ["Phone", detail.phone],
                ["Email", detail.email ?? "Not provided"],
                ["Doctor", detail.doctorName],
                ["Department", detail.speciality],
                ["Date", fmtDate(detail.date)],
                ["Slot", detail.slot],
              ] as const).map(([label, value]) => (
                <div key={label} className="flex gap-3 border-b border-line pb-2 dark:border-[var(--admin-border)]">
                  <dt className="w-24 shrink-0 font-semibold text-muted">{label}</dt>
                  <dd className="min-w-0 break-words font-semibold text-navy dark:text-[var(--admin-text)]">{value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="font-heading text-sm font-bold text-navy dark:text-[var(--admin-text)]">Timeline</h3>
              <ol className="mt-2 space-y-3 border-l-2 border-line pl-4 dark:border-[var(--admin-border)]">
                <li>
                  <p className="font-semibold text-navy dark:text-[var(--admin-text)]">Request received</p>
                  <p className="text-xs text-muted">{fmtDateTime(detail.createdAt)}</p>
                </li>
                <li>
                  <p className="font-semibold text-navy dark:text-[var(--admin-text)]">Current status: {detail.status}</p>
                  <p className="text-xs text-muted">No other status timestamps are recorded for this appointment.</p>
                </li>
              </ol>
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-navy dark:text-[var(--admin-text)]">Change status</h3>
              <div className="mt-2">{statusSelect(detail, "drawer")}</div>
            </div>
          </div>
        </AdminDrawer>
      )}

      {/* Cancel confirmation (single) */}
      {pendingCancel && (
        <AdminModal title="Cancel this appointment?" onClose={() => setPendingCancel(null)}>
          <p className="text-sm text-muted">Appointment {pendingCancel.reference} will be marked Cancelled. This cannot be undone from here — you can change the status again afterwards if needed.</p>
          <div className="mt-6 flex gap-3">
            <AdminButton variant="danger" className="flex-1" onClick={() => { const c = pendingCancel; setPendingCancel(null); void changeStatus(c.id, "Cancelled"); }}>
              Confirm cancel
            </AdminButton>
            <AdminButton variant="secondary" className="flex-1" onClick={() => setPendingCancel(null)}>Keep appointment</AdminButton>
          </div>
        </AdminModal>
      )}

      {/* Bulk confirmation */}
      {bulkConfirm && (
        <AdminModal title={`${bulkConfirm === "Cancelled" ? "Cancel" : "Mark"} ${selected.length} appointment${selected.length === 1 ? "" : "s"}?`} onClose={() => setBulkConfirm(null)}>
          <p className="text-sm text-muted">
            {selected.length} appointment{selected.length === 1 ? "" : "s"} will be marked {bulkConfirm}.
            {bulkConfirm === "Cancelled" ? " Cancelled appointments can have their status changed again afterwards if needed." : ""}
          </p>
          <div className="mt-6 flex gap-3">
            <AdminButton variant={bulkConfirm === "Cancelled" ? "danger" : "primary"} className="flex-1" disabled={bulkBusy} onClick={() => void runBulk(bulkConfirm)}>
              Confirm
            </AdminButton>
            <AdminButton variant="secondary" className="flex-1" onClick={() => setBulkConfirm(null)}>Go back</AdminButton>
          </div>
        </AdminModal>
      )}
    </AdminShell>
  );
}
