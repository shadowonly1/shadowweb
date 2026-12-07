"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitLead, type LeadFormState } from "@/server/actions/lead";
import type { Dictionary } from "@/i18n";
import type { Lang } from "@/i18n/config";
import { ATTACHMENT_ACCEPT, ATTACHMENT_LIMITS } from "@/lib/files";
import { trackConversion } from "./Analytics";
import { Arrow } from "./Arrow";

type Props = {
  lang: Lang;
  dict: Dictionary;
  services: { id: string; title: string }[];
  budgets: string[];
  timelines: string[];
  phoneRequired: boolean;
  privacyHref: string;
  defaultServiceId?: string;
};

const inputCls =
  "peer w-full rounded-2xl border border-line bg-white/[0.03] px-4 pb-3 pt-6 text-ice placeholder-transparent transition-colors focus:border-gold focus:bg-white/[0.05] focus:outline-none aria-[invalid=true]:border-red-400";

export function ContactForm({ lang, dict, services, budgets, timelines, phoneRequired, privacyHref, defaultServiceId }: Props) {
  const f = dict.contact.form;
  const e = dict.contact.errors;
  const [state, action, pending] = useActionState<LeadFormState, FormData>(submitLead, { status: "idle" });
  const [startedAt, setStartedAt] = useState(0);
  const [clientErrors, setClientErrors] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStartedAt(Date.now());
    // Pré-sélection du service depuis une page service (?service=<id>)
    const id = new URLSearchParams(window.location.search).get("service");
    const sel = document.getElementById("f-service") as HTMLSelectElement | null;
    if (id && sel && Array.from(sel.options).some((o) => o.value === id)) sel.value = id;
  }, []);
  useEffect(() => {
    if (state.status === "success") {
      trackConversion();
      formRef.current?.reset();
    }
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  const serverFields = state.status === "error" ? state.fields ?? [] : [];
  const values = state.status === "error" ? state.values ?? {} : {};
  const errors = new Set([...serverFields, ...clientErrors]);
  const err = (k: string) => errors.has(k);
  const errMsg: Record<string, string> = { name: e.name, email: e.email, phone: e.phone, message: e.message, consent: e.consent, files: e.files };

  const validateFiles = (input: HTMLInputElement) => {
    const files = Array.from(input.files ?? []);
    const total = files.reduce((s, x) => s + x.size, 0);
    const bad = files.length > ATTACHMENT_LIMITS.maxFiles || total > ATTACHMENT_LIMITS.maxTotalBytes;
    setClientErrors((prev) => (bad ? [...prev.filter((x) => x !== "files"), "files"] : prev.filter((x) => x !== "files")));
    if (bad) input.value = "";
  };

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="glass rounded-3xl p-8 md:p-12">
        <div className="grid size-14 place-items-center rounded-full bg-gold text-night">
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
            <path d="m5 12 5 5L20 7" />
          </svg>
        </div>
        <h2 className="mt-6 font-display text-3xl font-semibold">{f.successTitle}</h2>
        <p className="mt-3 max-w-lg text-mist">{f.successBody}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-ghost mt-8">
          {f.another}
        </button>
      </div>
    );
  }

  const Field = ({ name, label, type = "text", required, autoComplete, inputMode }: { name: string; label: string; type?: string; required?: boolean; autoComplete?: string; inputMode?: "email" | "tel" | "text" }) => (
    <div>
      <div className="relative">
        <input
          id={`f-${name}`}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={label}
          defaultValue={values[name] ?? ""}
          aria-invalid={err(name) || undefined}
          aria-describedby={err(name) ? `e-${name}` : undefined}
          className={inputCls}
        />
        <label htmlFor={`f-${name}`} className="pointer-events-none absolute left-4 top-2 text-xs text-mist transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-gold">
          {label}
          <span className="ml-1 text-mist/70">{required ? "*" : `(${f.optional})`}</span>
        </label>
      </div>
      {err(name) && (
        <p id={`e-${name}`} className="mt-2 text-sm text-red-300">
          {errMsg[name]}
        </p>
      )}
    </div>
  );

  const selectCls = "w-full appearance-none rounded-2xl border border-line bg-night px-4 py-4 text-ice focus:border-gold focus:outline-none";

  return (
    <form key={state.status === "error" ? JSON.stringify(values).length + (state.fields?.join() ?? "") : "idle"} ref={formRef} action={action} noValidate className="space-y-5" aria-describedby="form-status">
      <input type="hidden" name="locale" value={lang} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {/* Pot de miel anti-spam (invisible pour les humains) */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div ref={statusRef} id="form-status" tabIndex={-1} aria-live="assertive" className="focus:outline-none">
        {state.status === "error" && (
          <p role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {state.code === "rate" ? f.errorRate : state.code === "fields" ? f.errorFields : f.errorGeneric}
          </p>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {Field({ name: "name", label: f.name, required: true, autoComplete: "name" })}
        {Field({ name: "email", label: f.email, type: "email", required: true, autoComplete: "email", inputMode: "email" })}
        {Field({ name: "phone", label: f.phone, type: "tel", required: phoneRequired, autoComplete: "tel", inputMode: "tel" })}
        {Field({ name: "company", label: f.company, autoComplete: "organization" })}
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <label htmlFor="f-service" className="mb-2 block text-sm text-mist">
            {f.service}
          </label>
          <select id="f-service" name="serviceId" defaultValue={values.serviceId ?? defaultServiceId ?? ""} className={selectCls}>
            <option value="">{f.servicePlaceholder}</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
            <option value="">{f.serviceOther}</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-budget" className="mb-2 block text-sm text-mist">
            {f.budget} <span className="text-mist/70">({f.optional})</span>
          </label>
          <select id="f-budget" name="budget" defaultValue={values.budget ?? ""} className={selectCls}>
            <option value="">{f.budgetPlaceholder}</option>
            {budgets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-timeline" className="mb-2 block text-sm text-mist">
            {f.timeline} <span className="text-mist/70">({f.optional})</span>
          </label>
          <select id="f-timeline" name="timeline" defaultValue={values.timeline ?? ""} className={selectCls}>
            <option value="">{f.timelinePlaceholder}</option>
            {timelines.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="relative">
          <textarea
            id="f-message"
            name="message"
            required
            rows={6}
            minLength={30}
            maxLength={4000}
            placeholder={f.message}
            defaultValue={values.message ?? ""}
            aria-invalid={err("message") || undefined}
            aria-describedby={`h-message${err("message") ? " e-message" : ""}`}
            className={`${inputCls} resize-y`}
          />
          <label htmlFor="f-message" className="pointer-events-none absolute left-4 top-2 text-xs text-mist transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-gold">
            {f.message} *
          </label>
        </div>
        <p id="h-message" className="mt-2 text-xs text-mist">
          {f.messageHelp}
        </p>
        {err("message") && (
          <p id="e-message" className="mt-1 text-sm text-red-300">
            {e.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="f-files" className="mb-2 block text-sm text-mist">
          {f.attachments} <span className="text-mist/70">({f.optional})</span>
        </label>
        <input
          id="f-files"
          name="attachments"
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT}
          onChange={(ev) => validateFiles(ev.currentTarget)}
          aria-describedby={`h-files${err("files") ? " e-files" : ""}`}
          aria-invalid={err("files") || undefined}
          className="block w-full rounded-2xl border border-dashed border-line bg-white/[0.02] px-4 py-4 text-sm text-mist file:mr-4 file:rounded-full file:border-0 file:bg-ice file:px-4 file:py-2 file:text-sm file:font-semibold file:text-night hover:border-mist"
        />
        <p id="h-files" className="mt-2 text-xs text-mist">
          {f.attachmentsHelp}
        </p>
        {err("files") && (
          <p id="e-files" className="mt-1 text-sm text-red-300">
            {e.files}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-mist">
          <input
            type="checkbox"
            name="consent"
            required
            defaultChecked={values.consent === "on"}
            aria-invalid={err("consent") || undefined}
            aria-describedby={err("consent") ? "e-consent" : undefined}
            className="mt-0.5 size-5 shrink-0 rounded border-line accent-[#e5c700]"
          />
          <span>
            {f.consent}{" "}
            <Link href={privacyHref} className="text-gold underline underline-offset-2" target="_blank">
              {f.consentLink}
            </Link>
            . *
          </span>
        </label>
        {err("consent") && (
          <p id="e-consent" className="mt-2 text-sm text-red-300">
            {e.consent}
          </p>
        )}
      </div>

      <button type="submit" disabled={pending} className="btn btn-gold w-full !py-4 text-base disabled:cursor-wait disabled:opacity-70 md:w-auto md:!px-10">
        {pending ? f.sending : f.submit}
        {!pending && <Arrow />}
      </button>
    </form>
  );
}
