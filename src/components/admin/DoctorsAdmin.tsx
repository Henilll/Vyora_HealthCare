"use client";
import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Plus, Table2 } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import {
  AdminButton, AdminDrawer, AdminInput, AdminModal, AdminSelect,
  EmptyState, SkeletonTable, ToastStack, useToasts,
} from "@/components/admin/ui";
import DoctorAvatar from "@/components/DoctorAvatar";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor, Speciality } from "@/lib/data";
import { TIME_SLOTS } from "@/lib/data";

/* Booking is never offered on Sundays, so only Mon–Sat are editable here.
   (Kept client-side: src/lib/doctors-server.ts must not be imported into a
   client component — it reads the file store via "fs".) */
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseDays(value: string): string[] {
  if (value.trim() === "Mon–Sat") return [...WEEKDAYS];
  return value.split(",").map((s) => s.trim()).filter((s) => WEEKDAYS.includes(s));
}

function splitList(value: string): string[] {
  return value.split(",").map((s) => s.trim()).filter(Boolean);
}

type FormState = {
  name: string;
  specialitySlug: string;
  qualifications: string;
  experienceYears: string;
  days: string[];
  slots: string[];
  languages: string;
  bio: string;
  expertise: string;
  consultationFee: string;
};

const emptyForm: FormState = {
  name: "",
  specialitySlug: "",
  qualifications: "",
  experienceYears: "",
  days: [],
  slots: [...TIME_SLOTS],
  languages: "",
  bio: "",
  expertise: "",
  consultationFee: "Consultation fee on enquiry",
};

function formFromDoctor(d: Doctor): FormState {
  return {
    name: d.name,
    specialitySlug: d.specialitySlug,
    qualifications: d.qualifications,
    experienceYears: String(d.experienceYears),
    days: parseDays(d.availableDays),
    slots: d.slots && d.slots.length > 0 ? [...d.slots] : [...TIME_SLOTS],
    languages: d.languages.join(", "),
    bio: d.bio,
    expertise: d.expertise.join(", "),
    consultationFee: d.consultationFee,
  };
}

function validateForm(f: FormState): string | null {
  if (f.name.trim().length < 2) return "Enter the doctor's full name.";
  if (!f.specialitySlug) return "Choose a speciality.";
  if (!f.qualifications.trim()) return "Enter qualifications, e.g. MBBS, MD.";
  const exp = Number(f.experienceYears);
  if (!Number.isInteger(exp) || exp < 0 || exp > 60) return "Experience must be a whole number of years between 0 and 60.";
  if (f.days.length === 0) return "Choose at least one available day (Mon–Sat).";
  if (f.slots.length === 0) return "Choose at least one time slot.";
  if (!f.consultationFee.trim()) return "Enter the consultation fee text.";
  return null;
}

function formToPayload(f: FormState) {
  return {
    name: f.name.trim(),
    specialitySlug: f.specialitySlug,
    qualifications: f.qualifications.trim(),
    experienceYears: Number(f.experienceYears),
    availableDays: f.days,
    slots: f.slots,
    languages: splitList(f.languages),
    bio: f.bio.trim(),
    expertise: splitList(f.expertise),
    consultationFee: f.consultationFee.trim(),
  };
}

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** Shared edit/add form fields. Used by the edit drawer and the add modal. */
function DoctorFormFields({ form, setForm, specialities }: {
  form: FormState;
  setForm: (f: FormState) => void;
  specialities: Speciality[];
}) {
  const set = (patch: Partial<FormState>) => setForm({ ...form, ...patch });
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="doc-name" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Full name</label>
        <AdminInput id="doc-name" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Dr Jane Doe" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="doc-speciality" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Speciality</label>
        <AdminSelect id="doc-speciality" value={form.specialitySlug} onChange={(e) => set({ specialitySlug: e.target.value })} className="w-full">
          <option value="">Choose a speciality…</option>
          {specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </AdminSelect>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="doc-qualifications" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Qualifications</label>
          <AdminInput id="doc-qualifications" value={form.qualifications} onChange={(e) => set({ qualifications: e.target.value })} placeholder="MBBS, MD" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="doc-experience" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Experience (years)</label>
          <AdminInput id="doc-experience" type="number" min={0} max={60} step={1} value={form.experienceYears} onChange={(e) => set({ experienceYears: e.target.value })} placeholder="10" inputMode="numeric" />
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-bold text-navy dark:text-[var(--admin-text)]">Available days</legend>
        <p className="mt-0.5 text-xs text-muted">Booking is never offered on Sundays.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {WEEKDAYS.map((day) => {
            const checked = form.days.includes(day);
            return (
              <label key={day} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold focus-within:ring-2 focus-within:ring-coral ${checked ? "border-coral bg-coral-light text-coral-dark dark:bg-orange-900/30 dark:text-orange-300" : "border-line bg-white text-navy dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]"}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => set({ days: toggleInList(form.days, day) })}
                  className="h-4 w-4 accent-coral"
                />
                {day}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-navy dark:text-[var(--admin-text)]">Time slots</legend>
        <p className="mt-0.5 text-xs text-muted">Only checked times can be booked for this doctor on the public site.</p>
        <div className="mt-2 flex gap-2">
          <button type="button" onClick={() => set({ slots: [...TIME_SLOTS] })} className="rounded-lg px-2 py-1 text-xs font-bold text-coral-dark underline underline-offset-2 hover:text-coral">Select all</button>
          <button type="button" onClick={() => set({ slots: [] })} className="rounded-lg px-2 py-1 text-xs font-bold text-muted underline underline-offset-2 hover:text-navy">Clear</button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => {
            const checked = form.slots.includes(slot);
            return (
              <label key={slot} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold focus-within:ring-2 focus-within:ring-coral ${checked ? "border-coral bg-coral-light text-coral-dark dark:bg-orange-900/30 dark:text-orange-300" : "border-line bg-white text-navy dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]"}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => set({ slots: toggleInList(form.slots, slot) })}
                  className="h-4 w-4 accent-coral"
                />
                {slot}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="doc-languages" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Languages (comma-separated)</label>
        <AdminInput id="doc-languages" value={form.languages} onChange={(e) => set({ languages: e.target.value })} placeholder="English, Hindi" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="doc-bio" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Bio</label>
        <textarea
          id="doc-bio"
          value={form.bio}
          onChange={(e) => set({ bio: e.target.value })}
          rows={4}
          placeholder="Short professional bio shown on the doctor's profile page."
          className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)] dark:placeholder:text-[var(--admin-muted)]"
        />
      </div>
      <div>
        <label htmlFor="doc-expertise" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Areas of expertise (comma-separated)</label>
        <AdminInput id="doc-expertise" value={form.expertise} onChange={(e) => set({ expertise: e.target.value })} placeholder="Preventive cardiology, Hypertension management" autoComplete="off" />
      </div>
      <div>
        <label htmlFor="doc-fee" className="mb-1 block text-sm font-bold text-navy dark:text-[var(--admin-text)]">Consultation fee</label>
        <AdminInput id="doc-fee" value={form.consultationFee} onChange={(e) => set({ consultationFee: e.target.value })} placeholder="Consultation fee on enquiry" autoComplete="off" />
      </div>
    </div>
  );
}

export default function DoctorsAdmin({ doctors, availability, appointments, enquiries, specialities }: {
  doctors: Doctor[]; availability: Record<string, boolean>;
  appointments: Appointment[]; enquiries: Enquiry[]; specialities: Speciality[];
}) {
  const { toasts, showToast, dismissToast } = useToasts();
  const [mounted, setMounted] = useState(false);
  const [list, setList] = useState<Doctor[]>(doctors);
  const [avail, setAvail] = useState(availability);
  const [search, setSearch] = useState("");
  const [specialityFilter, setSpecialityFilter] = useState("All");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  async function toggleAvail(slug: string, available: boolean) {
    const res = await fetch("/api/admin/availability", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, available }),
    });
    if (res.ok) setAvail({ ...avail, [slug]: available });
    showToast(res.ok ? "Availability updated." : "Could not update availability.", res.ok ? "success" : "error");
  }

  function openAdd() {
    setForm({ ...emptyForm, slots: [...TIME_SLOTS] });
    setFormError("");
    setAdding(true);
  }

  function openEdit(d: Doctor) {
    setForm(formFromDoctor(d));
    setFormError("");
    setEditing(d);
  }

  async function saveEdit() {
    if (!editing) return;
    const err = validateForm(form);
    if (err) { setFormError(err); return; }
    setFormError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: editing.slug, patch: formToPayload(form) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(data.error || "Could not save the doctor."); return; }
      setList((prev) => prev.map((d) => (d.slug === editing.slug ? (data.doctor as Doctor) : d)));
      showToast(`${data.doctor.name} updated — live on the public site.`);
      setEditing(null);
    } catch {
      setFormError("Could not save the doctor. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function saveAdd() {
    const err = validateForm(form);
    if (err) { setFormError(err); return; }
    setFormError("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/doctors", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formToPayload(form)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(data.error || "Could not add the doctor."); return; }
      setList((prev) => [...prev, data.doctor as Doctor]);
      showToast(`${data.doctor.name} added — live on the public site.`);
      setAdding(false);
    } catch {
      setFormError("Could not add the doctor. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((d) => {
      const matchesSearch = !q || [d.name, d.speciality].some((v) => v.toLowerCase().includes(q));
      const matchesSpeciality = specialityFilter === "All" || d.speciality === specialityFilter;
      return matchesSearch && matchesSpeciality;
    });
  }, [list, search, specialityFilter]);

  const shellProps = {
    active: "doctors" as const,
    title: "Doctors",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Doctors" }],
    appointments, enquiries, doctors: list,
    primaryAction: (
      <AdminButton variant="primary" onClick={openAdd}>
        <Plus className="h-4 w-4" aria-hidden /> Add doctor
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

  const slotSummary = (d: Doctor) => {
    const slots = d.slots && d.slots.length > 0 ? d.slots : TIME_SLOTS;
    return `${slots.length} of ${TIME_SLOTS.length} slots`;
  };

  const availToggle = (d: Doctor) => {
    const available = avail[d.slug] !== false;
    return (
      <button
        type="button"
        onClick={() => void toggleAvail(d.slug, !available)}
        aria-pressed={available}
        aria-label={`${available ? "Mark unavailable" : "Mark available"}: ${d.name}`}
        className={`w-full rounded-full px-3 py-2 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${available ? "bg-coral-light text-coral-dark dark:bg-orange-900/30 dark:text-orange-300" : "bg-red-100 text-red-800"}`}
      >
        {available ? "Available" : "Unavailable"}
      </button>
    );
  };

  return (
    <AdminShell {...shellProps}>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="doctor-search" className="sr-only">Search doctors by name or speciality</label>
          <AdminInput id="doctor-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or speciality…" />
        </div>
        <AdminSelect value={specialityFilter} onChange={(e) => setSpecialityFilter(e.target.value)} aria-label="Filter by speciality">
          <option value="All">All specialities</option>
          {specialities.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}
        </AdminSelect>
        <div className="flex items-center gap-1 rounded-xl bg-mist p-1 dark:bg-[var(--admin-surface-2)]" role="group" aria-label="View">
          <button type="button" onClick={() => setView("cards")} aria-pressed={view === "cards"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "cards" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
            <LayoutGrid className="h-4 w-4" aria-hidden /> Cards
          </button>
          <button type="button" onClick={() => setView("table")} aria-pressed={view === "table"} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral ${view === "table" ? "bg-white text-navy shadow-card dark:bg-[var(--admin-surface)] dark:text-[var(--admin-text)]" : "text-muted"}`}>
            <Table2 className="h-4 w-4" aria-hidden /> Table
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">{filtered.length} of {list.length} doctors shown</p>

      {filtered.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="No doctors match your search"
            body="Try a different name or speciality."
            action={<AdminButton variant="secondary" onClick={() => { setSearch(""); setSpecialityFilter("All"); }}>Clear filters</AdminButton>}
          />
        </div>
      ) : view === "cards" ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((d) => {
            const available = avail[d.slug] !== false;
            return (
              <li key={d.slug} className="rounded-2xl border border-line bg-white p-4 shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
                <div className="flex items-center gap-3">
                  <DoctorAvatar doctor={d} width={56} height={56} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-navy dark:text-[var(--admin-text)]">{d.name}</span>
                    <span className="block truncate text-sm text-muted">{d.speciality}</span>
                  </span>
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Experience</dt><dd>{d.experienceYears} yrs (sample)</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Days</dt><dd>{d.availableDays}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Times</dt><dd title={(d.slots && d.slots.length > 0 ? d.slots : TIME_SLOTS).join(", ")}>{slotSummary(d)}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-muted">Fee</dt><dd>{d.consultationFee}</dd></div>
                </dl>
                <div className="mt-4 space-y-2">
                  {availToggle(d)}
                  <AdminButton variant="secondary" className="w-full" onClick={() => openEdit(d)}>Edit</AdminButton>
                </div>
                <p className="mt-2 text-xs text-muted">{available ? "Showing as available to patients." : "Showing as unavailable to patients."}</p>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-3 overflow-auto rounded-2xl border border-line bg-white shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]" style={{ maxHeight: 640 }}>
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-mist dark:bg-[var(--admin-surface-2)]">
              <tr>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Doctor</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Speciality</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Experience</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Days</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Time slots</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]">Availability</th>
                <th scope="col" className="px-4 py-3 font-bold text-navy dark:text-[var(--admin-text)]"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.slug} className="border-t border-line hover:bg-mist/60 dark:border-[var(--admin-border)] dark:hover:bg-[var(--admin-surface-2)]">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-3">
                      <DoctorAvatar doctor={d} width={40} height={40} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                      <span className="font-bold text-navy dark:text-[var(--admin-text)]">{d.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">{d.speciality}</td>
                  <td className="px-4 py-3">{d.experienceYears} yrs (sample)</td>
                  <td className="px-4 py-3">{d.availableDays}</td>
                  <td className="px-4 py-3" title={(d.slots && d.slots.length > 0 ? d.slots : TIME_SLOTS).join(", ")}>{slotSummary(d)}</td>
                  <td className="px-4 py-3">{availToggle(d)}</td>
                  <td className="px-4 py-3">
                    <AdminButton variant="secondary" className="px-3 py-1.5" onClick={() => openEdit(d)}>Edit</AdminButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add doctor — real create via the doctors API */}
      {adding && (
        <AdminModal title="Add doctor" onClose={() => setAdding(false)} wide>
          <p className="text-sm text-muted">
            The new doctor is saved to the database and appears on the public site immediately.
            The page URL is generated from the name (e.g. “Dr Jane Doe” → /doctors/dr-jane-doe).
            New doctors have no photo — the public site shows an initials avatar.
          </p>
          <div className="mt-4">
            <DoctorFormFields form={form} setForm={setForm} specialities={specialities} />
          </div>
          {formError && <p role="alert" className="mt-3 text-sm font-semibold text-danger">{formError}</p>}
          <div className="mt-5 flex gap-3">
            <AdminButton variant="primary" className="flex-1" onClick={() => void saveAdd()} disabled={saving}>{saving ? "Adding…" : "Add doctor"}</AdminButton>
            <AdminButton variant="secondary" className="flex-1" onClick={() => setAdding(false)}>Cancel</AdminButton>
          </div>
        </AdminModal>
      )}

      {/* Edit drawer — full validated form, saved via the doctors API */}
      {editing && (
        <AdminDrawer title={`Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <DoctorAvatar doctor={editing} width={56} height={56} className="h-14 w-14 shrink-0 rounded-full object-cover" />
              <div>
                <p className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">{editing.name}</p>
                <p className="text-muted">{editing.speciality} · /doctors/{editing.slug}</p>
              </div>
            </div>
            <p className="rounded-xl bg-mist px-3 py-2.5 text-muted dark:bg-[var(--admin-surface-2)]">
              Changes are saved to the database and appear on the public site immediately.
              Changing the name does not change the doctor&apos;s page URL.
            </p>
            <DoctorFormFields form={form} setForm={setForm} specialities={specialities} />
            {formError && <p role="alert" className="text-sm font-semibold text-danger">{formError}</p>}
            <div>
              <h3 className="font-heading text-sm font-bold text-navy dark:text-[var(--admin-text)]">Availability</h3>
              <div className="mt-2">{availToggle(editing)}</div>
            </div>
            <div className="flex gap-3 pt-1">
              <AdminButton variant="primary" className="flex-1" onClick={() => void saveEdit()} disabled={saving}>{saving ? "Saving…" : "Save changes"}</AdminButton>
              <AdminButton variant="secondary" className="flex-1" onClick={() => setEditing(null)}>Cancel</AdminButton>
            </div>
          </div>
        </AdminDrawer>
      )}
    </AdminShell>
  );
}
