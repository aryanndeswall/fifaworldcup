// ponytail: Minimal configuration to transpile local packages for production builds
if (process.env.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production' || process.env.ENVIRONMENT === 'staging') {
  const required = [
    'DATABASE_URL',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
    'NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN',
    'CLERK_SECRET_KEY',
    'TEST_VERIFICATION_SECRET',
    'GEMINI_API_KEY'
  ];
  const missing = required.filter(key => !process.env[key]);
  if (missing.length > 0) {
    console.error('❌ Build-time validation failed: missing environment variables:', missing);
    throw new Error('Missing environment variables: ' + missing.join(', '));
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib'],
};

module.exports = nextConfig;
