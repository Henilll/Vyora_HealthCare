import Link from "next/link";
import { ArrowRight, Droplets, HeartPulse, Siren } from "lucide-react";
import { Reveal } from "./Reveal";

const tips = [
  { icon: HeartPulse, category: "Heart Health", readTime: "3 min read", title: "Heart health: 5 habits that help", text: "Simple everyday habits that support a healthy heart — movement, food, sleep and regular check-ups." },
  { icon: Droplets, category: "Diabetes", readTime: "4 min read", title: "Diabetes care basics", text: "Understanding blood sugar, medicines and the daily routines that keep diabetes in check." },
  { icon: Siren, category: "Emergency", readTime: "2 min read", title: "When to seek emergency care", text: "Warning signs that need urgent attention — and what to do while help is on the way." },
];

export default function HealthTips() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:py-24" aria-labelledby="home-tips-heading">
      <Reveal>
        <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">Health tips</p>
        <h2 id="home-tips-heading" className="mt-2 font-display text-4xl font-semibold leading-tight text-midnight sm:text-5xl">
          Learn more about your health.
        </h2>
        <p className="mt-3 max-w-xl leading-relaxed text-muted">Short, practical reads from our team. Sample articles for demonstration.</p>
      </Reveal>
      <div
        className="home-no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible md:pb-0"
        tabIndex={0}
        aria-label="Health tips — swipe or scroll horizontally on mobile"
      >
        {tips.map((a, i) => (
          <Reveal key={a.title} delay={i * 80} className="w-[280px] shrink-0 snap-start md:w-auto md:shrink">
            <article className="flex h-full flex-col rounded-[2rem] border border-line bg-white p-6 shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-light text-teal-dark">
                <a.icon className="h-6 w-6" aria-hidden />
              </span>
              <p className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-coral-dark">
                {a.category} <span className="font-semibold normal-case tracking-normal text-muted">· {a.readTime} · Sample article</span>
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-midnight">{a.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{a.text}</p>
              <Link href="/patient-guide" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal-dark hover:underline">
                Read in the Patient Guide <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
