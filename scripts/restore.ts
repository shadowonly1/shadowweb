/**
 * Restauration d'une sauvegarde JSON dans une base VIDE et migrée.
 *   DATABASE_URL=<base cible> npm run db:migrate
 *   DATABASE_URL=<base cible> npm run db:restore -- backups/shadow-….json
 * Par sécurité, la restauration refuse une base qui contient déjà des données (sauf --force, qui vide d'abord les tables).
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { Pool } from "pg";
import { BACKUP_TABLES } from "./backup-tables";

async function main() {
  const file = process.argv.find((a) => a.endsWith(".json"));
  const force = process.argv.includes("--force");
  if (!file) throw new Error("Usage : npm run db:restore -- <fichier.json> [--force]");
  const dump = JSON.parse(readFileSync(file, "utf8")) as { version: number; tables: Record<string, unknown[]> };
  if (dump.version !== 1) throw new Error("Format de sauvegarde inconnu.");
  const pool = new Pool({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, max: 1 });
  const client = await pool.connect();
  try {
    const { rows } = await client.query("select (select count(*) from users) + (select count(*) from projects) + (select count(*) from leads) as n");
    if (Number(rows[0].n) > 0 && !force) throw new Error("La base cible contient déjà des données. Utilisez une base vide (ou --force pour l'écraser).");
    await client.query("begin");
    if (force) await client.query(`truncate ${[...BACKUP_TABLES].reverse().join(", ")} cascade`);
    for (const t of BACKUP_TABLES) {
      const data = dump.tables[t] ?? [];
      if (data.length) await client.query(`insert into ${t} select * from json_populate_recordset(null::${t}, $1::json)`, [JSON.stringify(data)]);
      console.log(`• ${t.padEnd(22)} ${data.length}`);
    }
    await client.query("commit");
    console.log("✓ Restauration terminée.");
  } catch (e) {
    await client.query("rollback").catch(() => undefined);
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error("✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
