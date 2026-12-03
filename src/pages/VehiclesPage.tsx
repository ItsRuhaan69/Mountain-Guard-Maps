import React, { useState } from 'react';
import { CarFront, Compass, Gauge, MapPin, RotateCcw } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { VehicleCard } from '../components/VehicleCard';
import { SpeedLimitSign } from '../components/SpeedLimitSign';
import { SimulationControls } from '../components/SimulationControls';
import { ROUTES } from '../data/routes';

export function VehiclesPage() {
  const {
    settings,
    vehicles,
    setVehicleManualSpeed,
    simulation,
  } = useAppState();
  const [selectedId, setSelectedId] = useState<'carA' | 'carB'>('carA');

  const isConnectedMode = settings.operatingMode === 'connected';
  const selected = vehicles[selectedId];
  const route = ROUTES[selected.roadId];
  const roundedSpeed = Math.round(selected.currentSpeedKmh);
  const diff = roundedSpeed - selected.speedLimitKmh;

  // Build clean SVG sparkline coordinates
  const history = selected.speedHistory;
  const maxVal = Math.max(80, settings.speedLimitKmh + 15, ...history);
  const sparkPoints = history
    .map((val, idx) => {
      const x = history.length > 1 ? (idx / (history.length - 1)) * 320 : 160;
      const y = 76 - (val / maxVal) * 64;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const limitY = 76 - (settings.speedLimitKmh / maxVal) * 64;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Active Corridor Vehicles
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Select a vehicle to inspect simulated telemetry and adjust manual speed.
          </p>
        </div>
        <SimulationControls compact />
      </div>

      {/* Two Vehicle Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(['carA', 'carB'] as const).map((id) => {
          const isSelected = selectedId === id;
          return (
            <div
              key={id}
              className={`rounded-2xl transition-all ${
                isSelected ? 'ring-2 ring-[#54B8FF]/60' : ''
              }`}
            >
              <VehicleCard
                vehicle={vehicles[id]}
                isConnectedMode={isConnectedMode}
                onSelect={() => setSelectedId(id)}
              />
            </div>
          );
        })}
      </div>

      {/* Detailed Vehicle Inspector */}
      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${selected.color}20`,
                color: selected.color,
              }}
            >
              <CarFront className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                  {selected.name} Telemetry Inspector
                </h3>
                <span className="text-xs text-[var(--text-secondary)]">
                  · {selected.roadName} ({route.label})
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {route.description}
              </p>
            </div>
          </div>

          <SpeedLimitSign limitKmh={settings.speedLimitKmh} size="md" label="Demo Limit" />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Speed & Manual Control */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {isConnectedMode ? 'Live Speed' : 'Current Simulated Speed'}
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-5xl font-display font-bold font-mono-tabular text-[var(--text-primary)]">
                    {isConnectedMode ? '--' : roundedSpeed}
                  </span>
                  <span className="text-sm font-mono-tabular text-[var(--text-secondary)]">
                    km/h
                  </span>
                </div>
                <p
                  className={`text-xs font-medium mt-1.5 ${
                    isConnectedMode
                      ? 'text-[var(--text-secondary)]'
                      : selected.status === 'overspeed'
                        ? 'text-[#FF5C67]'
                        : selected.status === 'at_limit'
                          ? 'text-[#F4B740]'
                          : 'text-[#55E6B0]'
                  }`}
                >
                  {isConnectedMode
                    ? 'Awaiting hardware telemetry'
                    : diff > 0
                      ? `${diff} km/h above configured demo limit`
                      : diff === 0
                        ? 'Exactly at configured demo limit'
                        : `${Math.abs(diff)} km/h below configured demo limit`}
                </p>
              </div>

              <div className="text-right space-y-1 text-xs text-[var(--text-secondary)]">
                <div className="flex items-center justify-end gap-1.5">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-mono-tabular">
                    Heading {Math.round(selected.headingDeg)}°
                  </span>
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-mono-tabular">
                    {selected.position.lat.toFixed(4)}, {selected.position.lng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>

            {/* Manual Speed Override Slider */}
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label
                  htmlFor={`manual-speed-${selected.id}`}
                  className="text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5"
                >
                  <Gauge className="w-3.5 h-3.5 text-[#54B8FF]" aria-hidden="true" />
                  <span>Manual Speed Control ({selected.name})</span>
                </label>
                {selected.manualSpeedOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setVehicleManualSpeed(selected.id, null)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#55E6B0] hover:underline"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Resume Auto</span>
                  </button>
                )}
              </div>

              <input
                id={`manual-speed-${selected.id}`}
                type="range"
                min={10}
                max={85}
                step={1}
                disabled={isConnectedMode}
                value={roundedSpeed}
                onChange={(e) =>
                  setVehicleManualSpeed(selected.id, Number(e.target.value))
                }
                className="w-full mg-slider"
              />
              <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-secondary)] mt-1.5">
                <span>10 km/h</span>
                <span>
                  {selected.manualSpeedOverride !== null
                    ? `Manual override: ${selected.manualSpeedOverride} km/h`
                    : simulation.autoVarySpeed
                      ? 'Auto simulation variation active'
                      : 'Steady speed'}
                </span>
                <span>85 km/h</span>
              </div>
            </div>
          </div>

          {/* Speed Trend & Corridor Metrics */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[var(--text-primary)]">
                  Recent Speed Profile (Demo)
                </span>
                <span className="font-mono-tabular text-[var(--text-secondary)]">
                  Limit line: {settings.speedLimitKmh} km/h
                </span>
              </div>
              <svg viewBox="0 0 320 84" className="w-full h-24 overflow-visible">
                {/* Speed limit reference line */}
                <line
                  x1="0"
                  y1={limitY}
                  x2="320"
                  y2={limitY}
                  stroke="#F4B740"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                {/* Speed polyline */}
                {!isConnectedMode && history.length > 1 && (
                  <polyline
                    fill="none"
                    stroke={selected.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPoints}
                  />
                )}
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3">
                <span className="text-[11px] text-[var(--text-secondary)]">Distance</span>
                <p className="text-sm font-mono-tabular font-semibold text-[var(--text-primary)] mt-1">
                  {isConnectedMode ? '--' : `${selected.distanceTravelledKm.toFixed(2)} km`}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3">
                <span className="text-[11px] text-[var(--text-secondary)]">Progress</span>
                <p className="text-sm font-mono-tabular font-semibold text-[var(--text-primary)] mt-1">
                  {isConnectedMode ? '--' : `${Math.round(selected.routeProgress * 100)}%`}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3">
                <span className="text-[11px] text-[var(--text-secondary)]">Corridor</span>
                <p className="text-sm font-mono-tabular font-semibold text-[var(--text-primary)] mt-1">
                  {route.totalLengthKm.toFixed(2)} km
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
