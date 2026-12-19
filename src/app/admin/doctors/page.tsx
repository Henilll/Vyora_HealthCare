import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries, readAvailability } from "@/lib/store";
import { specialities } from "@/lib/data";
import { getDoctors } from "@/lib/doctors-server";
import DoctorsAdmin from "@/components/admin/DoctorsAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Doctors — Admin", robots: { index: false, follow: false } };
export default async function DoctorsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, availability, doctors] = await Promise.all([readAppointments(), readEnquiries(), readAvailability(), getDoctors()]);
  return <DoctorsAdmin doctors={doctors} availability={availability} appointments={appointments} enquiries={enquiries} specialities={specialities} />;
}
