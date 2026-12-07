import type { CSSProperties } from "react";

/**
 * Cartes génératives du hero (CSS + SVG, aucune image) :
 *  - DevCard : un éditeur de code qui s'écrit en boucle, avec terminal de déploiement ;
 *  - DesignCard : un plan de travail de designer — courbes de Bézier qui se tracent, palette, typographie.
 * `color` au format « r,g,b ».
 */

const CODE: { indent: number; parts: [string, string][] }[] = [
  { indent: 0, parts: [["k", "import"], ["t", " { "], ["v", "Studio"], ["t", " } "], ["k", "from"], ["s", " '@shadow/core'"]] },
  { indent: 0, parts: [] },
  { indent: 0, parts: [["k", "export async function"], ["f", " build"], ["t", "(idea: "], ["v", "Idea"], ["t", ") {"]] },
  { indent: 1, parts: [["k", "const"], ["t", " app = "], ["k", "await"], ["f", " Studio.design"], ["t", "(idea)"]] },
  { indent: 1, parts: [["k", "const"], ["t", " api = "], ["f", "laravel"], ["t", "("], ["s", "'rest'"], ["t", ", { secure: "], ["n", "true"], ["t", " })"]] },
  { indent: 1, parts: [["k", "await"], ["f", " flutter"], ["t", ".ship(["], ["s", "'ios'"], ["t", ", "], ["s", "'android'"], ["t", "])"]] },
  { indent: 1, parts: [["k", "return"], ["f", " deploy"], ["t", "(app, { users: "], ["n", "Infinity"], ["t", " })"]] },
  { indent: 0, parts: [["t", "}"]] },
];

export function DevCard({ title, lines, color }: { title: string; lines: string[]; color: string }) {
  return (
    <div className="gen-dev absolute inset-0 overflow-hidden" style={{ "--c": color.replaceAll(",", " ") } as CSSProperties}>
      <div aria-hidden className="grid-lines absolute inset-0 opacity-40" />
      {/* Fenêtre d'éditeur */}
      <div className="absolute inset-x-[6%] top-[9%] bottom-[30%] overflow-hidden rounded-xl border border-white/10 bg-[#060d1c]/90 shadow-2xl">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-[10px] text-mist/70">studio.ts</span>
        </div>
        <ol className="space-y-1 px-4 py-3 font-mono text-[clamp(9px,1.15vw,13px)] leading-relaxed">
          {CODE.map((l, i) => (
            <li key={i} className="flex gap-4">
              <span className="w-4 shrink-0 text-right text-mist/30">{i + 1}</span>
              <span className="gen-line block overflow-hidden whitespace-nowrap" style={{ paddingLeft: `${l.indent * 1.4}em`, animationDelay: `${i * 0.35}s` }}>
                {l.parts.map(([k, txt], j) => (
                  <span key={j} className={`tok-${k}`}>
                    {txt}
                  </span>
                ))}
                {i === CODE.length - 1 && <span className="gen-caret" />}
              </span>
            </li>
          ))}
        </ol>
      </div>
      {/* Terminal de déploiement */}
      <div className="absolute bottom-[8%] right-[6%] w-[46%] rounded-lg border border-white/10 bg-black/70 px-3 py-2 font-mono text-[clamp(8px,0.95vw,11px)] leading-relaxed text-mist">
        <p>
          $ npm run deploy<span className="gen-caret !h-[0.9em] !w-[0.45em]" />
        </p>
        <p className="gen-term text-[rgb(var(--c))]" style={{ animationDelay: "3.8s" }}>✓ build 1.2s · tests 84/84</p>
        <p className="gen-term text-[#28c840]" style={{ animationDelay: "4.4s" }}>● live — shadowdesign.sn</p>
      </div>
      <div className="absolute bottom-[8%] left-[6%]">
        <p className="font-display text-3xl font-bold uppercase leading-none tracking-[-0.04em] text-ice md:text-5xl">{title}</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[rgb(var(--c))]">{lines.join(" · ")}</p>
      </div>
    </div>
  );
}

export function DesignCard({ title, lines, color }: { title: string; lines: string[]; color: string }) {
  return (
    <div className="gen-design absolute inset-0 overflow-hidden" style={{ "--c": color.replaceAll(",", " ") } as CSSProperties}>
      <div aria-hidden className="grid-lines absolute inset-0 opacity-50" />
      <svg aria-hidden viewBox="0 0 800 500" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        {/* Repères de construction */}
        <g className="gen-guides" stroke="rgb(245 247 250 / 0.12)" fill="none">
          <circle cx="520" cy="230" r="150" />
          <circle cx="520" cy="230" r="95" />
          <line x1="300" y1="230" x2="740" y2="230" />
          <line x1="520" y1="40" x2="520" y2="420" />
        </g>
        {/* Formes tracées à la plume */}
        <path className="gen-draw" d="M400 340 C 420 140, 640 120, 660 300 S 470 420, 520 230" stroke="rgb(var(--c))" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path className="gen-draw gen-draw-2" d="M380 120 L 470 120 L 520 230 L 570 120 L 660 120" stroke="#f5f7fa" strokeWidth="3" fill="none" strokeLinejoin="round" />
        {/* Poignées de Bézier */}
        <g className="gen-handles">
          <line x1="420" y1="140" x2="400" y2="340" stroke="rgb(var(--c) / 0.6)" strokeDasharray="4 4" />
          <line x1="640" y1="120" x2="660" y2="300" stroke="rgb(var(--c) / 0.6)" strokeDasharray="4 4" />
          {[[400, 340], [420, 140], [640, 120], [660, 300], [520, 230]].map(([x, y], i) => (
            <rect key={i} x={x - 5} y={y - 5} width="10" height="10" fill="#050707" stroke="rgb(var(--c))" strokeWidth="2" />
          ))}
        </g>
        {/* Orbite d'un point de contrôle */}
        <g className="gen-orbit" style={{ transformOrigin: "520px 230px" }}>
          <circle cx="670" cy="230" r="7" fill="rgb(var(--c))" />
        </g>
      </svg>
      {/* Palette + spécimen typographique */}
      <div className="absolute left-[6%] top-[10%] flex gap-2">
        {["rgb(var(--c))", "#f5f7fa", "#2f6f78", "#26474e", "#090c0d"].map((c, i) => (
          <span key={c} className="gen-swatch size-7 rounded-full border border-white/15 md:size-9" style={{ background: c, animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
      <div className="absolute left-[6%] top-[26%] font-display leading-none text-ice">
        <span className="gen-type block text-[clamp(3rem,9vw,7rem)] font-bold tracking-[-0.06em]">Aa</span>
        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.3em] text-mist">Space Grotesk · 700</span>
      </div>
      <div className="absolute bottom-[8%] left-[6%]">
        <p className="font-display text-3xl font-bold uppercase leading-none tracking-[-0.04em] text-ice md:text-5xl">{title}</p>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[rgb(var(--c))]">{lines.join(" · ")}</p>
      </div>
    </div>
  );
}
