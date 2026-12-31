#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

// ======================
// MPU6050
// ======================
Adafruit_MPU6050 mpu;

// ======================
// MOTOR PINS (L298N)
// ======================
int In1 = 7;
int In2 = 8;
int ENA = 5;
int SPEED = 80;

// ======================
// ENCODER PINS (E38SG5-400B-G24N)
// ======================
volatile long counter = 0;
long lastValue = 0;

const int pinA = 2;   // Interrupt 0
const int pinB = 3;   // Interrupt 1

// PPR SETTINGS
const int PPR = 400;          // Encoder counts per revolution
const int QUADRATURE = 4;     // X4 mode
const int CPR = PPR * QUADRATURE;   // 1600 counts per revolution

// ======================
// SETUP
// ======================
void setup() {
  Serial.begin(115200);  // Match dashboard baud rate

  // ----------------------
  // MPU6050 setup
  // ----------------------
  Serial.println("Finding MPU6050 chip...");
  if (!mpu.begin()) {
    Serial.println("Failed to find MPU6050 chip");
    while (1) delay(1000);
  }
  Serial.println("MPU6050 Found!");
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  // ----------------------
  // Motor setup
  // ----------------------
  pinMode(In1, OUTPUT);
  pinMode(In2, OUTPUT);
  pinMode(ENA, OUTPUT);
  digitalWrite(In1, HIGH);
  digitalWrite(In2, LOW);
  analogWrite(ENA, SPEED);

  // ----------------------
  // Encoder setup
  // ----------------------
  pinMode(pinA, INPUT_PULLUP);
  pinMode(pinB, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(pinA), isrA, RISING);
  attachInterrupt(digitalPinToInterrupt(pinB), isrB, RISING);
}


// ======================
// LOOP
// ======================
void loop() {
  // ----------------------
  // Read IMU
  // ----------------------
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);

  float accX = a.acceleration.x;
  float accY = a.acceleration.y;
  float accZ = a.acceleration.z;

  float pitch = atan(-accX / sqrt(accY * accY + accZ * accZ)) * 57.2958;
  float roll  = atan(accY / sqrt(accX * accX + accZ * accZ)) * 57.2958;

  // ----------------------
  // Read Encoder
  // ----------------------
  float encoderDegrees = (counter % CPR) * (360.0 / CPR);

  // ----------------------
  // Send Data in Dashboard Format
  // Format: IMU:pitch,ENC:encoder,TEMP:temp,FILL:fill
  // ----------------------
  static unsigned long lastSendTime = 0;
  if (millis() - lastSendTime > 100) {  // Send every 100ms
    Serial.print("IMU:");
    Serial.print(pitch, 2);
    Serial.print(",ENC:");
    Serial.print(encoderDegrees, 2);
    Serial.print(",TEMP:");
    Serial.print((int)temp.temperature);
    Serial.print(",FILL:0");
    Serial.println();

    lastSendTime = millis();
  }

  delay(50);  // adjust as needed
}

// ======================
// INTERRUPT SERVICE ROUTINES
// ======================
void isrA() {
  if (digitalRead(pinB) == LOW)
    counter++;
  else
    counter--;
}

void isrB() {
  if (digitalRead(pinA) == LOW)
    counter--;
  else
    counter++;
}
