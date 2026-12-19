import { z } from "zod";
import { hospital } from "./config";

/**
 * Hospital settings — the single source of truth for the hospital's public
 * identity (name, phone, WhatsApp, emergency number, email, address, hours).
 *
 * This module is PURE and client-safe (no fs, no server APIs): client
 * components may import the type and the formatting helpers. The file-backed
 * read lives in settings-server.ts so it never ends up in a client bundle.
 *
 * How a runtime edit reaches the public site WITHOUT a rebuild:
 * the root layout (a server component) calls getHospitalSettings() on every
 * request (the layout is force-dynamic) and passes the merged settings as
 * props into the client Header / Footer / FloatingActions. Server components
 * read the same helper directly. Nothing in the client bundle is baked in.
 */

export type HospitalSettings = {
  name: string;
  shortName: string;
  tagline: string;
  /** E.164, e.g. "+919714033439" — used in tel: links. */
  emergencyNumber: string;
  /** "Emergency: +91 97140 33439" — display label for the emergency number. */
  emergencyLabel: string;
  /** Bare display number, e.g. "+91 97140 33439" (derived, not stored). */
  emergencyDisplay: string;
  /** Display format, e.g. "+91 97140 33439". */
  phone: string;
  phoneLabel: string;
  email: string;
  address: string;
  addressNote: string;
  hours: string;
  /** National format, e.g. "919714033439" — used in wa.me links. */
  whatsappNumber: string;
  whatsappLink: string;
  city: string;
};

/** Accepts "+91 97140 33439", "9714033439", "+919714033439", "919714033439", "09714033439". Returns the 10-digit number or null. */
export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let d = digits;
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length !== 10 || !/^[6-9]\d{9}$/.test(d)) return null;
  return d;
}

export function formatIndianMobile(d10: string): string {
  return `+91 ${d10.slice(0, 5)} ${d10.slice(5)}`;
}

export function whatsappLinkFor(national: string, shortName = "Vyora"): string {
  return `https://wa.me/${national}?text=${encodeURIComponent(`Hello ${shortName}, I would like to enquire about an appointment.`)}`;
}

/** Defaults come from src/lib/config.ts (the seed). Runtime overrides live in data/settings.json. */
export const defaultSettings: HospitalSettings = (() => {
  const em = normalizeIndianMobile(hospital.emergencyNumber) ?? "";
  const wa = normalizeIndianMobile(hospital.whatsappNumber) ?? "";
  return {
    name: hospital.name,
    shortName: hospital.shortName,
    tagline: hospital.tagline,
    emergencyNumber: em ? `+91${em}` : hospital.emergencyNumber,
    emergencyLabel: em ? `Emergency: ${formatIndianMobile(em)}` : hospital.emergencyLabel,
    emergencyDisplay: em ? formatIndianMobile(em) : hospital.emergencyNumber,
    phone: hospital.phone,
    phoneLabel: hospital.phoneLabel,
    email: hospital.email,
    address: hospital.address,
    addressNote: hospital.addressNote,
    hours: hospital.hours,
    whatsappNumber: wa ? `91${wa}` : hospital.whatsappNumber,
    whatsappLink: whatsappLinkFor(wa ? `91${wa}` : hospital.whatsappNumber, hospital.shortName),
    city: hospital.city,
  };
})();

export type HospitalSettingsOverrides = Partial<HospitalSettings>;

/** Merge partial overrides over the defaults and recompute every derived field. */
export function mergeSettings(overrides: HospitalSettingsOverrides): HospitalSettings {
  const labelOverridden = overrides.emergencyLabel !== undefined;
  const merged: HospitalSettings = { ...defaultSettings, ...overrides };
  const em = normalizeIndianMobile(merged.emergencyNumber);
  if (em) {
    merged.emergencyNumber = `+91${em}`;
    merged.emergencyDisplay = formatIndianMobile(em);
    if (!labelOverridden) merged.emergencyLabel = `Emergency: ${formatIndianMobile(em)}`;
  }
  const wa = normalizeIndianMobile(merged.whatsappNumber);
  if (wa) merged.whatsappNumber = `91${wa}`;
  const ph = normalizeIndianMobile(merged.phone);
  if (ph) merged.phone = formatIndianMobile(ph);
  merged.whatsappLink = whatsappLinkFor(merged.whatsappNumber, merged.shortName);
  return merged;
}

/* ---------- Validation (used by the admin settings API) ---------- */

const mobileField = (kind: "display" | "e164" | "national") =>
  z
    .string()
    .trim()
    .min(1, "Enter a phone number.")
    .transform((v, ctx) => {
      const n = normalizeIndianMobile(v);
      if (!n) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid 10-digit Indian mobile number, e.g. +91 97140 33439.",
        });
        return z.NEVER;
      }
      return kind === "display" ? formatIndianMobile(n) : kind === "e164" ? `+91${n}` : `91${n}`;
    });

/** Partial: every field optional, so PATCH can update one field at a time. Phone fields are normalised on the way in. */
export const hospitalSettingsSchema = z.object({
  name: z.string().trim().min(2, "Hospital name must be at least 2 characters."),
  shortName: z.string().trim().min(1, "Short name is required.").max(20, "Short name must be 20 characters or fewer."),
  tagline: z.string().trim().min(2, "Tagline is required."),
  phone: mobileField("display"),
  whatsappNumber: mobileField("national"),
  emergencyNumber: mobileField("e164"),
  emergencyLabel: z.string().trim().min(2, "Emergency label is required.").optional(),
  phoneLabel: z.string().trim().min(1, "Phone label is required.").optional(),
  email: z.string().trim().email("Enter a valid email address."),
  address: z.string().trim().min(2, "Address is required."),
  addressNote: z.string().trim().optional(),
  hours: z.string().trim().min(2, "Working hours are required."),
  city: z.string().trim().min(1, "City is required."),
}).partial();

export type HospitalSettingsInput = z.infer<typeof hospitalSettingsSchema>;
