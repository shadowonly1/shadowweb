"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { Checkbox, TextArea, TextField } from "./fields";
import { savePageSeo } from "@/server/actions/admin/site";

type Row = { title: string | null; description: string | null; ogImageUrl: string | null; noindex: boolean } | undefined;

export function PageSeoForm({ pageKey, fr, en }: { pageKey: string; fr: Row; en: Row }) {
  return (
    <ActionForm action={savePageSeo}>
      {({ pending }) => (
        <>
          <input type="hidden" name="pageKey" value={pageKey} />
          <div className="grid gap-6 md:grid-cols-2">
            {(["fr", "en"] as const).map((l) => {
              const r = l === "fr" ? fr : en;
              return (
                <fieldset key={l} className="space-y-3">
                  <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{l === "fr" ? "Français" : "English"}</legend>
                  <TextField name={`${l}.title`} label="Titre" maxLength={70} defaultValue={r?.title ?? ""} help="70 caractères max." />
                  <TextArea name={`${l}.description`} label="Description" rows={2} maxLength={170} defaultValue={r?.description ?? ""} help="170 caractères max." />
                  <TextField name={`${l}.ogImageUrl`} label="Image de partage (URL)" defaultValue={r?.ogImageUrl ?? ""} placeholder="/og-default.png" />
                  <Checkbox name={`${l}.noindex`} label="Ne pas indexer (noindex)" defaultChecked={r?.noindex ?? false} />
                </fieldset>
              );
            })}
          </div>
          <SubmitButton pending={pending} className="mt-5">
            Enregistrer
          </SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
