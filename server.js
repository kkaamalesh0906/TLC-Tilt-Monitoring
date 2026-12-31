import { WebSocketServer } from 'ws';
import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';

const WS_PORT = Number(process.env.WS_PORT || 8080);
const SERIAL_PORT = process.env.SERIAL_PORT || 'COM3';
const SERIAL_BAUD = Number(process.env.SERIAL_BAUD || '9600');

const wss = new WebSocketServer({ port: WS_PORT });
const port = new SerialPort({ path: SERIAL_PORT, baudRate: SERIAL_BAUD });
const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);

  ws.on('message', (message) => {
    const payload = message.toString();
    port.write(`${payload}\n`);
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

parser.on('data', (raw) => {
  const parsed = parseArduinoData(raw);
  console.log(`[Arduino] Raw: "${raw.toString().trim()}" -> Parsed:`, parsed);
  const serialized = JSON.stringify(parsed);

  clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(serialized);
    }
  });
});

port.on('open', () => {
  console.log(`Serial connected on ${SERIAL_PORT} @ ${SERIAL_BAUD}`);
});

port.on('error', (err) => {
  console.error('Serial error:', err.message);
});

function parseArduinoData(raw) {
  const data = raw.toString().trim();
  
  // Try new format first: "IMU:X,ENC:Y,TEMP:Z,FILL:W"
  const imuMatch = data.match(/IMU:([-\d.]+)/);
  const encMatch = data.match(/ENC:([-\d.]+)/);
  const stepsMatchNew = data.match(/STEPS:\s*(\d+)/);
  
  if (imuMatch && encMatch) {
    return {
      imuAngle: parseFloat(imuMatch[1]) || 0,
      encoderAngle: parseFloat(encMatch[1]) || 0,
      encoderSteps: stepsMatchNew ? parseInt(stepsMatchNew[1], 10) : 0,
      temperature: parseFloat(data.match(/TEMP:([-\d.]+)/)?.[1] || 0),
      fillLevel: parseFloat(data.match(/FILL:([-\d.]+)/)?.[1] || 0),
      timestamp: Date.now()
    };
  }
  
  // Fallback to old format: "Steps: X | Angle: Y.Z deg"
  const angleMatch = data.match(/Angle:\s*([-\d.]+)/);
  const stepsMatch = data.match(/Steps:\s*(\d+)/);
  const countsMatch = data.match(/Counts:\s*(\d+)/);
  const angle = angleMatch ? parseFloat(angleMatch[1]) : 0;
  const steps = stepsMatch ? parseInt(stepsMatch[1], 10) : (countsMatch ? parseInt(countsMatch[1], 10) : 0);

  return {
    encoderAngle: angle,
    imuAngle: angle,
    encoderSteps: steps,
    temperature: 0,
    fillLevel: 0,
    timestamp: Date.now()
  };
}

console.log(`WebSocket server listening on ws://localhost:${WS_PORT}`);
