// server/db.ts
import * as schema from "@shared/schema";
import { URL } from "node:url";

// Prefer env, fall back to your current local string for convenience
const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgresql://postgres:20190140752@localhost:5432/dreamstage";

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Did you forget to provision a database?");
}

// Detect Neon by hostname
let isNeon = false;
try {
  const u = new URL(DATABASE_URL);
  isNeon = /neon\.tech$/i.test(u.hostname);
} catch {
  // If URL parsing fails, assume non-Neon (pg)
  isNeon = false;
}

// We import both drivers and pick one. Ensure both deps are installed:
//   npm i pg @neondatabase/serverless drizzle-orm ws
import { Pool as PgPool } from "pg";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";

import { Pool as NeonPool, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import ws from "ws";

// Exports
export let db: ReturnType<typeof drizzlePg> | ReturnType<typeof drizzleNeon>;
export let pool: PgPool | NeonPool;

if (isNeon) {
  // --- Neon serverless (WebSocket) ---
  // Only for Neon-hosted DBs (hostname ends with neon.tech)
  neonConfig.webSocketConstructor = ws;

  pool = new NeonPool({
    connectionString: DATABASE_URL,
  });

  db = drizzleNeon(pool as any, { schema });
} else {
  // --- Local/regular Postgres (pg) ---
  // SSL optional: set DATABASE_SSL=true if your server requires SSL
  const ssl =
    process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined;

  pool = new PgPool({
    connectionString: DATABASE_URL,
    ssl,
  });

  db = drizzlePg(pool, { schema });
}
