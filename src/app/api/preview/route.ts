import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, projects } from "@/db/schema";
import { isLang, localePath } from "@/i18n/config";
import { getCurrentUser } from "@/server/guard";
import { can } from "@/server/permissions";

/** Aperçu d'un contenu non publié — réservé aux utilisateurs connectés autorisés. */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id") ?? "";
  const langRaw = searchParams.get("lang");
  const lang = isLang(langRaw) ? langRaw : "fr";
  if (!user) return new Response("Non autorisé", { status: 401 });

  let target: string | null = null;
  if (type === "project" && can(user.role, "projects.manage")) {
    const p = await db.query.projects.findFirst({ where: eq(projects.id, id), with: { translations: true } });
    const t = p?.translations.find((x) => x.locale === lang);
    if (t) target = localePath(lang, "projects", t.slug);
  }
  if (type === "article" && can(user.role, "articles.manage")) {
    const a = await db.query.articles.findFirst({ where: eq(articles.id, id), with: { translations: true } });
    const t = a?.translations.find((x) => x.locale === lang);
    if (t) target = localePath(lang, "insights", t.slug);
  }
  if (!target) return new Response("Contenu introuvable ou traduction manquante dans cette langue.", { status: 404 });

  const draft = await draftMode();
  draft.enable();
  redirect(target);
}
