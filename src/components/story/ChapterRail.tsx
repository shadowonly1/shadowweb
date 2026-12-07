"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Ch = { id: string; num: string; title: string };

/**
 * Fil narratif : repère fixe qui indique le chapitre de l'histoire en cours de lecture.
 * Il lit les sections marquées `data-chapter="NN"` + `data-chapter-title` de la page courante.
 */
export function ChapterRail() {
  const pathname = usePathname();
  const [chapters, setChapters] = useState<Ch[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
    els.forEach((el, i) => {
      if (!el.id) el.id = `chapitre-${el.dataset.chapter ?? i}`;
    });
    setChapters(els.map((el) => ({ id: el.id, num: el.dataset.chapter ?? "", title: el.dataset.chapterTitle ?? "" })));
    setActive(-1);
    if (!els.length) return;
    const onScroll = () => {
      const mid = window.innerHeight * 0.45;
      let idx = -1;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= mid) idx = i;
      });
      const last = els[els.length - 1].getBoundingClientRect();
      if (last.bottom < mid * 0.5) idx = -1;
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (chapters.length < 2) return null;
  const cur = chapters[active];

  return (
    <nav aria-label="Chapitres" className={`chapter-rail ${cur ? "is-on" : ""}`}>
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={i === active ? "step" : undefined} className="chapter-dot">
              <span className="sr-only">
                {c.num} — {c.title}
              </span>
            </a>
          </li>
        ))}
      </ol>
      {cur && (
        <p key={cur.id} className="chapter-label">
          <span className="text-gold">{cur.num}</span>
          <span className="mx-2 text-mist/40">/</span>
          {cur.title}
        </p>
      )}
    </nav>
  );
}
