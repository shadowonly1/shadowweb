import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";

/**
 * Stockage des fichiers.
 *  - Production : Cloudinary (médias publics + pièces jointes privées en type « authenticated »).
 *  - Développement sans Cloudinary : disque local (storage/public servi par /media-files, et storage/private).
 */
export function cloudinaryEnabled() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

let configured = false;
function cld() {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export const BASE_FOLDER = process.env.CLOUDINARY_FOLDER || "shadow-design";

// ───────────────────────────── Médias du CMS (publics)

export const MEDIA_ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp", "avif", "gif", "mp4", "webm", "pdf"];
export const MEDIA_MAX_BYTES = { image: 15 * 1024 * 1024, video: 100 * 1024 * 1024, raw: 20 * 1024 * 1024 };

/** Signature d'un téléversement direct navigateur → Cloudinary (évite la limite de taille des fonctions serverless). */
export function signMediaUpload(folder: string) {
  const timestamp = Math.round(Date.now() / 1000);
  const params = {
    timestamp,
    folder: `${BASE_FOLDER}/${folder}`,
    allowed_formats: MEDIA_ALLOWED_FORMATS.join(","),
  };
  const signature = cld().utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    signature,
    ...params,
  };
}

/** Vérifie qu'une ressource annoncée par le navigateur existe bien dans notre compte Cloudinary. */
export async function verifyCloudinaryAsset(publicId: string, resourceType: "image" | "video" | "raw") {
  const res = await cld().api.resource(publicId, { resource_type: resourceType });
  return res as { public_id: string; secure_url: string; bytes: number; width?: number; height?: number; format?: string; resource_type: string };
}

export async function deleteCloudinaryAsset(publicId: string, resourceType: string, type: "upload" | "authenticated" = "upload") {
  if (!cloudinaryEnabled()) return;
  try {
    await cld().uploader.destroy(publicId, { resource_type: resourceType, type, invalidate: true });
  } catch (err) {
    console.error("[storage] suppression Cloudinary impossible", publicId, err);
  }
}

// ───────────────────────────── Disque local (développement)

const PUBLIC_UPLOADS = path.join(process.cwd(), "storage", "public");
const PRIVATE_STORAGE = path.join(process.cwd(), "storage", "private");

export async function saveLocalPublic(buffer: Buffer, ext: string) {
  await mkdir(PUBLIC_UPLOADS, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(PUBLIC_UPLOADS, name), buffer);
  return { url: `/media-files/${name}`, key: name };
}

export async function readLocalPublic(key: string) {
  return readFile(path.join(PUBLIC_UPLOADS, path.basename(key)));
}

export async function deleteLocalPublic(key: string) {
  const safe = path.basename(key);
  await unlink(path.join(PUBLIC_UPLOADS, safe)).catch(() => undefined);
}

// ───────────────────────────── Pièces jointes des prospects (privées)

export type StoredAttachment = {
  provider: "CLOUDINARY" | "LOCAL";
  key: string;
  resourceType: string;
  format: string | null;
};

export async function savePrivateAttachment(buffer: Buffer, ext: string, mime: string): Promise<StoredAttachment> {
  if (cloudinaryEnabled()) {
    const resourceType = mime.startsWith("image/") ? "image" : "raw";
    const res = await new Promise<{ public_id: string; format?: string }>((resolve, reject) => {
      const stream = cld().uploader.upload_stream(
        {
          folder: `${BASE_FOLDER}/leads`,
          type: "authenticated",
          resource_type: resourceType,
          // Pour les fichiers « raw », l'extension fait partie du public_id
          ...(resourceType === "raw" ? { public_id: `${randomUUID()}.${ext}` } : {}),
        },
        (error, result) => (error || !result ? reject(error) : resolve(result)),
      );
      stream.end(buffer);
    });
    return { provider: "CLOUDINARY", key: res.public_id, resourceType, format: res.format ?? ext };
  }
  if (process.env.VERCEL) throw new Error("Cloudinary doit être configuré en production pour recevoir des pièces jointes.");
  await mkdir(PRIVATE_STORAGE, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(PRIVATE_STORAGE, name), buffer);
  return { provider: "LOCAL", key: name, resourceType: "raw", format: ext };
}

/** URL de téléchargement signée et temporaire (5 minutes). */
export function privateAttachmentUrl(att: { key: string; resourceType: string; format: string | null }) {
  const expiresAt = Math.round(Date.now() / 1000) + 300;
  if (att.resourceType === "raw") {
    return cld().utils.private_download_url(att.key, "", { resource_type: "raw", type: "authenticated", expires_at: expiresAt, attachment: true });
  }
  return cld().utils.private_download_url(att.key, att.format || "jpg", {
    resource_type: att.resourceType,
    type: "authenticated",
    expires_at: expiresAt,
    attachment: true,
  });
}

export async function readLocalPrivate(key: string) {
  return readFile(path.join(PRIVATE_STORAGE, path.basename(key)));
}

export async function deletePrivateAttachment(att: { provider: string; key: string; resourceType: string }) {
  if (att.provider === "CLOUDINARY") return deleteCloudinaryAsset(att.key, att.resourceType, "authenticated");
  await unlink(path.join(PRIVATE_STORAGE, path.basename(att.key))).catch(() => undefined);
}
