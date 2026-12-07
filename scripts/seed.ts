/**
 * Initialisation de la base : `npm run db:seed` (idempotent, peut être relancé).
 *  - crée le compte Super Admin (SEED_ADMIN_*) s'il n'existe pas ;
 *  - crée les six services et les catégories d'articles s'ils n'existent pas ;
 *  - si SEED_DEMO_CONTENT=true : ajoute des projets et articles de démonstration (badgés « Démo »).
 */
import "dotenv/config";
import { statSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import { CATEGORIES, DEMO_ARTICLES, DEMO_PROJECTS, SERVICES } from "./seed-data";

const pool = new Pool({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, max: 2 });
const db = drizzle(pool, { schema });

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "";
  if (!email || !password) {
    console.warn("⚠ SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD absents : aucun compte créé.");
    return null;
  }
  if (password.length < 12) throw new Error("SEED_ADMIN_PASSWORD doit contenir au moins 12 caractères.");
  const existing = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  if (existing) {
    console.log(`• Compte ${email} déjà présent`);
    return existing.id;
  }
  const [u] = await db
    .insert(schema.users)
    .values({ email, name: process.env.SEED_ADMIN_NAME || "Elimane BA", passwordHash: await bcrypt.hash(password, 12), role: "SUPER_ADMIN" })
    .returning({ id: schema.users.id });
  console.log(`✓ Super Admin créé : ${email}`);
  return u.id;
}

async function seedServices() {
  const ids: Record<string, string> = {};
  for (const [i, s] of SERVICES.entries()) {
    const existing = await db.query.services.findFirst({ where: eq(schema.services.key, s.key) });
    if (existing) {
      ids[s.key] = existing.id;
      continue;
    }
    const [row] = await db.insert(schema.services).values({ key: s.key, icon: s.icon, sortOrder: i, status: "PUBLISHED", technologies: s.technologies }).returning({ id: schema.services.id });
    ids[s.key] = row.id;
    for (const locale of ["fr", "en"] as const) {
      const t = s.t[locale];
      await db.insert(schema.serviceTranslations).values({ serviceId: row.id, locale, ...t });
    }
  }
  console.log(`✓ Services : ${Object.keys(ids).length}`);
  return ids;
}

async function seedCategories() {
  const ids: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const existing = await db.query.articleCategories.findFirst({ where: eq(schema.articleCategories.slugFr, c.slugFr) });
    if (existing) ids[c.slugFr] = existing.id;
    else ids[c.slugFr] = (await db.insert(schema.articleCategories).values(c).returning({ id: schema.articleCategories.id }))[0].id;
  }
  console.log(`✓ Catégories d'articles : ${CATEGORIES.length}`);
  return ids;
}

async function demoMedia(name: string, userId: string | null) {
  const url = `/demo/${name}.svg`;
  const existing = await db.query.media.findFirst({ where: eq(schema.media.url, url) });
  if (existing) return existing.id;
  const file = path.join(process.cwd(), "public", "demo", `${name}.svg`);
  const size = statSync(file).size;
  const [m] = await db
    .insert(schema.media)
    .values({ provider: "LOCAL", url, mime: "image/svg+xml", size, width: 1600, height: 1000, filename: `${name}.svg`, folder: "demo", altFr: "Visuel de démonstration", altEn: "Demo visual", createdById: userId })
    .returning({ id: schema.media.id });
  return m.id;
}

async function seedDemo(serviceIds: Record<string, string>, categoryIds: Record<string, string>, userId: string | null) {
  let created = 0;
  for (const [i, p] of DEMO_PROJECTS.entries()) {
    const exists = await db.query.projectTranslations.findFirst({ where: eq(schema.projectTranslations.slug, p.t.fr.slug) });
    if (exists) continue;
    const coverId = await demoMedia(p.cover, userId);
    const [row] = await db
      .insert(schema.projects)
      .values({ category: p.category, status: "PUBLISHED", featured: p.featured, sortOrder: i, isDemo: true, year: p.year, technologies: p.technologies, coverId, publishedAt: new Date() })
      .returning({ id: schema.projects.id });
    for (const locale of ["fr", "en"] as const) await db.insert(schema.projectTranslations).values({ projectId: row.id, locale, ...p.t[locale] });
    for (const [gi, g] of p.gallery.entries()) await db.insert(schema.projectMedia).values({ projectId: row.id, mediaId: await demoMedia(g, userId), sortOrder: gi });
    // La couverture apparaît aussi dans la galerie
    await db.insert(schema.projectMedia).values({ projectId: row.id, mediaId: coverId, sortOrder: 99 }).onConflictDoNothing();
    for (const s of p.services) if (serviceIds[s]) await db.insert(schema.projectServices).values({ projectId: row.id, serviceId: serviceIds[s] });
    created++;
  }
  for (const a of DEMO_ARTICLES) {
    const exists = await db.query.articleTranslations.findFirst({ where: eq(schema.articleTranslations.slug, a.t.fr.slug) });
    if (exists) continue;
    const coverId = await demoMedia(a.cover, userId);
    const [row] = await db
      .insert(schema.articles)
      .values({ status: "PUBLISHED", isDemo: true, publishedAt: new Date(Date.now() - a.daysAgo * 86_400_000), authorId: userId, categoryId: categoryIds[a.category], coverId })
      .returning({ id: schema.articles.id });
    for (const locale of ["fr", "en"] as const) await db.insert(schema.articleTranslations).values({ articleId: row.id, locale, ...a.t[locale] });
  }
  console.log(`✓ Contenu de démonstration : ${created} projet(s) ajouté(s), articles vérifiés`);
}

async function main() {
  const userId = await seedAdmin();
  const serviceIds = await seedServices();
  const categoryIds = await seedCategories();
  if ((process.env.SEED_DEMO_CONTENT ?? "true") === "true") await seedDemo(serviceIds, categoryIds, userId);
  await pool.end();
  console.log("✓ Seed terminé.");
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
