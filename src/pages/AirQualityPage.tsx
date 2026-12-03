import React from 'react';
import { Wind, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { getIndianAQIMeta, INDIAN_AQI_SCALE } from '../utils/aqi';

export function AirQualityPage() {
  const { aqi, settings, updateSettings, setActivePage } = useAppState();
  const isDemo = settings.operatingMode === 'demo';
  const meta = getIndianAQIMeta(aqi.value);

  return (
    <div className="space-y-5">
      {/* Main AQI Hero Card */}
      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${meta.color}1F`,
                color: meta.color,
              }}
            >
              <Wind className="w-7 h-7" aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
                  {isDemo ? 'Demo Air Quality Monitor' : 'Live Air Quality Monitor'}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    isDemo
                      ? 'bg-[#54B8FF]/14 text-[#54B8FF] border-[#54B8FF]/30'
                      : 'bg-[#F4B740]/14 text-[#F4B740] border-[#F4B740]/30'
                  }`}
                >
                  {isDemo ? (
                    <>
                      <Info className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Demo AQI (Illustrative)</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Provider Not Connected</span>
                    </>
                  )}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] mt-1.5">
                Scale: <strong className="text-[var(--text-primary)]">{aqi.scaleName}</strong> · Updated{' '}
                <span className="font-mono-tabular">
                  {isDemo ? aqi.lastUpdated : '--:--:--'}
                </span>
              </p>

              <p className="text-xs text-[var(--text-secondary)] mt-2 max-w-xl">
                {aqi.sourceLabel}
              </p>
            </div>
          </div>

          {/* Numeric AQI Display */}
          <div className="flex items-center gap-5 shrink-0 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-6 py-4">
            <div>
              <span className="text-xs text-[var(--text-secondary)] block">
                {isDemo ? 'Demo AQI' : 'Live AQI'}
              </span>
              <span className="text-5xl font-display font-bold font-mono-tabular text-[var(--text-primary)]">
                {isDemo ? aqi.value : '--'}
              </span>
            </div>
            <div className="h-12 w-px bg-[var(--border-subtle)]" aria-hidden="true" />
            <div>
              <span
                className="text-sm font-semibold block"
                style={{ color: isDemo ? meta.color : 'var(--text-secondary)' }}
              >
                {isDemo ? aqi.category : 'Unavailable'}
              </span>
              <span className="text-xs text-[var(--text-secondary)] block mt-0.5 max-w-[180px]">
                {isDemo ? meta.advisory : 'Configure an external AQI provider in Settings.'}
              </span>
            </div>
          </div>
        </div>

        {/* Demo AQI Controls */}
        {isDemo ? (
          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="demo-aqi-slider" className="font-medium text-[var(--text-primary)]">
                  Adjust Demo Base AQI
                </label>
                <span className="font-mono-tabular text-[#54B8FF] font-semibold">
                  {settings.demoAqiBase}
                </span>
              </div>
              <input
                id="demo-aqi-slider"
                type="range"
                min={15}
                max={350}
                step={1}
                value={settings.demoAqiBase}
                onChange={(e) =>
                  updateSettings({ demoAqiBase: Number(e.target.value) })
                }
                className="w-full mg-slider"
              />
            </div>

            <button
              type="button"
              onClick={() => updateSettings({ autoVaryAqi: !settings.autoVaryAqi })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                settings.autoVaryAqi
                  ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{settings.autoVaryAqi ? 'Gradual Drift: On' : 'Gradual Drift: Off'}</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-secondary)]">
              No real AQI API key or endpoint is configured. Demo values are paused in Connected Mode so simulated numbers are never mistaken for live readings.
            </p>
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#54B8FF] text-[#08111B] hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Configure Provider
            </button>
          </div>
        )}
      </div>

      {/* Illustrative Pollutant Breakdown & NAQI Scale */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Pollutant Breakdown {isDemo ? '(Illustrative Demo)' : '(Disconnected)'}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Derived strictly for demonstration when no live AQI station is connected.
          </p>

          <div className="mt-4 space-y-3">
            {[
              { name: 'PM2.5', unit: 'µg/m³', val: aqi.pollutants.pm25 },
              { name: 'PM10', unit: 'µg/m³', val: aqi.pollutants.pm10 },
              { name: 'NO₂', unit: 'µg/m³', val: aqi.pollutants.no2 },
              { name: 'O₃', unit: 'µg/m³', val: aqi.pollutants.o3 },
              { name: 'CO', unit: 'mg/m³', val: aqi.pollutants.co },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2.5"
              >
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {item.name}
                </span>
                <span className="text-xs font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {isDemo ? `${item.val} ${item.unit}` : `-- ${item.unit}`}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Indian National AQI (NAQI) Scale Reference
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Standardized 6-band categories used across Indian air-quality monitoring stations.
          </p>

          <div className="mt-4 space-y-2.5">
            {INDIAN_AQI_SCALE.map((band) => {
              const isActive = isDemo && band.category === aqi.category;
              return (
                <div
                  key={band.category}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 border transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-elevated)] border-[#54B8FF]/50'
                      : 'bg-[var(--bg-elevated)]/50 border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: band.color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {band.category}
                      </span>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">
                        {band.advisory}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-[var(--text-primary)] shrink-0">
                    {band.range}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
