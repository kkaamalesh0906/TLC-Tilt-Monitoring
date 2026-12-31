# Arduino Firmware Guide for Dashboard Integration

This guide explains how to configure your Arduino to work with the TLC Tilt Guardian Dashboard.

## Required Arduino Code Structure

### 1. Serial Communication Setup

```cpp
void setup() {
  // Initialize serial communication at 115200 baud
  Serial.begin(115200);
  while (!Serial) {
    ; // Wait for serial port to connect
  }
  
  // Initialize sensors (MPU6050, Encoder, etc.)
  initSensors();
}
```

### 2. Data Output Format (JSON)

The dashboard expects JSON data in this format:

```cpp
void sendSensorData() {
  // Create JSON object
  StaticJsonDocument<200> doc;
  
  // Add sensor data
  doc["tilt_angle"] = fusedAngle;
  doc["encoder_angle"] = encoderAngle;
  doc["imu_angle"] = imuAngle;
  doc["fused_angle"] = fusedAngle;
  doc["setpoint"] = currentSetpoint;
  doc["motor_speed"] = motorSpeed;
  doc["emergency_stop"] = emergencyStopActive;
  doc["mode"] = controlMode; // "manual" or "auto"
  doc["timestamp"] = millis();
  
  // Send JSON to serial
  serializeJson(doc, Serial);
  Serial.println(); // Important: newline delimiter
}
```

### 3. Command Reception

The Arduino should listen for commands from the dashboard:

```cpp
void loop() {
  // Read sensors
  readSensors();
  
  // Send data to dashboard
  sendSensorData();
  
  // Check for incoming commands
  if (Serial.available() > 0) {
    String jsonString = Serial.readStringUntil('\n');
    handleCommand(jsonString);
  }
  
  // Control loop
  updateControl();
  
  delay(50); // 20 Hz update rate
}

void handleCommand(String jsonString) {
  StaticJsonDocument<200> doc;
  DeserializationError error = deserializeJson(doc, jsonString);
  
  if (error) {
    Serial.println("{\"error\":\"Invalid JSON\"}");
    return;
  }
  
  String command = doc["command"];
  
  if (command == "SET_ANGLE") {
    float angle = doc["angle"];
    setTargetAngle(angle);
  }
  else if (command == "SET_MODE") {
    String mode = doc["mode"];
    setControlMode(mode);
  }
  else if (command == "EMERGENCY_STOP") {
    triggerEmergencyStop();
  }
  else if (command == "RESET") {
    resetSystem();
  }
}
```

## Required Arduino Libraries

Add to your Arduino sketch:

```cpp
#include <ArduinoJson.h>  // Version 6.x
#include <Wire.h>         // For I2C (MPU6050)
#include <MPU6050.h>      // Or your IMU library
```

Install via Arduino Library Manager:
1. Open Arduino IDE
2. Tools → Manage Libraries
3. Search and install:
   - ArduinoJson by Benoit Blanchon
   - MPU6050 by Electronic Cats (or your IMU library)

## Complete Example Sketch

```cpp
#include <ArduinoJson.h>
#include <Wire.h>
#include <MPU6050.h>

// Pin definitions
#define ENCODER_PIN_A 2
#define ENCODER_PIN_B 3
#define MOTOR_PWM 9
#define MOTOR_DIR 8
#define E_STOP_PIN 7

// Global variables
MPU6050 mpu;
volatile long encoderPosition = 0;
float fusedAngle = 0;
float currentSetpoint = 0;
int motorSpeed = 0;
bool emergencyStopActive = false;
String controlMode = "manual";

void setup() {
  Serial.begin(115200);
  
  // Initialize IMU
  Wire.begin();
  mpu.initialize();
  
  // Initialize encoder
  pinMode(ENCODER_PIN_A, INPUT_PULLUP);
  pinMode(ENCODER_PIN_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENCODER_PIN_A), encoderISR, CHANGE);
  
  // Initialize motor
  pinMode(MOTOR_PWM, OUTPUT);
  pinMode(MOTOR_DIR, OUTPUT);
  
  // Initialize emergency stop
  pinMode(E_STOP_PIN, INPUT_PULLUP);
}

void loop() {
  // Read sensors
  fusedAngle = readSensors();
  
  // Check emergency stop
  if (digitalRead(E_STOP_PIN) == LOW) {
    triggerEmergencyStop();
  }
  
  // Send data to dashboard (20 Hz)
  static unsigned long lastSend = 0;
  if (millis() - lastSend >= 50) {
    sendSensorData();
    lastSend = millis();
  }
  
  // Check for commands
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\n');
    handleCommand(cmd);
  }
  
  // Update motor control
  if (!emergencyStopActive) {
    updateMotorControl();
  }
}

void sendSensorData() {
  StaticJsonDocument<256> doc;
  
  doc["tilt_angle"] = fusedAngle;
  doc["encoder_angle"] = encoderPosition * 0.35; // Adjust for your encoder
  doc["imu_angle"] = getIMUAngle();
  doc["fused_angle"] = fusedAngle;
  doc["setpoint"] = currentSetpoint;
  doc["motor_speed"] = motorSpeed;
  doc["emergency_stop"] = emergencyStopActive;
  doc["mode"] = controlMode;
  doc["timestamp"] = millis();
  
  serializeJson(doc, Serial);
  Serial.println();
}

void handleCommand(String jsonString) {
  StaticJsonDocument<200> doc;
  
  if (deserializeJson(doc, jsonString) != DeserializationError::Ok) {
    return;
  }
  
  String command = doc["command"];
  
  if (command == "SET_ANGLE") {
    currentSetpoint = doc["angle"];
  }
  else if (command == "SET_MODE") {
    controlMode = doc["mode"].as<String>();
  }
  else if (command == "EMERGENCY_STOP") {
    triggerEmergencyStop();
  }
  else if (command == "RESET") {
    resetSystem();
  }
}

float readSensors() {
  // Read encoder
  float encoderAngle = encoderPosition * 0.35;
  
  // Read IMU
  float imuAngle = getIMUAngle();
  
  // Sensor fusion (weighted average)
  return encoderAngle * 0.7 + imuAngle * 0.3;
}

float getIMUAngle() {
  int16_t ax, ay, az;
  mpu.getAcceleration(&ax, &ay, &az);
  return atan2(ay, az) * 180.0 / PI;
}

void updateMotorControl() {
  // Simple PID control
  float error = currentSetpoint - fusedAngle;
  motorSpeed = constrain(error * 5, -255, 255); // Simple P controller
  
  // Set motor
  digitalWrite(MOTOR_DIR, motorSpeed > 0 ? HIGH : LOW);
  analogWrite(MOTOR_PWM, abs(motorSpeed));
}

void triggerEmergencyStop() {
  emergencyStopActive = true;
  motorSpeed = 0;
  analogWrite(MOTOR_PWM, 0);
}

void resetSystem() {
  emergencyStopActive = false;
  currentSetpoint = 0;
  motorSpeed = 0;
}

void encoderISR() {
  if (digitalRead(ENCODER_PIN_A) == digitalRead(ENCODER_PIN_B)) {
    encoderPosition++;
  } else {
    encoderPosition--;
  }
}
```

## Testing Arduino Connection

1. **Upload sketch to Arduino**
2. **Open Serial Monitor** (115200 baud)
3. **Verify JSON output** appears every 50ms
4. **Test command input**:
   ```json
   {"command":"SET_ANGLE","angle":45}
   ```
5. **Close Serial Monitor** before connecting dashboard

## Important Notes

⚠️ **Close Arduino IDE Serial Monitor before connecting to dashboard**
- Only one application can use the serial port at a time
- Dashboard and Serial Monitor cannot run simultaneously

✅ **Verify baud rate matches** (115200)
- Arduino sketch: `Serial.begin(115200)`
- Dashboard settings: 115200 baud

✅ **Always include newline** after JSON output
- `Serial.println()` adds newline automatically
- Dashboard uses newline as message delimiter

## Troubleshooting

### Dashboard shows "No data received"
1. Check baud rate matches (115200)
2. Verify Arduino is sending data (use Serial Monitor first)
3. Close Serial Monitor before connecting dashboard
4. Check JSON format is correct

### Commands not working
1. Verify command format matches expected structure
2. Check command handler is implemented
3. Add debug output in `handleCommand()`
4. Verify Serial.available() is being checked

### Connection drops
1. Check USB cable quality
2. Verify power supply is stable
3. Add delay in loop if needed
4. Check for buffer overruns

## Data Rate Recommendations

- **Sensor data**: 20 Hz (every 50ms) ✅
- **Command response**: Immediate
- **Don't exceed**: 100 Hz (too fast for browser)
- **Minimum**: 1 Hz (too slow for control)

## Next Steps

1. Upload the example sketch to Arduino
2. Test in Serial Monitor
3. Close Serial Monitor
4. Connect from dashboard
5. Verify real-time data updates

---

**Your Arduino is ready for dashboard integration! 🎯**
