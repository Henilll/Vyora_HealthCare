"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
const schema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email address").optional().or(z.literal("")),
  message: z.string().min(10, "Please tell us a little more (at least 10 characters)"),
});
type Values = z.infer<typeof schema>;
export default function EnquiryForm({ kind, heading }: { kind: string; heading: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  async function onSubmit(values: Values) {
    setError("");
    const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, kind }) });
    if (!res.ok) { const d = await res.json().catch(() => ({})); setError(d.error || "Something went wrong. Please try again."); return; }
    setDone(true);
  }
  if (done) return <div role="status" className="rounded-3xl border border-teal/40 bg-teal-light p-6"><h3 className="font-heading text-lg font-bold text-navy">Thank you — your enquiry was received.</h3><p className="mt-1 text-sm text-muted">Our team will get back to you on the contact details you shared. This is a demo form; no real message has been sent.</p></div>;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <h3 className="font-heading text-xl font-bold text-navy">{heading}</h3>
      <div><label htmlFor="enq-name" className="text-sm font-semibold">Full name</label><input id="enq-name" {...register("name")} className="mt-1 w-full rounded-lg border border-line px-3.5 py-3" autoComplete="name" />{errors.name && <p className="mt-1 text-sm text-red-700">{errors.name.message}</p>}</div>
      <div><label htmlFor="enq-phone" className="text-sm font-semibold">Phone (10-digit Indian mobile)</label><input id="enq-phone" {...register("phone")} inputMode="tel" className="mt-1 w-full rounded-lg border border-line px-3.5 py-3" autoComplete="tel" />{errors.phone && <p className="mt-1 text-sm text-red-700">{errors.phone.message}</p>}</div>
      <div><label htmlFor="enq-email" className="text-sm font-semibold">Email (optional)</label><input id="enq-email" type="email" {...register("email")} className="mt-1 w-full rounded-lg border border-line px-3.5 py-3" autoComplete="email" />{errors.email && <p className="mt-1 text-sm text-red-700">{errors.email.message}</p>}</div>
      <div><label htmlFor="enq-message" className="text-sm font-semibold">Your message</label><textarea id="enq-message" rows={4} {...register("message")} className="mt-1 w-full rounded-lg border border-line px-3.5 py-3" /><p className="mt-1 text-xs text-muted">Please do not share symptoms, medical history or reports here.</p>{errors.message && <p className="mt-1 text-sm text-red-700">{errors.message.message}</p>}</div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={isSubmitting} className="rounded-xl bg-coral px-6 py-3.5 font-bold text-white shadow-soft hover:bg-coral-dark disabled:opacity-60">{isSubmitting ? "Sending…" : "Send Enquiry"}</button>
    </form>
  );
}
