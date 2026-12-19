import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Star } from "lucide-react";
import { getHospitalSettings } from "@/lib/settings-server";

export default async function Hero() {
  const settings = await getHospitalSettings();
  return (
    <section className="home-grain relative overflow-hidden bg-cream pb-20 pt-24 sm:pt-28" aria-labelledby="home-hero-heading">
      {/* Soft organic blobs */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-teal/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-56 h-80 w-80 rounded-full bg-coral/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-2">
        <div>
          <p className="home-hero-in home-hero-in-1 inline-flex items-center gap-2 rounded-full border border-teal/30 bg-white/80 px-4 py-1.5 text-sm font-bold text-teal-dark backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-teal" aria-hidden /> Vyora Clinical Solution
          </p>
          <h1
            id="home-hero-heading"
            className="home-hero-in home-hero-in-2 mt-5 font-display text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[0.98] tracking-tight text-midnight"
          >
            Care that feels like{" "}
            <em className="not-italic text-coral-dark underline decoration-coral/40 decoration-4 underline-offset-8">home</em>.
          </h1>
          <p className="home-hero-in home-hero-in-3 mt-6 max-w-xl text-lg leading-relaxed text-ink/80">
            Discover comprehensive medical care, advanced treatments and compassionate specialists — all under one roof.
          </p>
          <div className="home-hero-in home-hero-in-4 mt-8 flex flex-wrap gap-3">
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 rounded-full bg-coral px-7 py-4 text-base font-bold text-white shadow-lift transition duration-200 hover:-translate-y-0.5 hover:bg-coral-dark hover:shadow-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-coral/40"
            >
              <Calendar className="h-5 w-5" aria-hidden /> Book Appointment
            </Link>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-2 rounded-full border-2 border-midnight bg-white/70 px-7 py-4 text-base font-bold text-midnight backdrop-blur transition duration-200 hover:-translate-y-0.5 hover:bg-midnight hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal/40"
            >
              Find a Doctor <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="About Vyora">
            {["12 specialities", "8 specialists", "Same-day appointments — sample availability"].map((label) => (
              <li key={label} className="rounded-full border border-line bg-white/80 px-4 py-2 text-sm font-semibold text-navy backdrop-blur">
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">Demonstration site — doctors and testimonials are sample profiles. For appointments call {settings.phone}.</p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="home-arch home-hero-in home-hero-in-2 relative overflow-hidden shadow-lift">
            <Image
              src="/images/hospital/doctor-consultation.webp"
              alt="A doctor consulting a patient at Vyora Clinical Solution"
              width={900}
              height={1120}
              className="aspect-[4/5] w-full object-cover"
              priority
            />
          </div>
          <div className="home-arch absolute -bottom-6 -left-3 w-28 overflow-hidden border-4 border-white shadow-lift sm:-left-8 sm:w-36">
            <Image
              src="/images/doctors/dr-ananya-sharma.webp"
              alt="Portrait of Dr Ananya Sharma, cardiologist at Vyora Clinical Solution"
              width={288}
              height={288}
              className="aspect-square w-full object-cover object-top"
            />
          </div>
          <div className="home-float absolute -right-2 top-8 rounded-3xl border border-white/60 bg-white/80 px-4 py-3 shadow-lift backdrop-blur-xl sm:right-2">
            <p className="font-display text-2xl font-semibold text-midnight">12</p>
            <p className="text-xs font-bold text-muted">Specialities under one roof</p>
          </div>
          <div className="home-float-slow absolute -left-2 top-1/3 hidden rounded-3xl border border-white/60 bg-white/80 px-4 py-3 shadow-lift backdrop-blur-xl sm:block">
            <p className="font-display text-2xl font-semibold text-midnight">8</p>
            <p className="text-xs font-bold text-muted">Specialists to meet</p>
          </div>
          <div className="home-float absolute bottom-10 right-2 rounded-3xl border border-white/60 bg-white/80 px-4 py-3 shadow-lift backdrop-blur-xl" style={{ animationDelay: "1.2s" }}>
            <p className="flex items-center gap-1 text-sm font-bold text-midnight" aria-label="Sample rating 4.9 out of 5 — demonstration only">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden /> 4.9
              <span className="font-semibold text-muted">sample rating</span>
            </p>
            <p className="text-xs text-muted">Demonstration only — not a verified rating.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
