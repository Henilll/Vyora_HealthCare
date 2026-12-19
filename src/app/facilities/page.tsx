import type { Metadata } from "next";
import Image from "next/image";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { getHospitalSettings } from "@/lib/settings-server";
export const metadata: Metadata = { title: "Facilities & Infrastructure", description: "Facilities at Vyora Clinical Solution — patient rooms, diagnostics, operation theatres, intensive care and reception areas." };
const items = [
  { img: "/images/hospital/patient-room.webp", t: "Patient Rooms", d: "Clean, calm rooms with space for a family member, designed for rest and recovery." },
  { img: "/images/hospital/diagnostics.webp", t: "Diagnostic Facilities", d: "Imaging and laboratory support that helps specialists assess accurately and quickly." },
  { img: "/images/hospital/operation-theatre.webp", t: "Operation Theatres", d: "Modern theatres with strict safety, hygiene and monitoring standards." },
  { img: "/images/hospital/hospital-reception.webp", t: "Reception & Waiting Areas", d: "Spacious, welcoming areas with clear signage and help at the front desk." },
  { img: "/images/hospital/hospital-lobby.webp", t: "Lobby & Common Areas", d: "Naturally lit, elegant spaces that make waiting more comfortable." },
  { img: "/images/hospital/medical-team.webp", t: "Intensive Care & Medical Teams", d: "Coordinated teams across specialities, with nursing support around the clock." },
];
export default async function Facilities() {
  const settings = await getHospitalSettings();
  return (
    <div>
      <PageHeader
        eyebrow="Facilities & Infrastructure"
        title="Modern facilities, designed around patients."
        text="Patient rooms, diagnostics, operation theatres and reception areas — all in one hospital."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <article key={f.t} className="hover-lift overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card transition hover:shadow-lift">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image src={f.img} alt={f.t} fill className="object-cover transition duration-500 hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div className="p-5 sm:p-6">
                <h2 className="font-display text-2xl font-semibold text-midnight">{f.t}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{f.d}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 rounded-[1.5rem] border border-line bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-midnight">Here when you need us</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted">Emergency care is available 24×7. In a real emergency, call {settings.emergencyDisplay} immediately.</p>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
