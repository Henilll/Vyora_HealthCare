import type { Metadata } from "next";
import FaqAccordion from "@/components/FaqAccordion";
import Hero from "@/components/home/Hero";
import BookingStrip from "@/components/home/BookingStrip";
import TrustMarquee from "@/components/home/TrustMarquee";
import BentoDepartments from "@/components/home/BentoDepartments";
import DoctorScroller from "@/components/home/DoctorScroller";
import StatsSection from "@/components/home/StatsSection";
import Journey from "@/components/home/Journey";
import FacilitiesGallery from "@/components/home/FacilitiesGallery";
import PatientStories from "@/components/home/PatientStories";
import HealthTips from "@/components/home/HealthTips";
import FinalCta from "@/components/home/FinalCta";
import { Reveal } from "@/components/home/Reveal";

import { getDoctors } from "@/lib/doctors-server";
import { getHospitalSettings } from "@/lib/settings-server";

export const metadata: Metadata = {
  title: "Vyora Clinical Solution | Patient booking. Hospital operations. One clinical solution.",
};

export default async function Home() {
  const doctors = await getDoctors();
  const settings = await getHospitalSettings();
  const faqItems = [
    {
      q: "How do I book an appointment?",
      a: "Choose a speciality and doctor on the Book Appointment page, pick a date and time, and share your name and phone number. Your request is subject to hospital confirmation.",
    },
    {
      q: "What should I bring to my appointment?",
      a: "A photo ID, your appointment reference, and any previous prescriptions or reports. A list of current medicines is also helpful.",
    },
    {
      q: "Is emergency care available?",
      a: `Emergency care is available 24×7. In a real emergency, call ${settings.emergencyDisplay} immediately.`,
    },
  ];
  return (
    <div className="overflow-x-hidden">
      <Hero />
      <BookingStrip doctors={doctors} />
      <div className="mt-14 sm:mt-16">
        <TrustMarquee />
      </div>
      <BentoDepartments />
      <DoctorScroller doctors={doctors} />
      <StatsSection />
      <Journey />
      <FacilitiesGallery />
      <PatientStories />
      <HealthTips />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:py-24" aria-labelledby="home-faq-heading">
        <Reveal>
          <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Frequently asked questions</p>
          <h2 id="home-faq-heading" className="mt-2 font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
            Questions, answered.
          </h2>
          <div className="mt-10 max-w-3xl">
            <FaqAccordion items={faqItems} />
          </div>
        </Reveal>
      </section>
      <FinalCta />
    </div>
  );
}
