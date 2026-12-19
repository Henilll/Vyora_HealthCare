import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { getDoctors } from "@/lib/doctors-server";
import PatientsAdmin from "@/components/admin/PatientsAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Patients — Admin", robots: { index: false, follow: false } };
export default async function PatientsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, doctors] = await Promise.all([readAppointments(), readEnquiries(), getDoctors()]);
  return <PatientsAdmin appointments={appointments} enquiries={enquiries} doctors={doctors} />;
}
