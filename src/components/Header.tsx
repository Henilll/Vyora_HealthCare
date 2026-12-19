"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Phone } from "lucide-react";
import { defaultSettings, type HospitalSettings } from "@/lib/settings";
const links = [
  { href: "/", label: "Home" }, { href: "/about", label: "About" },
  { href: "/specialities", label: "Specialities" }, { href: "/doctors", label: "Doctors" },
  { href: "/facilities", label: "Facilities" }, { href: "/patient-guide", label: "Patient Guide" },
  { href: "/contact", label: "Contact" },
];
/* ONE navbar site-wide: the floating glass pill, on every page.
   The old sticky inner-page header + navy top info bar were removed
   (2026-12-19) — the user wanted the home pill everywhere. The pill is
   fixed (out of flow), so every page's top section clears it with
   pt-24/sm:pt-28 (see PageHeader and the doctor/speciality detail pages).
   Settings come from the root layout (server) so an Admin → Settings save
   shows here with no rebuild. Defaults to the config seed when no prop. */
export default function Header({ settings = defaultSettings }: { settings?: HospitalSettings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      <div className={`mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-white/60 bg-white/80 shadow-lift backdrop-blur-xl transition-all duration-300 ${scrolled ? "py-1.5 pl-4 pr-1.5" : "py-2.5 pl-5 pr-2.5"}`}>
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Vyora Clinical Solution — home">
          <Image src="/images/brand/vyora-logo.webp" alt="Vyora Clinical Solution logo" width={36} height={36} className="h-9 w-9 shrink-0 rounded-xl object-cover" />
          <span className="leading-tight"><span className="block font-heading text-base font-extrabold tracking-wide text-navy sm:text-lg">VYORA</span><span className="hidden text-[11px] font-medium text-muted sm:block">Clinical Solution</span></span>
        </Link>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
          {links.map((l) => <Link key={l.href} href={l.href} className="text-sm font-semibold text-ink transition hover:text-coral-dark">{l.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href={`tel:${settings.emergencyNumber}`} aria-label={`Emergency 24 by 7 — ${settings.emergencyLabel}`} className="hidden items-center gap-1.5 rounded-full bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 md:inline-flex"><Phone className="h-3.5 w-3.5" aria-hidden /> Emergency 24×7</a>
          <Link href="/book-appointment" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-coral px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-coral-dark">Book Appointment</Link>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <nav className="mx-auto mt-2 max-w-6xl rounded-3xl border border-line bg-white/95 p-3 shadow-lift backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
          <ul className="space-y-1">{links.map((l) => <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 font-semibold text-ink hover:bg-cream">{l.label}</Link></li>)}
          <li><a href={`tel:${settings.emergencyNumber}`} className="mt-1 block rounded-2xl bg-red-600 px-4 py-3 text-center font-bold text-white">Emergency 24×7 — {settings.emergencyDisplay}</a></li></ul>
        </nav>
      )}
    </header>
  );
}
