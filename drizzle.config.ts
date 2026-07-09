import { defineConfig } from 'drizzle-kit';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ["public"],
  tablesFilter: ["zones", "gates", "turnstiles", "incidents"],
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
