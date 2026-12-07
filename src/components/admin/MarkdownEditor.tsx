"use client";

import { useId, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Éditeur Markdown avec aperçu fidèle au rendu du site. */
export function MarkdownEditor({ name, label, defaultValue = "", rows = 18, error }: { name: string; label: string; defaultValue?: string; rows?: number; error?: string[] }) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="label !mb-0">
          {label}
        </label>
        <div role="tablist" className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
          {(["edit", "preview"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1 font-semibold ${tab === t ? "bg-white shadow-sm" : "text-slate-500"}`}>
              {t === "edit" ? "Écrire" : "Aperçu"}
            </button>
          ))}
        </div>
      </div>
      <textarea id={id} name={name} rows={rows} value={value} onChange={(e) => setValue(e.target.value)} hidden={tab !== "edit"} className="field font-mono text-sm leading-relaxed" aria-invalid={!!error || undefined} />
      {tab === "preview" && (
        <div className="max-h-[36rem] overflow-y-auto rounded-xl bg-[#090c0d] p-6">
          <div className="prose-shadow">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{value || "_Rien à afficher._"}</ReactMarkdown>
          </div>
        </div>
      )}
      <p className="help">Titres « ## », listes « - », **gras**, *italique*, [lien](https://…), citations « &gt; ».</p>
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error.join(" · ")}</p>}
    </div>
  );
}
