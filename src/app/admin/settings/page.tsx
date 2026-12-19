import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { getDoctors } from "@/lib/doctors-server";
import { getHospitalSettings } from "@/lib/settings-server";
import SettingsAdmin from "@/components/admin/SettingsAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Settings — Admin", robots: { index: false, follow: false } };
export default async function SettingsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, doctors, settings] = await Promise.all([readAppointments(), readEnquiries(), getDoctors(), getHospitalSettings()]);
  return <SettingsAdmin appointments={appointments} enquiries={enquiries} doctors={doctors} settings={settings} />;
}
