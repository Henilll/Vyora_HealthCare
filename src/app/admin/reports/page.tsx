import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { getDoctors } from "@/lib/doctors-server";
import ReportsAdmin from "@/components/admin/ReportsAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Reports — Admin", robots: { index: false, follow: false } };
export default async function ReportsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, doctors] = await Promise.all([readAppointments(), readEnquiries(), getDoctors()]);
  return <ReportsAdmin appointments={appointments} enquiries={enquiries} doctors={doctors} />;
}
