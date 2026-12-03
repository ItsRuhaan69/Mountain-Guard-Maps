import React from 'react';
import {
  Sun,
  Moon,
  RotateCcw,
  Volume2,
  VolumeX,
  Crosshair,
  Wifi,
  AlertCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SpeedLimitSign } from '../components/SpeedLimitSign';
import { ConnectionType, MapStyleMode, TelemetryPayloadSchema } from '../types';

const EXAMPLE_TELEMETRY: TelemetryPayloadSchema = {
  roadA: {
    distanceCm: 35,
    detected: false,
    led: false,
    buzzer: false,
  },
  roadB: {
    distanceCm: 15,
    detected: true,
    led: true,
    buzzer: true,
  },
  vehicles: {
    carA: { speedKmh: 42 },
    carB: { speedKmh: 28 },
  },
};

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    simulation,
    setMultiplier,
    sensors,
    setSensorDistance,
    resetSimulation,
    triggerMapRecenter,
    connectedConfig,
    updateConnectedConfig,
    testHardwareConnection,
    isTestingConnection,
    setActivePage,
    triggerTestBuzzer,
  } = useAppState();

  return (
    <div className="space-y-5 max-w-5xl">
      {/* General Settings */}
      <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
              General &amp; Simulation Mode
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Control operating mode, visual theme, simulation speed, and buzzer audio.
            </p>
          </div>
          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#FF5C67]/45 transition-colors self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Operating Mode */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-primary)] block">
              Operating Mode
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => updateSettings({ operatingMode: 'demo' })}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  settings.operatingMode === 'demo'
                    ? 'bg-[#55E6B0] text-[#08111B]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Demo Mode
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ operatingMode: 'connected' })}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  settings.operatingMode === 'connected'
                    ? 'bg-[#54B8FF] text-[#08111B]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Connected Mode
              </button>
            </div>
          </div>

          {/* App Theme */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-primary)] block">
              App Theme
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-[#172838] text-[#F2F6FA] border border-[#54B8FF]/30'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </button>
            </div>
          </div>

          {/* Simulation Speed Multiplier */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-primary)] block">
              Simulation Speed Multiplier
            </span>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              {[0.5, 1, 2, 5].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMultiplier(m)}
                  className={`py-2 rounded-lg text-xs font-mono-tabular font-semibold transition-colors ${
                    simulation.multiplier === m
                      ? 'bg-[#54B8FF]/20 text-[#54B8FF]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m}x
                </button>
              ))}
            </div>
          </div>

          {/* Active Buzzer Sound Control */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-primary)] block">
              Active Buzzer Audio
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`flex-1 inline-flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-medium border transition-colors ${
                  settings.soundEnabled
                    ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/35'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {settings.soundEnabled ? 'Buzzer audio ON' : 'Buzzer audio muted'}
                  </span>
                </span>
                <span className="font-mono-tabular">
                  {settings.soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={triggerTestBuzzer}
                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FF5C67]/14 text-[#FF5C67] border border-[#FF5C67]/35 hover:bg-[#FF5C67]/22 transition-colors whitespace-nowrap"
              >
                Test Buzzer
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Speed & Sensor Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Speed Settings */}
        <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Speed Limit Configuration
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Updates dashboard, vehicle cards, map signs, and overspeed alerts globally.
              </p>
            </div>
            <SpeedLimitSign limitKmh={settings.speedLimitKmh} size="md" />
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs">
              <label htmlFor="settings-speed-limit" className="text-[var(--text-primary)] font-medium">
                Corridor Speed Limit
              </label>
              <span className="font-mono-tabular font-semibold text-[#54B8FF]">
                {settings.speedLimitKmh} km/h
              </span>
            </div>
            <input
              id="settings-speed-limit"
              type="range"
              min={10}
              max={100}
              step={5}
              value={settings.speedLimitKmh}
              onChange={(e) =>
                updateSettings({ speedLimitKmh: Number(e.target.value) })
              }
              className="w-full mg-slider"
            />
            <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-secondary)]">
              <span>10 km/h</span>
              <span>Default: 40 km/h</span>
              <span>100 km/h</span>
            </div>
          </div>
        </section>

        {/* Sensor Settings */}
        <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Sensor Threshold &amp; Demo Distances
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Adjust HC-SR04 trigger threshold (default 20 cm) and demo distances.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  autoSensorDetection: !settings.autoSensorDetection,
                })
              }
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border whitespace-nowrap ${
                settings.autoSensorDetection
                  ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {settings.autoSensorDetection ? 'Auto-Detect: On' : 'Manual Mode'}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="settings-threshold" className="text-[var(--text-primary)]">
                  Detection Threshold
                </label>
                <span className="font-mono-tabular text-[#55E6B0] font-semibold">
                  ≤ {settings.sensorThresholdCm} cm
                </span>
              </div>
              <input
                id="settings-threshold"
                type="range"
                min={5}
                max={40}
                step={1}
                value={settings.sensorThresholdCm}
                onChange={(e) =>
                  updateSettings({ sensorThresholdCm: Number(e.target.value) })
                }
                className="w-full mg-slider"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="settings-road-a" className="text-[var(--text-secondary)]">
                    Road A Distance
                  </label>
                  <span className="font-mono-tabular text-[var(--text-primary)]">
                    {sensors.roadA.distanceCm} cm
                  </span>
                </div>
                <input
                  id="settings-road-a"
                  type="range"
                  min={2}
                  max={60}
                  value={sensors.roadA.distanceCm}
                  onChange={(e) => setSensorDistance('roadA', Number(e.target.value))}
                  className="w-full mg-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="settings-road-b" className="text-[var(--text-secondary)]">
                    Road B Distance
                  </label>
                  <span className="font-mono-tabular text-[var(--text-primary)]">
                    {sensors.roadB.distanceCm} cm
                  </span>
                </div>
                <input
                  id="settings-road-b"
                  type="range"
                  min={2}
                  max={60}
                  value={sensors.roadB.distanceCm}
                  onChange={(e) => setSensorDistance('roadB', Number(e.target.value))}
                  className="w-full mg-slider"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Map & AQI Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Map Display Settings
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Configure visible map overlays and mountain base layer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerMapRecenter();
                setActivePage('map');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[#55E6B0]/45 transition-colors whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recenter Map</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              {
                key: 'showRoute' as const,
                label: 'Show Road A & Road B Routes',
                checked: settings.showRoute,
              },
              {
                key: 'showSensors' as const,
                label: 'Show Ultrasonic Sensor Markers',
                checked: settings.showSensors,
              },
              {
                key: 'showSpeedSigns' as const,
                label: 'Show Speed-Limit Road Signs',
                checked: settings.showSpeedSigns,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2.5 cursor-pointer"
              >
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) =>
                    updateSettings({ [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#55E6B0]"
                />
              </label>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2.5">
              <span className="text-xs font-medium text-[var(--text-primary)]">
                Map Style
              </span>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'terrain', label: 'Terrain' },
                    { id: 'satellite', label: 'Satellite' },
                    { id: 'dark', label: 'Dark' },
                    { id: 'vector', label: '2D Topo' },
                  ] as { id: MapStyleMode; label: string }[]
                ).map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => updateSettings({ mapStyle: style.id })}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                      settings.mapStyle === style.id
                        ? 'bg-[#54B8FF]/20 text-[#54B8FF]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Air Quality Settings
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Configure Demo AQI value and inspect data source status.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="settings-demo-aqi" className="text-[var(--text-primary)] font-medium">
                  Demo Base AQI Value
                </label>
                <span className="font-mono-tabular font-semibold text-[#54B8FF]">
                  {settings.demoAqiBase}
                </span>
              </div>
              <input
                id="settings-demo-aqi"
                type="range"
                min={15}
                max={350}
                value={settings.demoAqiBase}
                onChange={(e) =>
                  updateSettings({ demoAqiBase: Number(e.target.value) })
                }
                className="w-full mg-slider"
              />
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Data Source Status</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {settings.operatingMode === 'demo'
                    ? 'Demo Mode (Simulated)'
                    : 'Not Configured'}
                </span>
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed pt-1">
                Demo data — connect an air-quality provider for live readings.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Connected Mode Hardware Setup Panel */}
      <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#54B8FF]/14 text-[#54B8FF] flex items-center justify-center shrink-0">
              <Wifi className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
                Connected Mode Hardware Setup
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Integration-ready interface for future Arduino telemetry bridge &amp; live GPS/AQI feeds.
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-lg text-xs font-medium border self-start sm:self-auto ${
              connectedConfig.isConfigured
                ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            {connectedConfig.isConfigured ? 'Connected' : 'Not Configured'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="conn-type"
                  className="block text-xs font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Connection Type
                </label>
                <select
                  id="conn-type"
                  value={connectedConfig.connectionType}
                  onChange={(e) =>
                    updateConnectedConfig({
                      connectionType: e.target.value as ConnectionType,
                    })
                  }
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#54B8FF]"
                >
                  <option value="usb_serial">USB Serial Bridge (Local)</option>
                  <option value="bluetooth">Bluetooth (HC-05 / BLE)</option>
                  <option value="wifi_gateway">Wi-Fi Microcontroller Gateway</option>
                  <option value="http_api">Local HTTP JSON Telemetry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="device-name"
                  className="block text-xs font-medium text-[var(--text-primary)] mb-1.5"
                >
                  Device Name
                </label>
                <input
                  id="device-name"
                  type="text"
                  value={connectedConfig.deviceName}
                  onChange={(e) =>
                    updateConnectedConfig({ deviceName: e.target.value })
                  }
                  placeholder="MountainGuard-UNO-Bridge"
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#54B8FF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="endpoint-input"
                className="block text-xs font-medium text-[var(--text-primary)] mb-1.5"
              >
                Bridge Port or Telemetry Endpoint URL (Optional)
              </label>
              <input
                id="endpoint-input"
                type="text"
                value={connectedConfig.endpointOrPort}
                onChange={(e) =>
                  updateConnectedConfig({ endpointOrPort: e.target.value })
                }
                placeholder="e.g. http://localhost:4000/telemetry or COM3"
                className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-mono-tabular text-[var(--text-primary)] focus:outline-none focus:border-[#54B8FF]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
              <div>
                <span className="text-[var(--text-secondary)]">Last received data: </span>
                <span className="font-mono-tabular text-[var(--text-primary)]">
                  {connectedConfig.lastReceivedAt ?? 'None'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void testHardwareConnection()}
                disabled={isTestingConnection}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#54B8FF] text-[#08111B] hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap"
              >
                {isTestingConnection ? 'Testing...' : 'Test Connection'}
              </button>
            </div>

            {connectedConfig.lastTestMessage && (
              <div className="flex items-start gap-2.5 rounded-xl bg-[#F4B740]/10 border border-[#F4B740]/30 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
                <AlertCircle className="w-4 h-4 text-[#F4B740] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{connectedConfig.lastTestMessage}</span>
              </div>
            )}
          </div>

          {/* Expected Telemetry JSON Schema */}
          <div className="lg:col-span-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
            <span className="text-xs font-semibold text-[var(--text-primary)] block">
              Expected Telemetry Payload Format (Example)
            </span>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 mb-2.5">
              Illustrative JSON structure for a future Arduino gateway bridge:
            </p>
            <pre className="text-[11px] leading-relaxed font-mono-tabular text-[#55E6B0] overflow-x-auto">
              {JSON.stringify(EXAMPLE_TELEMETRY, null, 2)}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
