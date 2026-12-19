import type { Metadata } from "next";
import { Manrope, Inter, Fraunces } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { getHospitalSettings } from "@/lib/settings-server";
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
/* Fraunces is used ONLY for homepage display headings; all other pages keep Manrope/Inter. */
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", weight: ["500", "600", "700"] });

/* Force-dynamic: hospital settings are read from data/settings.json on every
   request, so an Admin → Settings save shows on the public site with no
   rebuild. Without this, static prerendering would bake the settings in. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getHospitalSettings();
  return {
    title: { default: `${settings.name} | ${settings.tagline}`, template: `%s | ${settings.name}` },
    description: `${settings.name} — comprehensive medical care, advanced treatments and compassionate specialists, all under one roof. Book an appointment with a specialist.`,
    metadataBase: new URL("https://vyora.demo"),
    icons: {
      icon: [{ url: "/images/brand/vyora-logo.webp", type: "image/webp" }],
      apple: [{ url: "/images/brand/vyora-logo.webp", type: "image/webp" }],
    },
    openGraph: { type: "website", siteName: settings.name, title: settings.name, description: settings.tagline },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getHospitalSettings();
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Hospital", name: settings.name,
    slogan: settings.tagline, telephone: settings.phone, email: settings.email,
    address: { "@type": "PostalAddress", addressCountry: "IN", addressLocality: settings.city },
    medicalSpecialty: ["Cardiology", "Neurology", "Orthopaedics", "Oncology", "Gastroenterology", "Nephrology", "Paediatrics", "Gynaecology"],
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Admin dark-mode choice only (localStorage "vyora-admin-theme"). No effect on the public site, which uses explicit light colours. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("vyora-admin-theme");if(t==="dark"){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${manrope.variable} ${inter.variable} ${fraunces.variable} font-body`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-navy focus:px-4 focus:py-2 focus:text-white">Skip to main content</a>
        <Header settings={settings} />
        {/* Bottom padding on mobile only, so the sticky mobile bottom bar never covers content. */}
        <main id="main" className="min-h-[60vh] pb-16 sm:pb-0">{children}</main>
        <Footer settings={settings} />
        <FloatingActions settings={settings} />
      </body>
    </html>
  );
}
