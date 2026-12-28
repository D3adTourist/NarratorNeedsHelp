import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import path from "node:path";
import * as schema from "./schema";

export type Database = Awaited<ReturnType<typeof openDatabase>>;

type Store = {
  db?: Promise<Database>;
};

const store = globalThis as typeof globalThis & Store;

async function openDatabase() {
  const migrationsFolder = path.join(process.cwd(), "drizzle");
  const url = process.env.DATABASE_URL;

  if (url) {
    const pool = new Pool({
      connectionString: url,
      ssl: url.includes("supabase.") ? { rejectUnauthorized: false } : undefined,
    });
    const db = drizzlePg({ client: pool, schema });
    await migratePg(db, { migrationsFolder });
    return db;
  }

  if (process.env.VERCEL || process.env.NETLIFY) {
    throw new Error("DATABASE_URL is required in hosted production.");
  }

  const client = new PGlite(path.join(process.cwd(), "pgdata"));
  const db = drizzlePglite({ client, schema });
  await migratePglite(db, { migrationsFolder });
  return db;
}

export function getDb() {
  store.db ??= openDatabase().catch((error) => {
    store.db = undefined;
    throw error;
  });
  return store.db;
}
