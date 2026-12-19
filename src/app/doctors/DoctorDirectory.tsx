"use client";
import { useMemo, useState } from "react";
import DoctorCard from "@/components/DoctorCard";
import type { Doctor } from "@/lib/data";
import { specialities } from "@/lib/data";
export default function DoctorDirectory({ doctors, availability }: { doctors: Doctor[]; availability: Record<string, boolean> }) {
  const [query, setQuery] = useState("");
  const [spec, setSpec] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const filtered = useMemo(() => doctors.filter((d) => {
    if (query && !d.name.toLowerCase().includes(query.toLowerCase())) return false;
    if (spec && d.specialitySlug !== spec) return false;
    if (onlyAvailable && availability[d.slug] === false) return false;
    return true;
  }), [query, spec, onlyAvailable, doctors, availability]);
  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 shadow-card sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex-1 min-w-[220px]"><span className="sr-only">Search doctors by name</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search doctors by name…" className="w-full rounded-xl border border-line bg-white px-3.5 py-3" />
        </label>
        <label><span className="sr-only">Filter by speciality</span>
          <select value={spec} onChange={(e) => setSpec(e.target.value)} className="w-full rounded-xl border border-line bg-white px-3.5 py-3 sm:w-auto">
            <option value="">All specialities</option>
            {specialities.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>
        <label className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-3 text-sm font-semibold">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} /> Available only
        </label>
      </div>
      <p className="mt-4 text-sm text-muted" role="status">{filtered.length} doctor{filtered.length === 1 ? "" : "s"} found.</p>
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-line bg-white p-10 text-center shadow-card"><h2 className="font-heading text-xl font-bold">No doctors match your search</h2><p className="mt-2 text-muted">Try a different name or clear the filters.</p><button type="button" onClick={() => { setQuery(""); setSpec(""); setOnlyAvailable(false); }} className="mt-4 min-h-11 rounded-xl bg-navy px-5 py-3 font-bold text-white">Clear filters</button></div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((d) => <DoctorCard key={d.slug} doctor={d} />)}</div>
      )}
    </div>
  );
}
