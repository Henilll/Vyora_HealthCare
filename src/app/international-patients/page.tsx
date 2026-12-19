import type { Metadata } from "next";
import Image from "next/image";
import EnquiryForm from "@/components/EnquiryForm";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { CalendarCheck, Plane, BedDouble, Headphones } from "lucide-react";
export const metadata: Metadata = { title: "International Patients", description: "International patient assistance at Vyora Clinical Solution — appointment coordination, travel and accommodation help." };
const supports = [
  { icon: CalendarCheck, t: "Appointment Coordination", d: "Help choosing a specialist and scheduling consultations before you travel." },
  { icon: Plane, t: "Travel Assistance", d: "Information on visas, arrival and local transport. Confirm details with our team." },
  { icon: BedDouble, t: "Accommodation Assistance", d: "Guidance on nearby stays for patients and accompanying family." },
  { icon: Headphones, t: "Dedicated Support Contact", d: "One point of contact for enquiries, documents and follow-up." },
];
export default function InternationalPatients() {
  return (
    <div>
      <PageHeader
        eyebrow="International Patients"
        title="Care for patients travelling to India."
        text="Dedicated support for international patients — appointment coordination, travel information and accommodation assistance. Services described here are for demonstration; confirm availability before travelling."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
          <div>
            <div className="home-arch overflow-hidden shadow-lift"><Image src="/images/hospital/hospital-lobby.webp" alt="Vyora hospital lobby" width={1000} height={650} className="aspect-[10/7] w-full object-cover" /></div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {supports.map((s) => (
                <article key={s.t} className="hover-lift rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal/10 text-teal-dark"><s.icon className="h-5 w-5" aria-hidden /></span>
                  <h2 className="mt-3 font-display text-xl font-semibold text-midnight">{s.t}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted sm:text-base">{s.d}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-8"><EnquiryForm kind="international" heading="Medical enquiry — international patients" /></div>
        </div>
      </div>
      <CtaBand title="Travelling for treatment?" text="Send an enquiry first — our team will help you plan the visit before you travel." />
    </div>
  );
}
