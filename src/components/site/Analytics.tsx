"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

type Config = {
  provider: "none" | "plausible" | "umami" | "ga4";
  plausibleDomain: string;
  plausibleSrc: string;
  umamiWebsiteId: string;
  umamiSrc: string;
  ga4Id: string;
};

const CONSENT_KEY = "sd-analytics-consent";

/** Événement de conversion (formulaire envoyé), quel que soit l'outil configuré. */
export function trackConversion(name = "lead_submitted") {
  const w = window as unknown as {
    plausible?: (e: string) => void;
    umami?: { track: (e: string) => void };
    gtag?: (...a: unknown[]) => void;
  };
  w.plausible?.(name);
  w.umami?.track(name);
  w.gtag?.("event", name);
}

/**
 * Mesure d'audience :
 *  - Plausible / Umami : sans cookie, chargés directement.
 *  - Google Analytics 4 : cookies → chargé uniquement après consentement explicite.
 */
export function Analytics({ config, texts }: { config: Config; texts: { text: string; accept: string; decline: string; privacyHref: string; privacyLabel: string } }) {
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const needsConsent = config.provider === "ga4" && !!config.ga4Id;

  useEffect(() => {
    if (!needsConsent) return;
    try {
      const v = localStorage.getItem(CONSENT_KEY);
      setConsent(v === "granted" || v === "denied" ? v : null);
    } catch {
      setConsent(null);
    }
  }, [needsConsent]);

  const decide = (v: "granted" | "denied") => {
    try {
      localStorage.setItem(CONSENT_KEY, v);
    } catch {}
    setConsent(v);
  };

  if (config.provider === "plausible" && config.plausibleDomain) {
    return <Script defer data-domain={config.plausibleDomain} src={config.plausibleSrc || "https://plausible.io/js/script.js"} strategy="afterInteractive" />;
  }
  if (config.provider === "umami" && config.umamiWebsiteId && config.umamiSrc) {
    return <Script defer data-website-id={config.umamiWebsiteId} src={config.umamiSrc} strategy="afterInteractive" />;
  }
  if (!needsConsent) return null;

  return (
    <>
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.ga4Id)}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(config.ga4Id)},{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {consent === null && (
        <div role="dialog" aria-live="polite" aria-label="Consent" className="glass fixed bottom-4 left-4 right-4 z-[70] mx-auto max-w-xl rounded-2xl p-5 text-sm text-ice shadow-2xl md:left-auto md:right-6">
          <p className="text-mist">
            {texts.text}{" "}
            <a href={texts.privacyHref} className="text-gold underline underline-offset-2">
              {texts.privacyLabel}
            </a>
          </p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => decide("granted")} className="btn btn-gold !py-2 text-sm">
              {texts.accept}
            </button>
            <button type="button" onClick={() => decide("denied")} className="btn btn-ghost !py-2 text-sm">
              {texts.decline}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
