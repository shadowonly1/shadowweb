import Link from "next/link";
import { db } from "@/db";
import { requirePage } from "@/server/guard";
import { SEO_PAGES } from "@/lib/seo-pages";
import { Card, PageHeader } from "@/components/admin/ui";
import { PageSeoForm } from "@/components/admin/PageSeoForm";
import { siteUrl } from "@/lib/utils";

export const metadata = { title: "SEO" };

const LABELS: Record<(typeof SEO_PAGES)[number], string> = {
  home: "Accueil",
  studio: "Studio",
  services: "Services",
  projects: "Projets",
  insights: "Journal",
  contact: "Contact",
  privacy: "Confidentialité",
  legal: "Mentions légales",
  terms: "Conditions",
};

export default async function SeoAdmin() {
  await requirePage("seo.manage");
  const [rows, projects, articles, services] = await Promise.all([
    db.query.pageSeo.findMany(),
    db.query.projects.findMany({ columns: { id: true, status: true }, with: { translations: { columns: { locale: true, title: true, seoTitle: true, seoDescription: true } } } }),
    db.query.articles.findMany({ columns: { id: true, status: true }, with: { translations: { columns: { locale: true, title: true, seoTitle: true, seoDescription: true } } } }),
    db.query.services.findMany({ columns: { id: true }, with: { translations: { columns: { locale: true, title: true, seoTitle: true, seoDescription: true } } } }),
  ]);
  const incomplete = [
    ...projects.filter((p) => p.status === "PUBLISHED").flatMap((p) => p.translations.filter((t) => !t.seoDescription).map((t) => ({ href: `/admin/projects/${p.id}`, label: `Projet — ${t.title} (${t.locale.toUpperCase()})` }))),
    ...articles.filter((a) => a.status === "PUBLISHED").flatMap((a) => a.translations.filter((t) => !t.seoDescription).map((t) => ({ href: `/admin/articles/${a.id}`, label: `Article — ${t.title} (${t.locale.toUpperCase()})` }))),
    ...services.flatMap((s) => s.translations.filter((t) => !t.seoDescription).map((t) => ({ href: `/admin/services/${s.id}`, label: `Service — ${t.title} (${t.locale.toUpperCase()})` }))),
  ];
  return (
    <>
      <PageHeader title="SEO" description="Titres, descriptions et indexation des pages fixes. Les projets, services et articles ont leurs propres champs SEO." />
      <Card title="Contrôles techniques" className="mb-6">
        <ul className="grid gap-2 text-sm md:grid-cols-2">
          <li>✓ Sitemap XML : <a className="text-teal-700 underline" href={siteUrl("/sitemap.xml")} target="_blank" rel="noopener">/sitemap.xml</a></li>
          <li>✓ Robots : <a className="text-teal-700 underline" href={siteUrl("/robots.txt")} target="_blank" rel="noopener">/robots.txt</a></li>
          <li>✓ Balises hreflang fr / en / x-default sur toutes les pages</li>
          <li>✓ Données structurées (ProfessionalService, Service, CreativeWork, BlogPosting, BreadcrumbList)</li>
          <li>✓ Contenus de démonstration exclus de l&apos;index (noindex + hors sitemap)</li>
          <li>✓ Open Graph et cartes Twitter</li>
        </ul>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {SEO_PAGES.map((key) => (
            <details key={key} className="card group p-5">
              <summary className="flex cursor-pointer items-center justify-between font-semibold">
                {LABELS[key]}
                <span className="text-xs font-normal text-slate-500">{rows.some((r) => r.pageKey === key && (r.title || r.description)) ? "Personnalisé" : "Par défaut"}</span>
              </summary>
              <div className="mt-5">
                <PageSeoForm pageKey={key} fr={rows.find((r) => r.pageKey === key && r.locale === "fr")} en={rows.find((r) => r.pageKey === key && r.locale === "en")} />
              </div>
            </details>
          ))}
        </div>
        <Card title={`Descriptions SEO manquantes (${incomplete.length})`} description="Par défaut, le résumé est utilisé.">
          <ul className="space-y-1.5 text-sm">
            {incomplete.slice(0, 30).map((i) => (
              <li key={i.label}>
                <Link href={i.href} className="text-teal-700 hover:underline">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
