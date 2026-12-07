import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getSettings } from "@/server/settings";
import { getServiceOptions } from "@/server/queries";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/site/ContactForm";
import { JsonLd } from "@/components/site/JsonLd";
import { Arrow } from "@/components/site/Arrow";
import { WorldRoomData } from "@/components/world/WorldShell";
import { channelItems } from "@/components/world/items";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  return buildMetadata({ lang, pageKey: "contact", title: dict.contact.title, description: dict.contact.intro, alternates: staticAlternates("contact") });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const [settings, services] = await Promise.all([getSettings(), getServiceOptions(lang)]);
  const wa = settings.whatsapp.replace(/[^\d]/g, "");

  return (
    <>
      <WorldRoomData room="signal" items={channelItems(dict, settings)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ContactPage", name: dict.contact.title, url: siteUrl(localePath(lang, "contact")) }} />
      <PageHero eyebrow={dict.contact.label} title={dict.contact.title} intro={dict.contact.intro} watermark="HELLO" />
      <section className="pb-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ContactForm
              lang={lang}
              dict={dict}
              services={services}
              budgets={settings.budgetRanges[lang]}
              timelines={settings.timelines[lang]}
              phoneRequired={settings.phoneRequired}
              privacyHref={localePath(lang, "privacy")}
            />
          </div>
          <aside className="lg:col-span-4">
            <div className="glass sticky top-28 rounded-3xl p-8">
              <h2 className="eyebrow">{dict.contact.detailsTitle}</h2>
              <dl className="mt-6 space-y-5 text-sm">
                {settings.contactEmail && (
                  <div>
                    <dt className="text-mist">{dict.contact.email}</dt>
                    <dd className="mt-1">
                      <a href={`mailto:${settings.contactEmail}`} className="link-underline text-lg text-ice">
                        {settings.contactEmail}
                      </a>
                    </dd>
                  </div>
                )}
                {settings.phone && (
                  <div>
                    <dt className="text-mist">{dict.contact.phone}</dt>
                    <dd className="mt-1">
                      <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="link-underline text-lg text-ice">
                        {settings.phone}
                      </a>
                    </dd>
                  </div>
                )}
                {(settings.address || settings.city) && (
                  <div>
                    <dt className="text-mist">{dict.contact.address}</dt>
                    <dd className="mt-1 text-ice">{[settings.address, settings.city].filter(Boolean).join(", ")}</dd>
                  </div>
                )}
              </dl>
              {wa && (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn mt-8 w-full bg-[#25D366] text-night hover:bg-[#3be07a]">
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z" />
                  </svg>
                  {dict.contact.whatsapp}
                </a>
              )}
              <p className="mt-8 border-t border-line pt-6 text-sm text-mist">
                {dict.footer.founder}{" "}
                <a href={settings.founderPortfolio} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ice">
                  {settings.founderName} <Arrow className="size-3" direction="up-right" />
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
