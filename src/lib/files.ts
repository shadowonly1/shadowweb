/**
 * Contrôle des fichiers téléversés : extension, type MIME déclaré ET signature binaire (magic bytes).
 * Utilisé côté serveur ; les limites sont aussi affichées côté client.
 */
export const ATTACHMENT_LIMITS = {
  maxFiles: 3,
  maxTotalBytes: 4 * 1024 * 1024, // sous la limite de corps des fonctions Vercel (4,5 Mo)
};

type FileRule = { mimes: string[]; check: (b: Uint8Array) => boolean };

const startsWith = (b: Uint8Array, sig: number[], offset = 0) => sig.every((v, i) => b[offset + i] === v);
const isZip = (b: Uint8Array) => startsWith(b, [0x50, 0x4b, 0x03, 0x04]);

export const ATTACHMENT_RULES: Record<string, FileRule> = {
  pdf: { mimes: ["application/pdf"], check: (b) => startsWith(b, [0x25, 0x50, 0x44, 0x46]) },
  png: { mimes: ["image/png"], check: (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47]) },
  jpg: { mimes: ["image/jpeg"], check: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  jpeg: { mimes: ["image/jpeg"], check: (b) => startsWith(b, [0xff, 0xd8, 0xff]) },
  webp: { mimes: ["image/webp"], check: (b) => startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8) },
  docx: { mimes: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"], check: isZip },
  xlsx: { mimes: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], check: isZip },
  pptx: { mimes: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"], check: isZip },
};

export const ATTACHMENT_ACCEPT = Object.keys(ATTACHMENT_RULES)
  .map((e) => "." + e)
  .join(",");

export function extensionOf(filename: string) {
  const m = /\.([a-z0-9]{1,8})$/i.exec(filename);
  return m ? m[1].toLowerCase() : "";
}

export function sanitizeFilename(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .slice(-120);
}

export type CheckedFile = { name: string; ext: string; mime: string; size: number; buffer: Buffer };

/** Valide une liste de fichiers ; retourne null si l'un d'eux est refusé. */
export async function checkAttachments(files: File[]): Promise<CheckedFile[] | null> {
  const real = files.filter((f) => f && typeof f === "object" && f.size > 0);
  if (real.length === 0) return [];
  if (real.length > ATTACHMENT_LIMITS.maxFiles) return null;
  const total = real.reduce((s, f) => s + f.size, 0);
  if (total > ATTACHMENT_LIMITS.maxTotalBytes) return null;
  const out: CheckedFile[] = [];
  for (const f of real) {
    const ext = extensionOf(f.name);
    const rule = ATTACHMENT_RULES[ext];
    if (!rule) return null;
    if (f.type && !rule.mimes.includes(f.type)) return null;
    const buffer = Buffer.from(await f.arrayBuffer());
    if (!rule.check(new Uint8Array(buffer.subarray(0, 16)))) return null;
    out.push({ name: sanitizeFilename(f.name), ext, mime: rule.mimes[0], size: f.size, buffer });
  }
  return out;
}

/** Images acceptées pour le téléversement local du CMS (mode développement). */
export const LOCAL_MEDIA_RULES: Record<string, FileRule> = {
  png: ATTACHMENT_RULES.png,
  jpg: ATTACHMENT_RULES.jpg,
  jpeg: ATTACHMENT_RULES.jpeg,
  webp: ATTACHMENT_RULES.webp,
  pdf: ATTACHMENT_RULES.pdf,
};
