import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { specialities } from "@/lib/data";
import { getDoctors } from "@/lib/doctors-server";
export const metadata: Metadata = { title: "Medical Specialities", description: "Twelve medical specialities at Vyora Clinical Solution — cardiology, neurology, orthopaedics, oncology and more." };
export default async function SpecialitiesPage() {
  const doctors = await getDoctors();
  const doctorsForSpeciality = (slug: string) => {
    const s = specialities.find((x) => x.slug === slug);
    if (!s) return [];
    return doctors.filter((d) => d.specialitySlug === slug || s.doctorSlugs.includes(d.slug));
  };
  return (
    <div>
      <PageHeader
        eyebrow="Departments"
        title="Twelve specialities, one roof."
        text="Coordinated care across twelve specialities. Open a speciality to see its services and doctors."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {specialities.map((s, i) => (
            <article
              key={s.slug}
              className={`hover-lift overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card transition hover:shadow-lift ${i === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-1" : ""}`}
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image src={s.image} alt={`${s.name} at Vyora Clinical Solution`} fill className="object-cover transition duration-500 hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
              </div>
              <div className="p-5 sm:p-6">
                <h2 className="font-display text-2xl font-semibold text-midnight">{s.name}</h2>
                <p className="mt-1 text-sm font-semibold text-teal-dark">{s.tagline}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{s.description}</p>
                <p className="mt-3 text-sm text-muted">Doctors: {doctorsForSpeciality(s.slug).map((d) => d.name).join(", ") || "Consulting team"}</p>
                <Link href={`/specialities/${s.slug}`} className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-midnight px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navyLight">
                  Explore speciality <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
