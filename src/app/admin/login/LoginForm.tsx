"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/server/actions/admin/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action} className="mt-8 space-y-5">
      {state?.error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="label">
          Adresse email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Mot de passe
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <button type="submit" disabled={pending} className="abtn abtn-primary w-full justify-center !py-3">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
