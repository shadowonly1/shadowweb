"use server";

import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { articleCategories, articles, articleTranslations, publishStatusEnum } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import { slugify } from "@/lib/utils";
import { slugSchema } from "@/lib/validation";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

const trSchema = z.object({
  title: z.string().min(3, "Titre requis").max(160),
  slug: slugSchema,
  excerpt: z.string().min(10, "Extrait requis").max(400),
  content: z.string().min(20, "Contenu requis").max(100_000),
  seoTitle: z.string().max(70).nullable(),
  seoDescription: z.string().max(170).nullable(),
});

/** datetime-local (heure de Dakar, UTC+0) → Date */
function parseLocalDate(v: string): Date | null {
  if (!v) return null;
  const d = new Date(v.length === 16 ? `${v}:00Z` : v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function saveArticle(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult<{ id: string }>> {
  return guarded("articles.manage", async (user) => {
    const id = str(f, "id") || null;
    const fieldErrors: Record<string, string[]> = {};
    const status = z.enum(publishStatusEnum.enumValues).parse(str(f, "status") || "DRAFT");
    let publishedAt = parseLocalDate(str(f, "publishedAt"));
    if (status === "PUBLISHED" && !publishedAt) publishedAt = new Date();

    const trs: Partial<Record<"fr" | "en", z.infer<typeof trSchema>>> = {};
    for (const l of ["fr", "en"] as const) {
      const title = str(f, `${l}.title`);
      if (!title) continue;
      const parsed = trSchema.safeParse({
        title,
        slug: str(f, `${l}.slug`) || slugify(title),
        excerpt: str(f, `${l}.excerpt`),
        content: String(f.get(`${l}.content`) ?? ""),
        seoTitle: str(f, `${l}.seoTitle`) || null,
        seoDescription: str(f, `${l}.seoDescription`) || null,
      });
      if (!parsed.success) for (const i of parsed.error.issues) (fieldErrors[`${l}.${String(i.path[0])}`] ??= []).push(i.message);
      else {
        const clash = await db.query.articleTranslations.findFirst({
          where: and(eq(articleTranslations.locale, l), eq(articleTranslations.slug, parsed.data.slug), id ? ne(articleTranslations.articleId, id) : undefined),
        });
        if (clash) (fieldErrors[`${l}.slug`] ??= []).push("Ce slug est déjà utilisé.");
        trs[l] = parsed.data;
      }
    }
    if (!str(f, "fr.title")) (fieldErrors["fr.title"] ??= []).push("La version française est obligatoire.");
    if (Object.keys(fieldErrors).length) return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };

    const values = {
      status,
      publishedAt,
      isDemo: f.get("isDemo") === "on",
      categoryId: str(f, "categoryId") || null,
      coverId: str(f, "coverId") || null,
    };
    const articleId = await db.transaction(async (tx) => {
      let aid = id;
      if (aid) await tx.update(articles).set(values).where(eq(articles.id, aid));
      else aid = (await tx.insert(articles).values({ ...values, authorId: user.id }).returning({ id: articles.id }))[0].id;
      for (const l of ["fr", "en"] as const) {
        const t = trs[l];
        if (t) await tx.insert(articleTranslations).values({ articleId: aid, locale: l, ...t }).onConflictDoUpdate({ target: [articleTranslations.articleId, articleTranslations.locale], set: t });
        else await tx.delete(articleTranslations).where(and(eq(articleTranslations.articleId, aid), eq(articleTranslations.locale, l)));
      }
      return aid;
    });
    const scheduled = status === "PUBLISHED" && publishedAt && publishedAt > new Date();
    await logActivity({ userId: user.id, action: id ? "article.updated" : "article.created", entityType: "article", entityId: articleId, summary: `${id ? "Article modifié" : "Article créé"} : ${trs.fr?.title}${scheduled ? " (programmé)" : ""}` });
    revalidateSite();
    return { ok: true, message: scheduled ? "Article enregistré et programmé." : "Article enregistré.", data: { id: articleId } };
  });
}

export async function setArticleStatus(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED"): Promise<ActionResult> {
  return guarded("articles.manage", async (user) => {
    const a = await db.query.articles.findFirst({ where: eq(articles.id, id), with: { translations: true } });
    if (!a) return { ok: false, error: "Article introuvable." };
    await db.update(articles).set({ status, publishedAt: status === "PUBLISHED" ? a.publishedAt ?? new Date() : a.publishedAt }).where(eq(articles.id, id));
    await logActivity({ userId: user.id, action: `article.${status.toLowerCase()}`, entityType: "article", entityId: id, summary: `Article ${status === "PUBLISHED" ? "publié" : status === "ARCHIVED" ? "archivé" : "dépublié"} : ${a.translations.find((t) => t.locale === "fr")?.title ?? id}` });
    revalidateSite();
    return { ok: true };
  });
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  return guarded("articles.manage", async (user) => {
    const a = await db.query.articles.findFirst({ where: eq(articles.id, id), with: { translations: true } });
    if (!a) return { ok: false, error: "Article introuvable." };
    await db.delete(articles).where(eq(articles.id, id));
    await logActivity({ userId: user.id, action: "article.deleted", entityType: "article", entityId: id, summary: `Article supprimé : ${a.translations.find((t) => t.locale === "fr")?.title ?? id}` });
    revalidateSite();
    return { ok: true };
  });
}

export async function saveCategory(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("articles.manage", async (user) => {
    const id = str(f, "id") || null;
    const nameFr = str(f, "nameFr");
    const nameEn = str(f, "nameEn") || nameFr;
    if (nameFr.length < 2) return { ok: false, error: "Nom requis.", fieldErrors: { nameFr: ["Nom requis."] } };
    const values = { nameFr, nameEn, slugFr: slugify(nameFr), slugEn: slugify(nameEn) };
    if (id) await db.update(articleCategories).set(values).where(eq(articleCategories.id, id));
    else await db.insert(articleCategories).values(values);
    await logActivity({ userId: user.id, action: "category.saved", entityType: "category", entityId: id, summary: `Catégorie enregistrée : ${nameFr}` });
    revalidateSite();
    return { ok: true, message: "Catégorie enregistrée." };
  });
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return guarded("articles.manage", async (user) => {
    await db.delete(articleCategories).where(eq(articleCategories.id, id));
    await logActivity({ userId: user.id, action: "category.deleted", entityType: "category", entityId: id, summary: "Catégorie supprimée" });
    revalidateSite();
    return { ok: true };
  });
}
