import React, { useState, useCallback, useEffect } from 'react';
import { Scene } from './components/Scene';
import { HUD } from './components/HUD';
import { useArduinoWebSocket } from './hooks/useArduinoWebSocket';
import { SimulationData } from './types';

const App: React.FC = () => {
    const [sceneKey, setSceneKey] = useState(0);
    
    const [data, setData] = useState<SimulationData>({
        angle: 0,
        status: 'LIVE',
        isPouring: false,
        ladleFillLevel: 0,
        ladleTemp: 1100,
        emergencyAlert: null,
        wsConnected: false
    });

    // WebSocket hook for Arduino connection
    const { 
        connect, 
        disconnect, 
        isConnected, 
        isStreaming 
    } = useArduinoWebSocket({
        port: 8080,
        onAngleUpdate: (angle: number) => {
            setData(prev => ({
                ...prev,
                angle: angle,
                isPouring: angle > 45,
                status: 'STREAMING'
            }));
        },
        onConnectionChange: (connected: boolean) => {
            setData(prev => ({
                ...prev,
                wsConnected: connected,
                status: connected ? 'STREAMING' : 'LIVE'
            }));
        }
    });

    // Sync connection state
    useEffect(() => {
        setData(prev => ({
            ...prev,
            wsConnected: isConnected,
            status: isStreaming ? 'STREAMING' : (isConnected ? 'LIVE' : prev.status)
        }));
    }, [isConnected, isStreaming]);

    // Manual angle change (when not connected to Arduino)
    const handleAngleChange = useCallback((newAngle: number) => {
        if (data.status === 'EMERGENCY' || data.wsConnected) return;

        const isPouring = newAngle > 45;

        setData(prev => ({
            ...prev,
            angle: newAngle,
            status: 'LIVE',
            isPouring
        }));
    }, [data.status, data.wsConnected]);

    // Handle ladle fill updates from the 3D scene
    const handleLadleUpdate = useCallback((fillPct: number) => {
        setData(prev => {
            // Safety Check: If full and pouring
            if (fillPct >= 1.0 && prev.isPouring) {
                return {
                    ...prev,
                    ladleFillLevel: 100,
                    ladleTemp: 1450,
                    angle: 0,
                    isPouring: false,
                    status: 'EMERGENCY',
                    emergencyAlert: "CRITICAL ALERT: LADLE FULL. EMERGENCY STOP INITIATED."
                };
            }

            // Calculate temp based on fill
            const targetTemp = 1100 + (fillPct * 350);
            const smoothTemp = Math.floor(targetTemp);

            if (Math.abs(prev.ladleFillLevel - (fillPct * 100)) > 0.5 || Math.abs(prev.ladleTemp - smoothTemp) > 5) {
                return {
                    ...prev,
                    ladleFillLevel: fillPct * 100,
                    ladleTemp: smoothTemp
                };
            }
            return prev;
        });
    }, []);

    // Reset system
    const handleReset = useCallback(() => {
        setSceneKey(prev => prev + 1);
        setData({
            angle: 0,
            status: 'LIVE',
            isPouring: false,
            ladleFillLevel: 0,
            ladleTemp: 1100,
            emergencyAlert: null,
            wsConnected: isConnected
        });
    }, [isConnected]);

    // Connect to Arduino WebSocket
    const handleConnect = useCallback(() => {
        connect();
    }, [connect]);

    // Disconnect from Arduino WebSocket
    const handleDisconnect = useCallback(() => {
        disconnect();
        setData(prev => ({
            ...prev,
            wsConnected: false,
            status: 'LIVE'
        }));
    }, [disconnect]);

    return (
        <div className="relative w-full h-screen overflow-hidden">
            <HUD 
                data={data} 
                onAngleChange={handleAngleChange} 
                onReset={handleReset}
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
            />
            <Scene 
                key={sceneKey}
                angle={data.angle} 
                isPouring={data.isPouring} 
                onLadleUpdate={handleLadleUpdate}
            />
        </div>
    );
};

export default App;