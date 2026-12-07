"use server";

import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { projectCategoryEnum, projectMedia, projects, projectServices, projectTranslations, publishStatusEnum } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import { slugify } from "@/lib/utils";
import { slugSchema, urlOrEmpty } from "@/lib/validation";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;
const ids = (f: FormData, k: string) =>
  str(f, k)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const trSchema = z.object({
  title: z.string().min(2, "Titre requis").max(160),
  slug: slugSchema,
  summary: z.string().min(10, "Résumé requis (10 caractères min.)").max(400),
  context: z.string().max(8000).nullable(),
  challenge: z.string().max(8000).nullable(),
  objectives: z.string().max(8000).nullable(),
  approach: z.string().max(8000).nullable(),
  solution: z.string().max(8000).nullable(),
  results: z.string().max(8000).nullable(),
  seoTitle: z.string().max(70, "70 caractères max.").nullable(),
  seoDescription: z.string().max(170, "170 caractères max.").nullable(),
});

const baseSchema = z.object({
  category: z.enum(projectCategoryEnum.enumValues),
  status: z.enum(publishStatusEnum.enumValues),
  featured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  confidential: z.boolean(),
  isDemo: z.boolean(),
  clientName: z.string().max(160).nullable(),
  clientPublic: z.boolean(),
  year: z.coerce.number().int().min(1990).max(2100).nullable(),
  liveUrl: urlOrEmpty,
  videoUrl: urlOrEmpty,
  technologies: z.array(z.string().max(60)).max(30),
});

function readTranslation(f: FormData, l: "fr" | "en") {
  const title = str(f, `${l}.title`);
  if (!title) return null;
  return {
    title,
    slug: str(f, `${l}.slug`) || slugify(title),
    summary: str(f, `${l}.summary`),
    context: opt(f, `${l}.context`),
    challenge: opt(f, `${l}.challenge`),
    objectives: opt(f, `${l}.objectives`),
    approach: opt(f, `${l}.approach`),
    solution: opt(f, `${l}.solution`),
    results: opt(f, `${l}.results`),
    seoTitle: opt(f, `${l}.seoTitle`),
    seoDescription: opt(f, `${l}.seoDescription`),
  };
}

export async function saveProject(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult<{ id: string }>> {
  return guarded("projects.manage", async (user) => {
    const id = str(f, "id") || null;
    const base = baseSchema.safeParse({
      category: str(f, "category"),
      status: str(f, "status") || "DRAFT",
      featured: f.get("featured") === "on",
      sortOrder: str(f, "sortOrder") || 0,
      confidential: f.get("confidential") === "on",
      isDemo: f.get("isDemo") === "on",
      clientName: opt(f, "clientName"),
      clientPublic: f.get("clientPublic") === "on",
      year: str(f, "year") ? str(f, "year") : null,
      liveUrl: str(f, "liveUrl"),
      videoUrl: str(f, "videoUrl"),
      technologies: str(f, "technologies")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    const fieldErrors: Record<string, string[]> = {};
    if (!base.success) for (const i of base.error.issues) (fieldErrors[String(i.path[0])] ??= []).push(i.message);

    const trs: Partial<Record<"fr" | "en", z.infer<typeof trSchema>>> = {};
    for (const l of ["fr", "en"] as const) {
      const raw = readTranslation(f, l);
      if (!raw) continue;
      const parsed = trSchema.safeParse(raw);
      if (!parsed.success) for (const i of parsed.error.issues) (fieldErrors[`${l}.${String(i.path[0])}`] ??= []).push(i.message);
      else trs[l] = parsed.data;
    }
    if (!readTranslation(f, "fr")) (fieldErrors["fr.title"] ??= []).push("La version française est obligatoire.");

    // Unicité des slugs par langue
    for (const l of ["fr", "en"] as const) {
      const t = trs[l];
      if (!t) continue;
      const clash = await db.query.projectTranslations.findFirst({
        where: and(eq(projectTranslations.locale, l), eq(projectTranslations.slug, t.slug), id ? ne(projectTranslations.projectId, id) : undefined),
      });
      if (clash) (fieldErrors[`${l}.slug`] ??= []).push("Ce slug est déjà utilisé.");
    }
    if (Object.keys(fieldErrors).length || !base.success) return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };

    const b = base.data;
    const coverId = str(f, "coverId") || null;
    const gallery = ids(f, "gallery");
    const serviceIds = f.getAll("services").map(String).filter(Boolean);
    const existing = id ? await db.query.projects.findFirst({ where: eq(projects.id, id) }) : null;
    if (id && !existing) return { ok: false, error: "Projet introuvable." };

    const values = {
      category: b.category,
      status: b.status,
      featured: b.featured,
      sortOrder: b.sortOrder,
      confidential: b.confidential,
      isDemo: b.isDemo,
      clientName: b.clientName,
      clientPublic: b.clientPublic,
      year: b.year,
      liveUrl: b.liveUrl || null,
      videoUrl: b.videoUrl || null,
      technologies: b.technologies,
      coverId,
      publishedAt: b.status === "PUBLISHED" ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
    };

    const projectId = await db.transaction(async (tx) => {
      let pid = id;
      if (pid) await tx.update(projects).set(values).where(eq(projects.id, pid));
      else pid = (await tx.insert(projects).values(values).returning({ id: projects.id }))[0].id;

      for (const l of ["fr", "en"] as const) {
        const t = trs[l];
        if (t) {
          await tx
            .insert(projectTranslations)
            .values({ projectId: pid, locale: l, ...t })
            .onConflictDoUpdate({ target: [projectTranslations.projectId, projectTranslations.locale], set: t });
        } else {
          await tx.delete(projectTranslations).where(and(eq(projectTranslations.projectId, pid), eq(projectTranslations.locale, l)));
        }
      }
      await tx.delete(projectMedia).where(eq(projectMedia.projectId, pid));
      if (gallery.length) await tx.insert(projectMedia).values(gallery.map((mediaId, i) => ({ projectId: pid!, mediaId, sortOrder: i })));
      await tx.delete(projectServices).where(eq(projectServices.projectId, pid));
      if (serviceIds.length) await tx.insert(projectServices).values(serviceIds.map((serviceId) => ({ projectId: pid!, serviceId })));
      return pid;
    });

    await logActivity({
      userId: user.id,
      action: id ? "project.updated" : "project.created",
      entityType: "project",
      entityId: projectId,
      summary: `${id ? "Projet modifié" : "Projet créé"} : ${trs.fr?.title}`,
      meta: id && existing?.status !== b.status ? { from: existing?.status, to: b.status } : undefined,
    });
    revalidateSite();
    return { ok: true, message: "Projet enregistré.", data: { id: projectId } };
  });
}

export async function setProjectStatus(id: string, status: "DRAFT" | "PUBLISHED" | "ARCHIVED"): Promise<ActionResult> {
  return guarded("projects.manage", async (user) => {
    const p = await db.query.projects.findFirst({ where: eq(projects.id, id), with: { translations: true } });
    if (!p) return { ok: false, error: "Projet introuvable." };
    if (status === "PUBLISHED" && !p.translations.some((t) => t.locale === "fr")) return { ok: false, error: "Ajoutez la version française avant de publier." };
    await db
      .update(projects)
      .set({ status, publishedAt: status === "PUBLISHED" ? p.publishedAt ?? new Date() : p.publishedAt })
      .where(eq(projects.id, id));
    const title = p.translations.find((t) => t.locale === "fr")?.title ?? id;
    const labels = { DRAFT: "dépublié", PUBLISHED: "publié", ARCHIVED: "archivé" } as const;
    await logActivity({ userId: user.id, action: `project.${status.toLowerCase()}`, entityType: "project", entityId: id, summary: `Projet ${labels[status]} : ${title}` });
    revalidateSite();
    return { ok: true, message: `Projet ${labels[status]}.` };
  });
}

export async function deleteProject(id: string): Promise<ActionResult> {
  return guarded("projects.manage", async (user) => {
    const p = await db.query.projects.findFirst({ where: eq(projects.id, id), with: { translations: true } });
    if (!p) return { ok: false, error: "Projet introuvable." };
    await db.delete(projects).where(eq(projects.id, id));
    await logActivity({ userId: user.id, action: "project.deleted", entityType: "project", entityId: id, summary: `Projet supprimé : ${p.translations.find((t) => t.locale === "fr")?.title ?? id}` });
    revalidateSite();
    return { ok: true, message: "Projet supprimé." };
  });
}
