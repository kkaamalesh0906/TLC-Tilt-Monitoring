import { useCallback, useEffect, useRef, useState } from 'react';

const DEFAULT_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080';

export const useArduinoConnection = (enabled = true, url = DEFAULT_URL) => {
  const wsRef = useRef(null);
  const [data, setData] = useState({
    imuAngle: 0,
    encoderAngle: 0,
    encoderSteps: 0,
    temperature: 0,
    fillLevel: 0,
    timestamp: Date.now()
  });
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  const cleanup = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const connect = useCallback(() => {
    if (!enabled) {
      setError('WebSocket transport is disabled');
      return Promise.reject(new Error('WebSocket transport is disabled'));
    }

    return new Promise((resolve, reject) => {
      cleanup();
      setError(null);

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        resolve(true);
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          setData({
            imuAngle: Number(parsed.imuAngle) || 0,
            encoderAngle: Number(parsed.encoderAngle) || 0,
            encoderSteps: Number(parsed.encoderSteps ?? parsed.steps) || 0,
            temperature: Number(parsed.temperature) || 0,
            fillLevel: Number(parsed.fillLevel) || 0,
            timestamp: parsed.timestamp || Date.now()
          });
        } catch (err) {
          setError(`Failed to parse data: ${err.message}`);
        }
      };

      ws.onerror = (err) => {
        const message = err?.message || 'WebSocket error';
        setError(message);
        setIsConnected(false);
        reject(new Error(message));
      };

      ws.onclose = () => {
        setIsConnected(false);
      };
    });
  }, [cleanup, enabled, url]);

  const disconnect = useCallback(() => {
    cleanup();
    setIsConnected(false);
    return Promise.resolve(true);
  }, [cleanup]);

  const sendCommand = useCallback(
    (payload) => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        return false;
      }
      const message = typeof payload === 'string' ? payload : JSON.stringify(payload);
      wsRef.current.send(message);
      return true;
    },
    []
  );

  useEffect(() => cleanup, [cleanup]);

  return { data, isConnected, error, connect, disconnect, sendCommand };
};
