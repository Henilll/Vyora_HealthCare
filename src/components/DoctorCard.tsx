import Image from "next/image";
import Link from "next/link";
import { Calendar, ArrowRight, Clock } from "lucide-react";
import { doctorInitials } from "@/components/DoctorAvatar";
import type { Doctor } from "@/lib/data";
export default function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <article className="hover-lift flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-card transition hover:shadow-lift">
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-[1.5rem] bg-mist">
        {doctor.image ? (
          <Image src={doctor.image} alt={`Portrait of ${doctor.name}`} fill className="object-cover object-top" sizes="(max-width: 768px) 100vw, 33vw" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-navy font-heading text-6xl font-extrabold text-white" role="img" aria-label={`No photo for ${doctor.name}`}>{doctorInitials(doctor.name)}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-dark">{doctor.speciality}</p>
        <h3 className="mt-1 text-xl font-bold">{doctor.name}</h3>
        <p className="mt-1 text-sm text-muted">{doctor.qualifications}</p>
        <p className="mt-2 text-sm text-ink">{doctor.experienceYears} yrs experience (sample)</p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted"><Clock className="h-4 w-4 shrink-0 text-teal" aria-hidden /> Available: {doctor.availableDays}</p>
        <p className="mt-1 text-xs text-muted">Sample profile — verify before publishing</p>
        <div className="mt-4 flex gap-2">
          <Link href={`/doctors/${doctor.slug}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-navy px-3 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-white">View Profile <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          <Link href={`/book-appointment?doctor=${doctor.slug}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 rounded-xl bg-coral px-3 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-coral-dark"><Calendar className="h-4 w-4" aria-hidden /> Book Now</Link>
        </div>
      </div>
    </article>
  );
}
