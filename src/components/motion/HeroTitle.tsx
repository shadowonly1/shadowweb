/**
 * Titre de hero : révélation ligne par ligne en CSS pur (aucune dépendance JavaScript),
 * ce qui permet un affichage immédiat et un bon LCP. Désactivé si prefers-reduced-motion.
 */
export function HeroTitle({ lines, className }: { lines: { text: string; className?: string }[]; className?: string }) {
  return (
    <h1 className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <span className={`hero-line block ${l.className ?? ""}`} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
            {l.text}
          </span>
        </span>
      ))}
    </h1>
  );
}
