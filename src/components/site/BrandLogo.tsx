/**
 * Logo officiel SHADOW (charte 2026) reconstruit en SVG à partir des fichiers sources
 * (public/images/new logo shadow) : monogramme D jaune, mot-symbole Orbitron avec le « A » signature,
 * signature « BORN IN THE DARK. BUILT TO CREATE » en Poppins.
 *  - tone="light" : texte blanc (fonds sombres) · "petrol" : texte pétrole (fonds clairs) · "mono" : noir.
 */
export const BRAND = { petrol: "#26474e", yellow: "#e5c700", ink: "#111110", white: "#ffffff" } as const;

export const D_PATH =
  "M85.48,25.21H20.21l33.97,63.39h13.48l-27.6-51.5h45.41c10.92,0,19.81,8.89,19.81,19.81s-8.89,19.81-19.81,19.81h-2.6v-33.89h-11.89v45.78h14.49c17.48,0,31.69-14.22,31.69-31.69s-14.22-31.69-31.69-31.69Z";

type Tone = "light" | "petrol" | "mono";
const textColor = (tone: Tone) => (tone === "light" ? BRAND.white : tone === "petrol" ? BRAND.petrol : BRAND.ink);
const accentColor = (tone: Tone) => (tone === "mono" ? BRAND.ink : BRAND.yellow);

const ORBITRON = "'Orbitron Variable', Orbitron, sans-serif";
const POPPINS = "Poppins, sans-serif";

export function BrandMark({ className, tone = "light", title }: { className?: string; tone?: Tone; title?: string }) {
  return (
    <svg viewBox="18 23 102 68" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={D_PATH} fill={accentColor(tone)} />
    </svg>
  );
}

export function BrandLogo({ className, tone = "light", tagline = false, title = "Shadow" }: { className?: string; tone?: Tone; tagline?: boolean; title?: string }) {
  const fg = textColor(tone);
  const ac = accentColor(tone);
  const letter = (x: number, y: number, ch: string, size = 53.21, sx = 0.9) => (
    <text transform={`translate(${x} ${y}) scale(${sx} 1)`} fill={fg} fontFamily={ORBITRON} fontWeight={700} fontSize={size}>
      {ch}
    </text>
  );
  return (
    <svg viewBox={tagline ? "16 21 374 72" : "16 21 374 70"} className={className} role="img" aria-label={title}>
      <path d={D_PATH} fill={ac} />
      {letter(131.31, 73.08, "S")}
      {letter(169.32, 73.24, "H")}
      <polygon fill={ac} points="234.15 42.06 230.5 49.84 230.14 50.61 224.82 61.96 219.52 73.24 211.72 73.24 217.01 61.97 222.33 50.61 226.24 42.29 229.69 34.92 230.12 34.92 234.15 42.06" />
      <polygon fill={ac} points="251.75 73.24 243.71 73.24 237.34 61.95 245.37 61.94 251.75 73.24" />
      {letter(253.26, 73.15, "D", 52.92, 0.88)}
      {letter(291.52, 73.08, "O", 52.92, 0.88)}
      {letter(330.55, 73.08, "W", 52.92, 0.88)}
      {tagline && (
        <text transform="translate(136.34 86.91)" fontFamily={POPPINS} fontWeight={500} fontSize={7.4} letterSpacing=".46em">
          <tspan fill={ac}>BORN IN THE DARK. </tspan>
          <tspan x="132.78" fill={fg}>
            BUILT TO CREATE
          </tspan>
        </text>
      )}
    </svg>
  );
}
