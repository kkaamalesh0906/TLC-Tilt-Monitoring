/**
 * Arduino Web Serial Communication Service
 * Handles bidirectional communication with Arduino via Web Serial API
 */

class ArduinoSerial {
  constructor() {
    this.port = null;
    this.reader = null;
    this.writer = null;
    this.isConnected = false;
    this.listeners = new Map();
    this.buffer = '';
  }

  /**
   * Check if Web Serial API is supported
   */
  isSupported() {
    return 'serial' in navigator;
  }

  /**
   * Connect to Arduino
   */
  async connect(baudRate = 115200) {
    if (!this.isSupported()) {
      throw new Error('Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera.');
    }

    try {
      // Request port from user
      this.port = await navigator.serial.requestPort();
      
      // Open port with specified baud rate
      await this.port.open({ 
        baudRate,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
        bufferSize: 4096
      });

      this.isConnected = true;
      
      // Start reading
      this.startReading();
      
      // Get writer for sending data
      this.writer = this.port.writable.getWriter();
      
      this.emit('connected', { baudRate });
      
      return true;
    } catch (error) {
      this.isConnected = false;
      throw new Error(`Failed to connect: ${error.message}`);
    }
  }

  /**
   * Disconnect from Arduino
   */
  async disconnect() {
    try {
      if (this.reader) {
        await this.reader.cancel();
        this.reader.releaseLock();
        this.reader = null;
      }

      if (this.writer) {
        await this.writer.close();
        this.writer.releaseLock();
        this.writer = null;
      }

      if (this.port) {
        await this.port.close();
        this.port = null;
      }

      this.isConnected = false;
      this.emit('disconnected');
    } catch (error) {
      console.error('Error disconnecting:', error);
      throw error;
    }
  }

  /**
   * Start reading data from Arduino
   */
  async startReading() {
    if (!this.port || !this.port.readable) {
      throw new Error('Port is not readable');
    }

    try {
      this.reader = this.port.readable.getReader();
      
      while (true) {
        const { value, done } = await this.reader.read();
        
        if (done) {
          break;
        }

        if (value) {
          // Decode bytes to text
          const text = new TextDecoder().decode(value);
          this.buffer += text;

          // Process complete lines (JSON objects)
          this.processBuffer();
        }
      }
    } catch (error) {
      if (error.message.includes('cancel')) {
        // Reader was cancelled, this is expected on disconnect
        return;
      }
      console.error('Reading error:', error);
      this.emit('error', error);
    } finally {
      if (this.reader) {
        this.reader.releaseLock();
      }
    }
  }

  /**
   * Process incoming data buffer
   */
  processBuffer() {
    const lines = this.buffer.split('\n');
    
    // Keep last incomplete line in buffer
    this.buffer = lines.pop() || '';

    // Process complete lines
    lines.forEach(line => {
      line = line.trim();
      if (!line) return;

      try {
        // Try to parse as JSON
        const data = JSON.parse(line);
        this.emit('data', data);
      } catch (error) {
        // If not JSON, emit as raw text
        this.emit('raw', line);
      }
    });
  }

  /**
   * Send data to Arduino
   */
  async send(data) {
    if (!this.isConnected || !this.writer) {
      throw new Error('Not connected to Arduino');
    }

    try {
      let message;
      
      if (typeof data === 'string') {
        message = data;
      } else if (typeof data === 'object') {
        message = JSON.stringify(data);
      } else {
        message = String(data);
      }

      // Add newline if not present
      if (!message.endsWith('\n')) {
        message += '\n';
      }

      // Encode and send
      const encoder = new TextEncoder();
      await this.writer.write(encoder.encode(message));
      
      this.emit('sent', data);
      
      return true;
    } catch (error) {
      console.error('Send error:', error);
      throw new Error(`Failed to send data: ${error.message}`);
    }
  }

  /**
   * Send command to Arduino
   */
  async sendCommand(command, params = {}) {
    const payload = {
      command,
      ...params,
      timestamp: Date.now()
    };
    
    return this.send(payload);
  }

  /**
   * Event listener management
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;
    
    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);
    
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  emit(event, data) {
    if (!this.listeners.has(event)) return;
    
    this.listeners.get(event).forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in ${event} listener:`, error);
      }
    });
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      isConnected: this.isConnected,
      isSupported: this.isSupported(),
      port: this.port ? {
        readable: !!this.port.readable,
        writable: !!this.port.writable
      } : null
    };
  }
}

// Create singleton instance
const arduino = new ArduinoSerial();

export default arduino;
