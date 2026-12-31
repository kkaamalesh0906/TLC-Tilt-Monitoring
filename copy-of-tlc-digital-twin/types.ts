export interface SimulationData {
    angle: number;
    status: 'LIVE' | 'STREAMING' | 'OFFLINE' | 'EMERGENCY';
    isPouring: boolean;
    ladleFillLevel: number; // 0 to 100
    ladleTemp: number; // Celsius
    emergencyAlert?: string | null;
    wsConnected: boolean;
}

export interface ArduinoMessage {
    angle?: number;
    tilt_angle?: number;
    encoder_angle?: number;
    imu_angle?: number;
    fused_angle?: number;
    temperature?: number;
    emergency_stop?: boolean;
}

export interface Vector3 {
    x: number;
    y: number;
    z: number;
}