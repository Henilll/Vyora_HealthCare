export const hospital = {
  name: "VYORA CLINICAL SOLUTION",
  shortName: "VYORA",
  /* Working tagline — NOT confirmed as official. Replace with the official
     tagline when Hen confirms it. */
  tagline: "Patient booking. Hospital operations. One clinical solution.",
  /* Owner's real number — seeded 2026-12-19. The admin can change all of
     these from Admin → Settings (data/settings.json overrides this file,
     no code change or rebuild needed). */
  emergencyNumber: "+919714033439",
  emergencyLabel: "Emergency: +91 97140 33439",
  phone: "+91 97140 33439",
  phoneLabel: "Call for appointments & enquiries",
  email: "care@vyora.demo",
  address: "Demo Address, Vyora Clinical Solution, India",
  addressNote: "Demo address — not a real hospital location.",
  hours: "Mon–Sat: 8:00 AM – 8:00 PM, Sun: 9:00 AM – 1:00 PM (Emergency 24×7)",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919714033439",
  city: "India",
} as const;
export const whatsappLink = `https://wa.me/${hospital.whatsappNumber}?text=${encodeURIComponent("Hello Vyora, I would like to enquire about an appointment.")}`;
