/**
 * Arduino Communication Configuration
 */
export const ARDUINO_CONFIG = {
  baudRate: 115200,
  dataBits: 8,
  stopBits: 1,
  parity: 'none',
  bufferSize: 4096,
  flowControl: 'none'
};

/**
 * Safety Limits Configuration
 */
export const SAFETY_LIMITS = {
  maxTiltAngle: 85,
  minTiltAngle: 0,
  warningThreshold: 80,
  criticalThreshold: 83,
  maxMotorSpeed: 100,
  emergencyStopDelay: 0 // immediate
};

/**
 * Sensor Fusion Weights
 */
export const SENSOR_WEIGHTS = {
  encoder: 0.7,
  imu: 0.2,
  thermal: 0.1
};

/**
 * Update Rates (Hz)
 */
export const UPDATE_RATES = {
  arduinoSensor: 20,    // 20 Hz sensor data
  dashboard: 10,         // 10 Hz UI updates
  charts: 5,            // 5 Hz chart updates
  digitalTwin: 30       // 30 Hz animation
};

/**
 * Chart Configuration
 */
export const CHART_CONFIG = {
  maxHistoryLength: 100,
  displayPoints: 50,
  colors: {
    tiltAngle: '#3b82f6',
    setpoint: '#10b981',
    encoder: '#8b5cf6',
    imu: '#f59e0b',
    motorSpeed: '#ef4444'
  },
  strokeWidth: 2,
  animationDuration: 300
};

/**
 * Alert Configuration
 */
export const ALERT_CONFIG = {
  maxAlerts: 50,
  displayAlerts: 10,
  autoHideSuccess: true,
  autoHideDelay: 5000,
  soundEnabled: false
};

/**
 * Control Modes
 */
export const CONTROL_MODES = {
  MANUAL: 'manual',
  AUTO: 'auto'
};

/**
 * System States
 */
export const SYSTEM_STATES = {
  IDLE: 'idle',
  RUNNING: 'running',
  EMERGENCY_STOP: 'emergency_stop',
  ERROR: 'error',
  DISCONNECTED: 'disconnected'
};

/**
 * Command Types
 */
export const COMMANDS = {
  SET_ANGLE: 'SET_ANGLE',
  SET_MODE: 'SET_MODE',
  EMERGENCY_STOP: 'EMERGENCY_STOP',
  RESET: 'RESET',
  CALIBRATE: 'CALIBRATE',
  GET_STATUS: 'GET_STATUS'
};

/**
 * Default Setpoints
 */
export const ANGLE_PRESETS = [
  { label: 'Home (0°)', value: 0, description: 'Vertical position' },
  { label: 'Low (30°)', value: 30, description: 'Low tilt angle' },
  { label: 'Medium (45°)', value: 45, description: 'Medium tilt angle' },
  { label: 'High (60°)', value: 60, description: 'High tilt angle' },
  { label: 'Max (75°)', value: 75, description: 'Maximum safe angle' }
];

/**
 * Digital Twin Configuration
 */
export const DIGITAL_TWIN_CONFIG = {
  canvas: {
    width: 800,
    height: 600
  },
  tlc: {
    length: 200,
    width: 60,
    pivotRadius: 15,
    fillLevel: 0.7 // 70% filled
  },
  colors: {
    background: '#f9fafb',
    ground: '#374151',
    grid: '#e5e7eb',
    tlcBody: ['#ef4444', '#dc2626', '#b91c1c'], // Gradient
    liquid: ['#fbbf24', '#f59e0b'], // Gradient
    pivot: '#1f2937',
    ladle: '#6b7280',
    angleIndicator: '#3b82f6',
    setpointIndicator: '#10b981'
  }
};

/**
 * API Endpoints (if using backend in future)
 */
export const API_ENDPOINTS = {
  baseURL: 'http://localhost:5000/api',
  arduino: '/arduino',
  data: '/data',
  control: '/control',
  settings: '/settings'
};

/**
 * LocalStorage Keys
 */
export const STORAGE_KEYS = {
  config: 'tlc_config',
  history: 'tlc_history',
  alerts: 'tlc_alerts',
  calibration: 'tlc_calibration'
};

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  BROWSER_NOT_SUPPORTED: 'Your browser does not support Web Serial API. Please use Chrome, Edge, or Opera.',
  CONNECTION_FAILED: 'Failed to connect to Arduino. Please check the connection and try again.',
  DISCONNECTED: 'Arduino connection lost. Please reconnect.',
  INVALID_ANGLE: 'Invalid angle value. Must be between 0° and 85°.',
  EMERGENCY_STOP_ACTIVE: 'Emergency stop is active. Please reset the system.',
  COMMAND_FAILED: 'Command failed to send. Please check connection.'
};

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  CONNECTED: 'Successfully connected to Arduino',
  DISCONNECTED: 'Disconnected from Arduino',
  COMMAND_SENT: 'Command sent successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
  SYSTEM_RESET: 'System reset successfully'
};

/**
 * Validation Rules
 */
export const VALIDATION = {
  angle: {
    min: 0,
    max: 85,
    step: 0.1
  },
  motorSpeed: {
    min: 0,
    max: 100,
    step: 1
  },
  baudRate: {
    values: [9600, 19200, 38400, 57600, 115200]
  }
};

export default {
  ARDUINO_CONFIG,
  SAFETY_LIMITS,
  SENSOR_WEIGHTS,
  UPDATE_RATES,
  CHART_CONFIG,
  ALERT_CONFIG,
  CONTROL_MODES,
  SYSTEM_STATES,
  COMMANDS,
  ANGLE_PRESETS,
  DIGITAL_TWIN_CONFIG,
  API_ENDPOINTS,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION
};
