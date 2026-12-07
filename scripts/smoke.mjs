#!/usr/bin/env node
/**
 * Vérification rapide d'un déploiement : routes FR/EN, redirections de langue, 404, sitemap, robots, hreflang.
 *   npm run smoke -- https://www.votre-domaine
 */
const base = (process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const checks = [
  ["/", 307],
  ["/fr", 200],
  ["/en", 200],
  ["/fr/studio", 200],
  ["/en/studio", 200],
  ["/fr/services", 200],
  ["/en/services", 200],
  ["/fr/projets", 200],
  ["/en/projects", 200],
  ["/fr/projects", 308],
  ["/fr/journal", 200],
  ["/en/insights", 200],
  ["/fr/contact", 200],
  ["/en/contact", 200],
  ["/fr/confidentialite", 200],
  ["/en/privacy", 200],
  ["/fr/mentions-legales", 200],
  ["/en/legal-notice", 200],
  ["/fr/page-inexistante", 404],
  ["/sitemap.xml", 200],
  ["/robots.txt", 200],
  ["/admin/login", 200],
];
let failed = 0;
for (const [path, expected] of checks) {
  const res = await fetch(base + path, { redirect: "manual", headers: { "accept-language": "fr" } });
  const ok = res.status === expected;
  if (!ok) failed++;
  console.log(`${ok ? "✓" : "✗"} ${String(res.status).padEnd(4)} ${path}${ok ? "" : `  (attendu ${expected})`}`);
}
const home = await (await fetch(base + "/fr")).text();
for (const lang of ["fr", "en", "x-default"]) {
  const ok = home.includes(`hrefLang="${lang}"`) || home.includes(`hreflang="${lang}"`);
  if (!ok) failed++;
  console.log(`${ok ? "✓" : "✗"} hreflang ${lang} sur /fr`);
}
const sitemap = await (await fetch(base + "/sitemap.xml")).text();
const urls = (sitemap.match(/<loc>/g) || []).length;
console.log(`${urls > 10 ? "✓" : "✗"} sitemap : ${urls} URL`);
if (urls <= 10) failed++;
console.log(failed ? `\n${failed} contrôle(s) en échec.` : "\nTous les contrôles sont passés.");
process.exit(failed ? 1 : 0);
