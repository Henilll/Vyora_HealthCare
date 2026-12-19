import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Check } from "lucide-react";
import DoctorCard from "@/components/DoctorCard";
import CtaBand from "@/components/CtaBand";
import { specialityBySlug } from "@/lib/data";
import { getDoctorsForSpeciality } from "@/lib/doctors-server";
export async function generateStaticParams() {
  const { specialities } = await import("@/lib/data");
  return specialities.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = specialityBySlug(slug);
  return { title: s ? `${s.name} | Vyora` : "Speciality", description: s ? s.description : "" };
}
export default async function SpecialityDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spec = specialityBySlug(slug);
  if (!spec) notFound();
  const docs = await getDoctorsForSpeciality(spec.slug);
  return (
    <div>
      <section className="home-grain bg-cream pt-24 pb-10 sm:pt-28 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4">
          <Link href="/specialities" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white/80 px-4 py-2.5 text-sm font-bold text-navy shadow-card transition hover:border-teal hover:text-teal-dark">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All specialities
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pb-14 sm:pb-16">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Speciality</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] text-midnight sm:text-5xl lg:text-6xl">{spec.name}</h1>
            <p className="mt-3 text-lg font-semibold text-teal-dark">{spec.tagline}</p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted sm:text-lg">{spec.description}</p>
            <h2 className="mt-8 font-display text-2xl font-semibold text-midnight">Services</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {spec.services.map((s) => (
                <li key={s} className="flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-navy shadow-card sm:text-base">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-teal" aria-hidden /> {s}
                </li>
              ))}
            </ul>
            <Link href={`/book-appointment?speciality=${spec.slug}`} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-coral px-7 py-3.5 font-bold text-white shadow-lift transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark">
              <Calendar className="h-5 w-5" aria-hidden /> Book an Appointment
            </Link>
          </div>
          <div className="home-arch overflow-hidden shadow-lift">
            <Image src={spec.image} alt={`${spec.name} at Vyora Clinical Solution`} width={1000} height={700} className="aspect-[10/7] w-full object-cover" priority />
          </div>
        </div>
        <h2 className="mt-16 font-display text-3xl font-semibold text-midnight sm:text-4xl">Doctors in {spec.name}</h2>
        {docs.length === 0 ? <p className="mt-4 text-muted">Care is provided by our consulting team. Please enquire via the contact page for the current roster.</p> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{docs.map((d) => <DoctorCard key={d.slug} doctor={d} />)}</div>}
        <p className="mt-8 text-sm text-muted">Note: doctor profiles on this site are sample profiles — verify credentials before publishing.</p>
      </div>
      <CtaBand title={`Need care in ${spec.name}?`} text="Book an appointment with one of our specialists. Requests are subject to hospital confirmation." />
    </div>
  );
}
