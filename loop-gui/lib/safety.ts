// Safety utilities used by the app's ESP context and components.
// Provides basic validation functions and constants referenced by `ESPContext`.

import {
  ESPData,
  RelayNumber,
  RelayState,
  SAFETY_THRESHOLDS,
  RELAY_CONFIGS,
} from '@/types/esp.types';

export type AlertLevel = 'warning' | 'critical';

export interface SafetyAlert {
  level: AlertLevel;
  message: string;
  source?: string;
}

export function getEmergencyShutdownSequence(): RelayNumber[] {
  // Default safe shutdown order: highest-risk relays first
  return [4, 3, 2, 1];
}

export function validateRelayTransition(
  relayNum: RelayNumber,
  newState: boolean,
  currentStates: RelayState,
  emergencyStop: boolean
): { valid: boolean; reason?: string } {
  if (emergencyStop && newState) {
    return { valid: false, reason: 'Cannot enable relays during emergency stop' };
  }

  const cfg = RELAY_CONFIGS[relayNum];
  if (!cfg) return { valid: true };

  // If turning ON, ensure required interlocks are satisfied
  if (newState && cfg.requiresInterlock && cfg.requiresInterlock.length) {
    for (const req of cfg.requiresInterlock) {
      const key = `relay${req}` as keyof RelayState;
      if (!currentStates[key]) {
        return { valid: false, reason: `Requires relay ${req} to be ON` };
      }
    }
  }

  // If turning ON, ensure that any preventsWith relays are OFF
  if (newState && cfg.preventsWith && cfg.preventsWith.length) {
    for (const p of cfg.preventsWith) {
      const key = `relay${p}` as keyof RelayState;
      if (currentStates[key]) {
        return { valid: false, reason: `Cannot enable while relay ${p} is ON` };
      }
    }
  }

  return { valid: true };
}

export function validateSensorData(data: ESPData): SafetyAlert[] {
  const alerts: SafetyAlert[] = [];

  // Temperature (supports both nested and flat formats)
  const temp = (data.object_temp ?? (data.temperature && data.temperature.object_temp)) as
    | number
    | undefined;
  if (typeof temp === 'number') {
    if (temp >= SAFETY_THRESHOLDS.temperature.critical) {
      alerts.push({ level: 'critical', message: `Temperature critical: ${temp}°C`, source: 'temperature' });
    } else if (temp >= SAFETY_THRESHOLDS.temperature.warning) {
      alerts.push({ level: 'warning', message: `Temperature high: ${temp}°C`, source: 'temperature' });
    }
  }

  // Voltage
  if (typeof data.voltage === 'number') {
    if (data.voltage <= SAFETY_THRESHOLDS.voltage.critical_low) {
      alerts.push({ level: 'critical', message: `Voltage critically low: ${data.voltage}V`, source: 'voltage' });
    } else if (data.voltage <= SAFETY_THRESHOLDS.voltage.warning_low) {
      alerts.push({ level: 'warning', message: `Voltage low: ${data.voltage}V`, source: 'voltage' });
    } else if (data.voltage > SAFETY_THRESHOLDS.voltage.warning_high) {
      alerts.push({ level: 'warning', message: `Voltage high: ${data.voltage}V`, source: 'voltage' });
    }
  }

  // Pressure
  if (typeof data.pressure === 'number') {
    if (data.pressure < SAFETY_THRESHOLDS.pressure.min || data.pressure > SAFETY_THRESHOLDS.pressure.max) {
      alerts.push({ level: 'critical', message: `Pressure out of range: ${data.pressure}`, source: 'pressure' });
    } else if (data.pressure <= SAFETY_THRESHOLDS.pressure.warning_low || data.pressure >= SAFETY_THRESHOLDS.pressure.warning_high) {
      alerts.push({ level: 'warning', message: `Pressure warning: ${data.pressure}`, source: 'pressure' });
    }
  }

  // Acceleration (use magnitude if available)
  if (Array.isArray(data.acceleration) && data.acceleration.length >= 3) {
    const [x, y, z] = data.acceleration;
    const mag = Math.sqrt(x * x + y * y + z * z);
    if (mag >= SAFETY_THRESHOLDS.acceleration.critical) {
      alerts.push({ level: 'critical', message: `Acceleration critical: ${mag.toFixed(2)}m/s²`, source: 'acceleration' });
    } else if (mag >= SAFETY_THRESHOLDS.acceleration.warning) {
      alerts.push({ level: 'warning', message: `Acceleration high: ${mag.toFixed(2)}m/s²`, source: 'acceleration' });
    }
  }

  // Gap height
  if (typeof data.gap_height === 'number') {
    if (data.gap_height <= SAFETY_THRESHOLDS.gap_height.critical) {
      alerts.push({ level: 'critical', message: `Gap height critical: ${data.gap_height}mm`, source: 'gap_height' });
    } else if (data.gap_height <= SAFETY_THRESHOLDS.gap_height.warning) {
      alerts.push({ level: 'warning', message: `Gap height low: ${data.gap_height}mm`, source: 'gap_height' });
    }
  }

  // Slave statuses
  if (data.slave_status) {
    for (const [slave, status] of Object.entries(data.slave_status)) {
      if (status !== 'online') {
        alerts.push({ level: 'warning', message: `Sensor ${slave} offline`, source: 'slave_status' });
      }
    }
  }

  return alerts;
}

export default {};