"use client";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, MapPin, Stethoscope, HeartHandshake } from "lucide-react";
import { Reveal } from "./Reveal";

const steps = [
  { icon: CalendarCheck, title: "Book", text: "Choose a speciality and doctor, pick a date and time, and share your details. Your request is confirmed by the hospital." },
  { icon: MapPin, title: "Visit", text: "Arrive at the hospital — reception guides you to your consultation, with help for first-time visitors." },
  { icon: Stethoscope, title: "Treatment", text: "Your specialist plans your care with you, explains each step, and coordinates tests or follow-ups." },
  { icon: HeartHandshake, title: "Recovery", text: "Follow-up appointments, clear home-care guidance, and a team you can reach when you need them." },
];

export default function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setProgress(1);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:py-24" aria-labelledby="home-journey-heading">
      <Reveal>
        <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Your journey with us</p>
        <h2 id="home-journey-heading" className="mt-2 max-w-2xl font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
          Four steps. One calm path through care.
        </h2>
      </Reveal>
      <div ref={ref} className="relative mt-12">
        <div className="absolute left-0 right-0 top-7 hidden h-1 rounded-full bg-line md:block" aria-hidden />
        <div
          className="absolute left-0 top-7 hidden h-1 rounded-full bg-coral transition-[width] duration-[1400ms] ease-out md:block"
          style={{ width: `${progress * 100}%` }}
          aria-hidden
        />
        <ol
          className="home-no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:pb-0"
          tabIndex={0}
          aria-label="Your journey steps — swipe or scroll horizontally on mobile"
        >
          {steps.map((s, i) => (
            <li key={s.title} className="min-w-[268px] snap-start rounded-[2rem] border border-line bg-white p-6 shadow-card md:min-w-0 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-midnight text-white shadow-soft">
                <s.icon className="h-6 w-6" aria-hidden />
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-coral text-xs font-bold text-white">{i + 1}</span>
              </span>
              <h3 className="mt-5 font-display text-2xl font-semibold text-midnight">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
