import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { env } from '@arenaos/lib';

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/health(.*)',
  '/api/telemetry/sse(.*)',
]);

export default clerkMiddleware(async (auth, request) => {
  const testHeader = request.headers.get('x-arenaos-test-secret');
  const testSecret = process.env.TEST_VERIFICATION_SECRET;
  const isBypass = testSecret && testHeader === testSecret;

  // ponytail: Bypass Clerk auth under local dummy keys to allow testing without Clerk servers
  const isPlaceholder = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes('ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA');

  if (!isPublicRoute(request) && !isBypass && !isPlaceholder) {
    await auth.protect();
  }
}, {
  domain: process.env.NODE_ENV === 'production' ? '.arenaos.dev' : undefined,
  isSatellite: process.env.NODE_ENV === 'production',
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};

