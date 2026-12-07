"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ProjectCategory } from "@/db/schema";
import type { Dictionary } from "@/i18n";
import type { Lang } from "@/i18n/config";
import type { PublicProjectCard } from "@/server/queries";
import { ProjectCard } from "./ProjectCard";

const ORDER: ProjectCategory[] = ["WEB", "MOBILE", "BRANDING", "GRAPHIC", "SOFTWARE", "UIUX", "INNOVATION"];

/** Portfolio filtrable côté client (la page reste statique / mise en cache). Le filtre est reflété dans l'URL (?cat=). */
export function ProjectGrid({ projects, lang, dict }: { projects: PublicProjectCard[]; lang: Lang; dict: Dictionary }) {
  const [cat, setCat] = useState<ProjectCategory | "ALL">("ALL");
  const reduce = useReducedMotion();
  // Pas d'animation d'entrée au premier affichage (contenu visible immédiatement) ; seulement lors d'un filtrage
  const filtered_once = useRef(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("cat")?.toUpperCase();
    if (p && (ORDER as string[]).includes(p)) setCat(p as ProjectCategory);
  }, []);

  const select = (c: ProjectCategory | "ALL") => {
    filtered_once.current = true;
    setCat(c);
    const url = new URL(window.location.href);
    if (c === "ALL") url.searchParams.delete("cat");
    else url.searchParams.set("cat", c.toLowerCase());
    window.history.replaceState(null, "", url);
  };

  const filtered = useMemo(() => (cat === "ALL" ? projects : projects.filter((p) => p.category === cat)), [projects, cat]);
  const counts = useMemo(() => {
    const m = new Map<ProjectCategory, number>();
    projects.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return m;
  }, [projects]);

  return (
    <div>
      <div role="group" aria-label={dict.projects.filters} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0">
        {(["ALL", ...ORDER] as const).map((c) => {
          const active = cat === c;
          const n = c === "ALL" ? projects.length : counts.get(c) ?? 0;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => select(c)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-all duration-300 ${active ? "border-gold bg-gold text-night" : "border-line text-mist hover:border-mist hover:text-ice"}`}
            >
              {c === "ALL" ? dict.projects.all : dict.categories[c]}
              <span className={`ml-2 font-mono text-[11px] ${active ? "text-night/70" : "text-mist/70"}`}>{n}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length} / {projects.length}
      </p>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-mist">{dict.projects.empty}</p>
      ) : (
        <motion.ul layout={!reduce} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <motion.li
                key={p.id}
                layout={!reduce}
                initial={reduce || !filtered_once.current ? false : { opacity: 0, y: 30, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : Math.min(i, 6) * 0.04 }}
                className={i % 7 === 0 && cat === "ALL" ? "sm:col-span-2" : ""}
              >
                <ProjectCard project={p} lang={lang} dict={dict} size={i % 7 === 0 && cat === "ALL" ? "lg" : "md"} priority={i < 2} headingLevel="h2" />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
