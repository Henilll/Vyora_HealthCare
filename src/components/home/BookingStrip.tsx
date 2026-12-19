"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Search } from "lucide-react";
import { specialities, nextBookingDates } from "@/lib/data";
import { doctors as staticDoctors } from "@/lib/data";
import type { Doctor } from "@/lib/data";

export default function BookingStrip({ doctors = staticDoctors }: { doctors?: Doctor[] }) {
  const router = useRouter();
  const [speciality, setSpeciality] = useState("");
  const [doctorSlug, setDoctorSlug] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const dates = useMemo(() => nextBookingDates(14), []);
  const filteredDoctors = useMemo(
    () => (speciality ? doctors.filter((d) => d.specialitySlug === speciality) : doctors),
    [speciality]
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!speciality || !doctorSlug || !date) {
      setError("Please choose a department, a doctor and a date to check availability.");
      return;
    }
    const params = new URLSearchParams({ speciality, doctor: doctorSlug, date });
    router.push(`/book-appointment?${params.toString()}`);
  }

  return (
    <section aria-label="Check appointment availability" className="relative z-20 mx-auto -mt-12 max-w-6xl px-4">
      <form
        onSubmit={submit}
        className="grid gap-3 rounded-[2rem] border border-white/60 bg-white/90 p-4 shadow-lift backdrop-blur-xl md:grid-cols-[1fr_1fr_1fr_auto] md:p-5"
      >
        <div>
          <label htmlFor="strip-spec" className="text-xs font-bold uppercase tracking-wide text-muted">Department</label>
          <select
            id="strip-spec"
            value={speciality}
            onChange={(e) => { setSpeciality(e.target.value); setDoctorSlug(""); }}
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <option value="">Choose a department</option>
            {specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="strip-doctor" className="text-xs font-bold uppercase tracking-wide text-muted">Doctor</label>
          <select
            id="strip-doctor"
            value={doctorSlug}
            onChange={(e) => setDoctorSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <option value="">Choose a doctor</option>
            {filteredDoctors.map((d) => <option key={d.slug} value={d.slug}>{d.name} — {d.speciality}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="strip-date" className="text-xs font-bold uppercase tracking-wide text-muted">Date</label>
          <select
            id="strip-date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
          >
            <option value="">Pick a date</option>
            {dates.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-coral px-6 py-3.5 text-sm font-bold text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40 md:w-auto"
          >
            <Search className="h-4 w-4" aria-hidden /> Check Availability
          </button>
        </div>
        {error && (
          <p role="alert" className="flex items-center gap-2 text-sm font-semibold text-red-700 md:col-span-4">
            <CalendarCheck className="h-4 w-4" aria-hidden /> {error}
          </p>
        )}
      </form>
      <p className="mt-3 text-center text-sm text-muted">Sample availability for this demo — the hospital confirms the final slot.</p>
    </section>
  );
}
