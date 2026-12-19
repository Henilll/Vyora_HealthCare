import Link from "next/link";
import { Calendar, Phone } from "lucide-react";
import { getHospitalSettings } from "@/lib/settings-server";

/** Shared final CTA band for public pages. Coral primary, navy secondary. */
export default async function CtaBand({
  title = "Your health can't wait.",
  text = "Book an appointment in about a minute. Requests are subject to hospital confirmation.",
}: {
  title?: string;
  text?: string;
}) {
  const settings = await getHospitalSettings();
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:pb-24" aria-label="Book an appointment">
      <div className="home-grain relative overflow-hidden rounded-[2rem] bg-midnight px-6 py-12 text-center shadow-lift sm:px-12 sm:py-16">
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold leading-tight text-white sm:text-5xl">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-white/75">{text}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/book-appointment"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-coral px-7 py-3.5 text-base font-bold text-white shadow-lift transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark sm:w-auto"
          >
            <Calendar className="h-5 w-5" aria-hidden /> Book Appointment
          </Link>
          <a
            href={`tel:${settings.emergencyNumber}`}
            aria-label={settings.emergencyLabel}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-white/40 px-7 py-3.5 text-base font-bold text-white transition hover:bg-white/10 sm:w-auto"
          >
            <Phone className="h-5 w-5" aria-hidden /> {settings.emergencyLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
