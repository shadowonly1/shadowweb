export function Arrow({ className = "size-4", direction = "right" }: { className?: string; direction?: "right" | "up-right" | "left" }) {
  const rot = direction === "up-right" ? "-rotate-45" : direction === "left" ? "rotate-180" : "";
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={`${className} ${rot} transition-transform`} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
