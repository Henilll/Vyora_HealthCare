import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { HeartHandshake, Users, ShieldCheck } from "lucide-react";
export const metadata: Metadata = { title: "About Us", description: "About Vyora Clinical Solution — our approach to patient-first, multispeciality care in India." };
const values = [
  { icon: HeartHandshake, t: "Our Approach", d: "Listen first, explain clearly, and plan care together with the patient and family." },
  { icon: Users, t: "Our Team", d: "Specialists across twelve specialities, supported by nursing and diagnostic teams. Doctor profiles on this site are sample profiles — verify before publishing." },
  { icon: ShieldCheck, t: "Our Promise", d: "No exaggerated claims. Honest information, transparent communication, and care that respects your time and choices." },
];
export default function About() {
  return (
    <div>
      <PageHeader
        eyebrow="About Vyora"
        title="Patient booking. Hospital operations. One clinical solution."
        text="Vyora is a clinical solution for hospitals in India, bringing experienced specialists, modern infrastructure and patient-first care together under one roof."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="home-arch overflow-hidden shadow-lift">
            <Image src="/images/hospital/hospital-lobby.webp" alt="Vyora hospital lobby with natural light" width={1000} height={700} className="aspect-[10/7] w-full object-cover" />
          </div>
          <div className="space-y-4 text-base leading-relaxed text-muted sm:text-lg">
            <p>Our aim is simple: when you or a family member needs care, you should be able to find the right specialist, understand what will happen, and feel looked after at every step.</p>
            <p>That means unhurried consultations, clear explanations in plain language, coordinated care across specialities, and facilities designed for comfort — from reception and waiting areas to diagnostic rooms, operation theatres and patient rooms.</p>
            <p>We serve patients and families, people researching treatments, and international patients who need help coordinating appointments, travel and accommodation.</p>
          </div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {values.map((v) => (
            <article key={v.t} className="hover-lift rounded-3xl border border-line bg-white p-6 shadow-card sm:p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal/10 text-teal-dark"><v.icon className="h-6 w-6" aria-hidden /></span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-midnight">{v.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{v.d}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="overflow-hidden rounded-[1.5rem] shadow-card"><Image src="/images/hospital/medical-team.webp" alt="Vyora medical team" width={900} height={600} className="aspect-[3/2] w-full object-cover" /></div>
          <div className="overflow-hidden rounded-[1.5rem] shadow-card"><Image src="/images/hospital/hospital-reception.webp" alt="Vyora hospital reception" width={900} height={600} className="aspect-[3/2] w-full object-cover" /></div>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
