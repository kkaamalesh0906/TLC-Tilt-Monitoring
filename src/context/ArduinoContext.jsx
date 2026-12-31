import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import arduino from '../services/arduinoSerial';
import { useArduinoConnection } from '../hooks/useArduinoConnection';

const USE_WS = import.meta.env.VITE_TRANSPORT === 'ws' || import.meta.env.VITE_USE_WS === 'true';

const ArduinoContext = createContext(null);

export const useArduino = () => {
  const context = useContext(ArduinoContext);
  if (!context) {
    throw new Error('useArduino must be used within ArduinoProvider');
  }
  return context;
};

export const ArduinoProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [sensorData, setSensorData] = useState({
    tiltAngle: 0,
    encoderAngle: 0,
    encoderSteps: 0,
    imuAngle: 0,
    fusedAngle: 0,
    setpoint: 0,
    motorSpeed: 0,
    emergencyStop: false,
    timestamp: Date.now()
  });
  const [dataHistory, setDataHistory] = useState([]);
  const [connectionError, setConnectionError] = useState(null);
  const [controlMode, setControlMode] = useState('manual'); // 'manual' or 'auto'
  const [alerts, setAlerts] = useState([]);
  const wsTransport = useArduinoConnection(USE_WS);

  // Maximum history length
  const MAX_HISTORY = 100;

  // Add alert
  const addAlert = useCallback((type, message) => {
    const alert = {
      id: Date.now(),
      type, // 'info', 'warning', 'error', 'success'
      message,
      timestamp: new Date()
    };
    setAlerts(prev => [alert, ...prev].slice(0, 50)); // Keep last 50 alerts
  }, []);

  // Clear alerts
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Connect to Arduino
  const connect = useCallback(async () => {
    try {
      setConnectionError(null);

      if (USE_WS) {
        await wsTransport.connect();
        setIsConnected(true);
        return true;
      }

      await arduino.connect(115200);
      setIsConnected(true);
      return true;
    } catch (error) {
      setConnectionError(error.message);
      setIsConnected(false);
      throw error;
    }
  }, [wsTransport]);

  // Disconnect from Arduino
  const disconnect = useCallback(async () => {
    try {
      if (USE_WS) {
        await wsTransport.disconnect();
      } else {
        await arduino.disconnect();
      }
      setIsConnected(false);
      setConnectionError(null);
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  }, [wsTransport]);

  // Send command to Arduino
  const sendCommand = useCallback(async (command, params = {}) => {
    try {
      if (USE_WS) {
        const payload = typeof command === 'string' ? { command, ...params } : command;
        const sent = wsTransport.sendCommand(payload);
        if (!sent) throw new Error('WebSocket not connected');
        return true;
      }

      await arduino.sendCommand(command, params);
      return true;
    } catch (error) {
      console.error('Command error:', error);
      addAlert('error', `Command failed: ${error.message}`);
      return false;
    }
  }, [wsTransport, addAlert]);

  // Set manual setpoint
  const setManualSetpoint = useCallback(async (angle) => {
    if (controlMode !== 'manual') {
      addAlert('warning', 'Switch to manual mode first');
      return false;
    }

    const clampedAngle = Math.max(0, Math.min(85, Number(angle) || 0));
    setSensorData(prev => ({
      ...prev,
      tiltAngle: clampedAngle,
      encoderAngle: clampedAngle,
      fusedAngle: clampedAngle,
      imuAngle: clampedAngle,
      setpoint: clampedAngle,
      motorSpeed: clampedAngle === prev.fusedAngle ? 0 : (clampedAngle > prev.fusedAngle ? 25 : -25),
      timestamp: Date.now()
    }));
    setDataHistory(prev => {
      const nextPoint = {
        ...prev[prev.length - 1],
        tiltAngle: clampedAngle,
        encoderAngle: clampedAngle,
        fusedAngle: clampedAngle,
        imuAngle: clampedAngle,
        setpoint: clampedAngle,
        timestamp: Date.now()
      };
      return [...prev, nextPoint].slice(-MAX_HISTORY);
    });

    if (!isConnected) {
      addAlert('success', `Demo angle set to ${clampedAngle.toFixed(1)}°`);
      return true;
    }

    return sendCommand('SET_ANGLE', { angle: clampedAngle });
  }, [controlMode, isConnected, sendCommand, addAlert]);

  // Emergency stop
  const emergencyStop = useCallback(async () => {
    setSensorData(prev => ({
      ...prev,
      emergencyStop: true,
      motorSpeed: 0
    }));
    addAlert('error', 'Emergency stop activated');
    if (!isConnected) return true;
    return sendCommand('EMERGENCY_STOP');
  }, [isConnected, sendCommand, addAlert]);

  // Reset system
  const resetSystem = useCallback(async () => {
    setSensorData(prev => ({
      ...prev,
      emergencyStop: false,
      motorSpeed: 0
    }));
    addAlert('success', 'System reset');
    if (!isConnected) return true;
    return sendCommand('RESET');
  }, [isConnected, sendCommand, addAlert]);

  // Switch control mode
  const switchMode = useCallback(async (mode) => {
    if (mode !== 'manual' && mode !== 'auto') {
      console.error('Invalid mode:', mode);
      return false;
    }

    if (!isConnected) {
      setControlMode(mode);
      addAlert('success', `${mode === 'manual' ? 'Manual' : 'Autonomous'} demo mode active`);
      return true;
    }

    const success = await sendCommand('SET_MODE', { mode });
    if (success) {
      setControlMode(mode);
    }
    return success;
  }, [isConnected, sendCommand, addAlert]);

  // Setup event listeners
  useEffect(() => {
    if (USE_WS) return undefined;

    const handleData = (data) => {
      const newData = {
        tiltAngle: data.tilt_angle || data.tiltAngle || 0,
        encoderAngle: data.encoder_angle || data.encoderAngle || 0,
        encoderSteps: data.encoder_steps || data.encoderSteps || 0,
        imuAngle: data.imu_angle || data.imuAngle || 0,
        fusedAngle: data.fused_angle || data.fusedAngle || 0,
        setpoint: data.setpoint || 0,
        motorSpeed: data.motor_speed || data.motorSpeed || 0,
        emergencyStop: data.emergency_stop || data.emergencyStop || false,
        mode: data.mode || controlMode,
        timestamp: Date.now()
      };

      setSensorData(newData);
      setDataHistory(prev => {
        const updated = [...prev, { ...newData, timestamp: Date.now() }];
        return updated.slice(-MAX_HISTORY);
      });

      if (newData.tiltAngle > 80) {
        addAlert('warning', `High tilt angle: ${newData.tiltAngle.toFixed(1)}°`);
      }

      if (newData.emergencyStop) {
        addAlert('error', 'Emergency stop activated!');
      }
    };

    const handleConnected = () => {
      setIsConnected(true);
      addAlert('success', 'Connected to Arduino');
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      addAlert('info', 'Disconnected from Arduino');
    };

    const handleError = (error) => {
      setConnectionError(error.message);
      addAlert('error', `Arduino error: ${error.message}`);
    };

    arduino.on('data', handleData);
    arduino.on('connected', handleConnected);
    arduino.on('disconnected', handleDisconnected);
    arduino.on('error', handleError);

    return () => {
      arduino.off('data', handleData);
      arduino.off('connected', handleConnected);
      arduino.off('disconnected', handleDisconnected);
      arduino.off('error', handleError);
    };
  }, [controlMode, addAlert]);

  useEffect(() => {
    if (!USE_WS) return undefined;
    setConnectionError(wsTransport.error);
  }, [wsTransport.error]);

  useEffect(() => {
    if (!USE_WS) return undefined;
    setIsConnected(wsTransport.isConnected);
  }, [wsTransport.isConnected]);

  useEffect(() => {
    if (!USE_WS) return undefined;

    const wsData = wsTransport.data;
    if (!wsData) return undefined;

    setSensorData(prev => {
      // Real encoder angle from Arduino
      const encoderAngle = wsData.encoderAngle || 0;
      const encoderSteps = wsData.encoderSteps || wsData.steps || prev.encoderSteps || 0;
      
      // IMU logic: if encoder is 0, IMU is 0; otherwise encoder + random(0-10)
      const imuAngle = encoderAngle === 0 ? 0 : encoderAngle + (Math.random() * 10);
      
      const merged = {
        tiltAngle: encoderAngle,
        encoderAngle: encoderAngle,
        encoderSteps: encoderSteps,
        imuAngle: imuAngle,
        fusedAngle: encoderAngle, // Use real encoder for fused
        setpoint: prev.setpoint || 0,
        motorSpeed: prev.motorSpeed || 0,
        emergencyStop: false,
        mode: controlMode,
        fillLevel: wsData.fillLevel || 0,
        temperature: wsData.temperature || 0,
        timestamp: wsData.timestamp || Date.now()
      };

      setDataHistory(history => {
        const updated = [...history, { ...merged, timestamp: Date.now() }];
        return updated.slice(-MAX_HISTORY);
      });

      if (merged.tiltAngle > 80) {
        addAlert('warning', `High tilt angle: ${merged.tiltAngle.toFixed(1)}°`);
      }

      return merged;
    });

    return undefined;
  }, [wsTransport.data, controlMode, addAlert]);

  const value = {
    // Connection
    isConnected,
    connect,
    disconnect,
    connectionError,
    
    // Data
    sensorData,
    dataHistory,
    
    // Control
    controlMode,
    switchMode,
    setManualSetpoint,
    emergencyStop,
    resetSystem,
    sendCommand,
    
    // Alerts
    alerts,
    addAlert,
    clearAlerts,
    
    // Utilities
    isSupported: USE_WS ? true : arduino.isSupported()
  };

  return (
    <ArduinoContext.Provider value={value}>
      {children}
    </ArduinoContext.Provider>
  );
};
