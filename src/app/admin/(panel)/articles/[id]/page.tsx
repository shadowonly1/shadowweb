import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articleCategories, articles } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { deleteArticle, setArticleStatus } from "@/server/actions/admin/articles";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

export const metadata = { title: "Modifier l'article" };

export default async function EditArticle({ params }: PageProps<"/admin/articles/[id]">) {
  await requirePage("articles.manage");
  const { id } = await params;
  const [a, cats] = await Promise.all([
    db.query.articles.findFirst({ where: eq(articles.id, id), with: { translations: true, cover: true } }),
    db.query.articleCategories.findMany({ orderBy: [asc(articleCategories.nameFr)] }),
  ]);
  if (!a) notFound();
  const fr = a.translations.find((t) => t.locale === "fr");
  const en = a.translations.find((t) => t.locale === "en");
  return (
    <>
      <PageHeader
        title={fr?.title ?? "Article"}
        back={{ href: "/admin/articles", label: "Articles" }}
        description={<Badge status={a.status} />}
        actions={
          <>
            {fr && (
              <a href={`/api/preview?type=article&id=${a.id}&lang=fr`} target="_blank" rel="noopener" className="abtn abtn-secondary">
                Aperçu FR ↗
              </a>
            )}
            {en && (
              <a href={`/api/preview?type=article&id=${a.id}&lang=en`} target="_blank" rel="noopener" className="abtn abtn-secondary">
                Aperçu EN ↗
              </a>
            )}
            {a.status === "PUBLISHED" ? (
              <ConfirmAction action={setArticleStatus.bind(null, a.id, "DRAFT")} variant="secondary" label="Dépublier" title="Dépublier l'article ?" body="Il repassera en brouillon." confirmLabel="Dépublier" />
            ) : (
              <ConfirmAction action={setArticleStatus.bind(null, a.id, "PUBLISHED")} variant="primary" label="Publier" title="Publier l'article ?" body="Il sera visible immédiatement (ou à sa date programmée)." confirmLabel="Publier" />
            )}
            <ConfirmAction action={deleteArticle.bind(null, a.id)} label="Supprimer" title="Supprimer définitivement ?" body="L'article et ses traductions seront supprimés. Action irréversible." confirmLabel="Supprimer" redirectTo="/admin/articles" />
          </>
        }
      />
      <ArticleForm
        key={`${a.updatedAt.toISOString()}-${a.status}`}
        categories={cats.map((c) => ({ id: c.id, name: c.nameFr }))}
        data={{ id: a.id, status: a.status, publishedAt: a.publishedAt ? a.publishedAt.toISOString().slice(0, 16) : "", isDemo: a.isDemo, categoryId: a.categoryId, cover: a.cover ? { id: a.cover.id, url: a.cover.url } : null, tr: { fr, en } }}
      />
    </>
  );
}
