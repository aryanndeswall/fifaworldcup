import { getSnapshot } from '@/lib/simulation';

// Serverless-safe: streams live digital-twin states read from Upstash Redis cache via getSnapshot()
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial snapshot immediately
      try {
        const snapshot = await getSnapshot();
        const data = `data: ${JSON.stringify(snapshot)}\n\n`;
        controller.enqueue(encoder.encode(data));
      } catch (err) {
        console.error('[SSE] Initial snapshot failed:', err);
      }

      // Tick every 3 seconds
      const interval = setInterval(async () => {
        try {
          const snapshot = await getSnapshot();
          const data = `data: ${JSON.stringify(snapshot)}\n\n`;
          controller.enqueue(encoder.encode(data));
        } catch (err) {
          console.error('[SSE] Tick failed:', err);
          clearInterval(interval);
          controller.close();
        }
      }, 3000);

      // Cleanup when client disconnects
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        try { controller.close(); } catch (_) {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no', // Disable Nginx buffering for SSE
    },
  });
}
