export function DemoBadge({ label, title, className = "" }: { label: string; title: string; className?: string }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-night/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-gold backdrop-blur ${className}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-gold" />
      {label}
      <span className="sr-only"> — {title}</span>
    </span>
  );
}
