import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export * from './schema';

const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/arenaos';

const readonlyDbUrl = process.env.DATABASE_READONLY_URL || dbUrl;

// Parse connection pool maximum size defaulting to 1 for serverless safety
const maxConnections = process.env.DB_POOL_MAX ? parseInt(process.env.DB_POOL_MAX, 10) : 1;

// ponytail: Limit connection pool size and timeout for serverless environments
const writePool = new Pool({
  connectionString: dbUrl,
  ssl: dbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  max: maxConnections,
  idleTimeoutMillis: 10000,
});

const readPool = new Pool({
  connectionString: readonlyDbUrl,
  ssl: readonlyDbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  max: maxConnections,
  idleTimeoutMillis: 10000,
});

export const db = drizzle(writePool, { schema });
export const dbReadonly = drizzle(readPool, { schema });
