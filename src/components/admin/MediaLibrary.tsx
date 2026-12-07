"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaUploader } from "./MediaUploader";
import { ActionForm, SubmitButton } from "./ActionForm";
import { ConfirmAction } from "./ConfirmAction";
import { deleteMedia, updateMediaAlt, type MediaItem } from "@/server/actions/admin/media";

function size(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`;
}

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<MediaItem | null>(null);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div>
        <MediaUploader folder="general" onUploaded={() => router.refresh()} />
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {items.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => setSelected(m)} aria-pressed={selected?.id === m.id} className={`block w-full overflow-hidden rounded-xl border-2 text-left ${selected?.id === m.id ? "border-teal-600" : "border-transparent hover:border-slate-300"}`}>
                {m.type === "IMAGE" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.altFr ?? ""} className="aspect-[4/3] w-full bg-slate-100 object-cover" loading="lazy" />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center bg-slate-100 text-xs font-semibold text-slate-500">{m.type}</div>
                )}
                <span className="block truncate px-2 py-1 text-xs text-slate-600">{m.filename}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside>
        {selected ? (
          <div className="sticky top-6 space-y-4">
            {selected.type === "IMAGE" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selected.url} alt="" className="w-full rounded-xl bg-slate-100 object-contain" />
            )}
            <dl className="space-y-1 text-xs text-slate-600">
              <div><dt className="inline font-semibold">Fichier : </dt><dd className="inline break-all">{selected.filename}</dd></div>
              <div><dt className="inline font-semibold">Taille : </dt><dd className="inline">{size(selected.size)}{selected.width ? ` · ${selected.width}×${selected.height}` : ""}</dd></div>
              <div><dt className="inline font-semibold">URL : </dt><dd className="inline break-all"><a className="text-teal-700 underline" href={selected.url} target="_blank" rel="noopener">{selected.url}</a></dd></div>
            </dl>
            <ActionForm key={selected.id} action={updateMediaAlt} className="space-y-3">
              {({ pending }) => (
                <>
                  <input type="hidden" name="id" value={selected.id} />
                  <div>
                    <label className="label" htmlFor="altFr">Texte alternatif (FR)</label>
                    <input id="altFr" name="altFr" defaultValue={selected.altFr ?? ""} className="field" />
                  </div>
                  <div>
                    <label className="label" htmlFor="altEn">Alt text (EN)</label>
                    <input id="altEn" name="altEn" defaultValue={selected.altEn ?? ""} className="field" />
                  </div>
                  <div>
                    <label className="label" htmlFor="folder">Dossier</label>
                    <input id="folder" name="folder" defaultValue={selected.folder} className="field" />
                  </div>
                  <SubmitButton pending={pending}>Enregistrer</SubmitButton>
                </>
              )}
            </ActionForm>
            <ConfirmAction
              action={async () => {
                const r = await deleteMedia(selected.id);
                if (r.ok) setSelected(null);
                return r;
              }}
              label="Supprimer le média"
              title="Supprimer ce média ?"
              body="Il sera retiré des projets, articles ou services qui l'utilisent. Action irréversible."
              confirmLabel="Supprimer"
            />
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Sélectionnez un média pour modifier ses textes alternatifs ou le supprimer.</p>
        )}
      </aside>
    </div>
  );
}
