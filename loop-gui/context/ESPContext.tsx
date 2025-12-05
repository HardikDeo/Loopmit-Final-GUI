// Placeholder file for `ESPContext`.
// Intentionally left without implementation per user request.
'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  ESPData,
  OrientationData,
  AccelerationData,
  CalibrationData,
  RelayState,
  RelayNumber,
  ChartDataPoint,
  MultiAxisChartData,
  SystemStatus,
  ConnectionType,
} from '@/types/esp.types';
import {
  validateSensorData,
  validateRelayTransition,
  getEmergencyShutdownSequence,
  SafetyAlert,
} from '@/lib/safety';

interface ESPContextType {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  connectionType: ConnectionType;
  error: string;

  // Sensor data
  gapHeight: number;
  objectTemp: number;
  orientation: OrientationData;
  acceleration: AccelerationData;
  calibration: CalibrationData;
  voltage: number;
  pressure: number;

  // Relay control
  relayStates: RelayState;

  // Safety
  emergencyStop: boolean;
  safetyAlerts: SafetyAlert[];
  systemStatus: SystemStatus;

  // Chart data (2-minute rolling window)
  temperatureHistory: ChartDataPoint[];
  accelerationHistory: MultiAxisChartData[];

  // Data history
  dataHistory: ESPData[];

  // Methods
  connectToSerial: () => Promise<void>;
  disconnectSerial: () => Promise<void>;
  switchConnection: (type: ConnectionType) => void;
  toggleRelay: (relayNum: RelayNumber) => Promise<void>;
  turnAllOn: () => Promise<void>;
  turnAllOff: () => Promise<void>;
  triggerEmergencyStop: () => Promise<void>;
  resetEmergency: () => Promise<void>;
  clearHistory: () => void;
}

const ESPContext = createContext<ESPContextType | undefined>(undefined);

export const useESP = () => {
  const context = useContext(ESPContext);
  if (!context) {
    throw new Error('useESP must be used within ESPProvider');
  }
  return context;
};

const CHART_TIME_WINDOW = 120; // 2 minutes in seconds
const CHART_MAX_POINTS = 240; // ~2 points per second for 2 minutes

export const ESPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Connection state
  const [connectionType, setConnectionType] = useState<ConnectionType>('serial');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [port, setPort] = useState<SerialPort | null>(null);
  const [reader, setReader] = useState<ReadableStreamDefaultReader | null>(null);
  const [writer, setWriter] = useState<WritableStreamDefaultWriter | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [error, setError] = useState<string>('');

  // Sensor data states
  const [gapHeight, setGapHeight] = useState<number>(0);
  const [objectTemp, setObjectTemp] = useState<number>(0);
  const [orientation, setOrientation] = useState<OrientationData>({
    x: 0,
    y: 0,
    z: 0,
  });
  const [acceleration, setAcceleration] = useState<AccelerationData>({
    x: 0,
    y: 0,
    z: 0,
    magnitude: 0,
  });
  const [calibration, setCalibration] = useState<CalibrationData>({
    gyro: 0,
    sys: 0,
    magneto: 0,
  });
  const [voltage, setVoltage] = useState<number>(0);
  const [pressure, setPressure] = useState<number>(0);

  const [relayStates, setRelayStates] = useState<RelayState>({
    relay1: false,
    relay2: false,
    relay3: false,
    relay4: false,
  });

  // Safety state
  const [emergencyStop, setEmergencyStop] = useState(false);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    emergency_stop: false,
    all_relays_safe: true,
    all_sensors_online: true,
    critical_alerts: [],
    warnings: [],
    uptime: 0,
  });

  // Chart data
  const [temperatureHistory, setTemperatureHistory] = useState<ChartDataPoint[]>([]);
  const [accelerationHistory, setAccelerationHistory] = useState<MultiAxisChartData[]>([]);

  const [dataHistory, setDataHistory] = useState<ESPData[]>([]);

  const startTimeRef = useRef<number>(Date.now());

  // Add data to chart history
  const addToChartHistory = useCallback((data: ESPData) => {
    const now = Date.now();
    const cutoffTime = now - CHART_TIME_WINDOW * 1000;

    // Temperature history
    if (data.object_temp !== undefined) {
      setTemperatureHistory((prev) => {
        const newHistory = [
          ...prev.filter((p) => p.timestamp > cutoffTime),
          { timestamp: now, value: data.object_temp! },
        ];
        return newHistory.slice(-CHART_MAX_POINTS);
      });
    }

    // Acceleration history
    if (data.acceleration && Array.isArray(data.acceleration) && data.acceleration.length >= 3) {
      const [x, y, z] = data.acceleration;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      setAccelerationHistory((prev) => {
        const newHistory = [
          ...prev.filter((p) => p.timestamp > cutoffTime),
          { timestamp: now, x, y, z, magnitude },
        ];
        return newHistory.slice(-CHART_MAX_POINTS);
      });
    }
  }, []);

  // Process incoming sensor data
  const processData = useCallback((data: ESPData) => {
    // Add to history
    setDataHistory((prev) => {
      const newHistory = [...prev, { ...data, timestamp: new Date().toISOString() }];
      return newHistory.slice(-100);
    });

    // Add to chart history
    addToChartHistory(data);

    // Update gap height
    if (data.gap_height !== undefined) {
      setGapHeight(data.gap_height);
    }

    // Update temperature
    if (data.object_temp !== undefined) {
      setObjectTemp(data.object_temp);
    }

    // Update orientation
    if (data.orientation && Array.isArray(data.orientation) && data.orientation.length >= 3) {
      setOrientation({
        x: data.orientation[0],
        y: data.orientation[1],
        z: data.orientation[2],
      });
    }

    // Update acceleration
    if (data.acceleration && Array.isArray(data.acceleration) && data.acceleration.length >= 3) {
      const [x, y, z] = data.acceleration;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      setAcceleration({ x, y, z, magnitude });
    }

    // Update calibration
    if (data.calibration && Array.isArray(data.calibration) && data.calibration.length >= 3) {
      setCalibration({
        gyro: data.calibration[0],
        sys: data.calibration[1],
        magneto: data.calibration[2],
      });
    }

    // Update voltage
    if (data.voltage !== undefined) {
      setVoltage(data.voltage);
    }

    // Update pressure
    if (data.pressure !== undefined) {
      setPressure(data.pressure);
    }

    // Update relay states
    if (data.relayStates) {
      setRelayStates(data.relayStates);
    }

    // Update emergency stop from ESP
    if (data.emergency_stop !== undefined) {
      setEmergencyStop(data.emergency_stop);
    }

    // Safety validation
    const alerts = validateSensorData(data);
    setSafetyAlerts(alerts);

    // Update system status
    const criticalAlerts = alerts.filter((a) => a.level === 'critical');
    const warnings = alerts.filter((a) => a.level === 'warning');

    setSystemStatus({
      emergency_stop: emergencyStop || data.emergency_stop || false,
      all_relays_safe: Object.values(relayStates).every((state) => !state) || !emergencyStop,
      all_sensors_online: data.slave_status
        ? Object.values(data.slave_status).every((s) => s === 'online')
        : true,
      critical_alerts: criticalAlerts.map((a) => a.message),
      warnings: warnings.map((a) => a.message),
      uptime: Math.floor((Date.now() - startTimeRef.current) / 1000),
    });
  }, [emergencyStop, relayStates, addToChartHistory]);

  // Serial connection
  const connectToSerial = async () => {
    try {
      if (!('serial' in navigator)) {
        setError('Web Serial API not supported');
        return;
      }

      setIsConnecting(true);
      const selectedPort = await (navigator as any).serial.requestPort();
      await selectedPort.open({ baudRate: 115200 });

      const textDecoder = new TextDecoderStream();
      selectedPort.readable.pipeTo(textDecoder.writable);
      const newReader = textDecoder.readable.getReader();

      const textEncoder = new TextEncoderStream();
      textEncoder.readable.pipeTo(selectedPort.writable);
      const newWriter = textEncoder.writable.getWriter();

      setPort(selectedPort);
      setReader(newReader);
      setWriter(newWriter);
      setIsConnected(true);
      setIsConnecting(false);
      setError('');

      await sendCommand('STATUS');
    } catch (err) {
      setError(`Connection failed: ${err}`);
      setIsConnecting(false);
      console.error('Serial connection error:', err);
    }
  };

  const disconnectSerial = async () => {
    try {
      if (reader) {
        await reader.cancel();
        setReader(null);
      }
      if (writer) {
        await writer.close();
        setWriter(null);
      }
      if (port) {
        await port.close();
        setPort(null);
      }
      if (ws) {
        ws.close();
        setWs(null);
      }
      setIsConnected(false);
    } catch (err) {
      console.error('Disconnect error:', err);
    }
  };

  const sendCommand = async (command: string) => {
    if (connectionType === 'serial') {
      if (!writer) {
        setError('Not connected');
        return;
      }
      try {
        await writer.write(command + '\n');
        console.log('Sent command:', command);
      } catch (err) {
        setError(`Failed to send: ${err}`);
        console.error('Send error:', err);
      }
    } else if (connectionType === 'websocket') {
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        setError('WebSocket not connected');
        return;
      }
      try {
        ws.send(command + '\n');
        console.log('Sent via WebSocket:', command);
      } catch (err) {
        setError(`Failed to send: ${err}`);
        console.error('WebSocket send error:', err);
      }
    }
  };

  const toggleRelay = async (relayNum: RelayNumber) => {
    const relayKey = `relay${relayNum}` as keyof RelayState;
    const newState = !relayStates[relayKey];

    // Validate transition
    const validation = validateRelayTransition(relayNum, newState, relayStates, emergencyStop);
    if (!validation.valid) {
      setError(validation.reason || 'Cannot change relay state');
      return;
    }

    const command = `RELAY${relayNum}_${newState ? 'ON' : 'OFF'}`;
    await sendCommand(command);

    setRelayStates((prev) => ({
      ...prev,
      [relayKey]: newState,
    }));
  };

  const turnAllOn = async () => {
    if (emergencyStop) {
      setError('Cannot turn on relays during emergency stop');
      return;
    }
    await sendCommand('ALL_ON');
    setRelayStates({
      relay1: true,
      relay2: true,
      relay3: true,
      relay4: true,
    });
  };

  const turnAllOff = async () => {
    await sendCommand('ALL_OFF');
    setRelayStates({
      relay1: false,
      relay2: false,
      relay3: false,
      relay4: false,
    });
  };

  const triggerEmergencyStop = async () => {
    setEmergencyStop(true);
    await sendCommand('EMERGENCY_STOP');

    // Immediate shutdown all relays
    const sequence = getEmergencyShutdownSequence();
    for (const relayNum of sequence) {
      await sendCommand(`RELAY${relayNum}_OFF`);
    }

    setRelayStates({
      relay1: false,
      relay2: false,
      relay3: false,
      relay4: false,
    });
  };

  const resetEmergency = async () => {
    // Check if it's safe to reset
    const criticalAlerts = safetyAlerts.filter((a) => a.level === 'critical');
    if (criticalAlerts.length > 0) {
      setError('Cannot reset: Critical alerts active');
      return;
    }

    setEmergencyStop(false);
    await sendCommand('RESET_EMERGENCY');
  };

  const switchConnection = (type: ConnectionType) => {
    setConnectionType(type);
  };

  const clearHistory = useCallback(() => {
    setDataHistory([]);
    setTemperatureHistory([]);
    setAccelerationHistory([]);
  }, []);

  // Listen for incoming data (Serial)
  useEffect(() => {
    if (!reader || connectionType !== 'serial') return;

    let buffer = '';

    const readLoop = async () => {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += value;

          let newlineIndex;
          while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
            const line = buffer.substring(0, newlineIndex).trim();
            buffer = buffer.substring(newlineIndex + 1);

            if (line.startsWith('{')) {
              try {
                const data: ESPData = JSON.parse(line);
                processData(data);
              } catch (err) {
                console.error('JSON parse error:', err);
              }
            } else if (line.includes('STATE:')) {
              const stateStr = line.split('STATE:')[1].trim();
              const states = stateStr.split(',');
              if (states.length === 4) {
                setRelayStates({
                  relay1: states[0] === '1',
                  relay2: states[1] === '1',
                  relay3: states[2] === '1',
                  relay4: states[3] === '1',
                });
              }
            }
          }
        }
      } catch (err) {
        console.error('Read error:', err);
      }
    };

    readLoop();
  }, [reader, connectionType, processData]);

  // WebSocket connection (if needed)
  useEffect(() => {
    if (connectionType !== 'websocket') return;

    // WebSocket implementation here
    // Similar to serial but using WebSocket
  }, [connectionType]);

  const value: ESPContextType = {
    isConnected,
    isConnecting,
    connectionType,
    error,
    gapHeight,
    objectTemp,
    orientation,
    acceleration,
    calibration,
    voltage,
    pressure,
    relayStates,
    emergencyStop,
    safetyAlerts,
    systemStatus,
    temperatureHistory,
    accelerationHistory,
    dataHistory,
    connectToSerial,
    disconnectSerial,
    switchConnection,
    toggleRelay,
    turnAllOn,
    turnAllOff,
    triggerEmergencyStop,
    resetEmergency,
    clearHistory,
  };

  return <ESPContext.Provider value={value}>{children}</ESPContext.Provider>;
};