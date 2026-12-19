"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, ChevronDown, HeartPulse, Brain, Bone, Ribbon, Activity, Droplets,
  Droplet, Sparkles, Baby, Flower2, Siren, Stethoscope,
} from "lucide-react";
import { specialities } from "@/lib/data";
import { Reveal } from "./Reveal";

const icons: Record<string, typeof HeartPulse> = {
  cardiology: HeartPulse,
  neurology: Brain,
  orthopaedics: Bone,
  oncology: Ribbon,
  gastroenterology: Activity,
  nephrology: Droplets,
  urology: Droplet,
  dermatology: Sparkles,
  paediatrics: Baby,
  gynaecology: Flower2,
  "general-medicine": Stethoscope,
  "emergency-medicine": Siren,
};

export default function BentoDepartments() {
  /* Mobile shows only the first 3 specialities (same order as the full list:
     Cardiology, Neurology, Orthopaedics) until "Show all" is tapped. */
  const [showAll, setShowAll] = useState(false);
  const firstThree = specialities.slice(0, 3);
  const emergency = specialities.find((s) => s.slug === "emergency-medicine")!;
  const cardiology = specialities.find((s) => s.slug === "cardiology")!;
  const rest = specialities.filter((s) => s.slug !== "emergency-medicine" && s.slug !== "cardiology");
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:py-24" aria-labelledby="home-departments-heading">
      <Reveal>
        <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Departments</p>
        <h2 id="home-departments-heading" className="mt-2 max-w-2xl font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
          Every kind of care, in one place.
        </h2>
        <p className="mt-3 max-w-xl leading-relaxed text-muted">
          Twelve specialities, one coordinated team. Hover a card to see what each department looks after.
        </p>
      </Reveal>
      {/* Mobile collapsed view: top 3 departments only (hidden on md+, hidden once expanded). */}
      <div className={`mt-10 grid grid-cols-1 gap-4 md:hidden ${showAll ? "hidden" : ""}`}>
        {firstThree.map((s) => {
          const Icon = icons[s.slug] ?? Stethoscope;
          return (
            <Link
              key={s.slug}
              href={`/specialities/${s.slug}`}
              className="group flex flex-col justify-between rounded-[2rem] border border-line bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40"
            >
              <span className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-light text-teal-dark transition duration-200 group-hover:scale-110 group-hover:bg-coral-light group-hover:text-coral-dark">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <ArrowUpRight className="h-5 w-5 text-muted transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral-dark" aria-hidden />
              </span>
              <span className="mt-6">
                <span className="block text-lg font-bold text-navy">{s.name}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{s.tagline}</span>
              </span>
            </Link>
          );
        })}
      </div>
      {/* Full bento grid: always on md+, on mobile only when expanded. */}
      <div id="home-departments-grid" className={`mt-10 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${showAll ? "grid" : "hidden md:grid"}`}>
        {/* Featured tall card: Emergency */}
        <Reveal className="sm:col-span-2 lg:row-span-2">
          <Link
            href={`/specialities/${emergency.slug}`}
            className="group relative block h-full min-h-[22rem] overflow-hidden rounded-[2rem] shadow-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/50 lg:min-h-full"
          >
            <Image src={emergency.image} alt="Emergency department at Vyora Clinical Solution" fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 1024px) 100vw, 50vw" />
            <span className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-midnight/25 to-transparent" aria-hidden />
            <span className="absolute inset-x-0 bottom-0 p-6 text-white">
              <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">24×7 Emergency</span>
              <span className="mt-3 block font-display text-3xl font-semibold">Emergency Medicine</span>
              <span className="mt-1 block text-sm leading-relaxed text-white/85">{emergency.tagline}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">Explore department <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </span>
          </Link>
        </Reveal>
        {/* Wide card: Cardiology */}
        <Reveal className="sm:col-span-2" delay={80}>
          <Link
            href={`/specialities/${cardiology.slug}`}
            className="group relative block h-full min-h-[11rem] overflow-hidden rounded-[2rem] shadow-card focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/50"
          >
            <Image src={cardiology.image} alt="Cardiology diagnostics at Vyora Clinical Solution" fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 1024px) 100vw, 50vw" />
            <span className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-midnight/40 to-transparent" aria-hidden />
            <span className="absolute inset-y-0 left-0 flex max-w-sm flex-col justify-center p-6 text-white">
              <span className="font-display text-2xl font-semibold">Cardiology</span>
              <span className="mt-1 text-sm text-white/85">{cardiology.tagline}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold">Explore <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span>
            </span>
          </Link>
        </Reveal>
        {rest.map((s, i) => {
          const Icon = icons[s.slug] ?? Stethoscope;
          return (
            <Reveal key={s.slug} delay={(i % 4) * 60}>
              <Link
                href={`/specialities/${s.slug}`}
                className="group flex h-full flex-col justify-between rounded-[2rem] border border-line bg-white p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40"
              >
                <span className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-light text-teal-dark transition duration-200 group-hover:scale-110 group-hover:bg-coral-light group-hover:text-coral-dark">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-muted transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-coral-dark" aria-hidden />
                </span>
                <span className="mt-6">
                  <span className="block text-lg font-bold text-navy">{s.name}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted">{s.tagline}</span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
      <button
        type="button"
        aria-expanded={showAll}
        aria-controls="home-departments-grid"
        onClick={() => setShowAll((v) => !v)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-navy shadow-card transition hover:border-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral md:hidden"
      >
        {showAll ? "Show less" : `Show all ${specialities.length} departments`}
        <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} aria-hidden />
      </button>
      <p className="mt-6 text-center">
        <Link href="/specialities" className="font-bold text-teal-dark hover:underline">View all twelve specialities →</Link>
      </p>
    </section>
  );
}
