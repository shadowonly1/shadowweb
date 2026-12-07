/** Bandeau défilant (pause au survol ; figé si réduction des animations). */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className="group relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
      <ul className="sr-only" aria-label={label}>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div aria-hidden className="flex w-max animate-marquee gap-3 group-hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="glass whitespace-nowrap rounded-full px-5 py-2.5 font-mono text-sm text-ice/90">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
