import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export * from './schema';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL is not defined in the environment variables');
}

const readonlyDbUrl = process.env.DATABASE_READONLY_URL || dbUrl;

// ponytail: Limit connection pool size and timeout for serverless environments
const writePool = new Pool({
  connectionString: dbUrl,
  ssl: dbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  max: 1,
  idleTimeoutMillis: 10000,
});

const readPool = new Pool({
  connectionString: readonlyDbUrl,
  ssl: readonlyDbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
  max: 1,
  idleTimeoutMillis: 10000,
});

export const db = drizzle(writePool, { schema });
export const dbReadonly = drizzle(readPool, { schema });
