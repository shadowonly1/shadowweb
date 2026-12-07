"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { Checkbox, LocaleTabs, SelectField, TextArea, TextField } from "./fields";
import { MediaPicker } from "./MediaPicker";
import { saveProject } from "@/server/actions/admin/projects";
import { Card } from "./ui";

type Tr = { title: string; slug: string; summary: string; context: string | null; challenge: string | null; objectives: string | null; approach: string | null; solution: string | null; results: string | null; seoTitle: string | null; seoDescription: string | null };
export type ProjectFormData = {
  id?: string;
  category: string;
  status: string;
  featured: boolean;
  sortOrder: number;
  confidential: boolean;
  isDemo: boolean;
  clientName: string | null;
  clientPublic: boolean;
  year: number | null;
  liveUrl: string | null;
  videoUrl: string | null;
  technologies: string[];
  cover: { id: string; url: string } | null;
  gallery: { id: string; url: string }[];
  serviceIds: string[];
  tr: { fr?: Tr; en?: Tr };
};

const CATEGORIES = [
  { value: "WEB", label: "Développement web" },
  { value: "MOBILE", label: "Applications mobiles" },
  { value: "BRANDING", label: "Branding" },
  { value: "GRAPHIC", label: "Design graphique" },
  { value: "SOFTWARE", label: "Logiciels" },
  { value: "UIUX", label: "UI/UX" },
  { value: "INNOVATION", label: "Innovation" },
];

export function ProjectForm({ data, services }: { data: ProjectFormData; services: { id: string; title: string }[] }) {
  return (
    <ActionForm action={saveProject} redirectTo={data.id ? undefined : "/admin/projects/{id}"}>
      {({ errors, pending }) => (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            {data.id && <input type="hidden" name="id" value={data.id} />}
            <Card title="Contenu" description="La version française est obligatoire ; laissez le titre anglais vide si la traduction n'est pas prête.">
              <LocaleTabs
                status={{ fr: !!data.tr.fr, en: !!data.tr.en }}
                fr={<TrFields l="fr" t={data.tr.fr} errors={errors} />}
                en={<TrFields l="en" t={data.tr.en} errors={errors} />}
              />
            </Card>
            <Card title="Visuels">
              <div className="space-y-6">
                <MediaPicker name="coverId" label="Image principale" folder="projects" initial={data.cover ? [data.cover] : []} />
                <MediaPicker name="gallery" label="Galerie (glisser l'ordre avec ← →)" folder="projects" multiple initial={data.gallery} />
              </div>
            </Card>
          </div>
          <div className="space-y-6">
            <Card title="Publication">
              <div className="space-y-4">
                <SelectField name="status" label="Statut" defaultValue={data.status} options={[{ value: "DRAFT", label: "Brouillon" }, { value: "PUBLISHED", label: "Publié" }, { value: "ARCHIVED", label: "Archivé" }]} />
                <SelectField name="category" label="Catégorie" defaultValue={data.category} options={CATEGORIES} error={errors.category} />
                <Checkbox name="featured" label="Mettre en avant sur l'accueil" defaultChecked={data.featured} />
                <Checkbox name="confidential" label="Projet confidentiel" help="Jamais affiché sur le site public." defaultChecked={data.confidential} />
                <Checkbox name="isDemo" label="Contenu de démonstration" help="Affiche un badge « Démo » et exclut le projet du sitemap." defaultChecked={data.isDemo} />
                <TextField name="sortOrder" label="Ordre d'affichage" type="number" min={0} defaultValue={data.sortOrder} help="Plus petit = affiché en premier." />
              </div>
            </Card>
            <Card title="Informations">
              <div className="space-y-4">
                <TextField name="clientName" label="Client / marque" defaultValue={data.clientName ?? ""} />
                <Checkbox name="clientPublic" label="Publication du nom autorisée" help="Sinon, « Client confidentiel » est affiché." defaultChecked={data.clientPublic} />
                <TextField name="year" label="Année" type="number" min={1990} max={2100} defaultValue={data.year ?? ""} error={errors.year} />
                <TextField name="liveUrl" label="Lien vers le produit / site" type="url" placeholder="https://" defaultValue={data.liveUrl ?? ""} error={errors.liveUrl} />
                <TextField name="videoUrl" label="Lien vidéo (facultatif)" type="url" placeholder="https://" defaultValue={data.videoUrl ?? ""} error={errors.videoUrl} />
                <TextField name="technologies" label="Technologies" help="Séparées par des virgules." defaultValue={data.technologies.join(", ")} />
              </div>
            </Card>
            <Card title="Services associés">
              <div className="space-y-2">
                {services.map((s) => (
                  <Checkbox key={s.id} name="services" value={s.id} label={s.title} defaultChecked={data.serviceIds.includes(s.id)} />
                ))}
              </div>
            </Card>
            <div className="sticky bottom-4">
              <SubmitButton pending={pending} className="w-full justify-center !py-3 shadow-lg">
                Enregistrer le projet
              </SubmitButton>
            </div>
          </div>
        </div>
      )}
    </ActionForm>
  );
}

function TrFields({ l, t, errors }: { l: "fr" | "en"; t?: Tr; errors: Record<string, string[] | undefined> }) {
  const e = (k: string) => errors[`${l}.${k}`];
  const md = "Markdown accepté : **gras**, listes « - », liens [texte](url).";
  return (
    <div className="grid gap-4">
      <TextField name={`${l}.title`} label="Titre" defaultValue={t?.title} error={e("title")} required={l === "fr"} />
      <TextField name={`${l}.slug`} label="Slug (URL)" defaultValue={t?.slug} error={e("slug")} help="Laissez vide pour le générer depuis le titre." />
      <TextArea name={`${l}.summary`} label="Résumé" rows={2} defaultValue={t?.summary} error={e("summary")} />
      <div className="grid gap-4 md:grid-cols-2">
        <TextArea name={`${l}.context`} label="Contexte" rows={4} defaultValue={t?.context ?? ""} help={md} />
        <TextArea name={`${l}.challenge`} label="Problématique" rows={4} defaultValue={t?.challenge ?? ""} />
        <TextArea name={`${l}.objectives`} label="Objectifs" rows={4} defaultValue={t?.objectives ?? ""} />
        <TextArea name={`${l}.approach`} label="Approche créative" rows={4} defaultValue={t?.approach ?? ""} />
        <TextArea name={`${l}.solution`} label="Solution développée" rows={4} defaultValue={t?.solution ?? ""} />
        <TextArea name={`${l}.results`} label="Résultats" rows={4} defaultValue={t?.results ?? ""} help="Uniquement des résultats vérifiés et dont la publication est autorisée." />
      </div>
      <details className="rounded-xl border border-slate-200 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-700">SEO</summary>
        <div className="mt-4 grid gap-4">
          <TextField name={`${l}.seoTitle`} label="Titre SEO" maxLength={70} defaultValue={t?.seoTitle ?? ""} error={e("seoTitle")} help="70 caractères max. Par défaut : le titre." />
          <TextArea name={`${l}.seoDescription`} label="Description SEO" rows={2} maxLength={170} defaultValue={t?.seoDescription ?? ""} error={e("seoDescription")} help="170 caractères max. Par défaut : le résumé." />
        </div>
      </details>
    </div>
  );
}
