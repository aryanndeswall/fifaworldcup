import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as path from 'path';

async function main() {
  // 1. Target direct DB port (5432) to avoid transaction pooling session locks
  const connectionString = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Neither MIGRATION_DATABASE_URL nor DATABASE_URL is set');
  }

  console.log('Initializing migration connection pool...');
  const pool = new Pool({
    connectionString,
    ssl: connectionString.includes('neon.tech') ? { rejectUnauthorized: false } : false,
    max: 1, // Single connection is sufficient for DDL execution
  });

  const db = drizzle(pool);

  try {
    console.log('Executing pending DDL schema updates...');
    await migrate(db, {
      migrationsFolder: path.join(__dirname, '../drizzle'),
    });
    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
