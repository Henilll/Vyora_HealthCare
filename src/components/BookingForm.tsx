"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import DoctorAvatar from "@/components/DoctorAvatar";
import { doctors as staticDoctors, specialities, TIME_SLOTS, nextBookingDates } from "@/lib/data";
import type { Doctor } from "@/lib/data";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CheckCircle2, Copy, CalendarPlus, Loader2 } from "lucide-react";
const patientSchema = z.object({
  patientName: z.string().min(2, "Please enter the patient's full name"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email address").optional().or(z.literal("")),
});
type PatientValues = z.infer<typeof patientSchema>;
const STEP_LABELS = ["Speciality & Doctor", "Date & Time", "Your Details", "Review"];
export default function BookingForm({ doctors = staticDoctors }: { doctors?: Doctor[] }) {
  const params = useSearchParams();
  const initialDoctor = params.get("doctor") || "";
  const initialSpeciality = params.get("speciality") || "";
  /* Homepage booking strip may also prefill the date (yyyy-mm-dd). Only a
     date in the bookable window (tomorrow to +16 days, not a Sunday) is
     accepted; anything else is ignored. Validation, API submission and
     duplicate protection are unchanged. */
  const initialDate = (() => {
    const raw = params.get("date") || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return "";
    const d = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(d.getTime()) || d.getDay() === 0) return "";
    const tomorrow = new Date(); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
    const latest = new Date(tomorrow); latest.setDate(latest.getDate() + 15);
    return d >= tomorrow && d <= latest ? raw : "";
  })();
  const [step, setStep] = useState(1);
  /* Doctor-only entry (e.g. ?doctor=… with no ?speciality=…): infer the
     speciality from the doctor so step 1 is already satisfiable. */
  const [speciality, setSpeciality] = useState(
    initialSpeciality || doctors.find((d) => d.slug === initialDoctor)?.specialitySlug || ""
  );
  const [doctorSlug, setDoctorSlug] = useState(initialDoctor);
  const [date, setDate] = useState(initialDate);
  const [slot, setSlot] = useState("");
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [patient, setPatient] = useState<PatientValues | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const dates = useMemo(() => nextBookingDates(14), []);
  const filteredDoctors = useMemo(() => speciality ? doctors.filter((d) => d.specialitySlug === speciality) : doctors, [speciality]);
  const doctor = doctors.find((d) => d.slug === doctorSlug);
  /* Per-doctor time slots: when the doctor has slots set in the admin panel,
     only those are offered; otherwise all 8 global slots (09:00–17:00). */
  const availableSlots = doctor?.slots && doctor.slots.length > 0 ? doctor.slots : TIME_SLOTS;
  /* Effective speciality: the chosen one, or the selected doctor's own
     speciality when only a doctor was picked. */
  const spec = specialities.find((s) => s.slug === (speciality || doctor?.specialitySlug || ""));
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PatientValues>({ resolver: zodResolver(patientSchema) });
  async function submit(values: PatientValues) {
    setSubmitError(""); setSubmitting(true);
    try {
    const res = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ speciality: spec?.name || "", doctorSlug, doctorName: doctor?.name || "", date, slot, ...values }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setSubmitError(data.error || "Could not submit. Please try again."); return; }
    setReference(data.reference || "");
    setStep(5);
    } finally { setSubmitting(false); }
  }
  async function copyReference() {
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = reference;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); setCopied(true); } catch { /* copy unavailable */ }
      document.body.removeChild(ta);
    }
  }
  function downloadIcs() {
    if (!date || !slot || !patient) return;
    const start = new Date(`${date}T${slot}:00`);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const fmt = (d: Date) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Vyora Clinical Solution//Appointment Request//EN",
      "BEGIN:VEVENT",
      `UID:${reference || "vyora-request"}@vyora.demo`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      "SUMMARY:Appointment — Vyora Clinical Solution (request, subject to confirmation)",
      `DESCRIPTION:Appointment request ${reference || ""} with ${doctor?.name || ""} (${spec?.name || ""}). Subject to hospital confirmation.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vyora-appointment-${reference || "request"}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  function bookAnother() {
    setStep(1);
    setReference("");
    setDate("");
    setSlot("");
    setPatient(null);
    setSubmitError("");
    setCopied(false);
  }
  if (step === 5) return (
    <div role="status" className="rounded-xl border border-teal/40 bg-teal-light p-6 text-center sm:p-8">
      <CheckCircle2 className="mx-auto h-12 w-12 text-teal-dark" aria-hidden />
      <h2 className="mt-3 font-heading text-2xl font-bold text-navy">Appointment request received</h2>
      <p className="mx-auto mt-3 max-w-lg text-muted">Thank you. {doctor?.name ? `${doctor.name} — ` : ""}{spec?.name || ""} on {date} at {slot}. Appointment requests are subject to hospital confirmation — our team will call you on the number you shared. Please keep your reference code handy.</p>
      <div className="mx-auto mt-5 flex max-w-md items-center justify-between gap-3 rounded-lg border border-teal/40 bg-white px-4 py-3">
        <span className="min-w-0 text-left">
          <span className="block text-sm font-semibold text-muted">Your reference code</span>
          <span className="block truncate font-heading text-lg font-bold tracking-wide text-navy">{reference}</span>
        </span>
        <button type="button" onClick={copyReference} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-teal px-3 py-2 text-sm font-semibold text-teal-dark hover:bg-teal-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal" aria-label="Copy reference code">
          <Copy className="h-4 w-4" aria-hidden />{copied ? "Copied" : "Copy"}
        </button>
      </div>
      {patient && (
        <table className="mx-auto mt-6 w-full max-w-md border-collapse overflow-hidden rounded-xl border border-line bg-white text-left text-sm">
          <caption className="sr-only">Booking summary</caption>
          <tbody>
            {[["Doctor", doctor?.name || "—"], ["Speciality", spec?.name || "—"], ["Date", date], ["Time slot", slot], ["Patient", patient.patientName], ["Phone", patient.phone]].map(([k, v]) => (
              <tr key={k} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-4 py-2.5 font-semibold text-muted">{k}</th>
                <td className="px-4 py-2.5 font-semibold text-navy">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button type="button" onClick={downloadIcs} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white hover:bg-navyLight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">
          <CalendarPlus className="h-4 w-4" aria-hidden />Add to calendar (.ics)
        </button>
        <button type="button" onClick={bookAnother} className="inline-flex w-full items-center justify-center rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-navy hover:border-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">
          Book another appointment
        </button>
        <Link href="/doctors" className="inline-flex w-full items-center justify-center rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-navy hover:border-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">
          View doctors
        </Link>
      </div>
      <p className="mt-5 text-sm text-muted">This is a demo booking. No real appointment has been confirmed.</p>
    </div>
  );
  return (
    <div>
      {/* Compact progress (mobile): dots + "Step X of 4" */}
      <div className="mb-6 sm:hidden">
        <div className="flex items-center gap-2" aria-hidden="true">
          {STEP_LABELS.map((label, i) => (
            <span key={label} className={`h-2.5 flex-1 rounded-full ${step > i + 1 ? "bg-teal" : step === i + 1 ? "bg-navy" : "bg-line"}`} />
          ))}
        </div>
        <p className="mt-2 text-sm font-semibold text-navy">Step {step} of 4: {STEP_LABELS[step - 1]}</p>
      </div>
      {/* Full progress indicator (sm and up) */}
      <ol className="mb-8 hidden items-start sm:flex" aria-label="Booking steps">
        {STEP_LABELS.map((label, i) => {
          const n = i + 1;
          const isCurrent = step === n;
          const isDone = step > n;
          return (
            <li key={label} className="flex flex-1 items-start last:flex-none" aria-current={isCurrent ? "step" : undefined}>
              <span className="flex flex-col items-center gap-1.5 text-center">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${isCurrent ? "bg-navy text-white ring-4 ring-teal/20" : isDone ? "bg-teal text-white" : "bg-mist text-muted ring-1 ring-line"}`}>
                  {isDone ? <Check className="h-5 w-5" aria-hidden /> : n}
                </span>
                <span className={`max-w-24 text-sm font-semibold leading-tight ${isCurrent ? "text-navy" : isDone ? "text-teal-dark" : "text-muted"}`}>{label}</span>
              </span>
              {n < STEP_LABELS.length && <span className={`mx-2 mt-4 h-0.5 flex-1 ${step > n ? "bg-teal" : "bg-line"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
      <div aria-live="polite">
      {step === 1 && (
        <div className="space-y-6">
          <div><label htmlFor="bk-spec" className="text-sm font-semibold">Select speciality</label>
            <select id="bk-spec" value={speciality} onChange={(e) => { setSpeciality(e.target.value); setDoctorSlug(""); setSlot(""); }} className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
              <option value="">Choose a speciality</option>
              {specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select></div>
          <fieldset><legend className="text-sm font-semibold">Select doctor</legend>
            <div className="mt-2 grid gap-3 md:grid-cols-2">
              {filteredDoctors.map((d) => {
                const selected = doctorSlug === d.slug;
                return (
                <button key={d.slug} type="button" onClick={() => { setDoctorSlug(d.slug); setSpeciality(d.specialitySlug); setSlot(""); }} aria-pressed={selected} className={`flex items-start gap-3 rounded-xl border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${selected ? "border-teal bg-teal-light ring-2 ring-teal" : "border-line bg-white hover:border-teal"}`}>
                  <DoctorAvatar doctor={d} width={56} height={56} className="h-14 w-14 shrink-0 rounded-full object-cover object-top" />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="block font-bold text-navy">{d.name}</span>
                      {selected && <span className="rounded-full bg-teal px-2 py-0.5 text-xs font-bold text-white">Selected</span>}
                    </span>
                    <span className="block text-sm text-muted">{d.speciality} · {d.qualifications}</span>
                    <span className="block text-sm text-muted">Available: {d.availableDays}</span>
                  </span>
                </button>
                );
              })}
            </div></fieldset>
          {doctor && spec && (
            <p className="rounded-lg bg-teal-light px-4 py-3 text-sm font-semibold text-teal-dark" role="status">
              Selected: {doctor.name} — {spec.name} · Available {doctor.availableDays}
            </p>
          )}
          <button type="button" disabled={!doctorSlug} onClick={() => setStep(2)} className="w-full rounded-lg bg-navy px-6 py-3 font-bold text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Continue to Date &amp; Time</button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-6">
          <fieldset><legend className="text-sm font-semibold">Select a date (next 14 days, no Sundays)</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {dates.map((d) => <button key={d.value} type="button" onClick={() => setDate(d.value)} aria-pressed={date === d.value} className={`min-h-11 rounded-lg border px-3 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${date === d.value ? "border-teal bg-teal text-white" : "border-line bg-white hover:border-teal"}`}>{d.label}</button>)}
            </div></fieldset>
          <fieldset><legend className="text-sm font-semibold">Select a time slot{doctor ? ` — times offered by ${doctor.name}` : ""}</legend>
            <div className="mt-2 flex flex-wrap gap-2">{availableSlots.map((t) => <button key={t} type="button" onClick={() => setSlot(t)} aria-pressed={slot === t} className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${slot === t ? "border-teal bg-teal text-white" : "border-line bg-white hover:border-teal"}`}>{t}</button>)}</div>
            <p className="mt-2 text-sm text-muted">Sample availability for this demo — the hospital confirms the final slot.</p></fieldset>
          <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => setStep(1)} className="w-full rounded-lg border border-line px-5 py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Back</button><button type="button" disabled={!date || !slot} onClick={() => setStep(3)} className="w-full rounded-lg bg-navy px-6 py-3 font-bold text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Continue to Your Details</button></div>
        </div>
      )}
      {step === 3 && (
        <form onSubmit={handleSubmit((v) => { setPatient(v); setStep(4); })} className="space-y-4" noValidate>
          <div>
            <label htmlFor="bk-name" className="text-sm font-semibold">Patient full name</label>
            <p id="bk-name-hint" className="mt-0.5 text-sm text-muted">Enter the full name of the person the appointment is for.</p>
            <input id="bk-name" {...register("patientName")} aria-invalid={Boolean(errors.patientName)} aria-describedby={`bk-name-hint${errors.patientName ? " bk-name-error" : ""}`} className={`mt-1 w-full rounded-lg border px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${errors.patientName ? "border-red-600" : "border-line"}`} autoComplete="name" />
            {errors.patientName && <p id="bk-name-error" role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors.patientName.message}</p>}
          </div>
          <div>
            <label htmlFor="bk-phone" className="text-sm font-semibold">Phone (10-digit Indian mobile)</label>
            <p id="bk-phone-hint" className="mt-0.5 text-sm text-muted">The hospital will call this number to confirm your appointment.</p>
            <input id="bk-phone" {...register("phone")} inputMode="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={`bk-phone-hint${errors.phone ? " bk-phone-error" : ""}`} className={`mt-1 w-full rounded-lg border px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${errors.phone ? "border-red-600" : "border-line"}`} autoComplete="tel" />
            {errors.phone && <p id="bk-phone-error" role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors.phone.message}</p>}
          </div>
          <div>
            <label htmlFor="bk-email" className="text-sm font-semibold">Email (optional)</label>
            <p id="bk-email-hint" className="mt-0.5 text-sm text-muted">Optional — used only to share appointment updates.</p>
            <input id="bk-email" type="email" {...register("email")} aria-invalid={Boolean(errors.email)} aria-describedby={`bk-email-hint${errors.email ? " bk-email-error" : ""}`} className={`mt-1 w-full rounded-lg border px-3 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${errors.email ? "border-red-600" : "border-line"}`} autoComplete="email" />
            {errors.email && <p id="bk-email-error" role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors.email.message}</p>}
          </div>
          <p className="text-sm text-muted">We only collect your name, phone and optional email for this booking. Please do not share symptoms, medical history or reports.</p>
          {submitError && <p role="alert" className="text-sm font-semibold text-red-700">{submitError}</p>}
          <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => setStep(2)} className="w-full rounded-lg border border-line px-5 py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Back</button><button type="submit" className="w-full rounded-lg bg-navy px-6 py-3 font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Review Appointment</button></div>
        </form>
      )}
      {step === 4 && patient && (
        <div className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-navy">Review your appointment request</h2>
          <section aria-labelledby="review-doctor-heading" className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between gap-3 px-5 py-3">
              <h3 id="review-doctor-heading" className="text-sm font-bold text-navy">Doctor &amp; speciality</h3>
              <button type="button" onClick={() => setStep(1)} className="rounded-lg px-2 py-1 text-sm font-semibold text-teal-dark underline underline-offset-2 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">Edit doctor</button>
            </div>
            <dl className="divide-y divide-line border-t border-line">
              {[["Speciality", spec?.name || ""], ["Doctor", doctor?.name || ""]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt className="font-semibold text-muted">{k}</dt><dd className="text-right font-semibold text-navy">{v}</dd></div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="review-date-heading" className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between gap-3 px-5 py-3">
              <h3 id="review-date-heading" className="text-sm font-bold text-navy">Date &amp; time</h3>
              <button type="button" onClick={() => setStep(2)} className="rounded-lg px-2 py-1 text-sm font-semibold text-teal-dark underline underline-offset-2 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">Edit date</button>
            </div>
            <dl className="divide-y divide-line border-t border-line">
              {[["Date", date], ["Time", slot]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt className="font-semibold text-muted">{k}</dt><dd className="text-right font-semibold text-navy">{v}</dd></div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="review-details-heading" className="rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between gap-3 px-5 py-3">
              <h3 id="review-details-heading" className="text-sm font-bold text-navy">Your details</h3>
              <button type="button" onClick={() => setStep(3)} className="rounded-lg px-2 py-1 text-sm font-semibold text-teal-dark underline underline-offset-2 hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">Edit details</button>
            </div>
            <dl className="divide-y divide-line border-t border-line">
              {[["Patient", patient.patientName], ["Phone", patient.phone], ["Email", patient.email || "—"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm"><dt className="font-semibold text-muted">{k}</dt><dd className="text-right font-semibold text-navy">{v}</dd></div>
              ))}
            </dl>
          </section>
          {submitError && <p role="alert" className="text-sm font-semibold text-red-700">{submitError}</p>}
          <div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => setStep(3)} className="w-full rounded-lg border border-line px-5 py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto">Back</button><button type="button" disabled={submitting} onClick={() => submit(patient)} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-coral px-6 py-3 font-bold text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral sm:w-auto">{submitting ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden />Submitting…</> : "Submit Appointment Request"}</button></div>
        </div>
      )}
      </div>
      <p className="mt-8 rounded-lg bg-mist px-4 py-3 text-sm text-muted">Appointment requests are subject to hospital confirmation. A booking is not confirmed until the hospital contacts you.</p>
    </div>
  );
}
