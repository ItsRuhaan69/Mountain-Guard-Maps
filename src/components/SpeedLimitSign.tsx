import React from 'react';

interface SpeedLimitSignProps {
  limitKmh: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function SpeedLimitSign({
  limitKmh,
  size = 'md',
  label,
}: SpeedLimitSignProps) {
  const dims =
    size === 'sm'
      ? 'w-10 h-10 border-[3px] text-xs'
      : size === 'lg'
        ? 'w-16 h-16 border-[5px] text-xl'
        : 'w-12 h-12 border-[4px] text-sm';

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <div
        className={`${dims} rounded-full bg-white text-slate-950 border-[#E12D39] shadow-sm flex flex-col items-center justify-center font-display font-bold font-mono-tabular leading-none select-none`}
        role="img"
        aria-label={`Demo speed limit ${limitKmh} kilometers per hour`}
      >
        <span>{limitKmh}</span>
        {size === 'lg' && (
          <span className="text-[8px] font-sans font-semibold tracking-tight text-slate-600 mt-0.5">
            km/h
          </span>
        )}
      </div>
      {label && (
        <span className="text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
}
