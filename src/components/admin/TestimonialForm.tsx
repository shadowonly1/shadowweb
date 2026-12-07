"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { Checkbox, SelectField, TextArea, TextField } from "./fields";
import { MediaPicker } from "./MediaPicker";
import { Card } from "./ui";
import { saveTestimonial } from "@/server/actions/admin/testimonials";

export type TestimonialData = {
  id?: string;
  authorName: string;
  authorRole: string | null;
  organization: string | null;
  showOrganization: boolean;
  quoteFr: string | null;
  quoteEn: string | null;
  status: string;
  sortOrder: number;
  validated: boolean;
  validatedInfo?: string;
  photo: { id: string; url: string } | null;
};

export function TestimonialForm({ data }: { data: TestimonialData }) {
  return (
    <ActionForm action={saveTestimonial} redirectTo={data.id ? undefined : "/admin/testimonials"}>
      {({ errors, pending }) => (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card title="Témoignage">
            {data.id && <input type="hidden" name="id" value={data.id} />}
            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <TextField name="authorName" label="Nom de l'auteur" required defaultValue={data.authorName} error={errors.authorName} />
                <TextField name="authorRole" label="Fonction" defaultValue={data.authorRole ?? ""} />
              </div>
              <TextField name="organization" label="Organisation" defaultValue={data.organization ?? ""} />
              <Checkbox name="showOrganization" label="Afficher l'organisation" help="Uniquement si le client l'a autorisé." defaultChecked={data.showOrganization} />
              <TextArea name="quoteFr" label="Texte (français)" rows={4} defaultValue={data.quoteFr ?? ""} error={errors.quoteFr} />
              <TextArea name="quoteEn" label="Text (English)" rows={4} defaultValue={data.quoteEn ?? ""} />
              <MediaPicker name="photoId" label="Photo (facultatif)" folder="testimonials" initial={data.photo ? [data.photo] : []} />
            </div>
          </Card>
          <div className="space-y-6">
            <Card title="Validation & publication">
              <div className="space-y-4">
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
                  Seuls des avis réels, transmis par le client et dont la publication est autorisée, peuvent être publiés.
                </div>
                <Checkbox name="validated" label="Accord écrit du client obtenu" defaultChecked={data.validated} help={data.validatedInfo} />
                {errors.validated && <p className="text-xs font-medium text-rose-600">{errors.validated.join(" ")}</p>}
                <SelectField name="status" label="Statut" defaultValue={data.status} options={[{ value: "PENDING", label: "En attente" }, { value: "PUBLISHED", label: "Publié" }, { value: "HIDDEN", label: "Masqué" }]} />
                <TextField name="sortOrder" label="Ordre" type="number" min={0} defaultValue={data.sortOrder} />
              </div>
            </Card>
            <SubmitButton pending={pending} className="w-full justify-center !py-3">
              Enregistrer
            </SubmitButton>
          </div>
        </div>
      )}
    </ActionForm>
  );
}
