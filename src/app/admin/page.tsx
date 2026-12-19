import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries, readAvailability } from "@/lib/store";
import { specialities } from "@/lib/data";
import { getDoctors } from "@/lib/doctors-server";
import AdminDashboard from "./AdminDashboard";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Dashboard", robots: { index: false, follow: false } };
export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, availability, doctors] = await Promise.all([readAppointments(), readEnquiries(), readAvailability(), getDoctors()]);
  const counts = { total: appointments.length, pending: appointments.filter((a) => a.status === "Pending").length, confirmed: appointments.filter((a) => a.status === "Confirmed").length, completed: appointments.filter((a) => a.status === "Completed").length, cancelled: appointments.filter((a) => a.status === "Cancelled").length, enquiries: enquiries.length };
  return <AdminDashboard appointments={appointments} enquiries={enquiries} availability={availability} counts={counts} doctors={doctors} specialities={specialities} />;
}
