import Link from "next/link";
import type { Dictionary } from "@/i18n";
import { localePath, type Lang } from "@/i18n/config";
import type { PublicProjectCard } from "@/server/queries";
import { SmartImage } from "./SmartImage";
import { DemoBadge } from "./DemoBadge";
import { Arrow } from "./Arrow";

export function ProjectCard({ project, lang, dict, size = "md", priority = false, headingLevel = "h3" }: { project: PublicProjectCard; lang: Lang; dict: Dictionary; size?: "md" | "lg"; priority?: boolean; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const alt = (lang === "fr" ? project.cover?.altFr : project.cover?.altEn) || project.title;
  return (
    <article className="card-tilt group relative h-full overflow-hidden rounded-3xl border border-line bg-deep/40">
      <Link href={localePath(lang, "projects", project.slug)} className="flex h-full flex-col focus-visible:outline-offset-[-4px]">
        <div className={`relative overflow-hidden ${size === "lg" ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          {project.cover ? (
            <SmartImage
              src={project.cover.url}
              alt={alt}
              fill
              priority={priority}
              sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="card-img object-cover"
            />
          ) : (
            <div className="card-img absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#2f6f7855,transparent_60%),linear-gradient(135deg,#1a363d,#090c0d)]" />
          )}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night/60 to-transparent" />
          {project.isDemo && <DemoBadge label={dict.common.demo} title={dict.common.demoTitle} className="absolute left-4 top-4" />}
          <span aria-hidden className="absolute right-4 top-4 grid size-11 translate-y-2 place-items-center rounded-full bg-gold text-night opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <Arrow className="size-5" direction="up-right" />
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6 md:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
            {dict.categories[project.category]}
            {project.year ? ` · ${project.year}` : ""}
          </p>
          <H className={`mt-3 font-display font-semibold leading-tight text-ice ${size === "lg" ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`}>{project.title}</H>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">{project.summary}</p>
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-ice/90 group-hover:text-gold">
            {dict.common.viewProject}
            <Arrow className="size-4 group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
    </article>
  );
}
