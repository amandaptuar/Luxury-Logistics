import { useEffect, useRef, useState } from "react";
import { ws } from "@shared/routes";

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Map<string, (data: any) => void>>(new Map());

  useEffect(() => {
    // Determine WS protocol based on current location
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    socketRef.current = new WebSocket(wsUrl);

    socketRef.current.onopen = () => setConnected(true);
    socketRef.current.onclose = () => setConnected(false);
    
    socketRef.current.onmessage = (event) => {
      try {
        const { type, data } = JSON.parse(event.data);
        const handler = handlersRef.current.get(type);
        if (handler) handler(data);
      } catch (err) {
        console.error("Failed to parse WS message", err);
      }
    };

    return () => {
      socketRef.current?.close();
    };
  }, []);

  const on = (event: string, handler: (data: any) => void) => {
    handlersRef.current.set(event, handler);
  };

  const off = (event: string) => {
    handlersRef.current.delete(event);
  };

  const emit = (type: string, data: any) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type, data }));
    }
  };

  return { connected, on, off, emit };
}
