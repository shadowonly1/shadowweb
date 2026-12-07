import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { articleCategories, articles } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { deleteCategory } from "@/server/actions/admin/articles";
import { Badge, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Articles" };

export default async function ArticlesAdmin() {
  await requirePage("articles.manage");
  const [rows, cats] = await Promise.all([
    db.query.articles.findMany({ with: { translations: true, category: true, author: { columns: { name: true } } }, orderBy: [desc(articles.updatedAt)] }),
    db.query.articleCategories.findMany({ orderBy: [asc(articleCategories.nameFr)] }),
  ]);
  const now = new Date();
  return (
    <>
      <PageHeader
        title="Articles"
        description="Journal / Insights. Une date de publication future programme l'article."
        actions={
          <Link href="/admin/articles/new" className="abtn abtn-primary">
            + Nouvel article
          </Link>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        {rows.length === 0 ? (
          <EmptyState title="Aucun article" />
        ) : (
          <div className="card overflow-x-auto">
            <table className="data">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Statut</th>
                  <th>Publication</th>
                  <th>FR / EN</th>
                  <th className="sr-only">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => {
                  const fr = a.translations.find((t) => t.locale === "fr");
                  const en = a.translations.find((t) => t.locale === "en");
                  const scheduled = a.status === "PUBLISHED" && a.publishedAt && a.publishedAt > now;
                  return (
                    <tr key={a.id}>
                      <td>
                        <Link href={`/admin/articles/${a.id}`} className="font-semibold hover:text-teal-700">
                          {fr?.title ?? en?.title ?? "Sans titre"}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {a.category?.nameFr ?? "Sans catégorie"} · {a.author?.name ?? "—"} {a.isDemo && <Badge status="DEMO" />}
                        </p>
                      </td>
                      <td>
                        <Badge status={scheduled ? "SCHEDULED" : a.status} />
                      </td>
                      <td className="whitespace-nowrap text-slate-500">{formatDateTime(a.publishedAt)}</td>
                      <td>
                        <Badge status={fr ? "OK" : "MISSING"}>FR</Badge> <Badge status={en ? "OK" : "MISSING"}>EN</Badge>
                      </td>
                      <td className="text-right">
                        <Link href={`/admin/articles/${a.id}`} className="abtn abtn-secondary !py-1.5">
                          Modifier
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Card title="Catégories">
          <ul className="mb-5 divide-y divide-slate-100">
            {cats.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                <span>
                  {c.nameFr} <span className="text-slate-400">/ {c.nameEn}</span>
                </span>
                <ConfirmAction action={deleteCategory.bind(null, c.id)} label="✕" className="!px-2 !py-1" title="Supprimer la catégorie ?" body="Les articles concernés resteront sans catégorie." confirmLabel="Supprimer" />
              </li>
            ))}
          </ul>
          <CategoryForm />
        </Card>
      </div>
    </>
  );
}
