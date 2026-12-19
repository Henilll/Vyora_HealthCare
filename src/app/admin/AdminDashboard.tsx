"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CalendarCheck, Mail, Stethoscope, TrendingDown, TrendingUp,
  Users, Wallet,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import {
  AdminBadge, AdminButton, AdminModal, AdminSelect, EmptyState,
  SampleBadge, Skeleton, SkeletonTable, ToastStack, useToasts,
} from "@/components/admin/ui";
import {
  appointmentsByDepartment, dailyCounts, greeting, localISO,
  patientsFromAppointments, recentActivity, SAMPLE_REVENUE_MONTHS,
  topDoctors, trendVsPrevious,
} from "@/lib/admin-data";
import type { Appointment, Enquiry, AppointmentStatus } from "@/lib/store";
import type { Doctor, Speciality } from "@/lib/data";
import { formatDateTime, formatIndianNumber, formatLongDate } from "@/lib/dates";

const statuses: AppointmentStatus[] = ["Pending", "Confirmed", "Completed", "Cancelled"];
const DONUT_COLORS = ["#319A9A", "#142B45", "#315B7D", "#F2C14E", "#7FB3B3", "#94A3B8", "#C2703D", "#5B7A99"];
const INR = (n: number) => `₹${formatIndianNumber(n)}`;

const cardClass =
  "rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]";
const headingClass = "font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]";
const subTextClass = "text-sm text-muted dark:text-[var(--admin-muted)]";

function Sparkline({ values, label }: { values: number[]; label: string }) {
  const w = 120;
  const h = 36;
  const max = Math.max(1, ...values);
  const pts = values
    .map((v, i) => `${((i / Math.max(1, values.length - 1)) * (w - 4) + 2).toFixed(1)},${(h - 4 - (v / max) * (h - 8)).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-9 w-[120px]" role="img" aria-label={label} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke="#319A9A" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function TrendPill({ pct }: { pct: number | null }) {
  if (pct === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 text-xs font-bold text-muted dark:bg-[var(--admin-surface-2)] dark:text-[var(--admin-muted)]">
        — vs previous 7 days
      </span>
    );
  }
  const up = pct >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
        up
          ? "bg-coral-light text-coral-dark dark:bg-orange-900/40 dark:text-orange-300"
          : "bg-danger-light text-danger dark:bg-red-900/40 dark:text-red-300"
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {up ? "+" : ""}
      {pct}% vs previous 7 days
    </span>
  );
}

export default function AdminDashboard({ appointments, enquiries, availability, counts, doctors, specialities }: {
  appointments: Appointment[]; enquiries: Enquiry[]; availability: Record<string, boolean>;
  counts: { total: number; pending: number; confirmed: number; completed: number; cancelled: number; enquiries: number };
  doctors: Doctor[]; specialities: Speciality[];
}) {
  const router = useRouter();
  const { toasts, showToast, dismissToast } = useToasts();
  const [mounted, setMounted] = useState(false);
  const [avail, setAvail] = useState(availability);
  const [pendingCancel, setPendingCancel] = useState<{ id: string; reference: string } | null>(null);
  const [trendDays, setTrendDays] = useState<7 | 30 | 90>(7);

  useEffect(() => { setMounted(true); }, []);

  async function changeStatus(id: string, status: AppointmentStatus) {
    const res = await fetch("/api/admin/appointments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (res.ok) {
      showToast(`Appointment updated to ${status}.`);
      window.location.reload();
    } else {
      showToast("Could not update — please try again.", "error");
    }
  }

  function requestStatusChange(a: Appointment, status: AppointmentStatus) {
    if (status === "Cancelled") {
      setPendingCancel({ id: a.id, reference: a.reference });
      return;
    }
    void changeStatus(a.id, status);
  }

  async function toggleAvail(slug: string, available: boolean) {
    const res = await fetch("/api/admin/availability", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, available }) });
    if (res.ok) setAvail({ ...avail, [slug]: available });
    showToast(res.ok ? "Availability updated." : "Could not update availability.", res.ok ? "success" : "error");
  }

  const todayStr = useMemo(() => localISO(new Date()), []);
  const todayLabel = useMemo(() => formatLongDate(new Date()), []);

  // --- Real stats ---
  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === todayStr).sort((a, b) => a.slot.localeCompare(b.slot) || a.createdAt.localeCompare(b.createdAt)),
    [appointments, todayStr],
  );
  const totalPatients = useMemo(() => patientsFromAppointments(appointments).length, [appointments]);
  const activeDoctors = useMemo(() => doctors.filter((d) => avail[d.slug] !== false).length, [doctors, avail]);
  const newPatientsThisWeek = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return patientsFromAppointments(appointments).filter((p) => new Date(p.firstSeen) >= weekAgo).length;
  }, [appointments]);

  // --- Sample revenue (never presented as real) ---
  const sampleRevenueTotal = useMemo(() => SAMPLE_REVENUE_MONTHS.reduce((s, m) => s + m.amount, 0), []);
  const revenueMax = Math.max(...SAMPLE_REVENUE_MONTHS.map((m) => m.amount));

  // --- Trends & charts (real, except revenue) ---
  const weekTrend = useMemo(() => trendVsPrevious(appointments, 7), [appointments]);
  const sparkValues = useMemo(() => dailyCounts(appointments, 7).map((d) => d.count), [appointments]);
  const trendData = useMemo(() => dailyCounts(appointments, trendDays), [appointments, trendDays]);
  const trendMax = Math.max(1, ...trendData.map((d) => d.count));
  const byDept = useMemo(() => appointmentsByDepartment(appointments), [appointments]);
  const deptTotal = byDept.reduce((s, d) => s + d.count, 0);
  const top = useMemo(() => topDoctors(appointments, doctors).slice(0, 5), [appointments, doctors]);
  const activity = useMemo(() => recentActivity(appointments, enquiries), [appointments, enquiries]);
  const latestEnquiries = useMemo(
    () => [...enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    [enquiries],
  );

  // Trend area/line chart geometry (viewBox 560 x 220).
  const chartW = 560;
  const chartH = 220;
  const padL = 36;
  const padB = 28;
  const padT = 12;
  const chartPts = trendData.map((d, i) => {
    const x = padL + (i / Math.max(1, trendData.length - 1)) * (chartW - padL - 12);
    const y = padT + (1 - d.count / trendMax) * (chartH - padT - padB);
    return { x, y };
  });
  const linePath = chartPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${chartPts[chartPts.length - 1]?.x.toFixed(1) ?? padL},${chartH - padB} L${chartPts[0]?.x.toFixed(1) ?? padL},${chartH - padB} Z`;
  const labelStep = Math.ceil(trendData.length / 7);

  // Donut geometry.
  const donutR = 70;
  const donutC = 2 * Math.PI * donutR;
  let donutOffset = 0;
  const donutSegments = byDept.map((d, i) => {
    const len = (d.count / Math.max(1, deptTotal)) * donutC;
    const seg = { ...d, color: DONUT_COLORS[i % DONUT_COLORS.length], dash: `${len} ${donutC - len}`, offset: -donutOffset };
    donutOffset += len;
    return seg;
  });

  const statCards = [
    {
      label: "Today's appointments", value: String(todayAppointments.length), icon: CalendarCheck,
      trend: <TrendPill pct={weekTrend.pct} />, sub: `${counts.pending} pending overall`,
    },
    {
      label: "Total patients", value: String(totalPatients), icon: Users,
      trend: null, sub: `${newPatientsThisWeek} new in the last 7 days`,
    },
    {
      label: "Active doctors", value: `${activeDoctors} / ${doctors.length}`, icon: Stethoscope,
      trend: null, sub: `${doctors.length - activeDoctors} currently unavailable`,
    },
    {
      label: "Revenue (6 months)", value: INR(sampleRevenueTotal), icon: Wallet,
      trend: null, sub: "Sample data — connect billing to show real revenue", sample: true as const,
    },
  ];

  if (!mounted) {
    return (
      <AdminShell
        active="dashboard" title="Dashboard" crumbs={[{ label: "Admin" }, { label: "Dashboard" }]}
        appointments={appointments} enquiries={enquiries} doctors={doctors}
        primaryAction={
          <Link href="/admin/appointments" className="admin-press inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navyLight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 dark:bg-coral dark:hover:bg-coral-dark">
            View appointments <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      >
        <div className="space-y-6" aria-label="Loading dashboard">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full" />)}
          </div>
          <Skeleton className="h-64 w-full" />
          <SkeletonTable rows={5} />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      active="dashboard" title="Dashboard" crumbs={[{ label: "Admin" }, { label: "Dashboard" }]}
      appointments={appointments} enquiries={enquiries} doctors={doctors}
      primaryAction={
        <Link href="/admin/appointments" className="admin-press inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navyLight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 dark:bg-coral dark:hover:bg-coral-dark">
          View appointments <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      }
    >
      {/* 1. Greeting header */}
      <header>
        <h2 className="font-heading text-xl font-extrabold text-navy dark:text-[var(--admin-text)] sm:text-2xl">
          {greeting()}, Admin
        </h2>
        <p className={`mt-1 ${subTextClass}`}>
          <time dateTime={todayStr}>{todayLabel}</time> — Here&rsquo;s what&rsquo;s happening at Vyora today.
        </p>
      </header>

      {/* 2. Stat cards */}
      <section aria-label="Key figures" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <article key={c.label} className={cardClass}>
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-light text-coral-dark dark:bg-orange-900/40 dark:text-orange-300" aria-hidden>
                  <Icon className="h-5 w-5" />
                </span>
                {"sample" in c && c.sample && <SampleBadge />}
              </div>
              <p className="mt-3 font-heading text-2xl font-extrabold text-navy dark:text-[var(--admin-text)]">{c.value}</p>
              <p className="text-xs font-semibold text-muted dark:text-[var(--admin-muted)] sm:text-sm">{c.label}</p>
              <div className="mt-3 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  {c.trend}
                  <p className="mt-1 text-xs text-muted dark:text-[var(--admin-muted)]">{c.sub}</p>
                </div>
                <Sparkline values={sparkValues} label={`Appointments per day over the last 7 days, for ${c.label}`} />
              </div>
            </article>
          );
        })}
      </section>

      {/* 3. Charts row */}
      <section aria-label="Charts" className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* (a) Appointment trends — area/line chart */}
        <article className={`${cardClass} lg:col-span-2`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className={headingClass}>Appointment trends</h3>
              <p className={`mt-1 ${subTextClass}`}>Real appointment requests, per day.</p>
            </div>
            <div className="flex gap-1 rounded-xl bg-mist p-1 dark:bg-[var(--admin-surface-2)]" role="group" aria-label="Trend range">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setTrendDays(d)}
                  aria-pressed={trendDays === d}
                  className={`rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${trendDays === d ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted hover:text-navy dark:hover:text-[var(--admin-text)]"}`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="min-w-[480px] w-full"
              role="img"
              aria-label={`Line chart of appointments over the last ${trendDays} days: ${trendData.map((d) => `${d.label}: ${d.count}`).join(", ")}.`}
            >
              <defs>
                <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#319A9A" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#319A9A" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3].map((i) => {
                const y = chartH - padB - (i * (chartH - padT - padB)) / 3;
                return <line key={i} x1={padL} x2={chartW - 12} y1={y} y2={y} stroke="#E3EAF0" strokeWidth="1" />;
              })}
              <path d={areaPath} fill="url(#trend-area)" />
              <path d={linePath} fill="none" stroke="#319A9A" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
              {chartPts.map((p, i) => (
                <circle key={trendData[i].key} cx={p.x} cy={p.y} r="3.5" fill="#142B45" stroke="#fff" strokeWidth="1.5">
                  <title>{`${trendData[i].label}: ${trendData[i].count} appointment(s)`}</title>
                </circle>
              ))}
              {trendData.map((d, i) => (
                i % labelStep === 0 ? (
                  <text key={d.key} x={chartPts[i].x} y={chartH - 8} textAnchor="middle" fontSize="11" fill="#687887">{d.label}</text>
                ) : null
              ))}
              <text x="6" y={chartH - padB + 4} fontSize="11" fill="#687887">0</text>
              <text x="6" y={padT + 4} fontSize="11" fill="#687887">{trendMax}</text>
            </svg>
          </div>
          <table className="sr-only">
            <caption>Appointments per day for the last {trendDays} days</caption>
            <thead><tr><th scope="col">Day</th><th scope="col">Appointments</th></tr></thead>
            <tbody>
              {trendData.map((d) => (
                <tr key={d.key}><th scope="row">{d.label}</th><td>{d.count}</td></tr>
              ))}
            </tbody>
          </table>
        </article>

        {/* (b) Donut — appointments by department */}
        <article className={cardClass}>
          <h3 className={headingClass}>Appointments by department</h3>
          <p className={`mt-1 ${subTextClass}`}>Real appointment requests, all time.</p>
          {deptTotal === 0 ? (
            <div className="mt-4">
              <EmptyState title="No appointments yet" body="Department breakdown will appear once appointment requests come in." />
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 180 180" className="h-44 w-44" role="img"
                  aria-label={`Donut chart of appointments by department: ${byDept.map((d) => `${d.name}: ${d.count}`).join(", ")}.`}
                >
                  <g transform="rotate(-90 90 90)">
                    <circle cx="90" cy="90" r={donutR} fill="none" stroke="#E3EAF0" strokeWidth="24" />
                    {donutSegments.map((s) => (
                      <circle key={s.name} cx="90" cy="90" r={donutR} fill="none" stroke={s.color} strokeWidth="24"
                        strokeDasharray={s.dash} strokeDashoffset={s.offset}>
                        <title>{`${s.name}: ${s.count} appointment(s)`}</title>
                      </circle>
                    ))}
                  </g>
                  <text x="90" y="86" textAnchor="middle" fontSize="24" fontWeight="800" fill="#142B45">{deptTotal}</text>
                  <text x="90" y="106" textAnchor="middle" fontSize="11" fill="#687887">appointments</text>
                </svg>
              </div>
              <ul className="mt-4 space-y-2">
                {donutSegments.map((s) => (
                  <li key={s.name} className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-semibold text-navy dark:text-[var(--admin-text)]">{s.name}</span>
                    <span className="text-muted dark:text-[var(--admin-muted)]">{s.count} · {Math.round((s.count / deptTotal) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>

        {/* (c) Revenue per month — SAMPLE */}
        <article className={`${cardClass} lg:col-span-3`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className={headingClass}>Revenue per month</h3>
              <p className={`mt-1 ${subTextClass}`}>Sample figures — billing is not connected.</p>
            </div>
            <SampleBadge />
          </div>
          <div className="mt-4 overflow-x-auto">
            <svg
              viewBox="0 0 560 200" className="min-w-[480px] w-full" role="img"
              aria-label={`Sample bar chart of revenue per month: ${SAMPLE_REVENUE_MONTHS.map((m) => `${m.label}: ${INR(m.amount)}`).join(", ")}.`}
            >
              {[0, 1, 2].map((i) => {
                const y = 160 - (i * 140) / 2;
                return <line key={i} x1="40" x2="552" y1={y} y2={y} stroke="#E3EAF0" strokeWidth="1" />;
              })}
              {SAMPLE_REVENUE_MONTHS.map((m, i) => {
                const x = 56 + i * 84;
                const barH = (m.amount / revenueMax) * 140;
                const y = 160 - barH;
                return (
                  <g key={m.label}>
                    <rect x={x} y={y} width="48" height={Math.max(barH, 4)} rx="6" fill="#F2C14E" />
                    <text x={x + 24} y={y - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#142B45">{INR(m.amount)}</text>
                    <text x={x + 24} y={182} textAnchor="middle" fontSize="12" fill="#687887">{m.label}</text>
                  </g>
                );
              })}
              <line x1="40" x2="552" y1="160" y2="160" stroke="#142B45" strokeWidth="1.5" />
            </svg>
          </div>
          <table className="sr-only">
            <caption>Sample revenue per month</caption>
            <thead><tr><th scope="col">Month</th><th scope="col">Revenue (sample)</th></tr></thead>
            <tbody>
              {SAMPLE_REVENUE_MONTHS.map((m) => (
                <tr key={m.label}><th scope="row">{m.label}</th><td>{INR(m.amount)}</td></tr>
              ))}
            </tbody>
          </table>
        </article>
      </section>

      {/* 4. Two-column row: today's appointments + recent activity */}
      <section aria-label="Today and recent activity" className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className={cardClass}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className={headingClass}>Today&rsquo;s appointments</h3>
              <p className={`mt-1 ${subTextClass}`}>{todayAppointments.length} scheduled for today · {counts.pending} pending overall</p>
            </div>
            <Link href="/admin/appointments" className="shrink-0 text-sm font-bold text-coral-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-orange-300">
              View all
            </Link>
          </div>
          {todayAppointments.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No appointments today" body="Nothing is scheduled for today yet. New requests from the Book Appointment page will show up here." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {todayAppointments.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-mist/60 p-3 dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface-2)]">
                  <button
                    type="button"
                    onClick={() => router.push("/admin/appointments")}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral rounded-lg"
                    aria-label={`Open appointments — ${a.patientName}, ${a.reference}`}
                  >
                    <span className="block truncate font-bold text-navy dark:text-[var(--admin-text)]">{a.patientName}</span>
                    <span className="block truncate text-sm text-muted dark:text-[var(--admin-muted)]">{a.doctorName} · {a.speciality} · {a.slot}</span>
                    <span className="block text-xs text-muted dark:text-[var(--admin-muted)]">{a.reference}</span>
                  </button>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <AdminBadge tone={a.status}>{a.status}</AdminBadge>
                    <AdminSelect
                      value={a.status}
                      onChange={(e) => requestStatusChange(a, e.target.value as AppointmentStatus)}
                      aria-label={`Change status for ${a.reference}`}
                      className="!px-2 !py-1 text-xs"
                    >
                      {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </AdminSelect>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className={cardClass}>
          <h3 className={headingClass}>Recent activity</h3>
          <p className={`mt-1 ${subTextClass}`}>Newest first — appointments and enquiries.</p>
          {activity.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No activity yet" body="Appointment requests and enquiries will appear here as they come in." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {activity.map((item) => (
                <li key={item.id} className="flex items-start gap-3 border-b border-line pb-3 last:border-0 last:pb-0 dark:border-[var(--admin-border)]">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.kind === "appointment" ? "bg-coral-light text-coral-dark dark:bg-orange-900/40 dark:text-orange-300" : "bg-[#DCE6EF] text-navy dark:bg-slate-700 dark:text-slate-200"}`}
                    aria-hidden
                  >
                    {item.kind === "appointment" ? <CalendarCheck className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy dark:text-[var(--admin-text)]">{item.text}</span>
                    <span className="block text-xs text-muted dark:text-[var(--admin-muted)]">
                      <time dateTime={item.at}>{formatDateTime(new Date(item.at))}</time>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* 5. Top doctors */}
      <section aria-labelledby="top-doctors-heading" className="mt-6">
        <article className={cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 id="top-doctors-heading" className={headingClass}>Top doctors</h3>
              <p className={`mt-1 ${subTextClass}`}>By appointment count · {specialities.length} specialities across the hospital</p>
            </div>
            <Link href="/admin/doctors" className="text-sm font-bold text-coral-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-orange-300">
              Manage doctors
            </Link>
          </div>
          {top.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No doctors to rank yet" body="Doctor rankings appear once appointments are recorded." />
            </div>
          ) : (
            <ol className="mt-4 space-y-3">
              {top.map(({ doctor, count }, i) => {
                const available = avail[doctor.slug] !== false;
                return (
                  <li key={doctor.slug} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3 dark:border-[var(--admin-border)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-heading text-sm font-extrabold text-white dark:bg-coral" aria-label={`Rank ${i + 1}`}>
                      {i + 1}
                    </span>
                    <Image src={doctor.image} alt={`Photo of ${doctor.name}`} width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-navy dark:text-[var(--admin-text)]">{doctor.name}</span>
                      <span className="block truncate text-sm text-muted dark:text-[var(--admin-muted)]">{doctor.speciality} · {doctor.experienceYears} yrs experience (sample)</span>
                    </span>
                    <span className="text-right">
                      <span className="block font-heading text-lg font-extrabold text-navy dark:text-[var(--admin-text)]">{count}</span>
                      <span className="block text-xs text-muted dark:text-[var(--admin-muted)]">appointment{count === 1 ? "" : "s"}</span>
                    </span>
                    <AdminBadge tone={available ? "success" : "neutral"}>{available ? "Available" : "Unavailable"}</AdminBadge>
                  </li>
                );
              })}
            </ol>
          )}
        </article>
      </section>

      {/* 6. Enquiries + doctor availability */}
      <section id="enquiries" aria-label="Enquiries and doctor availability" className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className={cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className={headingClass}>Enquiries</h3>
              <p className={`mt-1 ${subTextClass}`}>{enquiries.length} enquir{enquiries.length === 1 ? "y" : "ies"} in total · latest first</p>
            </div>
            <a href="/admin#enquiries" className="text-sm font-bold text-coral-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-orange-300">
              View on this page
            </a>
          </div>
          {latestEnquiries.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No enquiries yet" body="Messages sent through the contact form will show up here." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {latestEnquiries.map((e) => (
                <li key={e.id} className="rounded-xl border border-line p-3 dark:border-[var(--admin-border)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-navy dark:text-[var(--admin-text)]">{e.name}</p>
                    <AdminBadge tone="info">{e.kind}</AdminBadge>
                  </div>
                  <p className="mt-1.5 text-sm text-ink dark:text-[var(--admin-text)]">
                    {e.message.length > 140 ? `${e.message.slice(0, 140)}…` : e.message}
                  </p>
                  <p className="mt-1.5 text-xs text-muted dark:text-[var(--admin-muted)]">
                    <time dateTime={e.createdAt}>{formatDateTime(new Date(e.createdAt))}</time> · {e.phone}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className={cardClass}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className={headingClass}>Doctor availability</h3>
              <p className={`mt-1 ${subTextClass}`}>{activeDoctors} of {doctors.length} doctors available now</p>
            </div>
            <Link href="/admin/doctors" className="text-sm font-bold text-coral-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-orange-300">
              All doctors
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {doctors.map((d) => {
              const available = avail[d.slug] !== false;
              return (
                <li key={d.slug} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 dark:border-[var(--admin-border)]">
                  <Image src={d.image} alt={`Photo of ${d.name}`} width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-navy dark:text-[var(--admin-text)]">{d.name}</span>
                    <span className="block truncate text-xs text-muted dark:text-[var(--admin-muted)]">{d.speciality}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleAvail(d.slug, !available)}
                    aria-pressed={available}
                    aria-label={`${available ? "Mark unavailable" : "Mark available"}: ${d.name}`}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${available ? "bg-coral-light text-coral-dark dark:bg-orange-900/40 dark:text-orange-300" : "bg-danger-light text-danger dark:bg-red-900/40 dark:text-red-300"}`}
                  >
                    {available ? "Available" : "Unavailable"}
                  </button>
                </li>
              );
            })}
          </ul>
        </article>
      </section>

      {/* Cancel confirmation modal */}
      {pendingCancel && (
        <AdminModal title="Cancel this appointment?" onClose={() => setPendingCancel(null)}>
          <p className="text-sm text-muted dark:text-[var(--admin-muted)]">
            Appointment {pendingCancel.reference} will be marked Cancelled. This cannot be undone from here — you can change the status again afterwards if needed.
          </p>
          <div className="mt-6 flex gap-3">
            <AdminButton
              variant="danger" className="flex-1"
              onClick={() => { const c = pendingCancel; setPendingCancel(null); void changeStatus(c.id, "Cancelled"); }}
            >
              Confirm cancel
            </AdminButton>
            <AdminButton variant="secondary" className="flex-1" onClick={() => setPendingCancel(null)}>
              Keep appointment
            </AdminButton>
          </div>
        </AdminModal>
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </AdminShell>
  );
}
