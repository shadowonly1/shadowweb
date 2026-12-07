import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/orbitron";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "../../globals.css";
import { getDictionary } from "@/i18n";
import { HTML_LANG, isLang, localePath, locales } from "@/i18n/config";
import { getSettings } from "@/server/settings";
import { siteUrl } from "@/lib/utils";
import { AlternatesProvider } from "@/components/site/Alternates";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ImmersiveDepth } from "@/components/motion/ImmersiveDepth";
import { Darkness } from "@/components/story/Darkness";
import { ChapterRail } from "@/components/story/ChapterRail";
import { Analytics } from "@/components/site/Analytics";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { IntroLoader } from "@/components/site/IntroLoader";
import { WorldShell } from "@/components/world/WorldShell";

export const revalidate = 300;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#06152C",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const settings = await getSettings();
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${settings.siteName} — Creative & Technology Studio`, template: `%s · ${settings.siteName}` },
    description: dict.meta.siteDescription,
    applicationName: settings.siteName,
    authors: [{ name: settings.founderName, url: settings.founderPortfolio }],
    creator: settings.siteName,
    formatDetection: { telephone: false },
  };
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const settings = await getSettings();

  return (
    <html lang={HTML_LANG[lang]} className="bg-night" suppressHydrationWarning>
      <head>
        {/* Active les états initiaux des animations uniquement si JavaScript est disponible */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="site min-h-screen antialiased">
        <IntroLoader name={settings.siteName} />
        <AlternatesProvider>
          <Header lang={lang} dict={dict} logoUrl={settings.logoUrl} logoDarkUrl={settings.logoDarkUrl || undefined} siteName={settings.siteName} />
          <main id="main" tabIndex={-1} className="overflow-x-clip focus:outline-none">
            {children}
          </main>
          <Footer lang={lang} dict={dict} settings={settings} />
        </AlternatesProvider>
        <SmoothScroll />
        <ImmersiveDepth />
        <Darkness />
        <ChapterRail />
        <Analytics
          config={settings.analytics}
          texts={{ ...dict.consent, privacyHref: localePath(lang, "privacy"), privacyLabel: dict.footer.privacy }}
        />
        <PreviewBanner text={dict.common.previewBanner} exit={dict.common.exitPreview} />
        <WorldShell lang={lang} />
      </body>
    </html>
  );
}
