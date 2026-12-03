import React from 'react';
import { Wind, ArrowUpRight } from 'lucide-react';
import { AQIData } from '../types';
import { getIndianAQIMeta } from '../utils/aqi';

interface AQICardProps {
  aqi: AQIData;
  onOpenPage?: () => void;
}

export function AQICard({ aqi, onOpenPage }: AQICardProps) {
  const meta = getIndianAQIMeta(aqi.value);
  const isDemo = aqi.sourceMode === 'demo';

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${meta.color}1F`, color: meta.color }}
          >
            <Wind className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Air Quality Index
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {isDemo ? 'Illustrative Demo AQI' : 'Provider Disconnected'} · {aqi.scaleName}
            </p>
          </div>
        </div>

        {onOpenPage && (
          <button
            type="button"
            onClick={onOpenPage}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#54B8FF] hover:underline whitespace-nowrap shrink-0"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2.5">
          <span className="text-3xl font-display font-bold font-mono-tabular text-[var(--text-primary)]">
            {isDemo ? aqi.value : '--'}
          </span>
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border"
            style={{
              color: isDemo ? meta.color : 'var(--text-secondary)',
              backgroundColor: isDemo ? `${meta.color}1A` : 'var(--bg-elevated)',
              borderColor: isDemo ? `${meta.color}40` : 'var(--border-subtle)',
            }}
          >
            {isDemo ? aqi.category : 'Not Configured'}
          </span>
        </div>

        <div className="text-right text-[11px] text-[var(--text-secondary)]">
          <span className="block">Updated</span>
          <span className="font-mono-tabular">{isDemo ? aqi.lastUpdated : '--:--:--'}</span>
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--text-secondary)] leading-relaxed">
        {aqi.sourceLabel}
      </p>
    </div>
  );
}
