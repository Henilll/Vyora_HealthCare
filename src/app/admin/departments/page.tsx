import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { specialities } from "@/lib/data";
import { getDoctors } from "@/lib/doctors-server";
import DepartmentsAdmin from "@/components/admin/DepartmentsAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Departments — Admin", robots: { index: false, follow: false } };
export default async function DepartmentsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, doctors] = await Promise.all([readAppointments(), readEnquiries(), getDoctors()]);
  return <DepartmentsAdmin appointments={appointments} enquiries={enquiries} doctors={doctors} specialities={specialities} />;
}
