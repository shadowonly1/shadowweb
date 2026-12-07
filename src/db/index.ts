import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Connexion PostgreSQL partagée.
 * Neon : utiliser l'URL « pooled » (pgbouncer) dans DATABASE_URL.
 * Le pool est mis en cache sur globalThis pour survivre au rechargement à chaud en dev.
 */
const globalForDb = globalThis as unknown as { __shadowPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL manquant — voir .env.example");
  return new Pool({
    connectionString,
    max: process.env.VERCEL ? 3 : 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
}

const pool = globalForDb.__shadowPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.__shadowPool = pool;

export const db = drizzle(pool, { schema });
export type DB = typeof db;
export { schema };
