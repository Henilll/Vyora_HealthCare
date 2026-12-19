import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { getDoctors } from "@/lib/doctors-server";
import BillingAdmin from "@/components/admin/BillingAdmin";
export const dynamic = "force-dynamic";
export const metadata = { title: "Billing — Admin", robots: { index: false, follow: false } };
export default async function BillingPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [appointments, enquiries, doctors] = await Promise.all([readAppointments(), readEnquiries(), getDoctors()]);
  return <BillingAdmin appointments={appointments} enquiries={enquiries} doctors={doctors} />;
}
