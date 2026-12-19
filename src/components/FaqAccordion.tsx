"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      {items.map((item, i) => (
        <div key={item.q}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-h-12 w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy hover:bg-cream sm:px-6">
            {item.q}<ChevronDown className={`h-5 w-5 shrink-0 transition ${open === i ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{item.a}</p>}
        </div>
      ))}
    </div>
  );
}
