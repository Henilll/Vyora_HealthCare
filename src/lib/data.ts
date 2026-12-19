import { formatShortDate } from "@/lib/dates";

export type Doctor = {
  slug: string; name: string; speciality: string; specialitySlug: string;
  qualifications: string; experienceYears: number; image: string;
  languages: string[]; bio: string; expertise: string[];
  consultationFee: string; availableDays: string;
  /** Per-doctor bookable time slots (subset of TIME_SLOTS). When absent or
      empty, all TIME_SLOTS are bookable — same behaviour as before. */
  slots?: string[];
};
export type Speciality = {
  slug: string; name: string; image: string; tagline: string; description: string;
  services: string[]; doctorSlugs: string[];
};
export const doctors: Doctor[] = [
  { slug: "dr-ananya-sharma", name: "Dr Ananya Sharma", speciality: "Cardiology", specialitySlug: "cardiology", qualifications: "MBBS, MD, DM (Cardiology)", experienceYears: 18, image: "/images/doctors/dr-ananya-sharma.webp", languages: ["English", "Hindi"], bio: "Dr Ananya Sharma is a cardiologist with a focus on preventive cardiology, heart failure care and non-invasive cardiac assessment. She works closely with patients and families to explain test results in plain language and to plan follow-up care that fits everyday life.", expertise: ["Preventive cardiology", "Heart failure care", "Echocardiography", "Hypertension management"], consultationFee: "Consultation fee on enquiry", availableDays: "Mon, Wed, Fri" },
  { slug: "dr-rohan-mehta", name: "Dr Rohan Mehta", speciality: "Neurology", specialitySlug: "neurology", qualifications: "MBBS, MD, DM (Neurology)", experienceYears: 16, image: "/images/doctors/dr-rohan-mehta.webp", languages: ["English", "Hindi", "Gujarati"], bio: "Dr Rohan Mehta is a neurologist who cares for people with movement disorders, headaches, epilepsy and memory concerns. His consultations take time over diagnosis, medication review and what to expect next.", expertise: ["Movement disorders", "Epilepsy care", "Headache and migraine", "Memory assessment"], consultationFee: "Consultation fee on enquiry", availableDays: "Tue, Thu, Sat" },
  { slug: "dr-vikram-singh", name: "Dr Vikram Singh", speciality: "Orthopaedics", specialitySlug: "orthopaedics", qualifications: "MBBS, MS (Orthopaedics)", experienceYears: 21, image: "/images/doctors/dr-vikram-singh.webp", languages: ["English", "Hindi"], bio: "Dr Vikram Singh is an orthopaedic surgeon with long experience in joint care, fracture management and rehabilitation planning. He discusses surgical and non-surgical options openly so patients can make an informed choice.", expertise: ["Joint replacement planning", "Fracture care", "Sports injuries", "Arthritis management"], consultationFee: "Consultation fee on enquiry", availableDays: "Mon, Tue, Thu" },
  { slug: "dr-meera-iyer", name: "Dr Meera Iyer", speciality: "Oncology", specialitySlug: "oncology", qualifications: "MBBS, MD, DM (Oncology)", experienceYears: 15, image: "/images/doctors/dr-meera-iyer.webp", languages: ["English", "Hindi", "Tamil"], bio: "Dr Meera Iyer is a medical oncologist who supports patients through diagnosis, treatment planning and follow-up. Her approach centres on clear information, coordinated care and attention to quality of life during treatment.", expertise: ["Medical oncology", "Chemotherapy planning", "Cancer screening", "Supportive care"], consultationFee: "Consultation fee on enquiry", availableDays: "Mon, Wed, Sat" },
  { slug: "dr-arjun-patel", name: "Dr Arjun Patel", speciality: "Gastroenterology", specialitySlug: "gastroenterology", qualifications: "MBBS, MD, DM (Gastroenterology)", experienceYears: 12, image: "/images/doctors/dr-arjun-patel.webp", languages: ["English", "Hindi"], bio: "Dr Arjun Patel is a gastroenterologist who treats digestive, liver and pancreatic conditions. He combines endoscopic assessment with diet and lifestyle guidance and explains procedures step by step before they happen.", expertise: ["Endoscopy", "Liver disease", "Acid reflux and ulcers", "Digestive health"], consultationFee: "Consultation fee on enquiry", availableDays: "Tue, Fri, Sat" },
  { slug: "dr-kavya-reddy", name: "Dr Kavya Reddy", speciality: "Paediatrics", specialitySlug: "paediatrics", qualifications: "MBBS, MD (Paediatrics)", experienceYears: 9, image: "/images/doctors/dr-kavya-reddy.webp", languages: ["English", "Hindi", "Telugu"], bio: "Dr Kavya Reddy is a paediatrician who cares for newborns, children and adolescents. She focuses on growth and development, immunisation, nutrition and helping parents understand their child's health with confidence.", expertise: ["Newborn care", "Immunisation", "Growth and development", "Childhood illness"], consultationFee: "Consultation fee on enquiry", availableDays: "Mon–Sat" },
  { slug: "dr-sameer-khan", name: "Dr Sameer Khan", speciality: "Nephrology", specialitySlug: "nephrology", qualifications: "MBBS, MD, DM (Nephrology)", experienceYears: 17, image: "/images/doctors/dr-sameer-khan.webp", languages: ["English", "Hindi", "Urdu"], bio: "Dr Sameer Khan is a nephrologist who cares for people with kidney disease, diabetes-related kidney problems and dialysis needs. He works with dietitians and the wider team to plan long-term, practical care.", expertise: ["Chronic kidney disease", "Dialysis planning", "Kidney stones", "Diabetes and kidney care"], consultationFee: "Consultation fee on enquiry", availableDays: "Mon, Thu, Fri" },
  { slug: "dr-nisha-gupta", name: "Dr Nisha Gupta", speciality: "Gynaecology", specialitySlug: "gynaecology", qualifications: "MBBS, MS (Obstetrics & Gynaecology)", experienceYears: 14, image: "/images/doctors/dr-nisha-gupta.webp", languages: ["English", "Hindi"], bio: "Dr Nisha Gupta is an obstetrician and gynaecologist who provides antenatal care, women's health screening and gynaecological treatment. Her consultations are unhurried and centred on the patient's questions and choices.", expertise: ["Antenatal care", "Women's health screening", "Menstrual health", "Menopause care"], consultationFee: "Consultation fee on enquiry", availableDays: "Tue, Wed, Sat" },
];
export const specialities: Speciality[] = [
  { slug: "cardiology", name: "Cardiology", image: "/images/hospital/diagnostics.webp", tagline: "Heart care, from prevention to recovery", description: "Comprehensive cardiac assessment, preventive heart care and follow-up for heart conditions, with diagnostic support under one roof.", services: ["ECG and echocardiography", "Preventive heart check-ups", "Heart failure care", "Hypertension and cholesterol management"], doctorSlugs: ["dr-ananya-sharma"] },
  { slug: "neurology", name: "Neurology", image: "/images/hospital/medical-team.webp", tagline: "Care for the brain, spine and nervous system", description: "Assessment and long-term care for neurological conditions, with a focus on clear diagnosis and practical day-to-day support.", services: ["Headache and migraine care", "Epilepsy care", "Movement disorder care", "Memory assessment"], doctorSlugs: ["dr-rohan-mehta"] },
  { slug: "orthopaedics", name: "Orthopaedics", image: "/images/hospital/patient-room.webp", tagline: "Bones, joints and movement, restored", description: "Orthopaedic care for fractures, joint pain, sports injuries and arthritis, with rehabilitation planning alongside treatment.", services: ["Joint care", "Fracture management", "Sports injury care", "Physiotherapy coordination"], doctorSlugs: ["dr-vikram-singh"] },
  { slug: "oncology", name: "Oncology", image: "/images/hospital/doctor-consultation.webp", tagline: "Cancer care with clarity and compassion", description: "Coordinated cancer diagnosis, treatment planning and follow-up, with attention to information, comfort and quality of life.", services: ["Cancer screening", "Medical oncology", "Treatment planning", "Supportive and follow-up care"], doctorSlugs: ["dr-meera-iyer"] },
  { slug: "gastroenterology", name: "Gastroenterology", image: "/images/hospital/hospital-reception.webp", tagline: "Digestive and liver health", description: "Care for digestive, liver and pancreatic conditions, including endoscopic assessment and diet and lifestyle guidance.", services: ["Endoscopy", "Liver disease care", "Acid reflux treatment", "Digestive health checks"], doctorSlugs: ["dr-arjun-patel"] },
  { slug: "nephrology", name: "Nephrology", image: "/images/hospital/nephrology-dialysis.webp", tagline: "Kidney care for the long term", description: "Assessment and care for kidney disease, including dialysis planning and support for people living with chronic kidney conditions.", services: ["Kidney function assessment", "Dialysis planning", "Kidney stone care", "Diabetes and kidney care"], doctorSlugs: ["dr-sameer-khan"] },
  { slug: "urology", name: "Urology", image: "/images/hospital/operation-theatre.webp", tagline: "Urinary and men's health care", description: "Urology care for urinary tract conditions, prostate health and kidney stones, coordinated with nephrology where needed.", services: ["Prostate health", "Kidney stone care", "Urinary tract care", "Urology surgery planning"], doctorSlugs: ["dr-sameer-khan"] },
  { slug: "dermatology", name: "Dermatology", image: "/images/hospital/dermatology-clinic.webp", tagline: "Skin, hair and nail care", description: "Dermatology consultations for skin conditions, allergies, hair and nail concerns, with practical treatment and skin-care guidance.", services: ["Skin condition care", "Allergy assessment", "Hair and scalp care", "Skin screening"], doctorSlugs: ["dr-ananya-sharma", "dr-kavya-reddy"] },
  { slug: "paediatrics", name: "Paediatrics", image: "/images/hospital/hospital-lobby.webp", tagline: "Gentle care for children", description: "Paediatric care for newborns, children and adolescents — growth, immunisation, nutrition and everyday childhood illness.", services: ["Newborn care", "Immunisation", "Growth checks", "Childhood illness care"], doctorSlugs: ["dr-kavya-reddy"] },
  { slug: "gynaecology", name: "Gynaecology", image: "/images/hospital/maternity-care.webp", tagline: "Women's health at every stage", description: "Antenatal care, women's health screening and gynaecological treatment, with unhurried consultations and clear information.", services: ["Antenatal care", "Women's health screening", "Menstrual health", "Menopause care"], doctorSlugs: ["dr-nisha-gupta"] },
  { slug: "general-medicine", name: "General Medicine", image: "/images/hospital/general-medicine.webp", tagline: "Everyday health, handled well", description: "General medicine for fever, diabetes, thyroid, infections and ongoing health concerns — the first step for most patients.", services: ["General health checks", "Diabetes and thyroid care", "Fever and infection care", "Health screening"], doctorSlugs: ["dr-ananya-sharma", "dr-rohan-mehta"] },
  { slug: "emergency-medicine", name: "Emergency Medicine", image: "/images/hospital/emergency-department.webp", tagline: "Urgent care, day and night", description: "Emergency assessment and stabilisation for urgent medical situations. In a real emergency, call the emergency number immediately.", services: ["Emergency assessment", "Trauma stabilisation", "Urgent care", "Emergency coordination"], doctorSlugs: ["dr-vikram-singh", "dr-rohan-mehta"] },
];
export const doctorBySlug = (slug: string) => doctors.find((d) => d.slug === slug);
export const specialityBySlug = (slug: string) => specialities.find((s) => s.slug === slug);
export const doctorsForSpeciality = (slug: string) => {
  const s = specialityBySlug(slug);
  if (!s) return [];
  return s.doctorSlugs.map(doctorBySlug).filter((d): d is Doctor => Boolean(d));
};
export const specialitiesForDoctor = (doctorSlug: string) =>
  specialities.filter((s) => s.doctorSlugs.includes(doctorSlug));
export const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
export function nextBookingDates(count = 14): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  const d = new Date(); d.setDate(d.getDate() + 1);
  while (out.length < count) {
    if (d.getDay() !== 0) {
      const value = d.toISOString().slice(0, 10);
      /* Deterministic label ("Mon, 21 Dec 2026") — toLocaleDateString
         renders differently in Node vs the browser and breaks hydration. */
      const label = formatShortDate(d);
      out.push({ value, label });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}
