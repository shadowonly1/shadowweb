import { notFound } from "next/navigation";
import { isLang } from "@/i18n/config";
import { LegalPage, legalMetadata } from "@/components/site/LegalPage";

export async function generateMetadata({ params }: PageProps<"/[lang]/legal-notice">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return legalMetadata(lang, "legal");
}

export default async function Page({ params }: PageProps<"/[lang]/legal-notice">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <LegalPage lang={lang} page="legal" />;
}
