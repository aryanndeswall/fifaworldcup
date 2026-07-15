'use client';

import { useEffect, useState, useRef } from 'react';
import type { TelemetrySnapshot } from '@/lib/simulation';
import { useIncidentStore, type Incident } from '@/stores/useIncidentStore';

const zoneCoordinates: Record<string, { latitude: number; longitude: number }> = {
  'Zone A': { latitude: 34.0528, longitude: -118.2443 },
  'Zone B': { latitude: 34.0516, longitude: -118.2437 },
  'Zone C': { latitude: 34.0520, longitude: -118.2427 },
  'Zone D': { latitude: 34.0512, longitude: -118.2443 },
  'Zone E': { latitude: 34.0525, longitude: -118.2432 },
  'Zone F': { latitude: 34.0519, longitude: -118.2442 },
};

export function useTelemetry(enabled: boolean = true) {
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backoffDelay, setBackoffDelay] = useState(2000);
  const [reconnectLogs, setReconnectLogs] = useState<string[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setConnected(false);
      setError(null);
      setBackoffDelay(2000);
      return;
    }

    function connect() {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const es = new EventSource('/api/telemetry/sse');
      eventSourceRef.current = es;

      es.onopen = () => {
        setConnected(true);
        setError(null);
        setBackoffDelay(2000);
      };

      es.onmessage = (event) => {
        try {
          const data: TelemetrySnapshot = JSON.parse(event.data);
          setSnapshot(data);

          if (data.incidents) {
            const mappedIncidents: Incident[] = data.incidents.map((inc) => {
              const coords = zoneCoordinates[inc.zoneId || ''] || { latitude: 34.0522, longitude: -118.2437 };
              return {
                id: inc.id,
                zoneId: inc.zoneId || '',
                title: inc.title,
                description: inc.description || '',
                severity: inc.severity as Incident['severity'],
                status: inc.status as Incident['status'],
                location: coords,
                reportedAt: inc.createdAt,
              };
            });
            useIncidentStore.getState().setIncidents(mappedIncidents);
          }
        } catch (err) {
          console.error('[useTelemetry] Failed to parse SSE message:', err);
        }
      };

      es.onerror = () => {
        setConnected(false);
        setError('Connection lost. Retrying...');
        es.close();

        setBackoffDelay((prev) => {
          const next = Math.min(prev * 1.5, 10000);
          
          if (timerRef.current) clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => {
            connect();
          }, prev);

          const logMsg = `Reconnect attempt in ${(prev / 1000).toFixed(1)}s...`;
          setReconnectLogs((prevLogs) => [...prevLogs, logMsg]);

          return next;
        });
      };
    }

    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setConnected(false);
    };
  }, [enabled]);

  return { snapshot, connected, error, reconnectLogs, clearReconnectLogs: () => setReconnectLogs([]) };
}
