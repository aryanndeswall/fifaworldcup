'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

type ConnectionState = 'connecting' | 'connected' | 'disconnected';

interface UseWebSocketOptions {
  onMessage?: (event: MessageEvent) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  shouldReconnect?: boolean;
  reconnectInterval?: number;
}

export const useWebSocket = (channel: string, options: UseWebSocketOptions = {}) => {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    shouldReconnect = true,
    reconnectInterval = 3000,
  } = options;

  const [state, setState] = useState<ConnectionState>('disconnected');
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Keep callbacks stable
  const onMessageRef = useRef(onMessage);
  const onConnectRef = useRef(onConnect);
  const onDisconnectRef = useRef(onDisconnect);

  useEffect(() => {
    onMessageRef.current = onMessage;
    onConnectRef.current = onConnect;
    onDisconnectRef.current = onDisconnect;
  }, [onMessage, onConnect, onDisconnect]);

  const connect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
    }

    setState('connecting');

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const wsBase = apiBase.replace(/^http/, 'ws');
    const wsUrl = `${wsBase}/ws/${channel}`;

    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      setState('connected');
      onConnectRef.current?.();
    };

    socket.onmessage = (event) => {
      onMessageRef.current?.(event);
    };

    socket.onclose = () => {
      setState('disconnected');
      onDisconnectRef.current?.();
      
      if (shouldReconnect) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      }
    };

    socket.onerror = () => {
      socket.close();
    };
  }, [channel, shouldReconnect, reconnectInterval]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        // Disable automatic reconnect on unmount
        socketRef.current.onclose = null;
        socketRef.current.close();
      }
    };
  }, [channel, connect]);

  const sendMessage = useCallback((message: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(typeof message === 'string' ? message : JSON.stringify(message));
      return true;
    }
    return false;
  }, []);

  return { state, sendMessage };
};
