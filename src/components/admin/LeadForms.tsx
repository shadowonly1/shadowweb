"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { addLeadNote, updateLeadStatus } from "@/server/actions/admin/leads";
import { LEAD_STATUS_LABELS, LEAD_STATUSES } from "@/lib/leads";

export function LeadStatusForm({ id, status }: { id: string; status: string }) {
  return (
    <ActionForm action={updateLeadStatus} className="space-y-3">
      {({ pending }) => (
        <>
          <input type="hidden" name="id" value={id} />
          <fieldset className="space-y-1.5">
            <legend className="sr-only">Statut</legend>
            {LEAD_STATUSES.map((s) => (
              <label key={s} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
                <input type="radio" name="status" value={s} defaultChecked={status === s} className="accent-[#26474e]" />
                {LEAD_STATUS_LABELS[s]}
              </label>
            ))}
          </fieldset>
          <SubmitButton pending={pending}>Mettre à jour</SubmitButton>
        </>
      )}
    </ActionForm>
  );
}

export function LeadNoteForm({ id }: { id: string }) {
  return (
    <ActionForm action={addLeadNote} resetOnSuccess className="mb-6 space-y-3">
      {({ pending, errors }) => (
        <>
          <input type="hidden" name="id" value={id} />
          <textarea name="body" rows={3} className="field" placeholder="Compte rendu d'appel, prochaine étape…" aria-label="Nouvelle note" aria-invalid={!!errors.body || undefined} />
          <SubmitButton pending={pending} variant="secondary">
            Ajouter la note
          </SubmitButton>
        </>
      )}
    </ActionForm>
  );
}
