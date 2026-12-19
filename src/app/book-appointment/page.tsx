import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CalendarCheck, Phone, ShieldCheck } from "lucide-react";
import BookingForm from "@/components/BookingForm";
import PageHeader from "@/components/PageHeader";
import { getDoctors } from "@/lib/doctors-server";
import { getHospitalSettings } from "@/lib/settings-server";
export const metadata: Metadata = { title: "Book an Appointment", description: "Book an appointment with a specialist at Vyora Clinical Solution." };
export default async function BookAppointment() {
  const doctors = await getDoctors();
  const settings = await getHospitalSettings();
  return (
    <div>
      <PageHeader
        eyebrow="Book an Appointment"
        title="Book in about a minute."
        text="Choose a speciality and doctor, pick a date and time, and share your contact details. Appointment requests are subject to hospital confirmation."
        cta={false}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          <div className="rounded-[2rem] border border-line bg-white p-5 shadow-card sm:p-8">
            <Suspense fallback={<div aria-hidden="true" className="space-y-4"><div className="h-9 w-full animate-pulse rounded-full bg-mist" /><div className="h-12 w-full animate-pulse rounded-lg bg-mist" /><div className="grid gap-3 sm:grid-cols-2"><div className="h-24 animate-pulse rounded-xl bg-mist" /><div className="h-24 animate-pulse rounded-xl bg-mist" /></div><div className="h-12 w-56 animate-pulse rounded-lg bg-mist" /><span className="sr-only">Loading booking form…</span></div>}><BookingForm doctors={doctors} /></Suspense>
          </div>
          <aside className="space-y-5" aria-label="What happens next">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-midnight"><CalendarCheck className="h-5 w-5 text-teal" aria-hidden /> What happens next</h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-muted sm:text-base">
                <li><strong className="text-navy">1. Request —</strong> submit the form and keep your reference code.</li>
                <li><strong className="text-navy">2. Confirmation —</strong> the hospital confirms your slot and contacts you.</li>
                <li><strong className="text-navy">3. Visit —</strong> arrive 15 minutes early with a photo ID and your reference.</li>
              </ol>
            </div>
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-midnight"><ShieldCheck className="h-5 w-5 text-teal" aria-hidden /> Your details stay private</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">We only ask for your name, phone and optional email. We never ask for symptoms, medical history or reports in this form.</p>
            </div>
            <div className="rounded-3xl bg-midnight p-6 text-white shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold"><Phone className="h-5 w-5 text-teal" aria-hidden /> Prefer to call?</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/75">For appointments by phone, call {settings.phone}. In a real emergency, call {settings.emergencyDisplay}.</p>
              <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-midnight transition hover:bg-cream">Contact us</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
