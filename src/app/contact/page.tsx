import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import EnquiryForm from "@/components/EnquiryForm";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { getHospitalSettings } from "@/lib/settings-server";
export const metadata: Metadata = { title: "Contact Us", description: "Contact Vyora Clinical Solution — contact details, working hours and enquiry form." };
export default async function Contact() {
  const settings = await getHospitalSettings();
  const hospital = settings;
  const whatsappLink = settings.whatsappLink;
  return (
    <div>
      <PageHeader
        eyebrow="Contact Us"
        title="We are here to help."
        text="Reach out with a general enquiry. For appointments, please use the booking page."
        cta={false}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-5">
            <ul className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-7">
              <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-teal" aria-hidden /><span>{hospital.address}<br /><span className="text-sm text-muted">{hospital.addressNote}</span></span></li>
              <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-teal" aria-hidden /><span>{hospital.phone} — {hospital.phoneLabel}<br />Emergency: {hospital.emergencyLabel}</span></li>
              <li className="flex gap-3"><Mail className="h-5 w-5 shrink-0 text-teal" aria-hidden /><span className="break-all">{hospital.email}</span></li>
              <li className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-teal" aria-hidden /><span>{hospital.hours}</span></li>
            </ul>
            <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-7">
              <h2 className="font-display text-xl font-semibold text-midnight">Map</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">Map placeholder — no real location is shown, because this is a demo site with no verified hospital address. Replace with a real Google Maps embed when a verified address is available.</p>
              <div className="mt-4 flex h-48 items-center justify-center rounded-2xl border border-dashed border-line bg-mist text-sm font-semibold text-muted">Map placeholder</div>
            </div>
            <Link href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-bold text-white shadow-soft transition hover:brightness-95">
              <MessageCircle className="h-5 w-5" aria-hidden /> Chat on WhatsApp
            </Link>
          </div>
          <div className="rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-8"><EnquiryForm kind="contact" heading="Send us a message" /></div>
        </div>
      </div>
      <CtaBand />
    </div>
  );
}
