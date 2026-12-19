"use client";
import { useEffect, useState } from "react";
import { MessageCircle, Phone, ArrowUp } from "lucide-react";
import { defaultSettings, type HospitalSettings } from "@/lib/settings";

/* Settings come from the root layout (server) so an Admin → Settings save
   shows here with no rebuild. Defaults to the config seed when no prop. */
export default function FloatingActions({ settings = defaultSettings }: { settings?: HospitalSettings }) {
  const [showTop, setShowTop] = useState(false);
  const whatsappLink = settings.whatsappLink;

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    {/* Mobile-only sticky bottom bar: Call / WhatsApp / Book Now. */}
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-lift backdrop-blur sm:hidden" aria-label="Quick actions">
      <a href={`tel:${settings.emergencyNumber}`} aria-label={`Call emergency — ${settings.emergencyLabel}`} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold text-red-700"><Phone className="h-5 w-5" aria-hidden /> Call</a>
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="flex min-h-14 flex-col items-center justify-center gap-0.5 border-x border-line text-xs font-bold text-[#128C4A]"><MessageCircle className="h-5 w-5" aria-hidden /> WhatsApp</a>
      <a href="/book-appointment" className="flex min-h-14 flex-col items-center justify-center gap-0.5 bg-coral text-xs font-bold text-white"><span className="text-base leading-none" aria-hidden>＋</span> Book Now</a>
    </div>
    <div className="fixed bottom-5 left-5 z-40 hidden flex-col items-start gap-3 sm:bottom-6 sm:left-auto sm:right-6 sm:flex sm:items-end" aria-label="Quick contact actions">
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:brightness-95"
      >
        <MessageCircle className="h-6 w-6" aria-hidden />
      </a>
      <a
        href={`tel:${settings.emergencyNumber}`}
        aria-label={`Call emergency — ${settings.emergencyLabel}`}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-800 ring-1 ring-red-200 shadow-lift transition hover:bg-red-200"
      >
        <Phone className="h-5 w-5" aria-hidden />
      </a>
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="flex h-12 items-center gap-1.5 rounded-full bg-navy px-4 text-sm font-bold text-white shadow-lift transition hover:bg-navyLight"
        >
          <ArrowUp className="h-4 w-4" aria-hidden /> Top
        </button>
      )}
    </div>
    </>
  );
}
