"use client";

import { useRef, useState } from "react";
import { getUploadConfig, registerCloudinaryMedia, uploadLocalMedia, type MediaItem } from "@/server/actions/admin/media";

/**
 * Téléversement de médias.
 * Production : envoi direct navigateur → Cloudinary avec signature serveur (formats limités), puis vérification et enregistrement côté serveur.
 * Développement sans Cloudinary : envoi vers le serveur (disque local).
 */
export function MediaUploader({ folder = "general", onUploaded, accept = "image/*,video/mp4,video/webm,application/pdf" }: { folder?: string; onUploaded?: (m: MediaItem) => void; accept?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      const cfg = await getUploadConfig(folder);
      if (cfg.mode === "disabled") throw new Error(cfg.reason);
      let i = 0;
      for (const file of Array.from(files)) {
        i++;
        setProgress(`${i}/${files.length} — ${file.name}`);
        if (cfg.mode === "local") {
          const fd = new FormData();
          fd.set("file", file);
          fd.set("folder", folder);
          const res = await uploadLocalMedia(fd);
          if (!res.ok) throw new Error(res.error);
          if (res.data) onUploaded?.(res.data);
          continue;
        }
        const fd = new FormData();
        fd.set("file", file);
        fd.set("api_key", cfg.apiKey);
        fd.set("timestamp", String(cfg.timestamp));
        fd.set("signature", cfg.signature);
        fd.set("folder", cfg.folder);
        fd.set("allowed_formats", cfg.allowed_formats);
        const resourceType = file.type.startsWith("video/") ? "video" : "image";
        const r = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloudName}/${resourceType}/upload`, { method: "POST", body: fd });
        const json = await r.json();
        if (!r.ok) throw new Error(json?.error?.message ?? "Échec du téléversement Cloudinary.");
        const res = await registerCloudinaryMedia({ publicId: json.public_id, resourceType, filename: file.name, folder });
        if (!res.ok) throw new Error(res.error);
        if (res.data) onUploaded?.(res.data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de téléversement.");
    } finally {
      setBusy(false);
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <label className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center text-sm transition ${busy ? "border-teal-400 bg-teal-50" : "border-slate-300 bg-slate-50 hover:border-slate-400"}`}>
        <span className="font-semibold text-slate-800">{busy ? "Téléversement…" : "Ajouter des fichiers"}</span>
        <span className="text-xs text-slate-500">{progress ?? "JPG, PNG, WEBP, AVIF, GIF, MP4, WEBM, PDF"}</span>
        <input ref={input} type="file" multiple accept={accept} className="sr-only" disabled={busy} onChange={(e) => upload(e.currentTarget.files)} />
      </label>
      {error && <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
