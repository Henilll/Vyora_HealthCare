const items = ["NABH", "ISO 9001", "Star Health", "HDFC Ergo", "ICICI Lombard", "Niva Bupa", "Vyora Care"];

export default function TrustMarquee() {
  const row = [...items, ...items];
  return (
    <section aria-label="Accreditations and insurance partners" className="border-y border-line bg-white py-8">
      <p className="text-center text-xs font-bold uppercase tracking-widest text-muted">
        Accreditations &amp; insurance partners — sample, demonstration only
      </p>
      <div className="home-marquee mt-5 overflow-hidden" aria-label="Sample partner names">
        <div className="home-marquee-track flex w-max items-center gap-10 pr-10">
          {row.map((item, i) => (
            <span
              key={`${item}-${i}`}
              aria-hidden={i >= items.length}
              className="whitespace-nowrap font-display text-2xl font-semibold tracking-wide text-navy/40 sm:text-3xl"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
