"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { TextField } from "./fields";
import { changeOwnPassword } from "@/server/actions/admin/users";

export function PasswordForm() {
  return (
    <ActionForm action={changeOwnPassword} resetOnSuccess className="space-y-4">
      {({ errors, pending }) => (
        <>
          <TextField name="current" label="Mot de passe actuel" type="password" autoComplete="current-password" required error={errors.current} />
          <TextField name="next" label="Nouveau mot de passe" type="password" autoComplete="new-password" required error={errors.next} help="12 caractères min., majuscule, minuscule et chiffre." />
          <TextField name="confirm" label="Confirmation" type="password" autoComplete="new-password" required error={errors.confirm} />
          <SubmitButton pending={pending}>Modifier</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
