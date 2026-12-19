import type { Metadata } from "next";
import FaqAccordion from "@/components/FaqAccordion";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { CalendarCheck, Briefcase, Users, LogIn, LogOut, Receipt, Siren } from "lucide-react";
import { getHospitalSettings } from "@/lib/settings-server";
export const metadata: Metadata = { title: "Patient & Visitor Information", description: "Patient guide for Vyora Clinical Solution — appointment preparation, what to bring, visitor, admission, discharge and billing information." };
const sections = [
  { icon: CalendarCheck, t: "Appointment Preparation", d: "Book online or by phone, arrive 15 minutes early, and bring your appointment reference. If you are unwell on the day, call ahead so we can advise you." },
  { icon: Briefcase, t: "What to Bring", d: "A photo ID, your appointment reference, previous prescriptions and reports, and a list of medicines you currently take." },
  { icon: Users, t: "Visitor Guidelines", d: "Visitors are welcome during visiting hours. Please keep visits short and quiet, and follow the guidance of the nursing team in wards and intensive care." },
  { icon: LogIn, t: "Admission Information", d: "Admissions are arranged by your treating doctor. Our team will explain the admission process, the room options and the documents needed." },
  { icon: LogOut, t: "Discharge Information", d: "At discharge you will receive a summary, prescriptions and follow-up instructions. Please ask the team about anything that is unclear before you leave." },
  { icon: Receipt, t: "Billing Information", d: "Billing is explained before planned procedures where possible. Please ask for an estimate in advance and keep your receipts and insurance documents." },
];
export default async function PatientGuide() {
  const settings = await getHospitalSettings();
  return (
    <div>
      <PageHeader
        eyebrow="Patient Guide"
        title="Patient & visitor information."
        text="Clear, reassuring guidance for your visit — what to prepare, what to bring, and what to expect."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <article key={s.t} className="hover-lift rounded-3xl border border-line bg-white p-6 shadow-card sm:p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal/10 text-teal-dark"><s.icon className="h-6 w-6" aria-hidden /></span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-midnight">{s.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{s.d}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 rounded-[1.5rem] border border-red-200 bg-red-50 p-6 shadow-card sm:p-8">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-red-900"><Siren className="h-6 w-6" aria-hidden /> Emergency guidance</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-red-900/80">In a real emergency — chest pain, severe breathlessness, heavy bleeding, loss of consciousness or a serious accident — call {settings.emergencyDisplay} immediately and go to the nearest emergency department. Do not wait for an online appointment.</p>
        </div>
        <div className="mt-14">
          <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Frequently asked questions</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-midnight sm:text-4xl">Questions, answered.</h2>
          <div className="mt-8 max-w-3xl"><FaqAccordion items={[
            { q: "How do I book an appointment?", a: "Use the Book Appointment page: choose a speciality and doctor, pick a date and time, and share your name and phone number. Requests are subject to hospital confirmation." },
            { q: "Do I need a referral?", a: "No referral is needed for most outpatient consultations. Your doctor may refer you to another speciality if needed." },
            { q: "Can I reschedule or cancel?", a: "Yes — contact the hospital on the number shared in your confirmation message and quote your appointment reference." },
            { q: "What payment methods are available?", a: "Payment options are confirmed at the hospital. Please ask the billing team in advance for planned procedures." },
            { q: "Can international patients book?", a: "Yes. See the International Patients page for appointment coordination, travel and accommodation assistance." },
          ]} /></div>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
