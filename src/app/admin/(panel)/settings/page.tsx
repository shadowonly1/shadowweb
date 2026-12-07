import { requirePage } from "@/server/guard";
import { getSettings } from "@/server/settings";
import { cloudinaryEnabled } from "@/server/storage";
import { emailEnabled } from "@/server/email";
import { purgeLeadsNow } from "@/server/actions/admin/leads";
import { Card, PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

export const metadata = { title: "Paramètres" };

export default async function SettingsAdmin() {
  await requirePage("settings.manage");
  const s = await getSettings();
  const services = [
    { name: "Base de données", ok: true, detail: "PostgreSQL connectée" },
    { name: "Stockage des médias", ok: cloudinaryEnabled(), detail: cloudinaryEnabled() ? "Cloudinary" : "Non configuré (mode local)" },
    { name: "Envoi d'emails", ok: emailEnabled(), detail: emailEnabled() ? "Resend" : "Non configuré : aucune notification envoyée" },
    { name: "Purge automatique", ok: !!process.env.CRON_SECRET, detail: process.env.CRON_SECRET ? "Cron quotidien actif" : "CRON_SECRET manquant" },
  ];
  return (
    <>
      <PageHeader title="Paramètres" description="Configuration générale du site. Les clés d'API se règlent dans les variables d'environnement, jamais ici." />
      <Card title="État des services" className="mb-6">
        <ul className="grid gap-3 md:grid-cols-4">
          {services.map((x) => (
            <li key={x.name} className={`rounded-xl p-3 text-sm ring-1 ${x.ok ? "bg-emerald-50 ring-emerald-200" : "bg-amber-50 ring-amber-200"}`}>
              <p className="font-semibold">{x.ok ? "✓" : "!"} {x.name}</p>
              <p className="text-xs text-slate-600">{x.detail}</p>
            </li>
          ))}
        </ul>
      </Card>
      <SettingsForm s={s} />
      <Card title="Conservation des données" description={`Les prospects inactifs depuis plus de ${s.leadRetentionDays} jours sont supprimés automatiquement chaque nuit.`} className="mt-6">
        <ConfirmAction action={purgeLeadsNow} variant="secondary" label="Lancer la purge maintenant" title="Purger les prospects expirés ?" body={`Les prospects sans activité depuis plus de ${s.leadRetentionDays} jours et leurs pièces jointes seront supprimés définitivement.`} confirmLabel="Purger" />
      </Card>
    </>
  );
}
