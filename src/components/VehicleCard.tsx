import React from 'react';
import { CarFront, CheckCircle2, AlertTriangle, AlertOctagon, Mountain } from 'lucide-react';
import { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  isConnectedMode: boolean;
  onSelect?: () => void;
}

export function VehicleCard({
  vehicle,
  isConnectedMode,
  onSelect,
}: VehicleCardProps) {
  const speedRounded = Math.round(vehicle.currentSpeedKmh);
  const delta = speedRounded - vehicle.speedLimitKmh;

  const isBlue = vehicle.colorName === 'blue';
  const accentText = isBlue ? 'text-[#54B8FF]' : 'text-[#FB923C]';
  const accentBg = isBlue ? 'bg-[#54B8FF]/14' : 'bg-[#FB923C]/14';

  const statusMeta =
    vehicle.status === 'overspeed'
      ? {
          label: 'Above Limit',
          diffLabel: `${delta} km/h over limit`,
          classes: 'bg-[#FF5C67]/14 text-[#FF5C67] border-[#FF5C67]/30',
          Icon: AlertOctagon,
        }
      : vehicle.status === 'at_limit'
        ? {
            label: 'At Limit',
            diffLabel: 'At configured limit',
            classes: 'bg-[#F4B740]/14 text-[#F4B740] border-[#F4B740]/30',
            Icon: AlertTriangle,
          }
        : {
            label: 'Safe Speed',
            diffLabel: `${Math.abs(delta)} km/h under limit`,
            classes: 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30',
            Icon: CheckCircle2,
          };

  const StatusIcon = statusMeta.Icon;

  // Semicircular speedometer arc math
  const maxGauge = Math.max(80, vehicle.speedLimitKmh + 20);
  const ratio = isConnectedMode ? 0 : Math.min(1, Math.max(0, speedRounded / maxGauge));
  const arcLength = 125.6; // pi * 40
  const dashOffset = arcLength * (1 - ratio);
  const arcColor =
    vehicle.status === 'overspeed'
      ? '#FF5C67'
      : vehicle.status === 'at_limit'
        ? '#F4B740'
        : vehicle.color;

  return (
    <div
      className={`rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5 transition-colors ${
        onSelect ? 'hover:border-[#54B8FF]/45 cursor-pointer' : ''
      }`}
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-9 h-9 rounded-xl ${accentBg} ${accentText} flex items-center justify-center shrink-0`}>
            <CarFront className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {vehicle.name}
              </h3>
              <span className="text-xs text-[var(--text-secondary)]">· {vehicle.roadName}</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
              <Mountain className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular">
                {isConnectedMode ? '-- m' : `${vehicle.elevationM}m ASL`}
              </span>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border whitespace-nowrap shrink-0 ${
            isConnectedMode
              ? 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              : statusMeta.classes
          }`}
        >
          {!isConnectedMode && <StatusIcon className="w-3 h-3" aria-hidden="true" />}
          <span>{isConnectedMode ? 'Disconnected' : statusMeta.label}</span>
        </span>
      </div>

      {/* Speedometer Gauge + Readout */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-display font-bold font-mono-tabular tracking-tight text-[var(--text-primary)]">
              {isConnectedMode ? '--' : speedRounded}
            </span>
            <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
              km/h
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {isConnectedMode
              ? `Limit ${vehicle.speedLimitKmh} km/h`
              : `${statusMeta.diffLabel}`}
          </p>
        </div>

        <svg viewBox="0 0 100 58" className="w-24 h-14 shrink-0" aria-hidden="true">
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.14"
            strokeWidth="8"
            strokeLinecap="round"
            className="text-[var(--text-secondary)]"
          />
          <path
            d="M 10 50 A 40 40 0 0 1 90 50"
            fill="none"
            stroke={arcColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.15s ease' }}
          />
          <text
            x="50"
            y="50"
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            LIM {vehicle.speedLimitKmh}
          </text>
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
        <span>Demo Distance</span>
        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
          {isConnectedMode ? '-- km' : `${vehicle.distanceTravelledKm.toFixed(2)} km`}
        </span>
      </div>
    </div>
  );
}
