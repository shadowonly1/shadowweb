"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n";
import { localePath, type Lang } from "@/i18n/config";
import { formatDate } from "@/lib/utils";
import type { PublicArticleCard } from "@/server/queries";
import { SmartImage } from "./SmartImage";
import { DemoBadge } from "./DemoBadge";
import { Arrow } from "./Arrow";

export function ArticleList({ articles, categories, lang, dict }: { articles: PublicArticleCard[]; categories: { id: string; name: string; slug: string }[]; lang: Lang; dict: Dictionary }) {
  const [cat, setCat] = useState<string>("");
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat");
    if (c && categories.some((x) => x.slug === c)) setCat(c);
  }, [categories]);
  const select = (slug: string) => {
    setCat(slug);
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("cat", slug);
    else url.searchParams.delete("cat");
    window.history.replaceState(null, "", url);
  };
  const list = cat ? articles.filter((a) => a.category?.slug === cat) : articles;
  const [first, ...rest] = list;

  return (
    <div>
      {categories.length > 0 && (
        <div role="group" aria-label={dict.insights.all} className="flex flex-wrap gap-2">
          {[{ id: "", name: dict.insights.all, slug: "" }, ...categories].map((c) => (
            <button
              key={c.slug || "all"}
              type="button"
              aria-pressed={cat === c.slug}
              onClick={() => select(c.slug)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${cat === c.slug ? "border-gold bg-gold text-night" : "border-line text-mist hover:text-ice"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      {list.length === 0 ? (
        <p className="mt-16 text-mist">{dict.insights.empty}</p>
      ) : (
        <>
          {first && (
            <Link href={localePath(lang, "insights", first.slug)} className="card-tilt group mt-10 grid overflow-hidden rounded-[2rem] border border-line bg-deep/40 md:grid-cols-2">
              <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto">
                {first.cover ? (
                  <SmartImage src={first.cover.url} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="card-img object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#2f6f7866,transparent_60%),#1a363d]" />
                )}
                {first.isDemo && <DemoBadge label={dict.common.demo} title={dict.common.demoTitle} className="absolute left-4 top-4" />}
              </div>
              <div className="flex flex-col p-8 md:p-12">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold">
                  {first.category?.name ?? dict.insights.label} · {first.readingMinutes} {dict.common.minutesRead}
                </p>
                <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">{first.title}</h2>
                <p className="mt-4 text-mist">{first.excerpt}</p>
                <p className="mt-auto pt-8 text-sm text-mist">
                  <time dateTime={first.publishedAt?.toISOString()}>{formatDate(first.publishedAt, lang)}</time>
                </p>
              </div>
            </Link>
          )}
          {rest.length > 0 && (
            <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((a) => (
                <li key={a.id}>
                  <Link href={localePath(lang, "insights", a.slug)} className="card-tilt group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-deep/30">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      {a.cover ? (
                        <SmartImage src={a.cover.url} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="card-img object-cover" />
                      ) : (
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#26474e88,transparent_60%),#1a363d]" />
                      )}
                      {a.isDemo && <DemoBadge label={dict.common.demo} title={dict.common.demoTitle} className="absolute left-4 top-4" />}
                    </div>
                    <div className="flex flex-1 flex-col p-7">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{a.category?.name ?? dict.insights.label}</p>
                      <h3 className="mt-3 text-xl font-semibold leading-snug">{a.title}</h3>
                      <p className="mt-3 line-clamp-3 text-sm text-mist">{a.excerpt}</p>
                      <span className="mt-auto flex items-center justify-between pt-6 text-xs text-mist">
                        <time dateTime={a.publishedAt?.toISOString()}>{formatDate(a.publishedAt, lang)}</time>
                        <Arrow className="size-4 text-ice group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
