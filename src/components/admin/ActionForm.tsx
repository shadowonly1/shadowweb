"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/server/guard";
import { cn } from "@/lib/utils";

type Action = (prev: ActionResult<unknown> | null, formData: FormData) => Promise<ActionResult<unknown>>;

/**
 * Formulaire d'administration : appelle une Server Action et affiche le retour (succès / erreurs).
 * `children` peut être une fonction recevant les erreurs de champ et l'état d'envoi.
 */
export function ActionForm({
  action,
  children,
  className,
  redirectTo,
  resetOnSuccess,
  id,
}: {
  action: Action;
  children: ReactNode | ((ctx: { errors: Record<string, string[] | undefined>; pending: boolean }) => ReactNode);
  className?: string;
  /** Redirection après succès ; `{id}` est remplacé par l'identifiant renvoyé. */
  redirectTo?: string;
  resetOnSuccess?: boolean;
  id?: string;
}) {
  const [state, formAction, pending] = useActionState<ActionResult<unknown> | null, FormData>(action, null);
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      if (resetOnSuccess) ref.current?.reset();
      const data = state.data as { id?: string } | undefined;
      if (redirectTo) router.push(redirectTo.replace("{id}", data?.id ?? ""));
      else router.refresh();
    }
    msgRef.current?.focus();
  }, [state, redirectTo, resetOnSuccess, router]);

  const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

  // Envoi manuel (et non via l'attribut action) : React ne réinitialise pas les champs,
  // ce qui préserve la saisie en cas d'erreur de validation.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    startTransition(() => formAction(fd));
  };

  return (
    <form ref={ref} id={id} onSubmit={onSubmit} className={className} noValidate>
      <div ref={msgRef} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {state && (
          <div
            role={state.ok ? "status" : "alert"}
            className={cn("mb-5 rounded-xl px-4 py-3 text-sm font-medium", state.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-rose-50 text-rose-800 ring-1 ring-rose-200")}
          >
            {state.ok ? state.message ?? "Enregistré." : state.error}
          </div>
        )}
      </div>
      {typeof children === "function" ? children({ errors, pending }) : children}
    </form>
  );
}

export function SubmitButton({ children, pending, variant = "primary", name, value, className }: { children: ReactNode; pending?: boolean; variant?: "primary" | "secondary" | "danger" | "gold"; name?: string; value?: string; className?: string }) {
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={cn("abtn", `abtn-${variant}`, className)}>
      {pending ? "Enregistrement…" : children}
    </button>
  );
}
