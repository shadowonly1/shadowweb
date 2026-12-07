"use client";

import { ActionForm, SubmitButton } from "./ActionForm";
import { Checkbox, SelectField, TextArea, TextField } from "./fields";
import { MediaPicker } from "./MediaPicker";
import { Card } from "./ui";
import { saveSiteSettings } from "@/server/actions/admin/settings";
import type { SiteSettings } from "@/server/settings";

const SOCIALS: [keyof SiteSettings["socials"], string][] = [
  ["linkedin", "LinkedIn"],
  ["instagram", "Instagram"],
  ["behance", "Behance"],
  ["dribbble", "Dribbble"],
  ["github", "GitHub"],
  ["facebook", "Facebook"],
  ["x", "X (Twitter)"],
  ["tiktok", "TikTok"],
  ["youtube", "YouTube"],
];

export function SettingsForm({ s }: { s: SiteSettings }) {
  const pic = (url: string) => (url ? [{ id: url, url }] : []);
  return (
    <ActionForm action={saveSiteSettings}>
      {({ errors, pending }) => (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Général">
              <div className="space-y-4">
                <TextField name="siteName" label="Nom du site" defaultValue={s.siteName} />
                <SelectField name="defaultLocale" label="Langue par défaut" defaultValue={s.defaultLocale} options={[{ value: "fr", label: "Français" }, { value: "en", label: "English" }]} help="Utilisée pour x-default et pour les visiteurs sans préférence." />
                <Checkbox name="showDemoContent" label="Afficher le contenu de démonstration" help="À désactiver avant la mise en production." defaultChecked={s.showDemoContent} />
              </div>
            </Card>
            <Card title="Coordonnées">
              <div className="grid gap-4 md:grid-cols-2">
                <TextField name="contactEmail" label="Email de contact (public)" type="email" defaultValue={s.contactEmail} error={errors.contactEmail} />
                <TextField name="notificationEmail" label="Email de réception des demandes" type="email" defaultValue={s.notificationEmail} error={errors.notificationEmail} help="Non affiché publiquement." />
                <TextField name="phone" label="Téléphone" defaultValue={s.phone} />
                <TextField name="whatsapp" label="WhatsApp (format international)" defaultValue={s.whatsapp} placeholder="+221…" help="Vide = bouton masqué." />
                <TextField name="address" label="Adresse" defaultValue={s.address} />
                <TextField name="city" label="Ville / pays" defaultValue={s.city} />
              </div>
            </Card>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Identité" description="Le logo officiel n'est jamais recoloré. Sur fond sombre, il est posé sur une plaque claire, sauf si une déclinaison approuvée est fournie.">
              <div className="space-y-5">
                <MediaPicker name="logoUrl" label="Logo officiel" valueAs="url" folder="brand" initial={pic(s.logoUrl)} />
                <MediaPicker name="logoDarkUrl" label="Déclinaison approuvée pour fond sombre (facultatif)" valueAs="url" folder="brand" initial={pic(s.logoDarkUrl)} />
              </div>
            </Card>
            <Card title="Fondateur">
              <div className="space-y-4">
                <TextField name="founderName" label="Nom" defaultValue={s.founderName} />
                <TextField name="founderTitle" label="Fonction" defaultValue={s.founderTitle} />
                <TextField name="founderPortfolio" label="Portfolio" defaultValue={s.founderPortfolio} error={errors.founderPortfolio} />
                <MediaPicker name="founderPhotoUrl" label="Photo professionnelle" valueAs="url" folder="brand" initial={pic(s.founderPhotoUrl)} />
              </div>
            </Card>
          </div>
          <Card title="Réseaux sociaux">
            <div className="grid gap-4 md:grid-cols-3">
              {SOCIALS.map(([k, label]) => (
                <TextField key={k} name={`socials.${k}`} label={label} placeholder="https://" defaultValue={s.socials[k]} error={errors[`socials.${k}`]} />
              ))}
            </div>
          </Card>
          <Card title="Formulaire de projet">
            <div className="space-y-4">
              <Checkbox name="phoneRequired" label="Téléphone obligatoire" defaultChecked={s.phoneRequired} />
              <div className="grid gap-4 md:grid-cols-2">
                <TextArea name="budgetRanges.fr" label="Fourchettes de budget (FR)" rows={5} defaultValue={s.budgetRanges.fr.join("\n")} help="Une par ligne. Vide = champ sans choix." />
                <TextArea name="budgetRanges.en" label="Budget ranges (EN)" rows={5} defaultValue={s.budgetRanges.en.join("\n")} />
                <TextArea name="timelines.fr" label="Délais (FR)" rows={5} defaultValue={s.timelines.fr.join("\n")} />
                <TextArea name="timelines.en" label="Timelines (EN)" rows={5} defaultValue={s.timelines.en.join("\n")} />
              </div>
            </div>
          </Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Technologies affichées" description="Section « Technologies » de l'accueil : uniquement des outils réellement maîtrisés.">
              <TextArea name="technologies" label="Une par ligne" rows={10} defaultValue={s.technologies.join("\n")} />
            </Card>
            <Card title="Mesure d'audience">
              <div className="space-y-4">
                <SelectField
                  name="analytics.provider"
                  label="Outil"
                  defaultValue={s.analytics.provider}
                  options={[
                    { value: "none", label: "Aucun" },
                    { value: "plausible", label: "Plausible (sans cookie)" },
                    { value: "umami", label: "Umami (sans cookie)" },
                    { value: "ga4", label: "Google Analytics 4 (avec consentement)" },
                  ]}
                />
                <TextField name="analytics.plausibleDomain" label="Plausible — domaine" defaultValue={s.analytics.plausibleDomain} />
                <TextField name="analytics.plausibleSrc" label="Plausible — script" defaultValue={s.analytics.plausibleSrc} error={errors["analytics.plausibleSrc"]} />
                <TextField name="analytics.umamiWebsiteId" label="Umami — Website ID" defaultValue={s.analytics.umamiWebsiteId} />
                <TextField name="analytics.umamiSrc" label="Umami — script" defaultValue={s.analytics.umamiSrc} error={errors["analytics.umamiSrc"]} />
                <TextField name="analytics.ga4Id" label="GA4 — ID de mesure" placeholder="G-XXXXXXX" defaultValue={s.analytics.ga4Id} error={errors["analytics.ga4Id"]} />
              </div>
            </Card>
          </div>
          <Card title="Conservation des prospects">
            <TextField name="leadRetentionDays" label="Durée de conservation (jours)" type="number" min={30} max={3650} defaultValue={s.leadRetentionDays} error={errors.leadRetentionDays} help="Reprise automatiquement dans la politique de confidentialité." className="max-w-xs" />
          </Card>
          <div className="sticky bottom-4">
            <SubmitButton pending={pending} className="shadow-lg">
              Enregistrer les paramètres
            </SubmitButton>
          </div>
        </div>
      )}
    </ActionForm>
  );
}
