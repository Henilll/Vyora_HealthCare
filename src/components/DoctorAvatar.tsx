import Image from "next/image";
import type { Doctor } from "@/lib/data";

export function doctorInitials(name: string): string {
  const parts = name.replace(/^Dr\.?\s*/i, "").split(" ").filter(Boolean);
  return parts.slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
}

/**
 * Doctor photo when one exists; otherwise an initials avatar on the brand
 * near-black. Never reuse another doctor's portrait for a doctor without
 * a photo — a new doctor created in the admin panel has no portrait until
 * one is added to their record.
 */
export default function DoctorAvatar({ doctor, width = 56, height = 56, className = "" }: {
  doctor: Doctor; width?: number; height?: number; className?: string;
}) {
  if (doctor.image) {
    return <Image src={doctor.image} alt={`Photo of ${doctor.name}`} width={width} height={height} className={className} />;
  }
  return (
    <span
      role="img"
      aria-label={`No photo for ${doctor.name}`}
      className={`flex shrink-0 items-center justify-center bg-navy font-heading font-extrabold text-white ${className}`}
      style={{ width, height }}
    >
      {doctorInitials(doctor.name)}
    </span>
  );
}
