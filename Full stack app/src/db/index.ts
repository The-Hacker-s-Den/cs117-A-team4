import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type Database = NodePgDatabase<typeof schema>;
const globalForDb = globalThis as unknown as { pgPool?: Pool; drizzleDb?: Database };

export function getDb(): Database {
  if (globalForDb.drizzleDb) return globalForDb.drizzleDb;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set. Add your PostgreSQL connection string to .env.");
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.pgPool = pool;
    globalForDb.drizzleDb = db;
  }

  return db;
}
