"use server";

import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { media } from "@/db/schema";
import { ForbiddenError, guarded, requireAction, type ActionResult } from "@/server/guard";
import { can } from "@/server/permissions";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import {
  cloudinaryEnabled,
  deleteCloudinaryAsset,
  deleteLocalPublic,
  MEDIA_MAX_BYTES,
  saveLocalPublic,
  signMediaUpload,
  verifyCloudinaryAsset,
} from "@/server/storage";
import { extensionOf, LOCAL_MEDIA_RULES } from "@/lib/files";

export type MediaItem = typeof media.$inferSelect;

async function requireMediaAccess() {
  const user = await requireAction();
  if (!can(user.role, "media.manage") && !can(user.role, "settings.manage")) throw new ForbiddenError();
  return user;
}

export async function listMedia(filter: { type?: "IMAGE" | "VIDEO" | "DOCUMENT"; q?: string; folder?: string } = {}): Promise<MediaItem[]> {
  await requireMediaAccess();
  const conds: SQL[] = [];
  if (filter.type) conds.push(eq(media.type, filter.type));
  if (filter.folder) conds.push(eq(media.folder, filter.folder));
  if (filter.q) conds.push(or(ilike(media.filename, `%${filter.q}%`), ilike(media.altFr, `%${filter.q}%`))!);
  return db.select().from(media).where(conds.length ? and(...conds) : undefined).orderBy(desc(media.createdAt)).limit(200);
}

export type UploadConfig =
  | { mode: "cloudinary"; cloudName: string; apiKey: string; signature: string; timestamp: number; folder: string; allowed_formats: string }
  | { mode: "local" }
  | { mode: "disabled"; reason: string };

export async function getUploadConfig(folder: string): Promise<UploadConfig> {
  await requireMediaAccess();
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "general";
  if (cloudinaryEnabled()) return { mode: "cloudinary", ...signMediaUpload(safeFolder) };
  if (process.env.VERCEL) return { mode: "disabled", reason: "Configurez Cloudinary (variables CLOUDINARY_*) pour téléverser des médias en production." };
  return { mode: "local" };
}

const registerSchema = z.object({
  publicId: z.string().min(1).max(300),
  resourceType: z.enum(["image", "video", "raw"]),
  filename: z.string().max(200),
  folder: z.string().max(40),
});

/** Enregistre un média après téléversement direct vers Cloudinary (les informations sont revérifiées côté serveur). */
export async function registerCloudinaryMedia(input: z.infer<typeof registerSchema>): Promise<ActionResult<MediaItem>> {
  return guarded(undefined, async (user) => {
    await requireMediaAccess();
    const data = registerSchema.parse(input);
    const base = process.env.CLOUDINARY_FOLDER || "shadow-design";
    if (!data.publicId.startsWith(`${base}/`)) return { ok: false, error: "Ressource refusée." };
    const asset = await verifyCloudinaryAsset(data.publicId, data.resourceType);
    const max = MEDIA_MAX_BYTES[data.resourceType];
    if (asset.bytes > max) {
      await deleteCloudinaryAsset(asset.public_id, data.resourceType);
      return { ok: false, error: `Fichier trop volumineux (max ${Math.round(max / 1024 / 1024)} Mo).` };
    }
    const type = data.resourceType === "image" ? (asset.format === "pdf" ? "DOCUMENT" : "IMAGE") : data.resourceType === "video" ? "VIDEO" : "DOCUMENT";
    const [row] = await db
      .insert(media)
      .values({
        provider: "CLOUDINARY",
        url: asset.secure_url,
        publicId: asset.public_id,
        type,
        mime: `${data.resourceType}/${asset.format ?? "bin"}`,
        size: asset.bytes,
        width: asset.width ?? null,
        height: asset.height ?? null,
        filename: data.filename.slice(0, 200),
        folder: data.folder || "general",
        createdById: user.id,
      })
      .returning();
    await logActivity({ userId: user.id, action: "media.uploaded", entityType: "media", entityId: row.id, summary: `Média ajouté : ${row.filename}` });
    return { ok: true, data: row };
  });
}

/** Téléversement local (développement sans Cloudinary uniquement). */
export async function uploadLocalMedia(formData: FormData): Promise<ActionResult<MediaItem>> {
  return guarded(undefined, async (user) => {
    await requireMediaAccess();
    if (cloudinaryEnabled() || process.env.VERCEL) return { ok: false, error: "Téléversement local désactivé." };
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "general").replace(/[^a-z0-9_-]/gi, "") || "general";
    if (!(file instanceof File) || !file.size) return { ok: false, error: "Aucun fichier." };
    if (file.size > 4 * 1024 * 1024) return { ok: false, error: "4 Mo maximum en mode local." };
    const ext = extensionOf(file.name);
    const rule = LOCAL_MEDIA_RULES[ext];
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!rule || !rule.check(new Uint8Array(buffer.subarray(0, 16)))) return { ok: false, error: "Format refusé (JPG, PNG, WEBP, PDF)." };
    const saved = await saveLocalPublic(buffer, ext);
    const [row] = await db
      .insert(media)
      .values({ provider: "LOCAL", url: saved.url, publicId: saved.key, type: ext === "pdf" ? "DOCUMENT" : "IMAGE", mime: rule.mimes[0], size: file.size, filename: file.name.slice(0, 200), folder, createdById: user.id })
      .returning();
    await logActivity({ userId: user.id, action: "media.uploaded", entityType: "media", entityId: row.id, summary: `Média ajouté : ${row.filename}` });
    return { ok: true, data: row };
  });
}

export async function updateMediaAlt(_prev: unknown, formData: FormData): Promise<ActionResult> {
  return guarded("media.manage", async (user) => {
    const id = String(formData.get("id") ?? "");
    const altFr = String(formData.get("altFr") ?? "").trim().slice(0, 300) || null;
    const altEn = String(formData.get("altEn") ?? "").trim().slice(0, 300) || null;
    const folder = String(formData.get("folder") ?? "").replace(/[^a-z0-9_-]/gi, "").slice(0, 40) || "general";
    await db.update(media).set({ altFr, altEn, folder }).where(eq(media.id, id));
    await logActivity({ userId: user.id, action: "media.updated", entityType: "media", entityId: id, summary: "Textes alternatifs du média modifiés" });
    revalidateSite();
    return { ok: true, message: "Média mis à jour." };
  });
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  return guarded("media.manage", async (user) => {
    const row = await db.query.media.findFirst({ where: eq(media.id, id) });
    if (!row) return { ok: false, error: "Média introuvable." };
    if (row.folder === "demo") return { ok: false, error: "Les visuels de démonstration sont fournis avec le code ; supprimez plutôt le projet de démonstration." };
    if (row.provider === "CLOUDINARY" && row.publicId) {
      const rt = row.type === "VIDEO" ? "video" : row.mime.startsWith("raw/") ? "raw" : "image";
      await deleteCloudinaryAsset(row.publicId, rt);
    } else if (row.provider === "LOCAL" && row.publicId) {
      await deleteLocalPublic(row.publicId);
    }
    await db.delete(media).where(eq(media.id, id));
    await logActivity({ userId: user.id, action: "media.deleted", entityType: "media", entityId: id, summary: `Média supprimé : ${row.filename}` });
    revalidateSite();
    return { ok: true, message: "Média supprimé." };
  });
}
