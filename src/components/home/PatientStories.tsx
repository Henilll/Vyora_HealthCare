"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Reveal } from "./Reveal";

const stories = [
  {
    quote: "The doctors explained everything clearly and never rushed us. We always knew what would happen next.",
    attribution: "Family of a cardiology patient",
    initials: "CP",
  },
  {
    quote: "Booking was simple, and the team called to confirm before our visit. The hospital felt calm and organised.",
    attribution: "Orthopaedics patient",
    initials: "OP",
  },
  {
    quote: "My child's paediatrician was patient and kind, and answered every question we had.",
    attribution: "Parent of a paediatrics patient",
    initials: "PP",
  },
];

export default function PatientStories() {
  const [index, setIndex] = useState(0);
  const total = stories.length;
  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);
  const s = stories[index];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:py-24" aria-labelledby="home-stories-heading">
      <Reveal>
        <p className="text-center text-sm font-bold uppercase tracking-widest text-coral-dark">Patient stories</p>
        <h2 id="home-stories-heading" className="mx-auto mt-2 max-w-2xl text-center font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
          In their words.
        </h2>
        <figure aria-live="polite" className="mx-auto mt-10 max-w-3xl rounded-[2.5rem] border border-line bg-white p-8 text-center shadow-card sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-light font-display text-xl font-semibold text-teal-dark" aria-hidden>
            {s.initials}
          </span>
          <Quote className="mx-auto mt-6 h-8 w-8 text-coral" aria-hidden />
          <blockquote className="mt-4 font-display text-2xl font-medium leading-snug text-midnight sm:text-3xl">
            &ldquo;{s.quote}&rdquo;
          </blockquote>
          <p className="mt-4 flex items-center justify-center gap-1" aria-label="Sample rating 5 out of 5 — demonstration only">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
            ))}
          </p>
          <figcaption className="mt-3 text-sm font-semibold text-muted">
            Sample testimonial — {s.attribution}. No patient photos are used; initials stand in for names.
          </figcaption>
        </figure>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={prev} aria-label="Show previous patient story" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <p className="text-sm font-semibold text-muted" aria-label={`Story ${index + 1} of ${total}`}>{index + 1} / {total}</p>
          <button type="button" onClick={next} aria-label="Show next patient story" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card transition hover:bg-midnight hover:text-white">
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </Reveal>
    </section>
  );
}
