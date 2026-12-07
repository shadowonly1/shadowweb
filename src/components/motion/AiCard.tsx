"use client";

import { useEffect, useRef } from "react";
import { motionLoop } from "./loop";

/**
 * Carte générative « SHADOW AI » : un réseau neuronal vivant (nœuds, connexions, impulsions)
 * dessiné en direct. S'anime uniquement quand la carte est visible à l'écran.
 */
export function AiCard({ title, lines, color }: { title: string; lines: string[]; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const LAYERS = [4, 7, 9, 7, 3];
    let w = 0;
    let h = 0;
    type Node = { x: number; y: number; l: number; phase: number };
    let nodes: Node[] = [];
    const pulses: { a: Node; b: Node; t: number; v: number }[] = [];

    const layout = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = [];
      LAYERS.forEach((count, l) => {
        for (let i = 0; i < count; i++) {
          nodes.push({
            x: w * (0.12 + (l / (LAYERS.length - 1)) * 0.76),
            y: h * (0.14 + ((i + 0.5) / count) * 0.6),
            l,
            phase: Math.random() * Math.PI * 2,
          });
        }
      });
    };

    const draw = (now: number) => {
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);
      for (const a of nodes)
        for (const b of nodes)
          if (b.l === a.l + 1) {
            const s = 0.07 + 0.07 * Math.sin(t * 1.4 + a.phase + b.phase);
            ctx.strokeStyle = `rgba(${color},${s.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
      if (!reduce && pulses.length < 28 && Math.random() < 0.4) {
        const a = nodes[Math.floor(Math.random() * nodes.length)];
        const next = nodes.filter((n) => n.l === a.l + 1);
        if (next.length) pulses.push({ a, b: next[Math.floor(Math.random() * next.length)], t: 0, v: 0.012 + Math.random() * 0.02 });
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.v;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        // Halo dessiné en deux disques : shadowBlur recalcule un flou à chaque impulsion et chaque image
        const px = p.a.x + (p.b.x - p.a.x) * p.t;
        const py = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = `rgba(${color},0.22)`;
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${color},0.95)`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const n of nodes) {
        const glow = 0.5 + 0.5 * Math.sin(t * 2 + n.phase);
        ctx.fillStyle = `rgba(${color},${(0.35 + glow * 0.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2.5 + glow * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${color},${(0.15 + glow * 0.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 7 + glow * 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    const loop = motionLoop((now) => {
      draw(now);
      return true;
    }, { target: canvas, wakeOn: [] });
    return () => {
      loop.stop();
      ro.disconnect();
    };
  }, [color]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(70% 70% at 50% 45%, rgba(${color},0.24), transparent 70%), linear-gradient(160deg, #0b1a1d, #050707)` }}>
      <div aria-hidden className="grid-lines absolute inset-0 opacity-50" />
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <span aria-hidden className="absolute left-6 top-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.35em] md:left-8 md:top-8" style={{ color: `rgb(${color})` }}>
        <span className="size-1.5 animate-pulse rounded-full" style={{ background: `rgb(${color})` }} />
        neural · live
      </span>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
        <p className="font-display text-3xl font-bold uppercase leading-none tracking-[-0.04em] text-ice md:text-5xl">{title}</p>
        <ul className="hidden text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.3em] sm:block" style={{ color: `rgb(${color})` }}>
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
