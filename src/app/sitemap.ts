import type { MetadataRoute } from "next";
import { specialities } from "@/lib/data";
import { getDoctors } from "@/lib/doctors-server";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://vyora.demo";
  const pages = ["", "/about", "/doctors", "/specialities", "/facilities", "/patient-guide", "/book-appointment", "/contact", "/international-patients", "/privacy"];
  const entries: MetadataRoute.Sitemap = pages.map((p) => ({ url: `${base}${p || "/"}`, lastModified: new Date() }));
  const doctors = await getDoctors();
  doctors.forEach((d) => entries.push({ url: `${base}/doctors/${d.slug}`, lastModified: new Date() }));
  specialities.forEach((s) => entries.push({ url: `${base}/specialities/${s.slug}`, lastModified: new Date() }));
  return entries;
}
