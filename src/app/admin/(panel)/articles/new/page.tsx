import { asc } from "drizzle-orm";
import { db } from "@/db";
import { articleCategories } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { PageHeader } from "@/components/admin/ui";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata = { title: "Nouvel article" };

export default async function NewArticle() {
  await requirePage("articles.manage");
  const cats = await db.query.articleCategories.findMany({ orderBy: [asc(articleCategories.nameFr)] });
  return (
    <>
      <PageHeader title="Nouvel article" back={{ href: "/admin/articles", label: "Articles" }} />
      <ArticleForm categories={cats.map((c) => ({ id: c.id, name: c.nameFr }))} data={{ status: "DRAFT", publishedAt: "", isDemo: false, categoryId: null, cover: null, tr: {} }} />
    </>
  );
}
