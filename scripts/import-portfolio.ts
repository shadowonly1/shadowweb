/**
 * Import du portfolio d'Elimane BA dans Shadow Design : `npm run db:import-portfolio` (idempotent).
 *  - copie les images du portfolio (PORTFOLIO_DIR, par défaut ~/Downloads/PortfolioShadow-main) dans public/portfolio ;
 *  - crée les projets (FR + EN), leurs galeries et leurs services liés ;
 *  - crée deux projets « design » regroupant les créations graphiques ;
 *  - complète le profil du fondateur (photo, biographie, réseaux) et masque le contenu de démonstration.
 * Un projet déjà présent (même slug FR) est ignoré : le script peut être relancé sans doublon.
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import { about, designWorks, profile, projects, type Project } from "./portfolio/data";
import { aboutEn, designAltEn, projectsEn } from "./portfolio/content.en";

const SRC = process.env.PORTFOLIO_DIR || path.join(os.homedir(), "Downloads", "PortfolioShadow-main");
const PUBLIC = path.join(process.cwd(), "public");
const DEST = path.join(PUBLIC, "portfolio");

const pool = new Pool({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, max: 2 });
const db = drizzle(pool, { schema });

type Category = (typeof schema.projectCategoryEnum.enumValues)[number];

/** Catégorie, services, client, année et mise en avant de chaque projet. */
const META: Record<string, { category: Category; services: string[]; client?: string; year?: number; featured?: boolean }> = {
  orbitsx: { category: "MOBILE", services: ["mobile", "software"], featured: true },
  chezvous: { category: "MOBILE", services: ["web", "mobile", "uiux"], featured: true },
  kasly: { category: "SOFTWARE", services: ["software", "web", "branding"], client: "Kasly", year: 2026, featured: true },
  "aprosi-tickets": { category: "MOBILE", services: ["mobile", "software"], client: "APROSI", featured: true },
  "aprosi-materiaux": { category: "SOFTWARE", services: ["software", "web"], client: "APROSI" },
  "nioro-du-rip": { category: "WEB", services: ["web", "software"], client: "Mairie de Nioro du Rip" },
  "aprosi-site-institutionnel": { category: "WEB", services: ["web"], client: "APROSI" },
  "sunurh-pro": { category: "SOFTWARE", services: ["software", "branding", "uiux"] },
  fanyris: { category: "WEB", services: ["web"], client: "FANYRIS Expertise-Conseil" },
  ergec: { category: "WEB", services: ["web"], client: "E.R.GE.C" },
  "helping-yourself": { category: "INNOVATION", services: ["software", "ai"] },
};

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

function dimensions(file: string): { width: number | null; height: number | null } {
  try {
    const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", file], { encoding: "utf8" });
    const w = /pixelWidth: (\d+)/.exec(out)?.[1];
    const h = /pixelHeight: (\d+)/.exec(out)?.[1];
    return { width: w ? Number(w) : null, height: h ? Number(h) : null };
  } catch {
    return { width: null, height: null };
  }
}

/** Copie une image du portfolio (chemin « /images/... ») et crée son média ; null si le fichier n'existe pas. */
async function importImage(src: string, altFr: string, altEn: string, folder: string): Promise<string | null> {
  const from = path.join(SRC, "public", src);
  if (!existsSync(from)) return null;
  const rel = src.replace(/^\/images\//, "");
  const name = rel.split("/").map(slugify).join("-");
  const url = `/portfolio/${name}`;
  const existing = await db.query.media.findFirst({ where: eq(schema.media.url, url) });
  if (existing) return existing.id;
  const to = path.join(DEST, name);
  if (!existsSync(to)) copyFileSync(from, to);
  const { width, height } = dimensions(to);
  const [m] = await db
    .insert(schema.media)
    .values({
      provider: "LOCAL",
      url,
      mime: MIME[path.extname(name)] ?? "image/jpeg",
      size: statSync(to).size,
      width,
      height,
      filename: name,
      folder,
      altFr,
      altEn,
    })
    .returning({ id: schema.media.id });
  return m.id;
}

const list = (items?: string[]) => (items?.length ? items.map((i) => `- ${i}`).join("\n") : null);

function translation(p: Project, locale: "fr" | "en") {
  const en = locale === "en" ? projectsEn[p.slug] : undefined;
  const t = { ...p, ...(en ?? {}) };
  const roleLabel = locale === "fr" ? "Rôle" : "Role";
  const lessonsLabel = locale === "fr" ? "Ce que j'en retiens" : "Key takeaway";
  const linksLabel = locale === "fr" ? "Liens" : "Links";
  const links = p.links?.map((l, i) => `- [${en?.linkLabels?.[i] ?? l.label}](${l.href})`).join("\n");
  const results = [list(t.results), t.lessons ? `**${lessonsLabel}** — ${t.lessons}` : null, links ? `**${linksLabel}**\n\n${links}` : null]
    .filter(Boolean)
    .join("\n\n");
  return {
    locale,
    title: t.name,
    slug: p.slug,
    summary: t.summary,
    context: `**${roleLabel} :** ${t.role}\n\n${t.problem}`,
    challenge: list(t.challenges),
    objectives: list(t.highlights),
    approach: t.architecture ?? null,
    solution: t.solution,
    results: results || null,
    seoTitle: t.name,
    seoDescription: t.summary.slice(0, 160),
  };
}

async function serviceIds() {
  const rows = await db.query.services.findMany();
  return Object.fromEntries(rows.map((s) => [s.key, s.id])) as Record<string, string>;
}

async function insertProject(opts: {
  slugFr: string;
  values: Omit<typeof schema.projects.$inferInsert, "id">;
  translations: Omit<typeof schema.projectTranslations.$inferInsert, "id" | "projectId">[];
  gallery: string[];
  services: string[];
  svc: Record<string, string>;
}) {
  const exists = await db.query.projectTranslations.findFirst({
    where: and(eq(schema.projectTranslations.locale, "fr"), eq(schema.projectTranslations.slug, opts.slugFr)),
  });
  if (exists) {
    console.log(`• ${opts.slugFr} déjà présent`);
    return false;
  }
  const [row] = await db.insert(schema.projects).values(opts.values).returning({ id: schema.projects.id });
  for (const t of opts.translations) await db.insert(schema.projectTranslations).values({ ...t, projectId: row.id });
  for (const [i, mediaId] of [...new Set(opts.gallery)].entries())
    await db.insert(schema.projectMedia).values({ projectId: row.id, mediaId, sortOrder: i }).onConflictDoNothing();
  for (const s of opts.services) if (opts.svc[s]) await db.insert(schema.projectServices).values({ projectId: row.id, serviceId: opts.svc[s] }).onConflictDoNothing();
  console.log(`✓ ${opts.slugFr}`);
  return true;
}

async function importProjects(svc: Record<string, string>) {
  let created = 0;
  for (const [i, p] of projects.entries()) {
    const meta = META[p.slug] ?? { category: "WEB" as Category, services: [] };
    const en = projectsEn[p.slug];
    const altFr = p.imageAlt;
    const altEn = en?.imageAlt ?? p.imageAlt;
    const sources = [p.image, ...(p.images ?? []), ...(p.screens ?? [])];
    const gallery: string[] = [];
    for (const src of sources) {
      const id = await importImage(src, altFr, altEn, "portfolio");
      if (id) gallery.push(id);
    }
    const ok = await insertProject({
      slugFr: p.slug,
      svc,
      services: meta.services,
      gallery,
      values: {
        category: meta.category,
        status: "PUBLISHED",
        featured: meta.featured ?? false,
        sortOrder: i,
        isDemo: false,
        clientName: meta.client ?? null,
        clientPublic: Boolean(meta.client),
        year: meta.year ?? null,
        liveUrl: p.links?.[0]?.href ?? null,
        technologies: en?.stack ?? p.stack,
        coverId: gallery[0] ?? null,
        publishedAt: new Date(),
      },
      translations: [translation(p, "fr"), translation(p, "en")],
    });
    if (ok) created++;
  }
  return created;
}

/** Les créations graphiques, réparties en deux projets : identités visuelles et communication visuelle. */
async function importDesign(svc: Record<string, string>) {
  const isComm = (src: string) => /panneau|ramadan|jummah|achoura|annee|food|ziaar|b26007|hub-minier|banniere|pancarte|roll-up/i.test(src);
  const groups = [
    {
      slug: "identites-visuelles",
      slugEn: "visual-identities",
      category: "BRANDING" as Category,
      services: ["branding"],
      works: designWorks.filter((w) => !isComm(w.src)),
      fr: {
        title: "Identités visuelles & packaging",
        summary: "Logos, chartes, papeterie et packaging : une sélection d'identités de marque conçues pour des entreprises et des projets personnels.",
        context: "Chaque marque part d'une question simple : qu'est-ce qui doit être reconnu au premier regard ?",
        solution: "Logos, déclinaisons de marque, papeterie, mockups de packaging (sacs, mugs, casquettes) et icônes d'applications, réalisés sous Adobe Illustrator et Photoshop.",
      },
      en: {
        title: "Visual identities & packaging",
        summary: "Logos, brand guidelines, stationery and packaging: a selection of brand identities designed for companies and personal projects.",
        context: "Every brand starts from one simple question: what must be recognized at first glance?",
        solution: "Logos, brand applications, stationery, packaging mockups (bags, mugs, caps) and app icons, created in Adobe Illustrator and Photoshop.",
      },
    },
    {
      slug: "communication-visuelle",
      slugEn: "visual-communication",
      category: "GRAPHIC" as Category,
      services: ["branding"],
      works: designWorks.filter((w) => isComm(w.src)),
      fr: {
        title: "Communication visuelle & supports print",
        summary: "Affiches, panneaux publicitaires, bannières, roll-ups et visuels événementiels — dont la communication institutionnelle de l'APROSI.",
        context: "Des supports pensés pour être lus en un coup d'œil, du réseau social au panneau grand format.",
        solution: "Visuels de campagnes et de fêtes, panneaux publicitaires pour la restauration, bannières, pancartes et roll-ups institutionnels, fond de scène d'atelier.",
      },
      en: {
        title: "Visual communication & print",
        summary: "Posters, billboards, banners, roll-ups and event visuals — including APROSI's institutional communication.",
        context: "Materials designed to be read at a glance, from social media to large-format billboards.",
        solution: "Campaign and holiday visuals, restaurant billboards, banners, institutional signs and roll-ups, and a workshop stage backdrop.",
      },
    },
  ];
  let created = 0;
  for (const [gi, g] of groups.entries()) {
    const gallery: string[] = [];
    for (const w of g.works) {
      const id = await importImage(w.src, w.alt, designAltEn[w.src] ?? w.alt, "portfolio-design");
      if (id) gallery.push(id);
    }
    const ok = await insertProject({
      slugFr: g.slug,
      svc,
      services: g.services,
      gallery,
      values: {
        category: g.category,
        status: "PUBLISHED",
        featured: gi === 0,
        sortOrder: projects.length + gi,
        isDemo: false,
        clientName: gi === 1 ? "APROSI" : null,
        clientPublic: gi === 1,
        technologies: ["Adobe Illustrator", "Adobe Photoshop", "Adobe InDesign", "Canva"],
        coverId: gallery[0] ?? null,
        publishedAt: new Date(),
      },
      translations: [
        { locale: "fr", slug: g.slug, ...g.fr, seoTitle: g.fr.title, seoDescription: g.fr.summary.slice(0, 160) },
        { locale: "en", slug: g.slugEn, ...g.en, seoTitle: g.en.title, seoDescription: g.en.summary.slice(0, 160) },
      ],
    });
    if (ok) created++;
  }
  return created;
}

/** Profil du fondateur : on ne remplace que les champs encore vides, sauf la photo, la biographie et le contenu démo. */
async function importProfile() {
  const photo = await importImage("/images/portrait-about.jpg", profile.name, profile.name, "portfolio");
  const site = await db.query.settings.findFirst({ where: eq(schema.settings.key, "site") });
  const v = { ...((site?.value as Record<string, unknown>) ?? {}) };
  const socials = { ...((v.socials as Record<string, string>) ?? {}) };
  const setIfEmpty = (obj: Record<string, unknown>, k: string, val: string) => {
    if (!obj[k]) obj[k] = val;
  };
  setIfEmpty(socials, "linkedin", profile.linkedin);
  setIfEmpty(socials, "github", profile.github);
  setIfEmpty(socials, "instagram", profile.instagram);
  setIfEmpty(socials, "behance", profile.behance);
  setIfEmpty(socials, "x", profile.twitter);
  v.socials = socials;
  setIfEmpty(v, "phone", profile.phone);
  setIfEmpty(v, "city", "Dakar, Sénégal");
  v.founderName = profile.name;
  if (photo) {
    const m = await db.query.media.findFirst({ where: eq(schema.media.id, photo) });
    if (m) v.founderPhotoUrl = m.url;
  }
  v.showDemoContent = false;
  await db
    .insert(schema.settings)
    .values({ key: "site", value: v })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: v, updatedAt: new Date() } });

  const content = await db.query.settings.findFirst({ where: eq(schema.settings.key, "content") });
  const c = { fr: {}, en: {}, ...((content?.value as Record<string, Record<string, string>>) ?? {}) } as Record<"fr" | "en", Record<string, string>>;
  c.fr = { ...c.fr, "founder.bio": about.paragraphs.join("\n\n") };
  c.en = { ...c.en, "founder.bio": aboutEn.paragraphs.join("\n\n") };
  await db
    .insert(schema.settings)
    .values({ key: "content", value: c })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: c, updatedAt: new Date() } });
  console.log("✓ Profil du fondateur, réseaux et biographie mis à jour ; contenu de démonstration masqué");
}

async function main() {
  if (!existsSync(path.join(SRC, "public", "images"))) throw new Error(`Portfolio introuvable : ${SRC} (définir PORTFOLIO_DIR)`);
  mkdirSync(DEST, { recursive: true });
  const svc = await serviceIds();
  const p = await importProjects(svc);
  const d = await importDesign(svc);
  await importProfile();
  await pool.end();
  console.log(`✓ Import terminé : ${p} projet(s) et ${d} projet(s) design ajoutés.`);
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
