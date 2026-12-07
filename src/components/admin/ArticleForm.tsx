"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { Checkbox, LocaleTabs, SelectField, TextArea, TextField } from "./fields";
import { MediaPicker } from "./MediaPicker";
import { MarkdownEditor } from "./MarkdownEditor";
import { Card } from "./ui";
import { saveArticle } from "@/server/actions/admin/articles";

type Tr = { title: string; slug: string; excerpt: string; content: string; seoTitle: string | null; seoDescription: string | null };
export type ArticleFormData = { id?: string; status: string; publishedAt: string; isDemo: boolean; categoryId: string | null; cover: { id: string; url: string } | null; tr: { fr?: Tr; en?: Tr } };

export function ArticleForm({ data, categories }: { data: ArticleFormData; categories: { id: string; name: string }[] }) {
  return (
    <ActionForm action={saveArticle} redirectTo={data.id ? undefined : "/admin/articles/{id}"}>
      {({ errors, pending }) => (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card title="Contenu">
            {data.id && <input type="hidden" name="id" value={data.id} />}
            <LocaleTabs status={{ fr: !!data.tr.fr, en: !!data.tr.en }} fr={<TrFields l="fr" t={data.tr.fr} errors={errors} />} en={<TrFields l="en" t={data.tr.en} errors={errors} />} />
          </Card>
          <div className="space-y-6">
            <Card title="Publication">
              <div className="space-y-4">
                <SelectField name="status" label="Statut" defaultValue={data.status} options={[{ value: "DRAFT", label: "Brouillon" }, { value: "PUBLISHED", label: "Publié / programmé" }, { value: "ARCHIVED", label: "Archivé" }]} />
                <TextField name="publishedAt" label="Date de publication (heure de Dakar)" type="datetime-local" defaultValue={data.publishedAt} help="Une date future programme la publication." />
                <SelectField name="categoryId" label="Catégorie" defaultValue={data.categoryId ?? ""} options={[{ value: "", label: "— Aucune —" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
                <Checkbox name="isDemo" label="Contenu de démonstration" defaultChecked={data.isDemo} />
                <MediaPicker name="coverId" label="Image de couverture" folder="articles" initial={data.cover ? [data.cover] : []} />
              </div>
            </Card>
            <SubmitButton pending={pending} className="w-full justify-center !py-3">
              Enregistrer l&apos;article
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
      <TextField name={`${l}.title`} label="Titre" defaultValue={t?.title} error={e("title")} required={l === "fr"} />
      <TextField name={`${l}.slug`} label="Slug (URL)" defaultValue={t?.slug} error={e("slug")} help="Vide = généré depuis le titre." />
      <TextArea name={`${l}.excerpt`} label="Extrait" rows={2} defaultValue={t?.excerpt} error={e("excerpt")} />
      <MarkdownEditor name={`${l}.content`} label="Contenu" defaultValue={t?.content} error={e("content")} />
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
