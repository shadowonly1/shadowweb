import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";

/** Liste des services (titres FR) pour les formulaires d'administration. */
export async function serviceChoices() {
  const rows = await db.query.services.findMany({ with: { translations: true }, orderBy: [asc(services.sortOrder)] });
  return rows.map((s) => ({ id: s.id, title: s.translations.find((t) => t.locale === "fr")?.title ?? s.key }));
}
