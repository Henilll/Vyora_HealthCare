"use client";
import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { doctorInitials } from "@/components/DoctorAvatar";
import type { Doctor } from "@/lib/data";

export default function DoctorScroller({ doctors }: { doctors: Doctor[] }) {
  const [filter, setFilter] = useState("All");
  const trackRef = useRef<HTMLDivElement>(null);
  const chips = useMemo(() => ["All", ...Array.from(new Set(doctors.map((d) => d.speciality)))], []);
  const visible = useMemo(
    () => (filter === "All" ? doctors : doctors.filter((d) => d.speciality === filter)),
    [filter]
  );
  const scrollBy = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };
  return (
    <section className="bg-cream py-20 sm:py-24" aria-labelledby="home-doctors-heading">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Find your doctor</p>
            <h2 id="home-doctors-heading" className="mt-2 font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
              Meet the people who&rsquo;ll care for you.
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-muted">Sample profiles — verify credentials before publishing.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll doctors left" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll doctors right" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
        <div className="home-no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter doctors by speciality">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setFilter(chip)}
              aria-pressed={filter === chip}
              className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition ${filter === chip ? "bg-midnight text-white shadow-soft" : "border border-line bg-white text-navy hover:border-midnight"}`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={trackRef}
        className="home-no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-[max(1rem,calc((100vw-80rem)/2+1rem))]"
        aria-label="Doctors"
      >
        {visible.map((d) => (
          <article key={d.slug} className="w-[272px] shrink-0 snap-start overflow-hidden rounded-[2rem] border border-line bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift sm:w-[300px]">
            <div className="home-arch mx-4 mt-4 overflow-hidden">
              {d.image ? (
                <Image src={d.image} alt={`Portrait of ${d.name}`} width={600} height={600} className="aspect-square w-full object-cover object-top" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center bg-navy font-heading text-6xl font-extrabold text-white" role="img" aria-label={`No photo for ${d.name}`}>{doctorInitials(d.name)}</div>
              )}
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-coral-dark">{d.speciality}</p>
              <h3 className="mt-1 text-xl font-bold text-navy">{d.name}</h3>
              <p className="mt-1 text-sm text-muted">{d.qualifications}</p>
              <p className="mt-2 text-sm font-semibold text-ink">{d.experienceYears} yrs experience (sample)</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                <Clock className="h-4 w-4 shrink-0 text-teal" aria-hidden /> Next: {d.availableDays}
              </p>
              <div className="mt-4 flex gap-2">
                <Link href={`/doctors/${d.slug}`} className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-navy px-3 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-white">
                  Profile <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href={`/book-appointment?doctor=${d.slug}&speciality=${d.specialitySlug}`} className="inline-flex flex-1 items-center justify-center rounded-full bg-coral px-3 py-2.5 text-sm font-bold text-white hover:bg-coral-dark">
                  Book
                </Link>
              </div>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="py-10 text-muted">No doctors match this filter.</p>
        )}
      </div>
      <p className="mx-auto mt-6 max-w-7xl px-4 text-center">
        <Link href="/doctors" className="font-bold text-teal-dark hover:underline">View the full doctor directory →</Link>
      </p>
    </section>
  );
}
