/**
 * Sauvegarde logique de la base (JSON, sans outil PostgreSQL requis).
 *   npm run db:backup                → backups/shadow-AAAA-MM-JJTHH-MM-SS.json
 * Complément recommandé : sauvegardes Neon (restauration à un instant T) et/ou pg_dump (voir docs/SAUVEGARDE.md).
 * ⚠ Le fichier contient des données personnelles (prospects) : stockez-le chiffré et hors du dépôt.
 */
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { BACKUP_TABLES } from "./backup-tables";

async function main() {
  const pool = new Pool({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, max: 1 });
  const out: { version: 1; createdAt: string; tables: Record<string, unknown[]> } = { version: 1, createdAt: new Date().toISOString(), tables: {} };
  for (const t of BACKUP_TABLES) {
    const { rows } = await pool.query(`select coalesce(json_agg(x), '[]'::json) as data from ${t} x`);
    out.tables[t] = rows[0].data;
    console.log(`• ${t.padEnd(22)} ${out.tables[t].length}`);
  }
  await pool.end();
  const dir = path.resolve(process.argv[2] || "backups");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `shadow-${out.createdAt.replace(/[:.]/g, "-").slice(0, 19)}.json`);
  writeFileSync(file, JSON.stringify(out));
  console.log(`✓ Sauvegarde écrite : ${file}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
