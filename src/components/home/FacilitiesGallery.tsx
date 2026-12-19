"use client";
import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal } from "./Reveal";

/* Labels match what the photos actually show — no ICU or Pharmacy photo exists,
   so those are not claimed here. */
const slides = [
  { img: "/images/hospital/operation-theatre.webp", alt: "Operation theatre at Vyora Clinical Solution", label: "Operation Theatre", text: "Modern surgical suites for planned procedures." },
  { img: "/images/hospital/diagnostics.webp", alt: "Diagnostic imaging facilities at Vyora Clinical Solution", label: "Diagnostics", text: "Imaging and laboratory support for accurate assessment." },
  { img: "/images/hospital/patient-room.webp", alt: "Patient room at Vyora Clinical Solution", label: "Patient Rooms", text: "Clean, calm rooms designed for rest and recovery." },
  { img: "/images/hospital/hospital-reception.webp", alt: "Reception at Vyora Clinical Solution", label: "Reception", text: "A welcoming first stop, with help for new visitors." },
  { img: "/images/hospital/hospital-lobby.webp", alt: "Hospital lobby at Vyora Clinical Solution", label: "Lobby", text: "Bright, spacious waiting areas for families." },
  { img: "/images/hospital/emergency-department.webp", alt: "Emergency department at Vyora Clinical Solution", label: "Emergency Department", text: "Urgent assessment, day and night." },
];

export default function FacilitiesGallery() {
  const [index, setIndex] = useState(0);
  const total = slides.length;
  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);
  const slide = slides[index];
  return (
    <section className="bg-cream py-20 sm:py-24" aria-labelledby="home-facilities-heading">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Facilities</p>
              <h2 id="home-facilities-heading" className="mt-2 font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
                Spaces built for healing.
              </h2>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={prev} aria-label="Show previous facility photo" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button type="button" onClick={next} aria-label="Show next facility photo" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </div>
        </Reveal>
        <Reveal className="mt-10">
          <figure className="relative overflow-hidden rounded-[2.5rem] shadow-lift">
            <div key={slide.img} className="home-kenburns relative aspect-[16/10] sm:aspect-[21/9]">
              <Image src={slide.img} alt={slide.alt} fill className="object-cover" sizes="100vw" />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/85 to-transparent p-6 pt-16 text-white sm:p-8">
              <p className="font-display text-2xl font-semibold sm:text-3xl">{slide.label}</p>
              <p className="mt-1 max-w-lg text-sm text-white/85 sm:text-base">{slide.text}</p>
              <p className="mt-3 text-sm font-semibold text-white/70" aria-label={`Photo ${index + 1} of ${total}`}>{index + 1} / {total}</p>
            </figcaption>
          </figure>
          <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Choose facility photo">
            {slides.map((s, i) => (
              <button
                key={s.label}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Photo ${i + 1}: ${s.label}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 rounded-full transition ${i === index ? "w-8 bg-coral" : "w-2.5 bg-line hover:bg-muted"}`}
              />
            ))}
          </div>
          <p className="mt-6 text-center">
            <a href="/facilities" className="font-bold text-teal-dark hover:underline">Explore facilities and infrastructure →</a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
