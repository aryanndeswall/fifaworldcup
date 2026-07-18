import { z } from 'zod';

const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  TEST_VERIFICATION_SECRET: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
});

const clientSchema = z.object({
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN: z.string().min(1),
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;
export type ClientEnv = z.infer<typeof clientSchema>;

export function validateEnv(customEnv?: Record<string, string | undefined>) {
  const targetEnv = customEnv || process.env;
  const serverResult = serverSchema.safeParse(targetEnv);
  const clientResult = clientSchema.safeParse(targetEnv);

  const isDummy = 
    targetEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes('dummy') ||
    targetEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === 'pk_test_ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA' ||
    !targetEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  const isProduction = 
    (targetEnv.ENVIRONMENT === 'production' || targetEnv.NODE_ENV === 'production' || targetEnv.ENVIRONMENT === 'staging') &&
    targetEnv.NODE_ENV !== 'test' &&
    !isDummy;

  if (!serverResult.success || !clientResult.success) {
    const serverErrors = !serverResult.success ? serverResult.error.format() : null;
    const clientErrors = !clientResult.success ? clientResult.error.format() : null;

    if (isProduction) {
      console.error('❌ ENVIRONMENT VARIABLE VALIDATION FAILED (Production/Staging):');
      if (serverErrors) console.error('Server env errors:', JSON.stringify(serverErrors, null, 2));
      if (clientErrors) console.error('Client env errors:', JSON.stringify(clientErrors, null, 2));
      throw new Error('Required environment variables are missing or invalid.');
    } else {
      console.warn('⚠️ Missing or invalid environment variables in local development:');
      if (serverErrors) console.warn('Server env warnings:', JSON.stringify(serverErrors, null, 2));
      if (clientErrors) console.warn('Client env warnings:', JSON.stringify(clientErrors, null, 2));
    }
  }

  return {
    server: serverResult.success ? serverResult.data : {},
    client: clientResult.success ? clientResult.data : {},
  };
}

// Auto-run validation when the module is imported
export const env = validateEnv();
