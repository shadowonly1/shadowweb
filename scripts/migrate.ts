/**
 * Applique les migrations SQL du dossier ./drizzle.
 * Utilisé en local (`npm run db:migrate`) et sur Vercel (`vercel-build`).
 */
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL / DIRECT_URL manquant.");
    process.exit(1);
  }
  const pool = new Pool({ connectionString: url, max: 1 });
  const db = drizzle(pool);
  console.log("→ Application des migrations…");
  await migrate(db, { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("✓ Base de données à jour.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
