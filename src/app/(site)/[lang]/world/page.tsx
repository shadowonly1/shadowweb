import { permanentRedirect } from "next/navigation";
import { isLang, localePath } from "@/i18n/config";

/**
 * Ancienne adresse du Nexus (/fr/monde, /en/world). Le Nexus est désormais l'accueil du site :
 * on redirige pour garder les liens déjà partagés sans créer de page en double.
 */
export default async function WorldPage({ params }: PageProps<"/[lang]/world">) {
  const { lang } = await params;
  permanentRedirect(localePath(isLang(lang) ? lang : "fr", "home"));
}
