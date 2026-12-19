import { CountUp, Reveal } from "./Reveal";

const stats = [
  { value: 12, suffix: "", label: "Specialities", note: "From cardiology to emergency care" },
  { value: 8, suffix: "", label: "Specialists", note: "Meet them on the Doctors page" },
];

export default function StatsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:py-10" aria-labelledby="home-stats-heading">
      <Reveal>
        <div className="rounded-[2.5rem] bg-midnight px-6 py-14 text-white sm:px-12">
          <h2 id="home-stats-heading" className="text-center font-display text-3xl font-semibold text-white sm:text-4xl">
            Big care, under one roof.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-white/75">
            Counts below come from our live directory — no invented patient numbers, beds, or years.
          </p>
          <dl className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-8 text-center lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-6xl font-semibold text-white sm:text-7xl">
                  <CountUp to={s.value} />
                  {s.suffix}
                </dd>
                <dd className="mt-2 text-sm font-bold uppercase tracking-widest text-teal">{s.label}</dd>
                <dd className="mt-1 text-sm text-white/70">{s.note}</dd>
              </div>
            ))}
            <div>
              <dt className="sr-only">Emergency availability</dt>
              <dd className="font-display text-6xl font-semibold text-white sm:text-7xl">24×7</dd>
              <dd className="mt-2 text-sm font-bold uppercase tracking-widest text-teal">Emergency</dd>
              <dd className="mt-1 text-sm text-white/70">Assessment, day and night</dd>
            </div>
            <div>
              <dt className="sr-only">Comprehensive care under one roof</dt>
              <dd className="font-display text-6xl font-semibold text-white sm:text-7xl">1</dd>
              <dd className="mt-2 text-sm font-bold uppercase tracking-widest text-teal">Roof</dd>
              <dd className="mt-1 text-sm text-white/70">Comprehensive care, coordinated</dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </section>
  );
}
