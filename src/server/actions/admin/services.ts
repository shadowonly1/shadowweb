"use server";

import { and, asc, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { publishStatusEnum, services, serviceTranslations } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import { linesToArray, slugify } from "@/lib/utils";
import { slugSchema } from "@/lib/validation";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

const trSchema = z.object({
  title: z.string().min(2, "Titre requis").max(120),
  slug: slugSchema,
  tagline: z.string().min(5, "Accroche requise").max(200),
  description: z.string().min(10, "Description requise").max(1200),
  needs: z.array(z.string().max(200)).max(20),
  approach: z.string().max(6000).nullable(),
  deliverables: z.array(z.string().max(120)).max(30),
  seoTitle: z.string().max(70).nullable(),
  seoDescription: z.string().max(170).nullable(),
});

export async function saveService(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult<{ id: string }>> {
  return guarded("services.manage", async (user) => {
    const id = str(f, "id") || null;
    const fieldErrors: Record<string, string[]> = {};
    const key = slugify(str(f, "key"));
    if (!id && key.length < 2) fieldErrors.key = ["Clé requise (ex. branding)."];
    const status = z.enum(publishStatusEnum.enumValues).safeParse(str(f, "status") || "DRAFT");
    const sortOrder = Number(str(f, "sortOrder") || 0);

    const trs: Partial<Record<"fr" | "en", z.infer<typeof trSchema>>> = {};
    for (const l of ["fr", "en"] as const) {
      const title = str(f, `${l}.title`);
      if (!title) continue;
      const parsed = trSchema.safeParse({
        title,
        slug: str(f, `${l}.slug`) || slugify(title),
        tagline: str(f, `${l}.tagline`),
        description: str(f, `${l}.description`),
        needs: linesToArray(f.get(`${l}.needs`)),
        approach: str(f, `${l}.approach`) || null,
        deliverables: linesToArray(f.get(`${l}.deliverables`)),
        seoTitle: str(f, `${l}.seoTitle`) || null,
        seoDescription: str(f, `${l}.seoDescription`) || null,
      });
      if (!parsed.success) for (const i of parsed.error.issues) (fieldErrors[`${l}.${String(i.path[0])}`] ??= []).push(i.message);
      else {
        const clash = await db.query.serviceTranslations.findFirst({
          where: and(eq(serviceTranslations.locale, l), eq(serviceTranslations.slug, parsed.data.slug), id ? ne(serviceTranslations.serviceId, id) : undefined),
        });
        if (clash) (fieldErrors[`${l}.slug`] ??= []).push("Ce slug est déjà utilisé.");
        trs[l] = parsed.data;
      }
    }
    if (!str(f, "fr.title")) (fieldErrors["fr.title"] ??= []).push("La version française est obligatoire.");
    if (Object.keys(fieldErrors).length || !status.success) return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };

    const values = {
      icon: str(f, "icon") || "spark",
      status: status.data,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      technologies: str(f, "technologies").split(",").map((t) => t.trim()).filter(Boolean),
      coverId: str(f, "coverId") || null,
    };
    const serviceId = await db.transaction(async (tx) => {
      let sid = id;
      if (sid) await tx.update(services).set(values).where(eq(services.id, sid));
      else sid = (await tx.insert(services).values({ key, ...values }).returning({ id: services.id }))[0].id;
      for (const l of ["fr", "en"] as const) {
        const t = trs[l];
        if (t) await tx.insert(serviceTranslations).values({ serviceId: sid, locale: l, ...t }).onConflictDoUpdate({ target: [serviceTranslations.serviceId, serviceTranslations.locale], set: t });
        else await tx.delete(serviceTranslations).where(and(eq(serviceTranslations.serviceId, sid), eq(serviceTranslations.locale, l)));
      }
      return sid;
    });
    await logActivity({ userId: user.id, action: id ? "service.updated" : "service.created", entityType: "service", entityId: serviceId, summary: `${id ? "Service modifié" : "Service créé"} : ${trs.fr?.title}` });
    revalidateSite();
    return { ok: true, message: "Service enregistré.", data: { id: serviceId } };
  });
}

/** Déplace un service d'un cran vers le haut (-1) ou le bas (+1) et renumérote l'ordre. */
export async function moveService(id: string, dir: -1 | 1): Promise<ActionResult> {
  return guarded("services.manage", async (user) => {
    const all = await db.select({ id: services.id }).from(services).orderBy(asc(services.sortOrder), asc(services.createdAt));
    const i = all.findIndex((s) => s.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= all.length) return { ok: true };
    [all[i], all[j]] = [all[j], all[i]];
    await db.transaction(async (tx) => {
      for (const [k, s] of all.entries()) await tx.update(services).set({ sortOrder: k }).where(eq(services.id, s.id));
    });
    await logActivity({ userId: user.id, action: "service.reordered", entityType: "service", entityId: id, summary: "Ordre des services modifié" });
    revalidateSite();
    return { ok: true };
  });
}

export async function deleteService(id: string): Promise<ActionResult> {
  return guarded("services.manage", async (user) => {
    const s = await db.query.services.findFirst({ where: eq(services.id, id), with: { translations: true } });
    if (!s) return { ok: false, error: "Service introuvable." };
    await db.delete(services).where(eq(services.id, id));
    await logActivity({ userId: user.id, action: "service.deleted", entityType: "service", entityId: id, summary: `Service supprimé : ${s.translations.find((t) => t.locale === "fr")?.title ?? s.key}` });
    revalidateSite();
    return { ok: true };
  });
}
