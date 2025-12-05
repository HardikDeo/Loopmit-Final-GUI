// Placeholder file for `PressureDisplay` component.
// Intentionally left without implementation per user request.
'use client';

import React from 'react';
import { useESP } from '@/context/ESPContext';
import { Gauge } from 'lucide-react';
import { SAFETY_THRESHOLDS } from '@/types/esp.types';

export default function PressureDisplay() {
  const { pressure } = useESP();

  const getPressureStatus = (p: number) => {
    if (p < SAFETY_THRESHOLDS.pressure.warning_low) {
      return { status: 'LOW', color: 'text-yellow-600', bgColor: 'bg-yellow-500' };
    }
    if (p > SAFETY_THRESHOLDS.pressure.warning_high) {
      return { status: 'HIGH', color: 'text-orange-600', bgColor: 'bg-orange-500' };
    }
    return { status: 'NORMAL', color: 'text-green-600', bgColor: 'bg-green-500' };
  };

  const status = getPressureStatus(pressure);
  const percentage = Math.min((pressure / SAFETY_THRESHOLDS.pressure.max) * 100, 100);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="w-6 h-6 text-cyan-600" />
        <h3 className="text-xl font-bold text-gray-800">Pneumatic Pressure</h3>
      </div>

      <div className="space-y-4">
        {/* Pressure Reading */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Current Pressure</p>
          <div className="flex items-end justify-center gap-2">
            <span className={`text-6xl font-bold ${status.color}`}>
              {pressure.toFixed(1)}
            </span>
            <span className="text-2xl font-semibold text-gray-600 mb-2">PSI</span>
          </div>
        </div>

        {/* Status Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-600">Status:</span>
            <span className={`text-lg font-bold ${status.color}`}>{status.status}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 relative overflow-hidden">
            {/* Warning zones */}
            <div
              className="absolute h-4 bg-yellow-200"
              style={{
                left: 0,
                width: `${(SAFETY_THRESHOLDS.pressure.warning_low / SAFETY_THRESHOLDS.pressure.max) * 100}%`,
              }}
            />
            <div
              className="absolute h-4 bg-yellow-200"
              style={{
                left: `${(SAFETY_THRESHOLDS.pressure.warning_high / SAFETY_THRESHOLDS.pressure.max) * 100}%`,
                right: 0,
              }}
            />
            {/* Current value */}
            <div
              className={`h-4 rounded-full transition-all ${status.bgColor}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>0</span>
            <span className="text-yellow-600">{SAFETY_THRESHOLDS.pressure.warning_low}</span>
            <span className="text-yellow-600">{SAFETY_THRESHOLDS.pressure.warning_high}</span>
            <span>{SAFETY_THRESHOLDS.pressure.max}</span>
          </div>
        </div>

        {/* Alerts */}
        {pressure < SAFETY_THRESHOLDS.pressure.warning_low && (
          <div className="bg-yellow-100 border border-yellow-400 rounded-lg p-3">
            <p className="text-yellow-700 text-sm font-semibold">
              ⚠️ WARNING: Pressure below normal operating range
            </p>
          </div>
        )}

        {pressure > SAFETY_THRESHOLDS.pressure.warning_high && (
          <div className="bg-orange-100 border border-orange-400 rounded-lg p-3">
            <p className="text-orange-700 text-sm font-semibold">
              ⚠️ WARNING: High pressure detected
            </p>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">
            <strong>Normal Range:</strong> {SAFETY_THRESHOLDS.pressure.warning_low} - {SAFETY_THRESHOLDS.pressure.warning_high} PSI<br />
            <strong>Maximum:</strong> {SAFETY_THRESHOLDS.pressure.max} PSI
          </p>
        </div>
      </div>
    </div>
  );
}