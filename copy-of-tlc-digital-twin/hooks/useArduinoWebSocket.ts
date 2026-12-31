import { useEffect, useRef, useCallback, useState } from 'react';
import { ArduinoMessage } from '../types';

interface UseArduinoWebSocketOptions {
    port?: number;
    onAngleUpdate?: (angle: number) => void;
    onMessage?: (data: ArduinoMessage) => void;
    onConnectionChange?: (connected: boolean) => void;
}

export const useArduinoWebSocket = (options: UseArduinoWebSocketOptions = {}) => {
    const { 
        port = 8080, 
        onAngleUpdate, 
        onMessage,
        onConnectionChange 
    } = options;
    
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<number | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isStreaming, setIsStreaming] = useState(false);
    const [lastAngle, setLastAngle] = useState(0);

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            console.log('WebSocket already connected');
            return;
        }

        try {
            const wsUrl = `ws://localhost:${port}`;
            console.log(`Connecting to Arduino WebSocket: ${wsUrl}`);
            
            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                console.log('✅ Arduino WebSocket connected');
                setIsConnected(true);
                setIsStreaming(true);
                onConnectionChange?.(true);
                
                // Clear any pending reconnect
                if (reconnectTimeoutRef.current) {
                    clearTimeout(reconnectTimeoutRef.current);
                    reconnectTimeoutRef.current = null;
                }
            };

            wsRef.current.onmessage = (event) => {
                try {
                    // Handle different data formats
                    let data: ArduinoMessage;
                    
                    if (typeof event.data === 'string') {
                        // Try parsing as JSON first
                        try {
                            data = JSON.parse(event.data);
                        } catch {
                            // If not JSON, try parsing as simple angle value
                            // Format could be: "45.2" or "angle:45.2" or "IMU:45.2,ENC:46.1"
                            const angleMatch = event.data.match(/(?:angle|IMU|tilt)[:\s]*(-?\d+\.?\d*)/i);
                            if (angleMatch) {
                                data = { angle: parseFloat(angleMatch[1]) };
                            } else {
                                // Try parsing as plain number
                                const num = parseFloat(event.data);
                                if (!isNaN(num)) {
                                    data = { angle: num };
                                } else {
                                    console.warn('Could not parse angle from:', event.data);
                                    return;
                                }
                            }
                        }
                    } else {
                        return;
                    }

                    // Extract angle from various possible fields
                    const angle = data.angle ?? 
                                  data.tilt_angle ?? 
                                  data.fused_angle ?? 
                                  data.imu_angle ?? 
                                  data.encoder_angle;

                    if (angle !== undefined && !isNaN(angle)) {
                        // Clamp angle to valid range (0-89 degrees)
                        const clampedAngle = Math.max(0, Math.min(89, angle));
                        setLastAngle(clampedAngle);
                        onAngleUpdate?.(clampedAngle);
                    }

                    onMessage?.(data);
                } catch (error) {
                    console.error('Error processing WebSocket message:', error);
                }
            };

            wsRef.current.onerror = (error) => {
                console.error('WebSocket error:', error);
            };

            wsRef.current.onclose = (event) => {
                console.log('WebSocket closed:', event.code, event.reason);
                setIsConnected(false);
                setIsStreaming(false);
                onConnectionChange?.(false);
                
                // Auto-reconnect after 3 seconds
                reconnectTimeoutRef.current = window.setTimeout(() => {
                    console.log('Attempting to reconnect...');
                    connect();
                }, 3000);
            };
        } catch (error) {
            console.error('Failed to create WebSocket:', error);
            setIsConnected(false);
            setIsStreaming(false);
        }
    }, [port, onAngleUpdate, onMessage, onConnectionChange]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        
        setIsConnected(false);
        setIsStreaming(false);
        onConnectionChange?.(false);
    }, [onConnectionChange]);

    const sendCommand = useCallback((command: object) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(command));
        } else {
            console.warn('WebSocket not connected, cannot send command');
        }
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            disconnect();
        };
    }, [disconnect]);

    return {
        connect,
        disconnect,
        sendCommand,
        isConnected,
        isStreaming,
        lastAngle
    };
};
