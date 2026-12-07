"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/server/guard";
import { cn } from "@/lib/utils";

/** Bouton déclenchant une action sensible après confirmation (boîte de dialogue accessible). */
export function ConfirmAction({
  action,
  label,
  title,
  body,
  confirmLabel = "Confirmer",
  variant = "danger",
  redirectTo,
  className,
}: {
  action: () => Promise<ActionResult<unknown>>;
  label: ReactNode;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  variant?: "danger" | "secondary" | "primary";
  redirectTo?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = () =>
    start(async () => {
      const res = await action();
      if (!res.ok) {
        setError(res.error);
        return;
      }
      ref.current?.close();
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });

  return (
    <>
      <button type="button" className={cn("abtn", `abtn-${variant}`, className)} onClick={() => { setError(null); ref.current?.showModal(); }}>
        {label}
      </button>
      <dialog ref={ref} className="m-auto w-[min(92vw,28rem)] rounded-2xl p-0 backdrop:bg-slate-900/50">
        <div className="p-6">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <div className="mt-2 text-sm text-slate-600">{body}</div>
          {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="abtn abtn-secondary" onClick={() => ref.current?.close()}>
              Annuler
            </button>
            <button type="button" className={cn("abtn", variant === "danger" ? "bg-rose-600 text-white hover:bg-rose-700" : "abtn-primary")} disabled={pending} onClick={run}>
              {pending ? "…" : confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
