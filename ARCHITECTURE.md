# 🏗️ System Architecture

## Overview

The TLC Tilt Guardian Dashboard uses a **direct browser-to-Arduino** architecture, eliminating the need for a backend server. Communication happens via the Web Serial API.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         WEB BROWSER (Chrome/Edge/Opera)              │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     REACT APPLICATION                        │   │
│  │                                                               │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │   │
│  │  │Dashboard │  │ Digital  │  │ Control  │  │ Settings │   │   │
│  │  │   Page   │  │   Twin   │  │  Panel   │  │   Page   │   │   │
│  │  └─────┬────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │   │
│  │        │            │             │             │          │   │
│  │        └────────────┴─────────────┴─────────────┘          │   │
│  │                          │                                  │   │
│  │                ┌─────────▼─────────┐                       │   │
│  │                │ Arduino Context   │                       │   │
│  │                │ (State Manager)   │                       │   │
│  │                └─────────┬─────────┘                       │   │
│  │                          │                                  │   │
│  │                ┌─────────▼─────────┐                       │   │
│  │                │ Arduino Serial     │                       │   │
│  │                │ Service            │                       │   │
│  │                └─────────┬─────────┘                       │   │
│  └──────────────────────────┼─────────────────────────────────┘   │
│                              │                                      │
│                    ┌─────────▼─────────┐                           │
│                    │  Web Serial API   │                           │
│                    │  (Browser Native) │                           │
│                    └─────────┬─────────┘                           │
└──────────────────────────────┼─────────────────────────────────────┘
                               │ USB
                               │ (115200 baud, JSON protocol)
                               │
┌──────────────────────────────▼─────────────────────────────────────┐
│                          ARDUINO HARDWARE                           │
│                                                                      │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐  │
│  │  MPU6050   │  │  Encoder   │  │ DC Motor   │  │  E-Stop    │  │
│  │   (IMU)    │  │  (Rotary)  │  │  + Driver  │  │  Button    │  │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  │
│        │               │               │               │          │
│        └───────────────┴───────────────┴───────────────┘          │
│                              │                                      │
│                    ┌─────────▼─────────┐                           │
│                    │  Arduino Sketch   │                           │
│                    │  - Sensor Reading │                           │
│                    │  - PID Control    │                           │
│                    │  - JSON Output    │                           │
│                    │  - Command Parser │                           │
│                    └───────────────────┘                           │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Sensor Data (Arduino → Browser)

```
Arduino Sensors → Read → Sensor Fusion → JSON Encode → Serial TX
                                                            │
                                                            ↓
                                      USB Cable (115200 baud)
                                                            │
                                                            ↓
Web Serial API ← Browser ← Parse JSON ← Buffer ← Serial RX
       │
       ↓
Arduino Context (State)
       │
       ├─→ Dashboard (Charts & Stats)
       ├─→ Digital Twin (Visualization)
       ├─→ Control Panel (Status)
       └─→ Settings (Display)
```

**Update Rate**: 20 Hz (every 50ms)

### Control Commands (Browser → Arduino)

```
User Action → UI Component → Arduino Context → Command Builder
                                                      │
                                                      ↓
                                              JSON Encode
                                                      │
                                                      ↓
                                         Arduino Serial Service
                                                      │
                                                      ↓
                                            Web Serial API
                                                      │
                                                      ↓
                                      USB Cable (115200 baud)
                                                      │
                                                      ↓
Arduino Serial RX → Parse JSON → Command Handler → Execute
```

**Examples**: SET_ANGLE, SET_MODE, EMERGENCY_STOP, RESET

## Component Architecture

### Frontend Layers

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Pages     │  │  Components │  │   Layout    │    │
│  │ (4 routes)  │  │   (Reusable)│  │(Nav+Header) │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                      LOGIC LAYER                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Context   │  │   Services  │  │   Utils     │    │
│  │(State Mgmt) │  │(Serial API) │  │  (Helpers)  │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                      DATA LAYER                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Config    │  │  Constants  │  │LocalStorage │    │
│  │ (Settings)  │  │  (Defaults) │  │ (Persist)   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### State Management Flow

```
┌──────────────────────────────────────────────────────────┐
│                   Arduino Context                         │
│                                                            │
│  State:                                                    │
│  ├─ isConnected: boolean                                  │
│  ├─ sensorData: {...}                                     │
│  ├─ dataHistory: [...]                                    │
│  ├─ controlMode: 'manual' | 'auto'                        │
│  ├─ alerts: [...]                                         │
│  └─ connectionError: string | null                        │
│                                                            │
│  Actions:                                                  │
│  ├─ connect()                                             │
│  ├─ disconnect()                                          │
│  ├─ sendCommand(cmd, params)                              │
│  ├─ setManualSetpoint(angle)                              │
│  ├─ emergencyStop()                                       │
│  ├─ resetSystem()                                         │
│  ├─ switchMode(mode)                                      │
│  └─ addAlert(type, message)                               │
│                                                            │
│  Listeners:                                                │
│  ├─ data: (data) => update state                          │
│  ├─ connected: () => set connected                        │
│  ├─ disconnected: () => set disconnected                  │
│  └─ error: (err) => handle error                          │
└──────────────────────────────────────────────────────────┘
```

## Communication Protocol

### Message Format

**Arduino → Browser** (Sensor Data):
```json
{
  "tilt_angle": 45.2,
  "encoder_angle": 45.0,
  "imu_angle": 45.5,
  "fused_angle": 45.2,
  "setpoint": 45.0,
  "motor_speed": 75,
  "emergency_stop": false,
  "mode": "manual",
  "timestamp": 1702345678
}
```

**Browser → Arduino** (Commands):
```json
{
  "command": "SET_ANGLE",
  "angle": 45,
  "timestamp": 1702345678901
}
```

### Protocol Details

| Aspect | Specification |
|--------|--------------|
| **Baud Rate** | 115200 |
| **Data Bits** | 8 |
| **Stop Bits** | 1 |
| **Parity** | None |
| **Flow Control** | None |
| **Format** | JSON with newline delimiter |
| **Encoding** | UTF-8 |
| **Update Rate** | 20 Hz (Arduino sends every 50ms) |

## Security Model

```
┌─────────────────────────────────────────────────────────┐
│                     Security Layers                      │
│                                                           │
│  1. Browser Security                                     │
│     └─ Web Serial API requires user permission          │
│                                                           │
│  2. HTTPS Requirement                                    │
│     └─ Localhost exempt (dev) / HTTPS required (prod)   │
│                                                           │
│  3. Input Validation                                     │
│     ├─ Angle: 0-85° enforced                            │
│     ├─ Speed: 0-100% limited                            │
│     └─ Commands: Whitelist only                         │
│                                                           │
│  4. Safety Mechanisms                                    │
│     ├─ Software angle limits                            │
│     ├─ Emergency stop                                   │
│     ├─ Connection monitoring                            │
│     └─ Alert system                                     │
│                                                           │
│  5. Error Handling                                       │
│     ├─ Graceful disconnection                           │
│     ├─ Invalid data ignored                             │
│     ├─ Timeout protection                               │
│     └─ State recovery                                   │
└─────────────────────────────────────────────────────────┘
```

## Technology Stack Layers

```
┌─────────────────────────────────────────────────────────┐
│                      UI LAYER                            │
│  React 18 + Tailwind CSS + Lucide Icons                │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                   ROUTING LAYER                          │
│              React Router DOM v6                         │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                   STATE LAYER                            │
│        React Context + Hooks (Zustand pattern)          │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│              VISUALIZATION LAYER                         │
│     Recharts (Charts) + Canvas API (Digital Twin)       │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│             COMMUNICATION LAYER                          │
│              Web Serial API (Browser Native)            │
└─────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────┐
│                   BUILD LAYER                            │
│         Vite (Build Tool) + PostCSS + ESLint            │
└─────────────────────────────────────────────────────────┘
```

## Deployment Architecture

### Development
```
Developer Machine
└─ npm run dev
   └─ Vite Dev Server (localhost:3000)
      └─ Hot Module Replacement
         └─ Web Serial API → Arduino
```

### Production
```
Static Host (Netlify/Vercel/GitHub Pages)
└─ HTTPS (Required)
   └─ Static Files (HTML/CSS/JS)
      └─ Browser loads app
         └─ Web Serial API → Arduino
```

**Key Point**: No backend server needed! Direct browser-to-Arduino communication.

## Performance Optimization

```
┌─────────────────────────────────────────────────────────┐
│                  Build Optimizations                     │
│                                                           │
│  ✓ Code Splitting (Vite automatic)                      │
│  ✓ Tree Shaking (Remove unused code)                    │
│  ✓ Minification (Terser)                                │
│  ✓ CSS Purging (Tailwind)                               │
│  ✓ Asset Optimization (Images, fonts)                   │
│  ✓ Lazy Loading (Route-based)                           │
└─────────────────────────────────────────────────────────┘
```

## Scalability Considerations

### Current Capacity
- **Simultaneous Connections**: 1 (serial port limitation)
- **Data Throughput**: 20 Hz (can handle more)
- **UI Performance**: 60 FPS target
- **Memory Usage**: ~50MB typical

### Future Scaling Options
1. **Multi-Device**: Add WebSocket server for multiple dashboards
2. **Data Logging**: Add database for historical data
3. **Cloud Sync**: Add cloud service for remote monitoring
4. **Mobile App**: React Native version for mobile devices

---

**Architecture designed for simplicity, reliability, and real-time performance! 🚀**
