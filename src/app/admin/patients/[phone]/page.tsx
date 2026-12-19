import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { readAppointments, readEnquiries } from "@/lib/store";
import { getDoctors } from "@/lib/doctors-server";
import { patientsFromAppointments } from "@/lib/admin-data";
import PatientProfile from "@/components/admin/PatientProfile";
import AdminShell from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Patient — Admin", robots: { index: false, follow: false } };
export default async function PatientPage({ params }: { params: Promise<{ phone: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { phone } = await params;
  const decodedPhone = decodeURIComponent(phone);
  const [appointments, enquiries, doctors] = await Promise.all([readAppointments(), readEnquiries(), getDoctors()]);
  const patient = patientsFromAppointments(appointments).find((p) => p.phone === decodedPhone);
  if (!patient) {
    return (
      <AdminShell active="patients" title="Patient not found" crumbs={[{ label: "Admin", href: "/admin" }, { label: "Patients", href: "/admin/patients" }, { label: "Not found" }]} appointments={appointments} enquiries={enquiries} doctors={doctors}>
        <EmptyState title="Patient not found" body={`No appointments exist for the phone number “${decodedPhone}”. The patient list is derived from appointment requests.`} />
      </AdminShell>
    );
  }
  const patientAppointments = [...appointments]
    .filter((a) => a.phone === decodedPhone)
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
  return (
    <PatientProfile
      patient={patient}
      appointments={patientAppointments}
      allAppointments={appointments}
      enquiries={enquiries}
      doctors={doctors}
    />
  );
}
