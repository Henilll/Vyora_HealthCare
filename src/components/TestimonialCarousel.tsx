"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  {
    quote: "The doctors explained everything clearly and never rushed us. We always knew what would happen next.",
    attribution: "Family of a cardiology patient",
  },
  {
    quote: "Booking was simple, and the team called to confirm before our visit. The hospital felt calm and organised.",
    attribution: "Orthopaedics patient",
  },
  {
    quote: "My child's paediatrician was patient and kind, and answered every question we had.",
    attribution: "Parent of a paediatrics patient",
  },
];

export default function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const total = testimonials.length;
  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);
  const t = testimonials[index];
  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <figure aria-live="polite" className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <Quote className="h-8 w-8 text-teal" aria-hidden />
        <blockquote className="mt-4 text-lg leading-relaxed text-ink sm:text-xl">{t.quote}</blockquote>
        <figcaption className="mt-4 text-sm font-semibold text-muted">
          Sample testimonial — {t.attribution}
        </figcaption>
      </figure>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Show previous testimonial"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card hover:bg-mist"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <p className="text-sm font-semibold text-muted" aria-label={`Testimonial ${index + 1} of ${total}`}>
          {index + 1} / {total}
        </p>
        <button
          type="button"
          onClick={next}
          aria-label="Show next testimonial"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-navy shadow-card hover:bg-mist"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div className="mt-3 flex justify-center gap-2" role="tablist" aria-label="Choose testimonial">
        {testimonials.map((item, i) => (
          <button
            key={item.attribution}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Testimonial ${i + 1}: ${item.attribution}`}
            onClick={() => setIndex(i)}
            className={`h-2.5 rounded-full transition ${i === index ? "w-8 bg-teal" : "w-2.5 bg-line hover:bg-muted"}`}
          />
        ))}
      </div>
    </div>
  );
}
