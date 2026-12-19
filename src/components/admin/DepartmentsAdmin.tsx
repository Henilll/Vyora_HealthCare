"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { SkeletonTable } from "@/components/admin/ui";
import type { Appointment, Enquiry } from "@/lib/store";
import type { Doctor, Speciality } from "@/lib/data";

export default function DepartmentsAdmin({ appointments, enquiries, doctors, specialities }: {
  appointments: Appointment[]; enquiries: Enquiry[]; doctors: Doctor[]; specialities: Speciality[];
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const shellProps = {
    active: "departments" as const,
    title: "Departments",
    crumbs: [{ label: "Admin", href: "/admin" }, { label: "Departments" }],
    appointments, enquiries, doctors,
  };

  if (!mounted) {
    return (
      <AdminShell {...shellProps}>
        <SkeletonTable rows={4} />
      </AdminShell>
    );
  }

  return (
    <AdminShell {...shellProps}>
      <p className="text-sm text-muted">
        The 12 departments below come from src/lib/data.ts. Doctor counts are the doctors assigned to each department;
        appointment counts are real appointment requests for that department. There is no edit function here — edit src/lib/data.ts to change a department.
      </p>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {specialities.map((s) => {
          /* Count from the merged doctor list (by specialitySlug OR the static
             doctorSlugs), so doctors created in the admin panel count too. */
          const deptDoctors = doctors.filter((d) => d.specialitySlug === s.slug || s.doctorSlugs.includes(d.slug));
          const doctorCount = deptDoctors.length;
          const appointmentCount = appointments.filter((a) => a.speciality === s.name).length;
          const deptDoctorNames = deptDoctors.map((d) => d.name);
          return (
            <li key={s.slug} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card dark:border-[var(--admin-border)] dark:bg-[var(--admin-surface)]">
              <div className="relative h-32">
                <Image src={s.image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              </div>
              <div className="p-4">
                <h2 className="font-heading text-base font-bold text-navy dark:text-[var(--admin-text)]">{s.name}</h2>
                <p className="mt-0.5 text-sm text-muted">{s.tagline}</p>
                <dl className="mt-3 flex gap-4 text-sm">
                  <div><dt className="font-semibold text-muted">Doctors</dt><dd className="font-bold text-navy dark:text-[var(--admin-text)]">{doctorCount}</dd></div>
                  <div><dt className="font-semibold text-muted">Appointments</dt><dd className="font-bold text-navy dark:text-[var(--admin-text)]">{appointmentCount}</dd></div>
                </dl>
                <p className="mt-2 text-sm text-muted">{deptDoctorNames.length > 0 ? deptDoctorNames.join(", ") : "No doctors assigned"}</p>
                <Link
                  href={`/specialities/${s.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-coral-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral dark:text-orange-300"
                >
                  View public page <ExternalLink className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
