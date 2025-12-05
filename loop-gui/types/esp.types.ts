// Placeholder file for ESP types.
// Intentionally left without implementation per user request.
// =============================================================================
// ESP32 POD MONITOR - COMPLETE TYPE DEFINITIONS
// =============================================================================

// -----------------------------------------------------------------------------
// SLAVE ESP IDENTIFICATION
// -----------------------------------------------------------------------------

export type SlaveID = 'slave_mlx' | 'slave_lidar' | 'slave_imu';

export interface SlaveInfo {
  id: SlaveID;
  name: string;
  i2c_address: string;
  sensors: string[];
  status: 'online' | 'offline' | 'error';
  lastUpdate?: string;
}

// -----------------------------------------------------------------------------
// RELAY TYPES
// -----------------------------------------------------------------------------

export interface RelayState {
  relay1: boolean; // Contactor
  relay2: boolean; // Pneumatic Brake
  relay3: boolean; // Inverter
  relay4: boolean; // Launchpad
}

export type RelayNumber = 1 | 2 | 3 | 4;

export interface RelayConfig {
  id: RelayNumber;
  name: string;
  label: string;
  description: string;
  icon: string;
  requiresInterlock?: RelayNumber[]; // Must be ON before this can turn ON
  preventsWith?: RelayNumber[]; // Must be OFF before this can turn ON
  color: string;
}

// Relay configurations
export const RELAY_CONFIGS: Record<RelayNumber, RelayConfig> = {
  1: {
    id: 1,
    name: 'relay1',
    label: 'Contactor',
    description: 'Main power contactor',
    icon: '⚡',
    color: 'blue',
  },
  2: {
    id: 2,
    name: 'relay2',
    label: 'Pneumatic Brake',
    description: 'Safety brake system',
    icon: '🛑',
    color: 'red',
  },
  3: {
    id: 3,
    name: 'relay3',
    label: 'Inverter',
    description: 'Motor inverter control',
    icon: '🔄',
    requiresInterlock: [2], // Brake must be ON
    color: 'green',
  },
  4: {
    id: 4,
    name: 'relay4',
    label: 'Launchpad',
    description: 'Launch sequence control',
    icon: '🚀',
    requiresInterlock: [1], // Contactor must be ON
    color: 'purple',
  },
};

// -----------------------------------------------------------------------------
// SENSOR DATA TYPES
// -----------------------------------------------------------------------------

export interface TemperatureData {
  object_temp: number; // °C
  ambient_temp?: number; // °C (optional)
  slave_id: SlaveID;
}

export interface GapHeightData {
  gap_height: number; // mm
  slave_id: SlaveID;
}

export interface OrientationData {
  x: number; // Pitch (degrees)
  y: number; // Roll (degrees)
  z: number; // Yaw (degrees)
}

export interface AccelerationData {
  x: number; // m/s²
  y: number; // m/s²
  z: number; // m/s²
  magnitude: number; // m/s²
}

export interface CalibrationData {
  gyro: number; // 0-3
  sys: number; // 0-3
  magneto: number; // 0-3
}

export interface IMUData {
  orientation: OrientationData;
  acceleration: AccelerationData;
  calibration: CalibrationData;
  slave_id: SlaveID;
}

export interface VoltageData {
  voltage: number; // Volts
}

export interface PressureData {
  pressure: number; // PSI
}

// -----------------------------------------------------------------------------
// COMPLETE ESP DATA PACKET
// -----------------------------------------------------------------------------

export interface ESPData {
  timestamp: string;
  
  // Sensor data from slaves
  temperature?: TemperatureData;
  gap_height_data?: GapHeightData;
  imu?: IMUData;
  
  // Direct sensor readings (for backward compatibility)
  object_temp?: number;
  gap_height?: number;
  orientation?: number[];
  acceleration?: number[];
  calibration?: number[];
  
  // Master ESP sensors
  voltage?: number;
  pressure?: number;
  
  // Relay states
  relayStates?: RelayState;
  
  // System status
  emergency_stop?: boolean;
  system_error?: string;
  slave_status?: Record<SlaveID, 'online' | 'offline'>;
}

// -----------------------------------------------------------------------------
// SAFETY & THRESHOLDS
// -----------------------------------------------------------------------------

export interface SafetyThresholds {
  temperature: {
    warning: number; // °C
    critical: number; // °C
  };
  pressure: {
    min: number; // PSI
    max: number; // PSI
    warning_low: number;
    warning_high: number;
  };
  voltage: {
    critical_low: number; // V
    warning_low: number; // V
    normal_min: number; // V
    normal_max: number; // V
    warning_high: number; // V
  };
  acceleration: {
    warning: number; // m/s²
    critical: number; // m/s²
  };
  gap_height: {
    critical: number; // mm
    warning: number; // mm
    safe: number; // mm
  };
}

export const SAFETY_THRESHOLDS: SafetyThresholds = {
  temperature: {
    warning: 60,
    critical: 80,
  },
  pressure: {
    min: 0,
    max: 150,
    warning_low: 20,
    warning_high: 120,
  },
  voltage: {
    critical_low: 10,
    warning_low: 15,
    normal_min: 15,
    normal_max: 24,
    warning_high: 24,
  },
  acceleration: {
    warning: 20,
    critical: 30,
  },
  gap_height: {
    critical: 50,
    warning: 100,
    safe: 150,
  },
};

// -----------------------------------------------------------------------------
// CHART DATA TYPES
// -----------------------------------------------------------------------------

export interface ChartDataPoint {
  timestamp: number; // Unix timestamp in ms
  value: number;
  label?: string;
}

export interface MultiAxisChartData {
  timestamp: number;
  x: number;
  y: number;
  z: number;
  magnitude?: number;
}

export interface ChartConfig {
  id: string;
  title: string;
  timeWindow: number; // seconds
  maxDataPoints: number;
  unit: string;
  color?: string;
  multiAxis?: boolean;
}

// -----------------------------------------------------------------------------
// COMMAND TYPES
// -----------------------------------------------------------------------------

export type ESPCommand =
  | 'STATUS'
  | 'RELAY1_ON'
  | 'RELAY1_OFF'
  | 'RELAY2_ON'
  | 'RELAY2_OFF'
  | 'RELAY3_ON'
  | 'RELAY3_OFF'
  | 'RELAY4_ON'
  | 'RELAY4_OFF'
  | 'ALL_ON'
  | 'ALL_OFF'
  | 'EMERGENCY_STOP'
  | 'RESET_EMERGENCY'
  | 'PING_SLAVES';

export interface CommandResponse {
  success: boolean;
  command: ESPCommand;
  message?: string;
  timestamp: string;
}

// -----------------------------------------------------------------------------
// CONNECTION TYPES
// -----------------------------------------------------------------------------

export type ConnectionType = 'websocket' | 'serial';

export interface ConnectionStatus {
  type: ConnectionType;
  connected: boolean;
  connecting: boolean;
  error: string;
  lastHeartbeat?: string;
}

// -----------------------------------------------------------------------------
// SYSTEM STATUS
// -----------------------------------------------------------------------------

export interface SystemStatus {
  emergency_stop: boolean;
  all_relays_safe: boolean;
  all_sensors_online: boolean;
  critical_alerts: string[];
  warnings: string[];
  uptime: number; // seconds
}

// -----------------------------------------------------------------------------
// EXPORT ALL TYPES
// -----------------------------------------------------------------------------

export type {
  RelayState,
  RelayNumber,
  RelayConfig,
  TemperatureData,
  GapHeightData,
  OrientationData,
  AccelerationData,
  CalibrationData,
  IMUData,
  VoltageData,
  PressureData,
  ESPData,
  SafetyThresholds,
  ChartDataPoint,
  MultiAxisChartData,
  ChartConfig,
  ESPCommand,
  CommandResponse,
  ConnectionType,
  ConnectionStatus,
  SystemStatus,
  SlaveID,
  SlaveInfo,
};