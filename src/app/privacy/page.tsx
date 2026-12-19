import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy policy for the Vyora Clinical Solution demo website." };
const sections = [
  { t: "What we collect", d: "When you request an appointment we collect your name, phone number and optional email, plus the speciality, doctor, date and time you chose. Enquiry forms collect your name, phone, email and message. We do not collect symptoms, medical history or reports in these forms — please do not share them here." },
  { t: "How we use it", d: "Your details are used only to respond to your appointment request or enquiry and to manage appointments. Appointment requests are subject to hospital confirmation." },
  { t: "How we store it", d: "In this demo, requests are stored in the site's local data store, and in Supabase if a Supabase project is connected. Patient information is never shown publicly and is not shared with third parties for marketing." },
  { t: "Your choices", d: "You can ask for your appointment request or enquiry to be removed by contacting the hospital and quoting your reference code. For a real hospital deployment, this policy must be reviewed by the hospital's legal team and updated with the hospital's real address, contact details and data practices." },
];
export default function Privacy() {
  return (
    <div>
      <PageHeader
        eyebrow="Privacy Policy"
        title="Your privacy matters."
        text="Last updated: December 2026. This is a demonstration website."
        cta={false}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:py-14">
        <div className="space-y-5">
          {sections.map((s) => (
            <section key={s.t} className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-midnight">{s.t}</h2>
              <p className="mt-3 leading-relaxed text-muted sm:text-lg">{s.d}</p>
            </section>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted">
          Questions about privacy? <Link href="/contact" className="font-bold text-teal-dark hover:underline">Contact us</Link> or <Link href="/" className="font-bold text-teal-dark hover:underline">return home</Link>.
        </p>
      </div>
    </div>
  );
}
