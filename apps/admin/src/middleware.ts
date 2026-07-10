import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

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

  if (!isPublicRoute(request) && !isBypass) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};

