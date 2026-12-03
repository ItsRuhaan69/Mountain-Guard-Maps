import React from 'react';
import { Route, Radio, CircleGauge, Volume2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { LiveMapCanvas } from '../components/LiveMapCanvas';
import { SimulationControls } from '../components/SimulationControls';
import { SpeedLimitSign } from '../components/SpeedLimitSign';

export function LiveMapPage() {
  const { settings, updateSettings, vehicles, sensors, triggerTestBuzzer } =
    useAppState();
  const isConnectedMode = settings.operatingMode === 'connected';

  return (
    <div className="space-y-4">
      {/* Compact Top Control Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-3">
          <SpeedLimitSign limitKmh={settings.speedLimitKmh} size="sm" />

          {/* Layer Visibility Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateSettings({ showRoute: !settings.showRoute })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                settings.showRoute
                  ? 'bg-[#54B8FF]/15 text-[#54B8FF] border-[#54B8FF]/35'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <Route className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Roads</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ showSensors: !settings.showSensors })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                settings.showSensors
                  ? 'bg-[#55E6B0]/15 text-[#55E6B0] border-[#55E6B0]/35'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sensors</span>
            </button>
            <button
              type="button"
              onClick={() =>
                updateSettings({ showSpeedSigns: !settings.showSpeedSigns })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                settings.showSpeedSigns
                  ? 'bg-[#F4B740]/15 text-[#F4B740] border-[#F4B740]/35'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <CircleGauge className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Speed Signs</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SimulationControls compact />
          <button
            type="button"
            onClick={triggerTestBuzzer}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#FF5C67]/14 text-[#FF5C67] border border-[#FF5C67]/35 hover:bg-[#FF5C67]/22 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Test Buzzer</span>
          </button>
        </div>
      </div>

      {/* Large Full-Screen Mountain Map Canvas */}
      <LiveMapCanvas
        heightClass="h-[480px] sm:h-[580px] lg:h-[calc(100vh-15.5rem)] min-h-[500px]"
      />

      {/* Bottom Live Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5">
          <span className="text-xs text-[#54B8FF] font-medium">Car A · Road A (Uphill)</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-mono-tabular font-bold text-[var(--text-primary)]">
                {isConnectedMode ? '--' : Math.round(vehicles.carA.currentSpeedKmh)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">km/h</span>
            </div>
            <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
              {isConnectedMode ? '--' : `${vehicles.carA.elevationM}m`}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5">
          <span className="text-xs text-[#FB923C] font-medium">Car B · Road B (Downhill)</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-mono-tabular font-bold text-[var(--text-primary)]">
                {isConnectedMode ? '--' : Math.round(vehicles.carB.currentSpeedKmh)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">km/h</span>
            </div>
            <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
              {isConnectedMode ? '--' : `${vehicles.carB.elevationM}m`}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5">
          <span className="text-xs text-[var(--text-secondary)] font-medium">
            Road A Sensor
          </span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`text-sm font-semibold ${
                isConnectedMode
                  ? 'text-[var(--text-secondary)]'
                  : sensors.roadA.detected
                    ? 'text-[#FF5C67]'
                    : 'text-[#55E6B0]'
              }`}
            >
              {isConnectedMode
                ? 'Disconnected'
                : sensors.roadA.detected
                  ? 'Object detected'
                  : 'Clear'}
            </span>
            <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
              {isConnectedMode ? '-- cm' : `${sensors.roadA.distanceCm} cm`}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5">
          <span className="text-xs text-[var(--text-secondary)] font-medium">
            Road B Sensor
          </span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`text-sm font-semibold ${
                isConnectedMode
                  ? 'text-[var(--text-secondary)]'
                  : sensors.roadB.detected
                    ? 'text-[#FF5C67]'
                    : 'text-[#55E6B0]'
              }`}
            >
              {isConnectedMode
                ? 'Disconnected'
                : sensors.roadB.detected
                  ? 'Object detected'
                  : 'Clear'}
            </span>
            <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
              {isConnectedMode ? '-- cm' : `${sensors.roadB.distanceCm} cm`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
