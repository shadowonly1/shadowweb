"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { listMedia, type MediaItem } from "@/server/actions/admin/media";
import { MediaUploader } from "./MediaUploader";

type Picked = { id: string; url: string; filename?: string };

function Thumb({ m, className = "" }: { m: Picked; className?: string }) {
  const isImg = /\.(svg|png|jpe?g|webp|avif|gif)(\?|$)/i.test(m.url) || m.url.includes("/image/upload/");
  return isImg ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.url} alt="" className={`object-cover ${className}`} loading="lazy" />
  ) : (
    <div className={`grid place-items-center bg-slate-100 text-xs text-slate-500 ${className}`}>{m.filename ?? "Fichier"}</div>
  );
}

/**
 * Sélecteur de médias : un champ caché `name` contient l'id (single) ou les ids séparés par des virgules (multiple, ordonnés).
 * `valueAs="url"` stocke l'URL au lieu de l'id (utilisé par les paramètres : logo, photo du fondateur).
 */
export function MediaPicker({
  name,
  label,
  multiple = false,
  initial = [],
  folder = "general",
  valueAs = "id",
  help,
}: {
  name: string;
  label: string;
  multiple?: boolean;
  initial?: Picked[];
  folder?: string;
  valueAs?: "id" | "url";
  help?: string;
}) {
  const [selected, setSelected] = useState<Picked[]>(initial);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    try {
      setItems(await listMedia({ q: q || undefined }));
    } catch {
      setError("Impossible de charger la médiathèque.");
    }
  }, [q]);

  useEffect(() => {
    if (dialog.current?.open) load();
  }, [load]);

  const open = () => {
    dialog.current?.showModal();
    load();
  };

  const toggle = (m: MediaItem) => {
    const p = { id: m.id, url: m.url, filename: m.filename };
    if (!multiple) {
      setSelected([p]);
      dialog.current?.close();
      return;
    }
    setSelected((s) => (s.some((x) => x.id === m.id) ? s.filter((x) => x.id !== m.id) : [...s, p]));
  };

  const move = (i: number, d: number) =>
    setSelected((s) => {
      const n = [...s];
      const j = i + d;
      if (j < 0 || j >= n.length) return s;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const value = selected.map((s) => (valueAs === "url" ? s.url : s.id)).join(",");

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-start gap-3">
        {selected.map((m, i) => (
          <div key={m.id + i} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white">
            <Thumb m={m} className="h-24 w-36" />
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-slate-900/70 px-1.5 py-1 text-white opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
              {multiple ? (
                <span className="flex gap-1">
                  <button type="button" className="rounded px-1 text-xs hover:bg-white/20" onClick={() => move(i, -1)} aria-label="Déplacer à gauche">
                    ←
                  </button>
                  <button type="button" className="rounded px-1 text-xs hover:bg-white/20" onClick={() => move(i, 1)} aria-label="Déplacer à droite">
                    →
                  </button>
                </span>
              ) : (
                <span />
              )}
              <button type="button" className="rounded px-1 text-xs hover:bg-white/20" onClick={() => setSelected((s) => s.filter((_, k) => k !== i))} aria-label="Retirer">
                ✕
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={open} className="grid h-24 w-36 place-items-center rounded-xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700">
          {selected.length && !multiple ? "Changer" : "+ Choisir"}
        </button>
      </div>
      {help && <p className="help">{help}</p>}

      <dialog ref={dialog} className="m-auto w-[min(96vw,64rem)] rounded-2xl p-0 backdrop:bg-slate-900/50">
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-4">
            <h2 className="text-lg font-bold">Médiathèque</h2>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="field max-w-xs" aria-label="Rechercher un média" />
            <button type="button" className="abtn abtn-secondary" onClick={() => dialog.current?.close()}>
              {multiple ? "Terminé" : "Fermer"}
            </button>
          </div>
          <div className="overflow-y-auto p-4">
            <MediaUploader
              folder={folder}
              onUploaded={(m) => {
                setItems((it) => [m, ...it]);
                toggle(m);
              }}
            />
            {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {items.map((m) => {
                const on = selected.some((s) => s.id === m.id);
                return (
                  <li key={m.id}>
                    <button type="button" onClick={() => toggle(m)} aria-pressed={on} className={`block w-full overflow-hidden rounded-xl border-2 text-left transition ${on ? "border-teal-600 ring-2 ring-teal-600/30" : "border-transparent hover:border-slate-300"}`}>
                      <Thumb m={m} className="aspect-[4/3] w-full" />
                      <span className="block truncate px-2 py-1 text-xs text-slate-600">{m.filename}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </dialog>
    </div>
  );
}
