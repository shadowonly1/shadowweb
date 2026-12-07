"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { LocaleTabs, SelectField, TextArea, TextField } from "./fields";
import { MediaPicker } from "./MediaPicker";
import { Card } from "./ui";
import { saveService } from "@/server/actions/admin/services";
import { ServiceIcon, SERVICE_ICONS } from "@/components/site/ServiceIcon";

type Tr = { title: string; slug: string; tagline: string; description: string; needs: string[]; approach: string | null; deliverables: string[]; seoTitle: string | null; seoDescription: string | null };
export type ServiceFormData = { id?: string; key: string; icon: string; status: string; sortOrder: number; technologies: string[]; cover: { id: string; url: string } | null; tr: { fr?: Tr; en?: Tr } };

export function ServiceForm({ data }: { data: ServiceFormData }) {
  return (
    <ActionForm action={saveService} redirectTo={data.id ? undefined : "/admin/services/{id}"}>
      {({ errors, pending }) => (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card title="Contenu">
            {data.id && <input type="hidden" name="id" value={data.id} />}
            <LocaleTabs status={{ fr: !!data.tr.fr, en: !!data.tr.en }} fr={<TrFields l="fr" t={data.tr.fr} errors={errors} />} en={<TrFields l="en" t={data.tr.en} errors={errors} />} />
          </Card>
          <div className="space-y-6">
            <Card title="Réglages">
              <div className="space-y-4">
                {!data.id && <TextField name="key" label="Clé technique" required help="Identifiant interne unique, ex. « branding »." error={errors.key} />}
                <SelectField name="status" label="Statut" defaultValue={data.status} options={[{ value: "PUBLISHED", label: "Publié" }, { value: "DRAFT", label: "Brouillon" }, { value: "ARCHIVED", label: "Archivé" }]} />
                <fieldset>
                  <legend className="label">Icône</legend>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_ICONS.map((i) => (
                      <label key={i} className="cursor-pointer">
                        <input type="radio" name="icon" value={i} defaultChecked={data.icon === i} className="peer sr-only" />
                        <span className="grid size-11 place-items-center rounded-xl border border-slate-200 text-slate-600 peer-checked:border-teal-600 peer-checked:bg-teal-50 peer-checked:text-teal-700 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-500">
                          <ServiceIcon name={i} className="size-5" />
                          <span className="sr-only">{i}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <TextField name="sortOrder" label="Ordre" type="number" min={0} defaultValue={data.sortOrder} />
                <TextField name="technologies" label="Technologies" help="Séparées par des virgules." defaultValue={data.technologies.join(", ")} />
                <MediaPicker name="coverId" label="Visuel (facultatif)" folder="services" initial={data.cover ? [data.cover] : []} />
              </div>
            </Card>
            <SubmitButton pending={pending} className="w-full justify-center !py-3">
              Enregistrer le service
            </SubmitButton>
          </div>
        </div>
      )}
    </ActionForm>
  );
}

function TrFields({ l, t, errors }: { l: "fr" | "en"; t?: Tr; errors: Record<string, string[] | undefined> }) {
  const e = (k: string) => errors[`${l}.${k}`];
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name={`${l}.title`} label="Titre" defaultValue={t?.title} error={e("title")} required={l === "fr"} />
        <TextField name={`${l}.slug`} label="Slug (URL)" defaultValue={t?.slug} error={e("slug")} help="Vide = généré depuis le titre." />
      </div>
      <TextField name={`${l}.tagline`} label="Accroche" defaultValue={t?.tagline} error={e("tagline")} />
      <TextArea name={`${l}.description`} label="Présentation" rows={3} defaultValue={t?.description} error={e("description")} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextArea name={`${l}.needs`} label="Besoins couverts" rows={5} defaultValue={t?.needs.join("\n")} help="Un élément par ligne." />
        <TextArea name={`${l}.deliverables`} label="Livrables possibles" rows={5} defaultValue={t?.deliverables.join("\n")} help="Un élément par ligne." />
      </div>
      <TextArea name={`${l}.approach`} label="Approche" rows={4} defaultValue={t?.approach ?? ""} help="Markdown accepté." />
      <details className="rounded-xl border border-slate-200 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-700">SEO</summary>
        <div className="mt-4 grid gap-4">
          <TextField name={`${l}.seoTitle`} label="Titre SEO" maxLength={70} defaultValue={t?.seoTitle ?? ""} />
          <TextArea name={`${l}.seoDescription`} label="Description SEO" rows={2} maxLength={170} defaultValue={t?.seoDescription ?? ""} />
        </div>
      </details>
    </div>
  );
}
