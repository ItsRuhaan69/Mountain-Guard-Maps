import React from 'react';
import { Pause, Play, RotateCcw, Gauge } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

const MULTIPLIERS = [0.5, 1, 2, 5];

export function SimulationControls({ compact = false }: { compact?: boolean }) {
  const {
    simulation,
    settings,
    togglePlayPause,
    setMultiplier,
    setAutoVarySpeed,
    resetSimulation,
  } = useAppState();

  const isDemo = settings.operatingMode === 'demo';

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <button
        type="button"
        onClick={togglePlayPause}
        disabled={!isDemo}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55E6B0] ${
          !isDemo
            ? 'opacity-45 cursor-not-allowed bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
            : simulation.isRunning
              ? 'bg-[#F4B740]/15 text-[#F4B740] border border-[#F4B740]/35 hover:bg-[#F4B740]/22'
              : 'bg-[#55E6B0] text-[#08111B] hover:bg-[#46d39f]'
        }`}
        aria-label={simulation.isRunning ? 'Pause simulation' : 'Play simulation'}
      >
        {simulation.isRunning ? (
          <>
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pause</span>
          </>
        ) : (
          <>
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={resetSimulation}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#54B8FF]/40 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54B8FF]"
        aria-label="Reset simulation to initial demo state"
      >
        <RotateCcw className="w-3.5 h-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
        <span>Reset</span>
      </button>

      <div
        className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
        role="group"
        aria-label="Simulation speed multiplier"
      >
        {MULTIPLIERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMultiplier(m)}
            disabled={!isDemo}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-medium transition-colors whitespace-nowrap shrink-0 ${
              simulation.multiplier === m
                ? 'bg-[#54B8FF]/20 text-[#54B8FF]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {m}x
          </button>
        ))}
      </div>

      {!compact && (
        <button
          type="button"
          onClick={() => setAutoVarySpeed(!simulation.autoVarySpeed)}
          disabled={!isDemo}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
            simulation.autoVarySpeed
              ? 'bg-[#55E6B0]/12 text-[#55E6B0] border-[#55E6B0]/30'
              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Toggle automatic smooth speed variation"
        >
          <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{simulation.autoVarySpeed ? 'Auto Speed: On' : 'Manual Speed'}</span>
        </button>
      )}
    </div>
  );
}
