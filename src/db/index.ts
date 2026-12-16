import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DB = NodePgDatabase<typeof schema>;

function createDb(): DB | null {
  const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!connectionString) return null;
  const globalForDb = globalThis as unknown as { __kirihaPool?: Pool };
  const pool = globalForDb.__kirihaPool ?? new Pool({ connectionString });
  globalForDb.__kirihaPool = pool;
  return drizzle(pool, { schema });
}

const real = createDb();

const fallback = new Proxy(
  {},
  {
    get() {
      return () => {
        throw new Error("DATABASE_URL is not configured");
      };
    },
  },
) as unknown as DB;

/**
 * Lazy database handle. When no DATABASE_URL is configured the API routes
 * fail inside their try/catch blocks and the client falls back to local storage.
 */
export const db: DB = real ?? fallback;
