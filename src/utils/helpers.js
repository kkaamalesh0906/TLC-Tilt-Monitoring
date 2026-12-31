import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format angle value with degree symbol
 */
export function formatAngle(angle) {
  return `${angle.toFixed(1)}°`;
}

/**
 * Calculate percentage between min and max
 */
export function calculatePercentage(value, min, max) {
  return ((value - min) / (max - min)) * 100;
}

/**
 * Clamp value between min and max
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Check if angle is within safe limits
 */
export function isAngleSafe(angle, maxLimit = 85, warningThreshold = 80) {
  if (angle > maxLimit) return { safe: false, level: 'danger', message: 'Angle exceeds maximum limit' };
  if (angle > warningThreshold) return { safe: true, level: 'warning', message: 'Approaching maximum limit' };
  return { safe: true, level: 'normal', message: 'Angle within safe range' };
}

/**
 * Format timestamp to readable time
 */
export function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString();
}

/**
 * Calculate error between setpoint and actual
 */
export function calculateError(setpoint, actual) {
  return Math.abs(setpoint - actual);
}

/**
 * Determine motor direction from speed
 */
export function getMotorDirection(speed) {
  if (speed > 0) return 'Forward (Tilting)';
  if (speed < 0) return 'Reverse (Returning)';
  return 'Stopped';
}

/**
 * Get status badge class based on connection
 */
export function getConnectionBadge(isConnected) {
  return isConnected 
    ? { className: 'badge-success', text: 'Connected' }
    : { className: 'badge-danger', text: 'Disconnected' };
}

/**
 * Get alert priority level
 */
export function getAlertPriority(type) {
  const priorities = {
    error: 4,
    warning: 3,
    info: 2,
    success: 1
  };
  return priorities[type] || 0;
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function
 */
export function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Download data as JSON file
 */
export function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Download data as CSV file
 */
export function downloadCSV(data, filename) {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(field => row[field]).join(','))
  ].join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate unique ID
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Local storage helpers
 */
export const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  },
  
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error writing to localStorage:', error);
      return false;
    }
  },
  
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  },
  
  clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }
};
