"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell, CalendarDays, ChevronRight, FileText, HeartPulse, LayoutDashboard, LogOut,
  Menu, Moon, PanelLeftClose, PanelLeftOpen, Receipt, Search, Settings, Stethoscope,
  Sun, User, Users, Wallet, X,
} from "lucide-react";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";
import { patientsFromAppointments } from "@/lib/admin-data";

export type AdminNavId =
  | "dashboard" | "appointments" | "patients" | "doctors"
  | "departments" | "billing" | "reports" | "settings";

const NAV_GROUPS: { group: string; items: { id: AdminNavId; label: string; href: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    group: "Main",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { id: "appointments", label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
      { id: "patients", label: "Patients", href: "/admin/patients", icon: Users },
      { id: "doctors", label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
    ],
  },
  {
    group: "Manage",
    items: [
      { id: "departments", label: "Departments", href: "/admin/departments", icon: HeartPulse },
      { id: "billing", label: "Billing", href: "/admin/billing", icon: Wallet },
      { id: "reports", label: "Reports", href: "/admin/reports", icon: FileText },
    ],
  },
  {
    group: "System",
    items: [{ id: "settings", label: "Settings", href: "/admin/settings", icon: Settings }],
  },
];

export default function AdminShell({ active, title, crumbs, primaryAction, appointments, enquiries, doctors, children }: {
  active: AdminNavId;
  title: string;
  crumbs: { label: string; href?: string }[];
  primaryAction?: ReactNode;
  appointments: Appointment[];
  enquiries: Enquiry[];
  doctors: Doctor[];
  children: ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("vyora-admin-theme", next ? "dark" : "light"); } catch { /* storage unavailable */ }
  }

  async function logout() {
    try { await fetch("/api/admin/logout", { method: "POST" }); } catch { /* redirect anyway */ }
    setProfileOpen(false);
    router.push("/admin/login");
    router.refresh();
  }

  // Ctrl+K / Cmd+K opens the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === "Escape") { setPaletteOpen(false); setNotifOpen(false); setProfileOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (paletteOpen) paletteInputRef.current?.focus();
  }, [paletteOpen]);

  const patients = useMemo(() => patientsFromAppointments(appointments), [appointments]);
  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const notifCount = pendingCount + enquiries.length;
  const notifItems = useMemo(() => [
    ...appointments.filter((a) => a.status === "Pending").slice(0, 5).map((a) => ({
      id: `n-${a.id}`, text: `Pending: ${a.patientName} — ${a.doctorName}, ${a.date} ${a.slot}`, href: "/admin/appointments",
    })),
    ...enquiries.slice(0, 5).map((e) => ({
      id: `n-${e.id}`, text: `Enquiry: ${e.name} (${e.kind})`, href: "/admin",
    })),
  ], [appointments, enquiries]);

  const paletteResults = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return [] as { id: string; label: string; hint: string; href: string }[];
    const appts = appointments.filter((a) => [a.patientName, a.reference, a.doctorName, a.speciality].some((v) => v.toLowerCase().includes(q)))
      .slice(0, 4).map((a) => ({ id: `p-${a.id}`, label: `${a.patientName} — ${a.reference}`, hint: `${a.doctorName} · ${a.date} ${a.slot} · ${a.status}`, href: "/admin/appointments" }));
    const docs = doctors.filter((d) => [d.name, d.speciality].some((v) => v.toLowerCase().includes(q)))
      .slice(0, 3).map((d) => ({ id: `p-${d.slug}`, label: d.name, hint: `${d.speciality} · ${d.experienceYears} yrs sample experience`, href: "/admin/doctors" }));
    const pats = patients.filter((p) => [p.name, p.phone].some((v) => v.toLowerCase().includes(q)))
      .slice(0, 3).map((p) => ({ id: `p-${p.phone}`, label: p.name, hint: `${p.phone} · ${p.appointmentCount} appointment(s)`, href: `/admin/patients/${encodeURIComponent(p.phone)}` }));
    const pages = NAV_GROUPS.flatMap((g) => g.items).filter((i) => i.label.toLowerCase().includes(q))
      .map((i) => ({ id: `p-nav-${i.id}`, label: `Go to ${i.label}`, hint: "Admin page", href: i.href }));
    return [...appts, ...docs, ...pats, ...pages].slice(0, 8);
  }, [paletteQuery, appointments, doctors, patients]);

  useEffect(() => { setPaletteIndex(0); }, [paletteQuery]);

  const sidebarNav = (
    <>
      <div className="flex items-center gap-2.5 px-4 pb-2 pt-5">
        <Image src="/images/brand/vyora-logo.webp" alt="Vyora Clinical Solution logo" width={36} height={36} className="h-9 w-9 shrink-0 rounded-xl object-cover" />
        {!collapsed && (
          <span className="min-w-0">
            <span className="block truncate font-heading text-base font-extrabold leading-tight text-white">Vyora</span>
            <span className="block text-[11px] uppercase tracking-wider text-white/60">Admin</span>
          </span>
        )}
      </div>
      <nav aria-label="Admin sections" className="mt-2 flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((g) => (
          <div key={g.group}>
            {!collapsed && <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/45">{g.group}</p>}
            <div className="space-y-1">
              {g.items.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`admin-press flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${isActive ? "bg-white/15 text-white shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"} ${collapsed ? "justify-center" : ""}`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && isActive && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-coral" aria-hidden />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-3">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className="admin-press hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 lg:flex"
        >
          {collapsed ? <PanelLeftOpen className="h-5 w-5 shrink-0" aria-hidden /> : <PanelLeftClose className="h-5 w-5 shrink-0" aria-hidden />}
          {!collapsed && <span>Collapse</span>}
        </button>
        {!collapsed && (
          <p className="px-3 pt-1 text-[11px] leading-snug text-white/50">Demo admin — patient details are shown only to the admin.</p>
        )}
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-50 flex bg-[var(--admin-bg)] font-body text-[var(--admin-text)]">
      {drawerOpen && (
        <button type="button" aria-label="Close navigation menu" onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-40 bg-navy/50 lg:hidden" />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy text-white shadow-lift transition-all duration-200 lg:static lg:z-auto lg:translate-x-0 lg:shrink-0 ${drawerOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:w-[76px]" : "lg:w-64"}`}
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-end px-3 pt-3 lg:hidden">
          <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu" className="rounded-lg p-2 text-white/80 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {sidebarNav}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--admin-border)] bg-[var(--admin-surface)]/95 backdrop-blur">
          <div className="flex items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open navigation menu" className="admin-press rounded-lg p-2 text-navy hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)] lg:hidden">
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search — press Control K"
              className="admin-press hidden min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 py-2 text-sm text-[var(--admin-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral sm:flex sm:max-w-sm"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">Search patients, doctors, appointments…</span>
              <kbd className="ml-auto shrink-0 rounded border border-[var(--admin-border)] bg-[var(--admin-surface)] px-1.5 py-0.5 text-[11px] font-bold">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="admin-press rounded-lg p-2 text-navy hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)] sm:hidden"
            >
              <Search className="h-5 w-5" aria-hidden />
            </button>
            <div className="ml-auto flex items-center gap-1.5 sm:ml-0">
              <button
                type="button"
                onClick={toggleDark}
                aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                aria-pressed={dark}
                className="admin-press rounded-lg p-2 text-navy hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)]"
              >
                {dark ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
                  aria-label={`Notifications, ${notifCount} unread`}
                  aria-expanded={notifOpen}
                  className="admin-press relative rounded-lg p-2 text-navy hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)]"
                >
                  <Bell className="h-5 w-5" aria-hidden />
                  {notifCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-extrabold text-white">{notifCount > 9 ? "9+" : notifCount}</span>
                  )}
                </button>
                {notifOpen && (
                  <div role="menu" aria-label="Notifications" className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-2 shadow-lift">
                    <p className="px-3 py-2 text-sm font-bold text-navy dark:text-[var(--admin-text)]">Notifications</p>
                    {notifItems.length === 0 ? (
                      <p className="px-3 pb-3 text-sm text-[var(--admin-muted)]">Nothing needs attention — no pending appointments or new enquiries.</p>
                    ) : (
                      <ul className="max-h-80 space-y-1 overflow-y-auto">
                        {notifItems.map((n) => (
                          <li key={n.id}>
                            <Link href={n.href} onClick={() => setNotifOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
                              {n.text}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                  aria-label="Admin profile menu"
                  aria-expanded={profileOpen}
                  className="admin-press flex items-center gap-2 rounded-xl p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy font-heading text-xs font-extrabold text-white dark:bg-coral" aria-hidden>AD</span>
                  <span className="hidden text-left leading-tight md:block">
                    <span className="block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Admin</span>
                    <span className="block text-xs text-[var(--admin-muted)]">Demo admin</span>
                  </span>
                </button>
                {profileOpen && (
                  <div role="menu" aria-label="Profile" className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-2 shadow-lift">
                    <Link href="/admin/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
                      <User className="h-4 w-4" aria-hidden /> Profile
                    </Link>
                    <Link href="/admin/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
                      <Settings className="h-4 w-4" aria-hidden /> Settings
                    </Link>
                    <button type="button" onClick={() => void logout()} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-danger hover:bg-danger-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-red-900/30">
                      <LogOut className="h-4 w-4" aria-hidden /> Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-[var(--admin-muted)]">
              {crumbs.map((c, i) => (
                <span key={c.label} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-4 w-4" aria-hidden />}
                  {c.href ? <Link href={c.href} className="font-semibold hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:text-[var(--admin-text)]">{c.label}</Link> : <span aria-current="page" className="font-semibold text-navy dark:text-[var(--admin-text)]">{c.label}</span>}
                </span>
              ))}
            </nav>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <h1 className="font-heading text-2xl font-extrabold text-navy dark:text-[var(--admin-text)] sm:text-3xl">{title}</h1>
              {primaryAction}
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </main>
      </div>

      {paletteOpen && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh]" role="presentation">
          <button type="button" aria-label="Close search" onClick={() => setPaletteOpen(false)} className="absolute inset-0 bg-navy/60" />
          <div role="dialog" aria-modal="true" aria-label="Search admin" className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-lift dark:bg-[var(--admin-surface)]">
            <div className="flex items-center gap-2 border-b border-[var(--admin-border)] px-4 py-3">
              <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden />
              <input
                ref={paletteInputRef}
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setPaletteIndex((i) => Math.min(paletteResults.length - 1, i + 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setPaletteIndex((i) => Math.max(0, i - 1)); }
                  if (e.key === "Enter" && paletteResults[paletteIndex]) { router.push(paletteResults[paletteIndex].href); setPaletteOpen(false); }
                }}
                placeholder="Search patients, doctors, appointments, pages…"
                aria-label="Search admin"
                className="w-full bg-transparent text-sm focus-visible:outline-none dark:text-[var(--admin-text)]"
              />
              <kbd className="shrink-0 rounded border border-[var(--admin-border)] px-1.5 py-0.5 text-[11px] font-bold text-muted">ESC</kbd>
            </div>
            <ul role="listbox" aria-label="Search results" className="max-h-80 overflow-y-auto p-2">
              {paletteQuery.trim() === "" && <li className="px-3 py-3 text-sm text-muted">Type to search appointments, patients, doctors and admin pages.</li>}
              {paletteQuery.trim() !== "" && paletteResults.length === 0 && <li className="px-3 py-3 text-sm text-muted">No results for “{paletteQuery}”.</li>}
              {paletteResults.map((r, i) => (
                <li key={r.id} role="option" aria-selected={i === paletteIndex}>
                  <button
                    type="button"
                    onClick={() => { router.push(r.href); setPaletteOpen(false); }}
                    onMouseEnter={() => setPaletteIndex(i)}
                    className={`block w-full rounded-xl px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${i === paletteIndex ? "bg-mist dark:bg-[var(--admin-surface-2)]" : ""}`}
                  >
                    <span className="block text-sm font-bold text-navy dark:text-[var(--admin-text)]">{r.label}</span>
                    <span className="block text-xs text-muted dark:text-[var(--admin-muted)]">{r.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
