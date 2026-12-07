"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { saveSiteTexts } from "@/server/actions/admin/site";
import type { ContentKey } from "@/i18n/content";

type Field = { key: ContentKey; label: string; group: string; markdown?: boolean; rows?: number };

export function SiteTextsForm({ fields, defaults, overrides }: { fields: Field[]; defaults: Record<"fr" | "en", Record<ContentKey, string>>; overrides: Record<"fr" | "en", Partial<Record<ContentKey, string>>> }) {
  const groups = [...new Set(fields.map((f) => f.group))];
  return (
    <ActionForm action={saveSiteTexts}>
      {({ pending }) => (
        <div className="space-y-8">
          {groups.map((g) => (
            <fieldset key={g}>
              <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">{g}</legend>
              <div className="space-y-6">
                {fields
                  .filter((f) => f.group === g)
                  .map((f) => (
                    <div key={f.key}>
                      <p className="mb-2 text-sm font-semibold text-slate-800">
                        {f.label} {f.markdown && <span className="text-xs font-normal text-slate-500">(Markdown)</span>}
                      </p>
                      <div className="grid gap-3 md:grid-cols-2">
                        {(["fr", "en"] as const).map((l) => (
                          <div key={l}>
                            <label className="label" htmlFor={`${l}-${f.key}`}>
                              {l === "fr" ? "Français" : "English"}
                            </label>
                            <textarea id={`${l}-${f.key}`} name={`${l}.${f.key}`} rows={f.rows ?? 3} defaultValue={overrides[l][f.key] ?? ""} placeholder={defaults[l][f.key]} className={`field ${f.markdown ? "font-mono text-xs" : ""}`} />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </fieldset>
          ))}
          <div className="sticky bottom-4">
            <SubmitButton pending={pending} className="shadow-lg">
              Enregistrer les textes
            </SubmitButton>
          </div>
        </div>
      )}
    </ActionForm>
  );
}
