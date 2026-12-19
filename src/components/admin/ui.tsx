"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { X } from "lucide-react";

/* Admin-only reusable primitives. Public site components are untouched. */

const btnBase =
  "admin-press inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
const btnVariants: Record<string, string> = {
  primary: "bg-navy text-white hover:bg-navyLight dark:bg-coral dark:text-white dark:hover:bg-coral-dark",
  secondary: "border border-line bg-white text-navy hover:bg-mist dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)]",
  ghost: "text-navy hover:bg-mist dark:text-[var(--admin-text)] dark:hover:bg-[var(--admin-surface-2)]",
  danger: "bg-danger text-white hover:bg-danger-dark",
  orange: "bg-coral text-white hover:bg-coral-dark",
};

export function AdminButton({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof btnVariants }) {
  return <button type="button" className={`${btnBase} ${btnVariants[variant]} ${className}`} {...props} />;
}

export function AdminInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)] dark:placeholder:text-[var(--admin-muted)] ${className}`}
      {...props}
    />
  );
}

export function AdminSelect({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`rounded-xl border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)] ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

const badgeStyles: Record<string, string> = {
  Pending: "bg-warning-light text-warning dark:bg-amber-900/40 dark:text-amber-300",
  Confirmed: "bg-coral-light text-coral-dark dark:bg-orange-900/40 dark:text-orange-300",
  Completed: "bg-[#DCE6EF] text-navy dark:bg-slate-700 dark:text-slate-200",
  Cancelled: "bg-danger-light text-danger dark:bg-red-900/40 dark:text-red-300",
  info: "bg-info-light text-info dark:bg-blue-900/40 dark:text-blue-300",
  success: "bg-success-light text-success dark:bg-green-900/40 dark:text-green-300",
  neutral: "bg-mist text-navy dark:bg-[var(--admin-surface-2)] dark:text-[var(--admin-text)]",
  sample: "bg-warning-light text-warning dark:bg-amber-900/40 dark:text-amber-300",
};

export function AdminBadge({ tone = "neutral", children }: { tone?: keyof typeof badgeStyles; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeStyles[tone]}`}>{children}</span>;
}

/** Small "Sample data" pill — use on every chart/card that is not real data. */
export function SampleBadge() {
  return <AdminBadge tone="sample">Sample data — connect billing to show real revenue</AdminBadge>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`admin-skeleton rounded-xl ${className}`} />;
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading table">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
      <p className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted dark:text-[var(--admin-muted)]">{body}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Accessible modal. Escape closes; initial focus goes to the dialog. */
export function AdminModal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="presentation">
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 bg-navy/60" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-lift focus-visible:outline-none dark:bg-[var(--admin-surface)] ${wide ? "max-w-2xl" : "max-w-md"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-heading text-lg font-extrabold text-navy dark:text-[var(--admin-text)]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-1.5 text-muted hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

/** Right slide-in drawer. */
export function AdminDrawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button type="button" aria-label="Close panel" onClick={onClose} className="absolute inset-0 bg-navy/60" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-y-0 right-0 w-full max-w-md overflow-y-auto bg-white p-6 shadow-lift focus-visible:outline-none dark:bg-[var(--admin-surface)]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-heading text-lg font-extrabold text-navy dark:text-[var(--admin-text)]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close panel" className="rounded-lg p-1.5 text-muted hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:hover:bg-[var(--admin-surface-2)]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export type ToastItem = { id: number; kind: "success" | "error"; text: string };

export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const showToast = (text: string, kind: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  };
  return { toasts, showToast, dismissToast: (id: number) => setToasts((t) => t.filter((x) => x.id !== id)) };
}

export function ToastStack({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} role="status" className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lift ${t.kind === "success" ? "bg-coral-dark" : "bg-danger"}`}>
          <span className="flex-1">{t.text}</span>
          <button type="button" onClick={() => onDismiss(t.id)} aria-label="Dismiss notification" className="rounded p-0.5 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}

export function AdminTabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" aria-label="Sections" className="flex gap-1 overflow-x-auto rounded-xl bg-mist p-1 dark:bg-[var(--admin-surface-2)]">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${active === t.id ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted hover:text-navy dark:hover:text-[var(--admin-text)]"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
