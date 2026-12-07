"use client";

import { useId, useState, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Base = { label: string; help?: ReactNode; error?: string[] | string; className?: string };

function Errors({ id, error }: { id: string; error?: string[] | string }) {
  if (!error || (Array.isArray(error) && !error.length)) return null;
  const list = Array.isArray(error) ? error : [error];
  return (
    <p id={id} className="mt-1 text-xs font-medium text-rose-600">
      {list.join(" · ")}
    </p>
  );
}

export function TextField({ label, help, error, className, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {props.required && <span className="text-rose-500"> *</span>}
      </label>
      <input id={id} className="field" aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-e` : help ? `${id}-h` : undefined} {...props} />
      {help && (
        <p id={`${id}-h`} className="help">
          {help}
        </p>
      )}
      <Errors id={`${id}-e`} error={error} />
    </div>
  );
}

export function TextArea({ label, help, error, className, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {props.required && <span className="text-rose-500"> *</span>}
      </label>
      <textarea id={id} className="field min-h-[5rem] resize-y" aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-e` : help ? `${id}-h` : undefined} {...props} />
      {help && (
        <p id={`${id}-h`} className="help">
          {help}
        </p>
      )}
      <Errors id={`${id}-e`} error={error} />
    </div>
  );
}

export function SelectField({ label, help, error, className, options, ...props }: Base & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <select id={id} className="field" aria-invalid={!!error || undefined} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {help && <p className="help">{help}</p>}
      <Errors id={`${id}-e`} error={error} />
    </div>
  );
}

export function Checkbox({ label, help, className, ...props }: { label: string; help?: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <input id={id} type="checkbox" className="mt-0.5 size-4 rounded border-slate-300 accent-[#26474e]" {...props} />
      <div>
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
        </label>
        {help && <p className="help !mt-0">{help}</p>}
      </div>
    </div>
  );
}

/** Onglets FR / EN : les deux panneaux restent dans le DOM pour être soumis ensemble. */
export function LocaleTabs({ fr, en, status }: { fr: ReactNode; en: ReactNode; status?: { fr: boolean; en: boolean } }) {
  const [tab, setTab] = useState<"fr" | "en">("fr");
  return (
    <div>
      <div role="tablist" aria-label="Langue du contenu" className="mb-5 inline-flex rounded-xl bg-slate-100 p-1">
        {(["fr", "en"] as const).map((l) => (
          <button
            key={l}
            type="button"
            role="tab"
            aria-selected={tab === l}
            onClick={() => setTab(l)}
            className={cn("flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-semibold transition", tab === l ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800")}
          >
            {l === "fr" ? "Français" : "English"}
            {status && <span aria-label={status[l] ? "traduction présente" : "traduction manquante"} className={cn("size-2 rounded-full", status[l] ? "bg-emerald-500" : "bg-rose-400")} />}
          </button>
        ))}
      </div>
      <div role="tabpanel" hidden={tab !== "fr"}>
        {fr}
      </div>
      <div role="tabpanel" hidden={tab !== "en"}>
        {en}
      </div>
    </div>
  );
}
