export default function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-widest text-coral-dark">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.05] text-midnight sm:text-5xl">{title}</h2>
      {text ? <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{text}</p> : null}
    </div>
  );
}
