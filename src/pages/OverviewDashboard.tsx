import React from 'react';
import { AlertCircle, Volume2 } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { LiveMapCanvas } from '../components/LiveMapCanvas';
import { SimulationControls } from '../components/SimulationControls';
import { SpeedLimitSign } from '../components/SpeedLimitSign';
import { VehicleCard } from '../components/VehicleCard';
import { AQICard } from '../components/AQICard';
import { SensorStatusCard } from '../components/SensorStatusCard';
import { MountainElevationStrip } from '../components/MountainElevationStrip';

export function OverviewDashboard() {
  const {
    settings,
    updateSettings,
    vehicles,
    sensors,
    aqi,
    setActivePage,
    triggerTestBuzzer,
  } = useAppState();

  const isConnectedMode = settings.operatingMode === 'connected';

  return (
    <div className="space-y-5">
      {/* Top Action & Speed-Limit Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4">
        <div className="flex flex-wrap items-center gap-4">
          <SpeedLimitSign limitKmh={settings.speedLimitKmh} size="md" />
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Mussoorie–Kempty Mountain Pass · Blind-Turn Safety Demo
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {isConnectedMode
                ? 'Connected Mode — awaiting hardware telemetry bridge'
                : 'Cars automatically trigger the Road A & B ultrasonic sensors & active buzzer when approaching the blind hairpin turn.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SimulationControls />
          <button
            type="button"
            onClick={triggerTestBuzzer}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FF5C67]/14 text-[#FF5C67] border border-[#FF5C67]/35 hover:bg-[#FF5C67]/22 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            title="Play 3-pulse Arduino active buzzer test sound"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Test Buzzer</span>
          </button>
        </div>
      </div>

      {isConnectedMode && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#F4B740]/10 border border-[#F4B740]/30 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#F4B740] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Hardware connection not configured
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Live readings are hidden until a real Arduino bridge or telemetry endpoint is connected.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ operatingMode: 'demo' })}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#55E6B0] text-[#08111B] hover:bg-[#46d39f] transition-colors whitespace-nowrap"
            >
              Switch to Demo Mode
            </button>
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#54B8FF]/40 transition-colors whitespace-nowrap"
            >
              Setup Connection
            </button>
          </div>
        </div>
      )}

      {/* Large Hero Mountain Map Stage */}
      <LiveMapCanvas heightClass="h-[460px] sm:h-[540px] lg:h-[600px]" />

      {/* 4-Column Telemetry Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <VehicleCard
          vehicle={vehicles.carA}
          isConnectedMode={isConnectedMode}
          onSelect={() => setActivePage('vehicles')}
        />
        <VehicleCard
          vehicle={vehicles.carB}
          isConnectedMode={isConnectedMode}
          onSelect={() => setActivePage('vehicles')}
        />
        <SensorStatusCard
          roadA={sensors.roadA}
          roadB={sensors.roadB}
          isConnectedMode={isConnectedMode}
          onOpenSensorsPage={() => setActivePage('sensors')}
        />
        <AQICard aqi={aqi} onOpenPage={() => setActivePage('aqi')} />
      </div>

      {/* Mountain Elevation Profile */}
      <MountainElevationStrip />
    </div>
  );
}
