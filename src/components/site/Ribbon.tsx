/** Bandeau défilant pleine largeur, façon ruban éditorial : mots séparés par la marque. */
export function Ribbon({ items, label }: { items: string[]; label: string }) {
  if (!items.length) return null;
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="relative overflow-hidden bg-gold py-3 text-night" role="region" aria-label={label}>
      <p className="sr-only">{items.join(" · ")}</p>
      <div aria-hidden className="flex w-max animate-marquee items-center">
        {row.map((t, i) => (
          <span key={i} className="flex items-center whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.08em] md:text-base">
            <span className="px-6">{t}</span>
            <svg viewBox="0 0 24 16" className="h-3.5 w-auto" fill="currentColor">
              <path d="M0 0h6l9 16H9zM12 0h4a8 8 0 0 1 0 16h-1V5h-3z" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
