import Link from "next/link";
import { db } from "@/db";
import { requirePage } from "@/server/guard";
import { getContentOverrides } from "@/server/settings";
import { CONTENT_FIELDS, DEFAULT_CONTENT } from "@/i18n/content";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { SiteTextsForm } from "@/components/admin/SiteTextsForm";

export const metadata = { title: "Traductions" };

export default async function TranslationsAdmin() {
  await requirePage("translations.manage");
  const [projects, services, articles, overrides] = await Promise.all([
    db.query.projects.findMany({ with: { translations: { columns: { locale: true, title: true } } } }),
    db.query.services.findMany({ with: { translations: { columns: { locale: true, title: true } } } }),
    db.query.articles.findMany({ with: { translations: { columns: { locale: true, title: true } } } }),
    getContentOverrides(),
  ]);
  type Row = { type: string; href: string; title: string; fr: boolean; en: boolean };
  const rows: Row[] = [
    ...projects.map((p) => ({ type: "Projet", href: `/admin/projects/${p.id}`, title: p.translations[0]?.title ?? "—", fr: p.translations.some((t) => t.locale === "fr"), en: p.translations.some((t) => t.locale === "en") })),
    ...services.map((s) => ({ type: "Service", href: `/admin/services/${s.id}`, title: s.translations[0]?.title ?? s.key, fr: s.translations.some((t) => t.locale === "fr"), en: s.translations.some((t) => t.locale === "en") })),
    ...articles.map((a) => ({ type: "Article", href: `/admin/articles/${a.id}`, title: a.translations[0]?.title ?? "—", fr: a.translations.some((t) => t.locale === "fr"), en: a.translations.some((t) => t.locale === "en") })),
  ];
  const missing = rows.filter((r) => !r.fr || !r.en);

  return (
    <>
      <PageHeader title="Traductions" description="Contenus FR / EN. Une page sans traduction redirige le visiteur vers la liste équivalente dans l'autre langue." />
      <Card title={`Traductions manquantes (${missing.length})`} className="mb-6">
        {missing.length === 0 ? (
          <p className="text-sm text-emerald-700">✓ Tous les contenus existent en français et en anglais.</p>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>Type</th>
                <th>Contenu</th>
                <th>FR</th>
                <th>EN</th>
              </tr>
            </thead>
            <tbody>
              {missing.map((r) => (
                <tr key={r.href}>
                  <td>{r.type}</td>
                  <td>
                    <Link href={r.href} className="font-medium text-teal-700 hover:underline">
                      {r.title}
                    </Link>
                  </td>
                  <td>
                    <Badge status={r.fr ? "OK" : "MISSING"}>{r.fr ? "OK" : "Manquant"}</Badge>
                  </td>
                  <td>
                    <Badge status={r.en ? "OK" : "MISSING"}>{r.en ? "OK" : "Manquant"}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Card title="Textes du site" description="Textes institutionnels (accueil, studio, fondateur, pages légales). Un champ vide reprend le texte par défaut, affiché en gris.">
        <SiteTextsForm fields={CONTENT_FIELDS} defaults={DEFAULT_CONTENT} overrides={overrides} />
      </Card>
    </>
  );
}
