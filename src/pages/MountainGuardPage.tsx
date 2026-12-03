import React from 'react';
import {
  Cpu,
  Radio,
  Lightbulb,
  Volume2,
  VolumeX,
  AlertTriangle,
  Usb,
  Bluetooth,
  Wifi,
  Info,
  CarFront,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { SensorUnit } from '../types';

function SensorUnitPanel({
  unit,
  isConnectedMode,
  onDistanceChange,
}: {
  unit: SensorUnit;
  isConnectedMode: boolean;
  onDistanceChange: (cm: number) => void;
}) {
  const detected = !isConnectedMode && unit.detected;
  const waveRadius = Math.min(100, Math.max(18, (unit.distanceCm / 60) * 100));

  return (
    <div
      className={`rounded-2xl bg-[var(--bg-card)] border p-5 sm:p-6 transition-colors ${
        detected ? 'border-[#FF5C67]/50' : 'border-[var(--border-subtle)]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
            {unit.name}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {unit.boardName} · {unit.sensorModel} · LED + Active Buzzer
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 ${
            isConnectedMode
              ? 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              : detected
                ? 'bg-[#FF5C67]/15 text-[#FF5C67] border-[#FF5C67]/35'
                : 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30'
          }`}
        >
          {isConnectedMode
            ? 'Disconnected'
            : detected
              ? 'Object detected'
              : 'Clear'}
        </span>
      </div>

      {/* Warning Banner when object detected */}
      {detected && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#FF5C67]/12 border border-[#FF5C67]/35 px-3.5 py-2.5 text-xs text-[#FF5C67]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Blind-turn warning active:</strong> Vehicle/object detected at{' '}
            <span className="font-mono-tabular font-semibold">{unit.distanceCm} cm</span>{' '}
            (≤ {unit.thresholdCm} cm). LED &amp; Active Buzzer ON!
          </span>
        </div>
      )}

      {/* Clean Technical SVG Representation */}
      <div className="mt-5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-7">
            <svg viewBox="0 0 320 135" className="w-full h-32" aria-hidden="true">
              {/* Arduino UNO Board Outline */}
              <rect
                x="10"
                y="26"
                width="92"
                height="78"
                rx="8"
                fill="#0D2B3E"
                stroke="#54B8FF"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <rect x="6" y="42" width="12" height="18" rx="2" fill="#91A4B7" />
              <rect x="34" y="54" width="38" height="16" rx="2" fill="#172838" stroke="#54B8FF" strokeOpacity="0.4" />
              <text x="53" y="42" textAnchor="middle" fill="#91A4B7" fontSize="8" fontFamily="JetBrains Mono, monospace">
                UNO R3
              </text>
              <text x="53" y="88" textAnchor="middle" fill="#54B8FF" fontSize="8" fontFamily="JetBrains Mono, monospace">
                {unit.roadName}
              </text>

              {/* Wiring */}
              <path d="M 102 52 L 130 52" stroke="#55E6B0" strokeWidth="1.5" />
              <path d="M 102 74 L 130 74" stroke="#F4B740" strokeWidth="1.5" />

              {/* HC-SR04 Ultrasonic Module */}
              <rect
                x="130"
                y="34"
                width="44"
                height="62"
                rx="6"
                fill="#111F2D"
                stroke={detected ? '#FF5C67' : '#55E6B0'}
                strokeWidth="1.5"
              />
              <circle cx="152" cy="50" r="10" fill="#08111B" stroke="#91A4B7" strokeWidth="1.5" />
              <circle cx="152" cy="79" r="10" fill="#08111B" stroke="#91A4B7" strokeWidth="1.5" />
              <text x="152" y="108" textAnchor="middle" fill="#91A4B7" fontSize="8" fontFamily="JetBrains Mono, monospace">
                HC-SR04
              </text>

              {/* Ultrasonic Beam Waves & Target Object */}
              {!isConnectedMode && (
                <g>
                  <path
                    d="M 184 52 Q 192 65 184 78"
                    fill="none"
                    stroke={detected ? '#FF5C67' : '#55E6B0'}
                    strokeOpacity="0.7"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M 196 44 Q 208 65 196 86"
                    fill="none"
                    stroke={detected ? '#FF5C67' : '#55E6B0'}
                    strokeOpacity="0.45"
                    strokeWidth="1.4"
                  />
                  <rect
                    x={186 + waveRadius * 1.05}
                    y="36"
                    width="12"
                    height="58"
                    rx="4"
                    fill={detected ? '#FF5C67' : '#54B8FF'}
                    fillOpacity="0.85"
                  />
                </g>
              )}
            </svg>
          </div>

          {/* Hardware Component Readouts */}
          <div className="sm:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#54B8FF]" aria-hidden="true" />
                <span>Controller</span>
              </span>
              <span className="font-medium text-[var(--text-primary)]">{unit.boardName}</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-[#55E6B0]" aria-hidden="true" />
                <span>Distance</span>
              </span>
              <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                {isConnectedMode ? '-- cm' : `${unit.distanceCm} cm`}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Warning LED</span>
              </span>
              <span
                className={`font-mono-tabular font-semibold ${
                  detected ? 'text-[#FF5C67]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {isConnectedMode ? 'UNKNOWN' : detected ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                {detected ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#F4B740]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Active Buzzer</span>
              </span>
              <span
                className={`font-mono-tabular font-semibold ${
                  detected ? 'text-[#F4B740]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {isConnectedMode ? 'UNKNOWN' : detected ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Distance Slider */}
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <label
            htmlFor={`sensor-slider-${unit.id}`}
            className="font-medium text-[var(--text-primary)]"
          >
            Simulate Approaching Object Distance ({unit.roadName})
          </label>
          <span className="font-mono-tabular font-semibold text-[#55E6B0]">
            {isConnectedMode ? '-- cm' : `${unit.distanceCm} cm`}
          </span>
        </div>

        <input
          id={`sensor-slider-${unit.id}`}
          type="range"
          min={2}
          max={60}
          step={1}
          disabled={isConnectedMode}
          value={unit.distanceCm}
          onChange={(e) => onDistanceChange(Number(e.target.value))}
          className="w-full mg-slider"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-[var(--text-secondary)]">
            Trigger threshold: ≤ {unit.thresholdCm} cm
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '35 cm · Clear', value: 35 },
              { label: '20 cm · Limit', value: 20 },
              { label: '15 cm · Alert', value: 15 },
              { label: '5 cm · Close', value: 5 },
            ].map((preset) => (
              <button
                key={preset.value}
                type="button"
                disabled={isConnectedMode}
                onClick={() => onDistanceChange(preset.value)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                  unit.distanceCm === preset.value && !isConnectedMode
                    ? 'bg-[#54B8FF]/16 text-[#54B8FF] border-[#54B8FF]/35'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MountainGuardPage() {
  const {
    settings,
    updateSettings,
    sensors,
    setSensorDistance,
    triggerTestBuzzer,
  } = useAppState();
  const isConnectedMode = settings.operatingMode === 'connected';

  return (
    <div className="space-y-5">
      {/* Beginner-Friendly 3-Step Visual Explanation */}
      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
              How Mountain Guard Protects Blind Mountain Turns
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
              On narrow mountain hairpins, drivers cannot see oncoming traffic around the cliff bend. Two Arduino UNO units watch both approaches and warn oncoming drivers before they collide.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  autoSensorDetection: !settings.autoSensorDetection,
                })
              }
              disabled={isConnectedMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                settings.autoSensorDetection
                  ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/35'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <CarFront className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {settings.autoSensorDetection
                  ? 'Auto-Detect Cars: On'
                  : 'Manual Slider Mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={triggerTestBuzzer}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FF5C67]/15 text-[#FF5C67] border border-[#FF5C67]/35 hover:bg-[#FF5C67]/25 transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Test Buzzer Sound</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                settings.soundEnabled
                  ? 'bg-[#54B8FF]/15 text-[#54B8FF] border-[#54B8FF]/35'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{settings.soundEnabled ? 'Buzzer Audio: ON' : 'Buzzer Audio: Muted'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
            <span className="text-xs font-semibold text-[#54B8FF]">
              01. Ultrasonic Detection
            </span>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              HC-SR04 ultrasonic sensors measure the distance of any vehicle approaching the hairpin curve.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
            <span className="text-xs font-semibold text-[#55E6B0]">
              02. Threshold Check (≤ {settings.sensorThresholdCm} cm)
            </span>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              When distance drops to {settings.sensorThresholdCm} cm or less, the Arduino UNO flags an oncoming vehicle.
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5">
            <span className="text-xs font-semibold text-[#F4B740]">
              03. LED + Active Buzzer Alert
            </span>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              The warning LED lights up and the 5V active buzzer sounds a repeating alert tone to warn drivers.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
          <span className="text-xs text-[var(--text-secondary)]">
            Adjust prototype trigger threshold (default 20 cm):
          </span>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={settings.sensorThresholdCm}
              onChange={(e) =>
                updateSettings({ sensorThresholdCm: Number(e.target.value) })
              }
              aria-label="Sensor detection threshold in centimeters"
              className="w-36 mg-slider"
            />
            <span className="font-mono-tabular font-bold text-xs text-[#55E6B0]">
              ≤ {settings.sensorThresholdCm} cm
            </span>
          </div>
        </div>
      </div>

      {/* Road A & Road B Arduino Units */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SensorUnitPanel
          unit={sensors.roadA}
          isConnectedMode={isConnectedMode}
          onDistanceChange={(cm) => setSensorDistance('roadA', cm)}
        />
        <SensorUnitPanel
          unit={sensors.roadB}
          isConnectedMode={isConnectedMode}
          onDistanceChange={(cm) => setSensorDistance('roadB', cm)}
        />
      </div>

      {/* Hardware Limitation & Future Integration Architecture */}
      <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex items-start gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <Info className="w-5 h-5 text-[#54B8FF] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Hardware Architecture &amp; Future Live Telemetry
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
              The physical Mountain Guard model uses two standalone Arduino UNO boards without built-in network radios, so sensor readings do not stream automatically to a web browser. In Demo Mode, moving cars or sliders simulate object detection around the {settings.sensorThresholdCm} cm prototype threshold. To connect real hardware in Connected Mode, select one of the bridge architectures below:
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Usb className="w-4 h-4 text-[#55E6B0]" aria-hidden="true" />
              <span>USB Serial Local Bridge</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
              Connect both Arduino UNO boards via USB to a laptop running a small Node.js/Python serial bridge that forwards JSON readings to Mountain Guard Maps over local HTTP/WebSocket.
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Bluetooth className="w-4 h-4 text-[#54B8FF]" aria-hidden="true" />
              <span>Bluetooth (HC-05 / BLE)</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
              Pair an HC-05 or HM-10 module on each Arduino UNO UART port to relay ultrasonic distance telemetry wirelessly to a nearby tablet or gateway device.
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Wifi className="w-4 h-4 text-[#F4B740]" aria-hidden="true" />
              <span>Wi-Fi Gateway (ESP8266/ESP32)</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
              Forward Road A &amp; Road B detection states through an ESP32/ESP8266 Wi-Fi microcontroller to publish live JSON telemetry directly to the Connected Mode endpoint.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
