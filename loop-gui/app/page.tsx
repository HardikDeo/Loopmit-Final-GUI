'use client';

import { useState } from 'react';
import { useESP } from '@/context/ESPContext';
import EmergencyControls from '@/components/controls/EmergencyControls';
import RelayControlBoard from '@/components/controls/RelayControlBoard';
import GapHeightDisplay from '@/components/displays/GapHeightDisplay';
import OrientationDisplay from '@/components/displays/OrientationDisplay';
import AccelerationDisplay from '@/components/displays/AccelerationDisplay';
import CalibrationDisplay from '@/components/displays/CalibrationDisplay';
import VoltageDisplay from '@/components/displays/VoltageDisplay';
import TemperatureDisplay from '@/components/displays/TemperatureDisplay';
import PressureDisplay from '@/components/displays/PressureDisplay';
import { Zap, Activity, Wifi, WifiOff, Circle } from 'lucide-react';

export default function Home() {
  const { 
    isConnected, 
    connectToSerial, 
    disconnectSerial,
    emergencyStop,
    systemStatus,
  } = useESP();

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto p-4 space-y-4">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-4xl font-bold text-white mb-2">
            ESP32 POD MONITOR & CONTROL
          </h1>
          <p className="text-gray-300 text-sm">
            Master Receiver • Relay Control • Real-Time Sensor Monitoring
          </p>
        </div>

        {/* Connection Bar */}
        <div className="bg-gray-800 rounded-lg shadow-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {isConnected ? (
                  <Wifi className="w-5 h-5 text-green-400" />
                ) : (
                  <WifiOff className="w-5 h-5 text-red-400" />
                )}
                <span className="text-white font-medium">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {isConnected && (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Circle className={`w-3 h-3 ${systemStatus.all_sensors_online ? 'text-green-400 fill-green-400' : 'text-red-400 fill-red-400'}`} />
                    <span className="text-gray-300">Sensors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Circle className={`w-3 h-3 ${systemStatus.all_relays_safe ? 'text-green-400 fill-green-400' : 'text-orange-400 fill-orange-400'}`} />
                    <span className="text-gray-300">Relays</span>
                  </div>
                  <span className="text-gray-400">
                    Uptime: {Math.floor(systemStatus.uptime / 60)}m {systemStatus.uptime % 60}s
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={isConnected ? disconnectSerial : connectToSerial}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                isConnected
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isConnected ? 'Disconnect' : 'Connect Serial'}
            </button>
          </div>
        </div>

        {/* Emergency Controls - Always Visible */}
        <EmergencyControls />

        {/* Main Dashboard */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Left Column - Relay Controls */}
          <div className="xl:col-span-1 space-y-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-yellow-400" />
                <h2 className="text-xl font-bold text-white">Relay Control</h2>
              </div>
              <RelayControlBoard />
            </div>
          </div>

          {/* Right Column - Sensors */}
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-blue-400" />
                <h2 className="text-xl font-bold text-white">Live Sensor Data</h2>
              </div>

              <div className="space-y-4">
                {/* Temperature & Pressure - Full Width with Charts */}
                <TemperatureDisplay />
                
                {/* Gap Height & Voltage */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <GapHeightDisplay />
                  <VoltageDisplay />
                </div>

                {/* Pressure */}
                <PressureDisplay />

                {/* Orientation - Full Width */}
                <OrientationDisplay />

                {/* Acceleration with Chart - Full Width */}
                <AccelerationDisplay />

                {/* Calibration */}
                <CalibrationDisplay />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm">
            <strong>System Architecture:</strong> Pilot ESP (Serial/WebSocket) ← Master ESP (Relays) ← 3 Slave ESPs (I2C Sensors)
            <br />
            <span className="text-xs">MLX Temperature • VL53L0X LiDAR • ICG+BNO055 IMU • Voltage • Pressure</span>
          </p>
        </div>
      </div>
    </main>
  );
}