import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";

/**
 * Shared premium page header for all public pages.
 * Cream background, Fraunces display H1, coral eyebrow.
 * The navbar is a FIXED floating pill on every page (out of flow), so this
 * needs the same top clearance as the home hero (pt-24/sm:pt-28) — never
 * the small pt-12, or the pill would cover the heading.
 */
export default function PageHeader({
  eyebrow,
  title,
  text,
  back,
  cta = true,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  back?: { href: string; label: string };
  cta?: boolean;
}) {
  return (
    <section className="home-grain overflow-hidden bg-cream pt-24 pb-10 sm:pt-28 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4">
        {back ? (
          <p className="mb-5">
            <Link
              href={back.href}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-white/80 px-4 py-2.5 text-sm font-bold text-navy shadow-card transition hover:border-teal hover:text-teal-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> {back.label}
            </Link>
          </p>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">{eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.05] text-midnight sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {text ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{text}</p> : null}
          </div>
          {cta ? (
            <Link
              href="/book-appointment"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-coral px-6 py-3.5 text-base font-bold text-white shadow-lift transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark"
            >
              <Calendar className="h-5 w-5" aria-hidden /> Book Appointment
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
