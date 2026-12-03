import React from 'react';
import { Radio, Volume2, VolumeX, Lightbulb, ArrowUpRight } from 'lucide-react';
import { SensorUnit } from '../types';

interface SensorStatusCardProps {
  roadA: SensorUnit;
  roadB: SensorUnit;
  isConnectedMode: boolean;
  onOpenSensorsPage?: () => void;
}

export function SensorStatusCard({
  roadA,
  roadB,
  isConnectedMode,
  onOpenSensorsPage,
}: SensorStatusCardProps) {
  const units = [roadA, roadB];

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#55E6B0]/14 text-[#55E6B0] flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Mountain Guard Sensors
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isConnectedMode
                ? 'Hardware connection not configured'
                : 'Simulated HC-SR04 blind-turn nodes'}
            </p>
          </div>
        </div>

        {onOpenSensorsPage && (
          <button
            type="button"
            onClick={onOpenSensorsPage}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#54B8FF] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Configure</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-4 divide-y divide-[var(--border-subtle)]">
        {units.map((unit) => {
          const detected = !isConnectedMode && unit.detected;
          return (
            <div key={unit.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {unit.roadName}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    · {unit.boardName}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs">
                  <span
                    className={`font-medium ${
                      isConnectedMode
                        ? 'text-[var(--text-secondary)]'
                        : detected
                          ? 'text-[#FF5C67]'
                          : 'text-[#55E6B0]'
                    }`}
                  >
                    {isConnectedMode
                      ? 'Disconnected'
                      : detected
                        ? 'Object detected'
                        : 'Clear'}
                  </span>
                  {!isConnectedMode && (
                    <span className="font-mono-tabular text-[var(--text-secondary)]">
                      {unit.distanceCm} cm (≤ {unit.thresholdCm} cm)
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border ${
                    detected
                      ? 'bg-[#FF5C67]/14 text-[#FF5C67] border-[#FF5C67]/30'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                  title="LED State"
                >
                  <Lightbulb className="w-3 h-3" aria-hidden="true" />
                  <span>{detected ? 'LED ON' : 'LED OFF'}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border ${
                    detected
                      ? 'bg-[#F4B740]/14 text-[#F4B740] border-[#F4B740]/30'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                  title="Active Buzzer State"
                >
                  {detected ? (
                    <Volume2 className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{detected ? 'BUZZ ON' : 'OFF'}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
