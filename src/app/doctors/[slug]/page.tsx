import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Languages, Clock } from "lucide-react";
import CtaBand from "@/components/CtaBand";
import { doctorInitials } from "@/components/DoctorAvatar";
import { TIME_SLOTS, nextBookingDates } from "@/lib/data";
import { getDoctorBySlug, getDoctorsForSpeciality, getSpecialitiesForDoctor } from "@/lib/doctors-server";
export async function generateStaticParams() {
  const { doctors } = await import("@/lib/data");
  return doctors.map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDoctorBySlug(slug);
  return { title: d ? `${d.name} — ${d.speciality}` : "Doctor", description: d ? `${d.name}, ${d.speciality} at Vyora Clinical Solution. Sample profile — verify before publishing.` : "" };
}
export default async function DoctorProfile({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) notFound();
  const related = await getSpecialitiesForDoctor(doctor.slug);
  const dates = nextBookingDates(7);
  const slots = doctor.slots && doctor.slots.length > 0 ? doctor.slots : TIME_SLOTS;
  return (
    <div>
      <section className="home-grain bg-cream pt-24 pb-10 sm:pt-28 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4">
          <Link href="/doctors" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white/80 px-4 py-2.5 text-sm font-bold text-navy shadow-card transition hover:border-teal hover:text-teal-dark">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All doctors
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pb-14 sm:pb-16">
        <div className="grid gap-8 lg:grid-cols-[380px_1fr] lg:gap-12">
          <div>
            <div className="home-arch overflow-hidden border border-line shadow-lift">
              {doctor.image ? (
                <Image src={doctor.image} alt={`Portrait of ${doctor.name}`} width={800} height={760} className="aspect-[1/1] w-full object-cover object-top" priority />
              ) : (
                <div className="flex aspect-[1/1] w-full items-center justify-center bg-navy font-heading text-8xl font-extrabold text-white" role="img" aria-label={`No photo for ${doctor.name}`}>{doctorInitials(doctor.name)}</div>
              )}
            </div>
            <div className="mt-5 rounded-3xl border border-line bg-white p-6 shadow-card">
              <h2 className="font-display text-xl font-semibold text-midnight">Consultation</h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted sm:text-base"><Clock className="h-4 w-4 shrink-0 text-teal" aria-hidden /> {doctor.availableDays} · {doctor.consultationFee}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-muted sm:text-base"><Languages className="h-4 w-4 shrink-0 text-teal" aria-hidden /> {doctor.languages.join(", ")}</p>
              <Link href={`/book-appointment?doctor=${doctor.slug}&speciality=${doctor.specialitySlug}`} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-coral px-5 py-3.5 font-bold text-white shadow-soft transition hover:bg-coral-dark sm:w-auto">
                <Calendar className="h-5 w-5" aria-hidden /> Book Appointment
              </Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">{doctor.speciality}</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.05] text-midnight sm:text-5xl">{doctor.name}</h1>
            <p className="mt-3 text-lg text-muted">{doctor.qualifications}</p>
            <p className="mt-1 font-semibold text-navy">{doctor.experienceYears} years experience (sample)</p>
            <p className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800">Sample profile — verify before publishing</p>
            <h2 className="mt-9 font-display text-2xl font-semibold text-midnight">About {doctor.name}</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted sm:text-lg">{doctor.bio}</p>
            <h2 className="mt-9 font-display text-2xl font-semibold text-midnight">Areas of expertise</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{doctor.expertise.map((e) => <li key={e} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy shadow-card">{e}</li>)}</ul>
            <h2 className="mt-9 font-display text-2xl font-semibold text-midnight">Available appointment slots (sample)</h2>
            <p className="mt-2 text-sm text-muted sm:text-base">Next 7 days (no Sundays) · {slots.join(", ")}</p>
            <div className="mt-4 flex flex-wrap gap-2">{dates.map((d) => <span key={d.value} className="min-h-11 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy shadow-card">{d.label}</span>)}</div>
            {related.length > 0 && (
              <div className="mt-9"><h2 className="font-display text-2xl font-semibold text-midnight">Related specialities</h2>
                <div className="mt-4 flex flex-wrap gap-2">{related.map((s) => <Link key={s.slug} href={`/specialities/${s.slug}`} className="min-h-11 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-navy shadow-card transition hover:border-teal hover:text-teal-dark">{s.name}</Link>)}</div></div>
            )}
            <p className="mt-9 text-sm text-muted">Doctors in the {doctor.speciality} team: {(await getDoctorsForSpeciality(doctor.specialitySlug)).map((d) => d.name).join(", ") || "—"}</p>
          </div>
        </div>
      </div>
      <CtaBand title={`Book with ${doctor.name}?`} text="Choose a date and time that suits you. Requests are subject to hospital confirmation." />
    </div>
  );
}
