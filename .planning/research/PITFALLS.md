# Pitfalls Research — Milestone v2.0 (Operations & Visuals)

## Common Implementation Mistakes
1. **Recharts SSR Hydration mismatch:** 
   * *Problem:* Recharts calculates element widths dynamically on the client, which causes hydration warning mismatches when Next.js prerenders the empty layout.
   * *Prevention:* Wrap Recharts containers in a `<ResponsiveContainer width="100%" height={...}>` inside a client-side component checking `isMounted` state before rendering.
2. **Mapbox Canvas resize layout-collapse:**
   * *Problem:* Mapbox GL maps initialized inside flex layouts often collapse to `0px` height because the WebGL canvas cannot auto-grow without fixed bounds.
   * *Prevention:* Place the Map component inside a relative wrapper (`relative w-full h-[400px]`) and trigger map.resize() on window size updates.
3. **Clerk Client handshakes locally:**
   * *Problem:* Testing protected routes locally without Clerk API keys causes runtime redirect loops.
   * *Prevention:* Conditionally omit the Clerk wrapper inside `layout.tsx` for placeholder setups (already implemented and verified).
4. **Framer Motion Layout shift during ticks:**
   * *Problem:* Pushing telemetry snapshots every 3 seconds can trigger component re-renders that reset active motion animations.
   * *Prevention:* Use fixed layout IDs or key props to preserve motion nodes across socket/stream ticks.
