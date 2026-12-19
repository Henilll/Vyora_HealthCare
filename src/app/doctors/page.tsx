import type { Metadata } from "next";
import { promises as fs } from "fs";
import path from "path";
import DoctorDirectory from "./DoctorDirectory";
import PageHeader from "@/components/PageHeader";
import CtaBand from "@/components/CtaBand";
import { getDoctors } from "@/lib/doctors-server";
export const metadata: Metadata = { title: "Our Doctors", description: "Find a specialist at Vyora Clinical Solution — search doctors by name, speciality and availability." };
export const dynamic = "force-dynamic";
export default async function DoctorsPage() {
  const doctors = await getDoctors();
  let availability: Record<string, boolean> = {};
  try { availability = JSON.parse(await fs.readFile(path.join(process.cwd(), "data", "doctor-availability.json"), "utf8")); } catch { availability = {}; }
  return (
    <div>
      <PageHeader
        eyebrow="Our Doctors"
        title="Find your specialist."
        text="Search by name, filter by speciality or availability, and open a profile to see qualifications, languages and appointment slots. All profiles are fictional sample profiles — verify credentials before publishing."
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <DoctorDirectory doctors={doctors} availability={availability} />
      </div>
      <CtaBand title="Not sure which specialist you need?" text="Start with General Medicine — your doctor will guide you to the right speciality if needed." />
    </div>
  );
}
