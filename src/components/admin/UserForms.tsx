"use client";

import type { ReactNode } from "react";
import { ActionForm, SubmitButton } from "./ActionForm";
import { SelectField, TextField } from "./fields";
import { ConfirmAction } from "./ConfirmAction";
import { createUser, deleteUser, updateUser } from "@/server/actions/admin/users";

const ROLES = [
  { value: "EDITOR", label: "Editor" },
  { value: "MANAGER", label: "Manager" },
  { value: "SUPER_ADMIN", label: "Super Admin" },
];

export function UserCreateForm() {
  return (
    <ActionForm action={createUser} resetOnSuccess className="space-y-4">
      {({ errors, pending }) => (
        <>
          <TextField name="name" label="Nom" required error={errors.name} />
          <TextField name="email" label="Email" type="email" required error={errors.email} />
          <SelectField name="role" label="Rôle" options={ROLES} defaultValue="EDITOR" />
          <TextField name="password" label="Mot de passe provisoire" type="password" autoComplete="new-password" required error={errors.password} help="12 caractères min., majuscule, minuscule et chiffre." />
          <SubmitButton pending={pending}>Créer le compte</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function UserRow({ user, isMe, badge }: { user: { id: string; name: string; email: string; role: string; status: string; lastLogin: string }; isMe: boolean; badge: ReactNode }) {
  return (
    <details className="card p-4">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
        <span>
          <span className="font-semibold">{user.name}</span> {isMe && <span className="text-xs text-teal-700">(vous)</span>}
          <span className="block text-xs text-slate-500">
            {user.email} · dernière connexion : {user.lastLogin}
          </span>
        </span>
        <span className="flex items-center gap-2 text-sm">
          {ROLES.find((r) => r.value === user.role)?.label} {badge}
        </span>
      </summary>
      <ActionForm action={updateUser} className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-3">
        {({ errors, pending }) => (
          <>
            <input type="hidden" name="id" value={user.id} />
            <SelectField name="role" label="Rôle" options={ROLES} defaultValue={user.role} disabled={isMe} />
            <SelectField name="status" label="Statut" options={[{ value: "ACTIVE", label: "Actif" }, { value: "DISABLED", label: "Désactivé" }]} defaultValue={user.status} disabled={isMe} />
            <TextField name="password" label="Nouveau mot de passe" type="password" autoComplete="new-password" error={errors.password} help="Laisser vide pour ne pas changer." />
            {isMe && (
              <>
                <input type="hidden" name="role" value={user.role} />
                <input type="hidden" name="status" value={user.status} />
              </>
            )}
            <div className="flex gap-2 md:col-span-3">
              <SubmitButton pending={pending}>Enregistrer</SubmitButton>
              {!isMe && <ConfirmAction action={deleteUser.bind(null, user.id)} label="Supprimer" title={`Supprimer le compte de ${user.name} ?`} body="Ses contenus sont conservés ; l'auteur sera retiré. Action irréversible." confirmLabel="Supprimer" />}
            </div>
          </>
        )}
      </ActionForm>
    </details>
  );
}
