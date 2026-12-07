"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { saveCategory } from "@/server/actions/admin/articles";

export function CategoryForm() {
  return (
    <ActionForm action={saveCategory} resetOnSuccess className="space-y-3">
      {({ pending }) => (
        <>
          <input name="nameFr" placeholder="Nom (FR)" className="field" aria-label="Nom français" required />
          <input name="nameEn" placeholder="Name (EN)" className="field" aria-label="Nom anglais" />
          <SubmitButton pending={pending} variant="secondary">
            Ajouter
          </SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
