import React from 'react';
import { Mountain } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export function MountainElevationStrip() {
  const { vehicles, settings } = useAppState();
  const isConnectedMode = settings.operatingMode === 'connected';

  // Car A goes left -> blind turn apex (center); Car B goes right -> blind turn apex (center)
  const carAX = 40 + vehicles.carA.routeProgress * 440;
  const carAY = 112 - ((vehicles.carA.elevationM - 1840) / 260) * 78;

  const carBX = 960 - vehicles.carB.routeProgress * 440;
  const carBY = 112 - ((vehicles.carB.elevationM - 1840) / 260) * 78;

  return (
    <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Mountain className="w-4 h-4 text-[#55E6B0]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Mountain Ridge Elevation Profile
          </h3>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Visualizes uphill Road A and downhill Road B meeting at the Blind Hairpin Apex (2,045m)
        </p>
      </div>

      <svg viewBox="0 0 1000 132" className="w-full h-28 sm:h-32 overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="elev-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#55E6B0" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#55E6B0" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Mountain Ridge Terrain Polygon */}
        <path
          d="M 20 116 L 140 96 L 280 76 L 410 46 L 500 32 L 590 42 L 730 62 L 870 84 L 980 104 L 980 122 L 20 122 Z"
          fill="url(#elev-area)"
        />
        <path
          d="M 20 116 L 140 96 L 280 76 L 410 46 L 500 32 L 590 42 L 730 62 L 870 84 L 980 104"
          fill="none"
          stroke="#55E6B0"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Blind Hairpin Summit Line */}
        <line
          x1="500"
          y1="14"
          x2="500"
          y2="122"
          stroke="#F4B740"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
        <text
          x="500"
          y="12"
          textAnchor="middle"
          fill="#F4B740"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Blind Hairpin Turn (2,045m)
        </text>

        <text x="24" y="106" fill="var(--text-secondary)" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Road A · 1,845m
        </text>
        <text x="976" y="94" textAnchor="end" fill="var(--text-secondary)" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Road B · 1,902m
        </text>

        {!isConnectedMode && (
          <>
            {/* Car A Marker */}
            <g transform={`translate(${carAX.toFixed(1)}, ${carAY.toFixed(1)})`}>
              <circle r="7" fill="#54B8FF" stroke="#08111B" strokeWidth="2.5" />
              <text
                x="0"
                y="-12"
                textAnchor="middle"
                fill="#54B8FF"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                Car A ({vehicles.carA.elevationM}m)
              </text>
            </g>

            {/* Car B Marker */}
            <g transform={`translate(${carBX.toFixed(1)}, ${carBY.toFixed(1)})`}>
              <circle r="7" fill="#FB923C" stroke="#08111B" strokeWidth="2.5" />
              <text
                x="0"
                y="-12"
                textAnchor="middle"
                fill="#FB923C"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                Car B ({vehicles.carB.elevationM}m)
              </text>
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
