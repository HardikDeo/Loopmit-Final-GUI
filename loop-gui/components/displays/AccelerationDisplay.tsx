// Placeholder file for `AccelerationDisplay` component.
// Intentionally left without implementation per user request.
'use client';

import React from 'react';
import { useESP } from '@/context/ESPContext';
import { Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { SAFETY_THRESHOLDS } from '@/types/esp.types';

export default function AccelerationDisplay() {
  const { acceleration, accelerationHistory } = useESP();

  const getAccelStatus = (mag: number) => {
    if (mag >= SAFETY_THRESHOLDS.acceleration.critical) {
      return { status: 'CRITICAL', color: 'text-red-600' };
    }
    if (mag >= SAFETY_THRESHOLDS.acceleration.warning) {
      return { status: 'WARNING', color: 'text-orange-600' };
    }
    return { status: 'NORMAL', color: 'text-green-600' };
  };

  const status = getAccelStatus(acceleration.magnitude);

  // Format chart data
  const chartData = accelerationHistory.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString(),
    X: point.x,
    Y: point.y,
    Z: point.z,
    Magnitude: point.magnitude,
  }));

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold text-gray-800">Acceleration (DFRobot ICG)</h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-bold ${status.color} bg-opacity-10`}>
          {status.status}
        </span>
      </div>

      <div className="space-y-6">
        {/* Current Readings */}
        <div className="grid grid-cols-2 gap-4">
          {/* X-axis */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">X-Axis:</span>
              <span className="text-lg font-bold text-gray-900">{acceleration.x.toFixed(2)} m/s²</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(Math.abs(acceleration.x) * 10, 100)}%` }}
              />
            </div>
          </div>

          {/* Y-axis */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Y-Axis:</span>
              <span className="text-lg font-bold text-gray-900">{acceleration.y.toFixed(2)} m/s²</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(Math.abs(acceleration.y) * 10, 100)}%` }}
              />
            </div>
          </div>

          {/* Z-axis */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Z-Axis:</span>
              <span className="text-lg font-bold text-gray-900">{acceleration.z.toFixed(2)} m/s²</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(Math.abs(acceleration.z) * 10, 100)}%` }}
              />
            </div>
          </div>

          {/* Magnitude */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Magnitude:</span>
              <span className={`text-lg font-bold ${status.color}`}>
                {acceleration.magnitude.toFixed(2)} m/s²
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-orange-600 h-2 rounded-full transition-all"
                style={{ width: `${Math.min(Math.abs(acceleration.magnitude) * 5, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Alerts */}
        {acceleration.magnitude >= SAFETY_THRESHOLDS.acceleration.critical && (
          <div className="bg-red-100 border border-red-400 rounded-lg p-3">
            <p className="text-red-700 text-sm font-semibold">🚨 CRITICAL: Extreme acceleration detected!</p>
          </div>
        )}

        {acceleration.magnitude >= SAFETY_THRESHOLDS.acceleration.warning &&
          acceleration.magnitude < SAFETY_THRESHOLDS.acceleration.critical && (
          <div className="bg-orange-100 border border-orange-400 rounded-lg p-3">
            <p className="text-orange-700 text-sm font-semibold">⚠️ WARNING: High acceleration detected</p>
          </div>
        )}

        {/* Chart */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <p className="text-sm font-medium text-gray-600">2-Minute History</p>
            <p className="text-xs text-gray-500">{chartData.length} data points</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[-10, 30]}
                  tick={{ fontSize: 10 }}
                  label={{ value: 'm/s²', angle: -90, position: 'insideLeft', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12 }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <ReferenceLine
                  y={SAFETY_THRESHOLDS.acceleration.warning}
                  stroke="#f59e0b"
                  strokeDasharray="3 3"
                  label={{ value: 'Warning', fontSize: 10, fill: '#f59e0b', position: 'right' }}
                />
                <ReferenceLine
                  y={SAFETY_THRESHOLDS.acceleration.critical}
                  stroke="#ef4444"
                  strokeDasharray="3 3"
                  label={{ value: 'Critical', fontSize: 10, fill: '#ef4444', position: 'right' }}
                />
                <Line type="monotone" dataKey="X" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="Y" stroke="#10b981" strokeWidth={1.5} dot={false} />
                <Line type="monotone" dataKey="Z" stroke="#8b5cf6" strokeWidth={1.5} dot={false} />
                <Line
                  type="monotone"
                  dataKey="Magnitude"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}