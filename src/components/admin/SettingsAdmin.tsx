"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { AdminButton, AdminInput, SkeletonTable, ToastStack, useToasts } from "@/components/admin/ui";
import type { HospitalSettings } from "@/lib/settings";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor } from "@/lib/data";

type FormState = {
  name: string; shortName: string; tagline: string; phone: string;
  whatsappNumber: string; emergencyNumber: string; email: string;
  address: string; hours: string; city: string;
};

const FIELDS: {
  key: keyof FormState; label: string; hint: string; placeholder: string; type?: string;
}[] = [
  { key: "name", label: "Hospital name", hint: "Shown in the header, footer, page titles and search results.", placeholder: "Vyora Clinical Solution" },
  { key: "shortName", label: "Short name", hint: "Short brand name, used in the WhatsApp message.", placeholder: "Vyora" },
  { key: "tagline", label: "Tagline", hint: "Shown under the hospital name in the footer and in search results.", placeholder: "Patient booking. Hospital operations. One clinical solution." },
  { key: "phone", label: "Phone", hint: "Main contact number. Shown in the footer and contact page.", placeholder: "+91 97140 33439", type: "tel" },
  { key: "whatsappNumber", label: "WhatsApp number", hint: "Opens a WhatsApp chat from the floating button, the mobile quick bar and the contact page.", placeholder: "919714033439", type: "tel" },
  { key: "emergencyNumber", label: "Emergency number", hint: "Dialled by every Emergency button on the site — header, mobile quick bar, CTA bands and footer.", placeholder: "+91 97140 33439", type: "tel" },
  { key: "email", label: "Email", hint: "Shown in the footer and contact page.", placeholder: "care@vyora.demo", type: "email" },
  { key: "address", label: "Address", hint: "Shown in the footer and contact page. Still a demo address until a real one is added.", placeholder: "Demo Address, Vyora Clinical Solution, India" },
  { key: "hours", label: "Working hours", hint: "Shown in the header, footer and contact page.", placeholder: "Mon–Sat: 8:00 AM – 8:00 PM, Sun: 9:00 AM – 1:00 PM (Emergency 24×7)" },
  { key: "city", label: "City", hint: "Shown in the header and in search metadata.", placeholder: "India" },
];

function toForm(s: HospitalSettings): FormState {
  return {
    name: s.name, shortName: s.shortName, tagline: s.tagline, phone: s.phone,
    whatsappNumber: s.whatsappNumber, emergencyNumber: s.emergencyNumber,
    email: s.email, address: s.address, hours: s.hours, city: s.city,
  };
}

export default function SettingsAdmin({ appointments, enquiries, doctors, settings }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[];
  settings: HospitalSettings;
}) {
  const { toasts, showToast, dismissToast } = useToasts();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<FormState>(() => toForm(settings));
  const [saved, setSaved] = useState<FormState>(() => toForm(settings));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const shellProps = {
    active: "settings" as const,
    title: "Settings",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Settings" }],
    appointments, enquiries, doctors,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  async function save() {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save settings.");
        showToast(data.error || "Could not save settings.", "error");
        return;
      }
      const next = toForm(data.settings as HospitalSettings);
      setForm(next);
      setSaved(next);
      showToast("Settings saved — the public site now shows the new details.");
    } catch {
      setError("Could not save settings. Check your connection and try again.");
      showToast("Could not save settings.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function resetToDefaults() {
    if (!window.confirm("Reset all hospital details to the defaults? Your saved changes will be removed.")) return;
    setError("");
    setResetting(true);
    try {
      const res = await fetch("/api/admin/settings", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not reset settings.");
        showToast(data.error || "Could not reset settings.", "error");
        return;
      }
      const next = toForm(data.settings as HospitalSettings);
      setForm(next);
      setSaved(next);
      showToast("Settings reset to defaults.");
    } catch {
      setError("Could not reset settings. Check your connection and try again.");
      showToast("Could not reset settings.", "error");
    } finally {
      setResetting(false);
    }
  }

  return (
    <AdminShell {...shellProps}>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <section aria-labelledby="config-heading" className="rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <h2 id="config-heading" className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">Hospital details</h2>
        <p className="mt-1 text-sm text-muted">
          Edit the hospital&apos;s name, numbers and address here — changes appear on the public site immediately, with no code change or rebuild.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => { e.preventDefault(); void save(); }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.key === "tagline" || f.key === "address" || f.key === "hours" ? "sm:col-span-2" : ""}>
                <label htmlFor={`setting-${f.key}`} className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">
                  {f.label}
                </label>
                {f.key === "address" ? (
                  <textarea
                    id={`setting-${f.key}`}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    rows={2}
                    className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)] dark:placeholder:text-[var(--admin-muted)]"
                  />
                ) : (
                  <AdminInput
                    id={`setting-${f.key}`}
                    type={f.type || "text"}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    autoComplete="off"
                  />
                )}
                <p className="mt-1 text-xs text-muted">{f.hint}</p>
              </div>
            ))}
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <AdminButton variant="orange" className="min-w-36" onClick={save} disabled={saving || !dirty}>
              {saving ? "Saving…" : "Save settings"}
            </AdminButton>
            <AdminButton variant="secondary" onClick={resetToDefaults} disabled={resetting || saving}>
              {resetting ? "Resetting…" : "Reset to defaults"}
            </AdminButton>
            {dirty && <p className="text-sm font-semibold text-warning">Unsaved changes</p>}
            {!dirty && <p className="text-sm text-muted">All changes saved — the public site shows these values.</p>}
          </div>
        </form>
      </section>

      <section aria-labelledby="appearance-heading" className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <h2 id="appearance-heading" className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">Appearance</h2>
        <p className="mt-2 text-sm text-muted">
          Toggle is in the top bar — choice is remembered in this browser. The sun/moon button in the header switches
          the admin between light and dark mode and stores the choice in this browser&apos;s local storage.
        </p>
      </section>

      <section aria-labelledby="password-heading" className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
        <h2 id="password-heading" className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">Admin password</h2>
        <p className="mt-2 text-sm text-muted">
          Admin password is set by the ADMIN_PASSWORD env var. Change it in .env.local / your hosting env vars and restart.
        </p>
        <p className="mt-2 text-sm text-muted">
          There is no password-change form here — the password lives only in the environment, never in the database or in code.
        </p>
      </section>
    </AdminShell>
  );
}
