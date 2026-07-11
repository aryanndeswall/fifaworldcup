'use client';

import { useEffect, useState, useRef } from 'react';
import type { TelemetrySnapshot } from '@/lib/simulation';

export function useTelemetry() {
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const es = new EventSource('/api/telemetry/sse');
    eventSourceRef.current = es;

    es.onopen = () => {
      setConnected(true);
      setError(null);
    };

    es.onmessage = (event) => {
      try {
        const data: TelemetrySnapshot = JSON.parse(event.data);
        setSnapshot(data);
      } catch (err) {
        console.error('[useTelemetry] Failed to parse SSE message:', err);
      }
    };

    es.onerror = () => {
      setConnected(false);
      setError('Connection lost. Attempting to reconnect to live telemetry stream...');
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, []);

  return { snapshot, connected, error };
}
