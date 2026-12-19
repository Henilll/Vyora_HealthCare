"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube, Send } from "lucide-react";
import { defaultSettings, type HospitalSettings } from "@/lib/settings";
import { specialities } from "@/lib/data";
const socials = [
  { icon: Facebook, label: "Vyora on Facebook (demo link)" },
  { icon: Instagram, label: "Vyora on Instagram (demo link)" },
  { icon: Twitter, label: "Vyora on X (demo link)" },
  { icon: Youtube, label: "Vyora on YouTube (demo link)" },
];
/* Settings come from the root layout (server) so an Admin → Settings save
   shows here with no rebuild. Defaults to the config seed when no prop. */
export default function Footer({ settings = defaultSettings }: { settings?: HospitalSettings }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 font-heading text-xl font-extrabold"><Image src="/images/brand/vyora-logo.webp" alt="Vyora Clinical Solution logo" width={28} height={28} className="h-7 w-7 shrink-0 rounded-lg object-cover" /> VYORA</p>
          <p className="mt-3 text-sm leading-relaxed text-white/80">{settings.tagline} Comprehensive care under one roof.</p>
          <p className="mt-3 text-xs text-white/60">Doctors and testimonials are sample profiles.</p>
          <div className="mt-4 flex gap-2">
            {socials.map((s) => (
              <Link key={s.label} href="/contact" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
                <s.icon className="h-5 w-5" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
        <nav aria-label="Footer — important links">
          <h3 className="font-heading text-base font-bold text-white">Important Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {[["About Us","/about"],["Our Doctors","/doctors"],["Facilities","/facilities"],["Patient Guide","/patient-guide"],["International Patients","/international-patients"],["Privacy Policy","/privacy"],["Admin","/admin"]].map(([l,h]) => <li key={h}><Link className="hover:text-white hover:underline" href={h}>{l}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Footer — specialities">
          <h3 className="font-heading text-base font-bold text-white">Specialities</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            {specialities.slice(0,6).map((s) => <li key={s.slug}><Link className="hover:text-white hover:underline" href={`/specialities/${s.slug}`}>{s.name}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h3 className="font-heading text-base font-bold text-white">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden /> {settings.emergencyLabel}</li>
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" aria-hidden /> {settings.phone} — {settings.phoneLabel}</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" aria-hidden /> {settings.email}</li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" aria-hidden /> {settings.address}</li>
            <li>{settings.hours}</li>
          </ul>
          <div className="mt-5">
            <h3 className="font-heading text-base font-bold text-white">Health tips by email</h3>
            {subscribed ? (
              <p className="mt-3 rounded-xl bg-teal/20 px-4 py-3 text-sm font-semibold text-teal" role="status">Thank you for subscribing. This is a demo form — nothing was sent or stored.</p>
            ) : (
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e) => { e.preventDefault(); if (email.trim()) setSubscribed(true); }}
              >
                <label htmlFor="footer-newsletter" className="sr-only">Email address for health tips</label>
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-3 text-sm text-white placeholder:text-white/50"
                />
                <button type="submit" aria-label="Subscribe to health tips" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-coral text-white transition hover:bg-coral-dark">
                  <Send className="h-5 w-5" aria-hidden />
                </button>
              </form>
            )}
            <p className="mt-2 text-xs text-white/60">Demo form — no details are sent anywhere.</p>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="select-none overflow-hidden border-t border-white/10 px-4 pt-6">
        <p className="mx-auto max-w-7xl text-center font-heading text-[16vw] font-extrabold leading-[0.8] tracking-wide text-white/[0.05] sm:text-[11rem]">VYORA</p>
      </div>
      <div className="border-t border-white/15"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-4 py-4 text-xs text-white/70"><span>© {new Date().getFullYear()} Vyora Clinical Solution. All rights reserved.</span><span>Demo site — sample profiles, verify before publishing.</span></div></div>
    </footer>
  );
}
