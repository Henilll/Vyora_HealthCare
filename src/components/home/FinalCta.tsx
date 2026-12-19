import Link from "next/link";
import { Phone } from "lucide-react";
import { Reveal } from "./Reveal";
import { getHospitalSettings } from "@/lib/settings-server";

export default async function FinalCta() {
  const settings = await getHospitalSettings();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-4 sm:pb-28" aria-labelledby="home-final-cta-heading">
      <Reveal>
        <div className="home-grain overflow-hidden rounded-[2.5rem] bg-midnight px-6 py-16 text-center text-white shadow-lift sm:px-12">
          <h2 id="home-final-cta-heading" className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-tight text-white sm:text-6xl">
            Your health can&rsquo;t wait. Book in 60 seconds.
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/80">
            Choose a doctor, pick a time, and share your details — the hospital confirms your appointment.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 rounded-full bg-coral px-8 py-4 text-base font-bold text-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40"
            >
              Book Your Appointment
            </Link>
            <a
              href={`tel:${settings.emergencyNumber}`}
              aria-label={`Call emergency — ${settings.emergencyLabel}`}
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-8 py-4 text-base font-bold text-white transition duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            >
              <Phone className="h-5 w-5" aria-hidden /> {settings.emergencyLabel}
            </a>
          </div>
          <p className="mt-6 text-sm text-white/60">Sample availability — appointments are subject to hospital confirmation.</p>
        </div>
      </Reveal>
    </section>
  );
}
