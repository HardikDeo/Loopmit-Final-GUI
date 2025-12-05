// Placeholder file for `EmergencyControls` component.
// Intentionally left without implementation per user request.
'use client';

import React from 'react';
import { useESP } from '@/context/ESPContext';
import { AlertTriangle, Power, RefreshCw, Wifi, WifiOff } from 'lucide-react';

export default function EmergencyControls() {
  const {
    emergencyStop,
    isConnected,
    systemStatus,
    triggerEmergencyStop,
    resetEmergency,
    turnAllOff,
  } = useESP();

  const criticalAlerts = systemStatus.critical_alerts.length;
  const warnings = systemStatus.warnings.length;

  return (
    <div className={`rounded-lg shadow-lg p-6 transition-all ${
      emergencyStop
        ? 'bg-red-100 border-4 border-red-600 animate-pulse'
        : criticalAlerts > 0
        ? 'bg-orange-50 border-2 border-orange-400'
        : 'bg-gray-900'
    }`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* System Status */}
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            !isConnected
              ? 'bg-gray-500'
              : emergencyStop
              ? 'bg-red-600 animate-pulse'
              : criticalAlerts > 0
              ? 'bg-orange-500'
              : 'bg-green-500'
          }`}>
            {!isConnected ? (
              <WifiOff className="w-6 h-6 text-white" />
            ) : emergencyStop ? (
              <AlertTriangle className="w-6 h-6 text-white animate-bounce" />
            ) : (
              <Wifi className="w-6 h-6 text-white" />
            )}
          </div>
          <div>
            <p className={`text-sm font-medium ${emergencyStop ? 'text-red-900' : 'text-white'}`}>
              System Status
            </p>
            <p className={`text-lg font-bold ${
              !isConnected
                ? 'text-gray-600'
                : emergencyStop
                ? 'text-red-700'
                : criticalAlerts > 0
                ? 'text-orange-600'
                : 'text-green-400'
            }`}>
              {!isConnected
                ? 'DISCONNECTED'
                : emergencyStop
                ? 'E-STOP ACTIVE'
                : criticalAlerts > 0
                ? 'CRITICAL ALERT'
                : 'OPERATIONAL'}
            </p>
          </div>
        </div>

        {/* Alerts Summary */}
        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className={`text-sm ${emergencyStop ? 'text-red-900' : 'text-white'}`}>
                Critical: <strong>{criticalAlerts}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className={`text-sm ${emergencyStop ? 'text-red-900' : 'text-white'}`}>
                Warnings: <strong>{warnings}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Emergency Stop Button */}
        <div>
          <button
            onClick={triggerEmergencyStop}
            disabled={!isConnected || emergencyStop}
            className={`w-full h-full rounded-lg font-bold text-lg transition-all shadow-lg ${
              emergencyStop
                ? 'bg-red-700 text-white cursor-not-allowed opacity-50'
                : 'bg-red-600 hover:bg-red-700 text-white active:scale-95'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <div className="flex flex-col items-center justify-center gap-1">
              <AlertTriangle className="w-8 h-8" />
              <span>EMERGENCY STOP</span>
              {emergencyStop && <span className="text-xs">(ACTIVE)</span>}
            </div>
          </button>
        </div>

        {/* Control Buttons */}
        <div className="flex flex-col gap-2">
          {emergencyStop ? (
            <button
              onClick={resetEmergency}
              disabled={!isConnected || criticalAlerts > 0}
              className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <div className="flex items-center justify-center gap-2">
                <RefreshCw className="w-5 h-5" />
                <span>RESET E-STOP</span>
              </div>
            </button>
          ) : (
            <button
              onClick={turnAllOff}
              disabled={!isConnected}
              className="flex-1 px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <div className="flex items-center justify-center gap-2">
                <Power className="w-5 h-5" />
                <span>ALL OFF</span>
              </div>
            </button>
          )}

          {criticalAlerts > 0 && emergencyStop && (
            <p className="text-xs text-red-700 text-center font-semibold">
              ⚠️ Clear critical alerts before reset
            </p>
          )}
        </div>
      </div>

      {/* Alert Messages */}
      {(criticalAlerts > 0 || warnings > 0) && (
        <div className="mt-4 space-y-2">
          {systemStatus.critical_alerts.map((alert, idx) => (
            <div key={`critical-${idx}`} className="bg-red-200 border border-red-400 rounded p-2">
              <p className="text-red-900 text-sm font-semibold">🚨 {alert}</p>
            </div>
          ))}
          {systemStatus.warnings.slice(0, 2).map((warning, idx) => (
            <div key={`warning-${idx}`} className="bg-yellow-200 border border-yellow-400 rounded p-2">
              <p className="text-yellow-900 text-sm">⚠️ {warning}</p>
            </div>
          ))}
          {warnings > 2 && (
            <p className="text-sm text-gray-600 text-center">
              + {warnings - 2} more warnings
            </p>
          )}
        </div>
      )}
    </div>
  );
}