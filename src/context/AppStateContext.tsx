import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  haversineDistanceKm,
  interpolateAlongPolyline,
  ROUTES,
} from '../data/routes';
import {
  AlertItem,
  AQIData,
  AppPage,
  AppSettings,
  ConnectedModeConfig,
  SensorUnit,
  SimulationState,
  SpeedStatus,
  Vehicle,
} from '../types';
import { deriveIllustrativePollutants, getIndianAQIMeta } from '../utils/aqi';
import {
  getAudioUnlocked,
  playAlertBeep,
  playTestBuzzerSequence,
  setBuzzerLoopActive,
  unlockAudio,
} from '../utils/sound';

const SETTINGS_STORAGE_KEY = 'mountain_guard_maps_settings_v2';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  operatingMode: 'demo',
  speedLimitKmh: 40,
  sensorThresholdCm: 20,
  autoSensorDetection: true,
  showRoute: true,
  showSensors: true,
  showSpeedSigns: true,
  mapStyle: 'terrain',
  soundEnabled: true,
  demoAqiBase: 78,
  autoVaryAqi: true,
};

function loadSavedSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      speedLimitKmh:
        typeof parsed.speedLimitKmh === 'number'
          ? Math.min(100, Math.max(10, parsed.speedLimitKmh))
          : DEFAULT_SETTINGS.speedLimitKmh,
      sensorThresholdCm:
        typeof parsed.sensorThresholdCm === 'number'
          ? Math.min(40, Math.max(5, parsed.sensorThresholdCm))
          : DEFAULT_SETTINGS.sensorThresholdCm,
      demoAqiBase:
        typeof parsed.demoAqiBase === 'number'
          ? Math.min(350, Math.max(15, parsed.demoAqiBase))
          : DEFAULT_SETTINGS.demoAqiBase,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function computeSpeedStatus(speedKmh: number, limitKmh: number): SpeedStatus {
  const roundedSpeed = Math.round(speedKmh);
  const roundedLimit = Math.round(limitKmh);
  if (roundedSpeed > roundedLimit) return 'overspeed';
  if (roundedSpeed === roundedLimit) return 'at_limit';
  return 'safe';
}

function formatSimClock(elapsedSeconds: number): string {
  const baseMinutes = 8 * 60 + 30;
  const totalSec = Math.floor(baseMinutes * 60 + elapsedSeconds);
  const hrs = Math.floor(totalSec / 3600) % 24;
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function createInitialVehicles(speedLimitKmh: number): Record<'carA' | 'carB', Vehicle> {
  const startA = interpolateAlongPolyline(ROUTES.roadA.waypoints, 0.16);
  const startB = interpolateAlongPolyline(ROUTES.roadB.waypoints, 0.14);

  return {
    carA: {
      id: 'carA',
      name: 'Car A',
      roadId: 'roadA',
      roadName: 'Road A',
      color: '#54B8FF',
      colorName: 'blue',
      currentSpeedKmh: 42,
      manualSpeedOverride: null,
      speedLimitKmh,
      position: startA.position,
      elevationM: startA.elevationM,
      headingDeg: startA.headingDeg,
      routeProgress: 0.16,
      distanceTravelledKm: 0,
      status: computeSpeedStatus(42, speedLimitKmh),
      speedHistory: [36, 38, 39, 41, 42],
    },
    carB: {
      id: 'carB',
      name: 'Car B',
      roadId: 'roadB',
      roadName: 'Road B',
      color: '#FB923C',
      colorName: 'orange',
      currentSpeedKmh: 28,
      manualSpeedOverride: null,
      speedLimitKmh,
      position: startB.position,
      elevationM: startB.elevationM,
      headingDeg: startB.headingDeg,
      routeProgress: 0.14,
      distanceTravelledKm: 0,
      status: computeSpeedStatus(28, speedLimitKmh),
      speedHistory: [24, 25, 26, 27, 28],
    },
  };
}

function createInitialSensors(
  thresholdCm: number,
  mode: 'demo' | 'connected'
): Record<'roadA' | 'roadB', SensorUnit> {
  const distA = 35;
  const distB = 32;
  const detA = distA <= thresholdCm;
  const detB = distB <= thresholdCm;
  return {
    roadA: {
      id: 'roadA',
      name: 'Road A Sensor Unit',
      roadName: 'Road A',
      boardName: 'Arduino UNO #1',
      sensorModel: 'HC-SR04 Ultrasonic',
      distanceCm: distA,
      thresholdCm,
      detected: detA,
      ledOn: detA,
      buzzerOn: detA,
      connectionState: mode === 'demo' ? 'simulated' : 'disconnected',
      position: ROUTES.roadA.sensorPosition,
      lastUpdated: '08:30:00',
    },
    roadB: {
      id: 'roadB',
      name: 'Road B Sensor Unit',
      roadName: 'Road B',
      boardName: 'Arduino UNO #2',
      sensorModel: 'HC-SR04 Ultrasonic',
      distanceCm: distB,
      thresholdCm,
      detected: detB,
      ledOn: detB,
      buzzerOn: detB,
      connectionState: mode === 'demo' ? 'simulated' : 'disconnected',
      position: ROUTES.roadB.sensorPosition,
      lastUpdated: '08:30:00',
    },
  };
}

interface AppStateContextValue {
  activePage: AppPage;
  setActivePage: (page: AppPage) => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  simulation: SimulationState;
  togglePlayPause: () => void;
  setMultiplier: (multiplier: number) => void;
  setAutoVarySpeed: (enabled: boolean) => void;
  resetSimulation: () => void;
  vehicles: Record<'carA' | 'carB', Vehicle>;
  setVehicleManualSpeed: (id: 'carA' | 'carB', speedKmh: number | null) => void;
  sensors: Record<'roadA' | 'roadB', SensorUnit>;
  setSensorDistance: (id: 'roadA' | 'roadB', distanceCm: number, disableAuto?: boolean) => void;
  aqi: AQIData;
  alerts: AlertItem[];
  dismissAlert: (id: string) => void;
  clearAlerts: () => void;
  recenterSignal: number;
  triggerMapRecenter: () => void;
  connectedConfig: ConnectedModeConfig;
  updateConnectedConfig: (partial: Partial<ConnectedModeConfig>) => void;
  testHardwareConnection: () => Promise<void>;
  isTestingConnection: boolean;
  audioUnlocked: boolean;
  triggerTestBuzzer: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<AppPage>('overview');
  const [settings, setSettings] = useState<AppSettings>(() => loadSavedSettings());
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [audioUnlocked, setAudioUnlocked] = useState(() => getAudioUnlocked());

  const [simulation, setSimulation] = useState<SimulationState>({
    isRunning: true,
    multiplier: 1,
    autoVarySpeed: true,
    elapsedSeconds: 0,
    simulatedClock: formatSimClock(0),
  });

  const [vehicles, setVehicles] = useState<Record<'carA' | 'carB', Vehicle>>(() =>
    createInitialVehicles(settings.speedLimitKmh)
  );
  const [sensors, setSensors] = useState<Record<'roadA' | 'roadB', SensorUnit>>(() =>
    createInitialSensors(settings.sensorThresholdCm, settings.operatingMode)
  );

  const [aqi, setAqi] = useState<AQIData>(() => {
    const meta = getIndianAQIMeta(settings.demoAqiBase);
    return {
      value: settings.demoAqiBase,
      category: meta.category,
      sourceMode: settings.operatingMode === 'demo' ? 'demo' : 'disconnected',
      sourceLabel:
        settings.operatingMode === 'demo'
          ? 'Demo data — connect an air-quality provider for live readings.'
          : 'No live AQI provider configured.',
      scaleName: 'Indian National AQI (NAQI)',
      lastUpdated: '08:30:00',
      pollutants: deriveIllustrativePollutants(settings.demoAqiBase),
    };
  });

  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectedConfig, setConnectedConfig] = useState<ConnectedModeConfig>({
    connectionType: 'usb_serial',
    deviceName: 'MountainGuard-UNO-Bridge',
    endpointOrPort: '',
    aqiProviderUrl: '',
    lastReceivedAt: null,
    lastTestMessage: null,
    isConfigured: false,
  });

  const prevOverspeedRef = useRef<{ carA: boolean; carB: boolean }>({
    carA: false,
    carB: false,
  });
  const prevSensorDetectRef = useRef<{ roadA: boolean; roadB: boolean }>({
    roadA: false,
    roadB: false,
  });
  const lastAlertTimeRef = useRef<Record<string, number>>({});
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const simulationRef = useRef(simulation);
  simulationRef.current = simulation;
  const elapsedRef = useRef(0);
  const lastHistoryPushRef = useRef(0);

  // Unlock browser Web Audio cleanly on first user interaction
  useEffect(() => {
    const handleGesture = () => {
      if (unlockAudio()) {
        setAudioUnlocked(true);
      }
    };
    window.addEventListener('pointerdown', handleGesture, { once: true });
    window.addEventListener('keydown', handleGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist harmless settings
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Continuous Active Buzzer Audio loop whenever either sensor buzzer is ON and audio is enabled
  useEffect(() => {
    const anyBuzzerActive =
      settings.operatingMode === 'demo' &&
      settings.soundEnabled &&
      simulation.isRunning &&
      (sensors.roadA.buzzerOn || sensors.roadB.buzzerOn);

    setBuzzerLoopActive(anyBuzzerActive);
    return () => {
      setBuzzerLoopActive(false);
    };
  }, [
    settings.operatingMode,
    settings.soundEnabled,
    simulation.isRunning,
    sensors.roadA.buzzerOn,
    sensors.roadB.buzzerOn,
  ]);

  const pushAlert = useCallback(
    (key: string, alert: Omit<AlertItem, 'id' | 'timestamp'>) => {
      const now = Date.now();
      const last = lastAlertTimeRef.current[key] ?? 0;
      if (now - last < 4500) return;
      lastAlertTimeRef.current[key] = now;

      const timestamp = formatSimClock(elapsedRef.current);
      const id = `${key}-${now}`;

      setAlerts((prev) => [{ ...alert, id, timestamp }, ...prev].slice(0, 4));

      if (settingsRef.current.soundEnabled && alert.type === 'overspeed') {
        playAlertBeep('overspeed');
      }
    },
    []
  );

  // Keep vehicle speed limit and status synced when speedLimitKmh changes
  useEffect(() => {
    setVehicles((prev) => ({
      carA: {
        ...prev.carA,
        speedLimitKmh: settings.speedLimitKmh,
        status: computeSpeedStatus(prev.carA.currentSpeedKmh, settings.speedLimitKmh),
      },
      carB: {
        ...prev.carB,
        speedLimitKmh: settings.speedLimitKmh,
        status: computeSpeedStatus(prev.carB.currentSpeedKmh, settings.speedLimitKmh),
      },
    }));
  }, [settings.speedLimitKmh]);

  // Keep sensor thresholds and operating mode synced
  useEffect(() => {
    setSensors((prev) => {
      const detA = prev.roadA.distanceCm <= settings.sensorThresholdCm;
      const detB = prev.roadB.distanceCm <= settings.sensorThresholdCm;
      const connState =
        settings.operatingMode === 'demo'
          ? 'simulated'
          : connectedConfig.isConfigured
            ? 'connected'
            : 'disconnected';

      return {
        roadA: {
          ...prev.roadA,
          thresholdCm: settings.sensorThresholdCm,
          detected: detA,
          ledOn: detA,
          buzzerOn: detA,
          connectionState: connState,
        },
        roadB: {
          ...prev.roadB,
          thresholdCm: settings.sensorThresholdCm,
          detected: detB,
          ledOn: detB,
          buzzerOn: detB,
          connectionState: connState,
        },
      };
    });
  }, [settings.sensorThresholdCm, settings.operatingMode, connectedConfig.isConfigured]);

  // Keep AQI source synced when mode or base changes
  useEffect(() => {
    const val = settings.demoAqiBase;
    const meta = getIndianAQIMeta(val);
    if (settings.operatingMode === 'demo') {
      setAqi((prev) => ({
        ...prev,
        value: val,
        category: meta.category,
        sourceMode: 'demo',
        sourceLabel: 'Demo data — connect an air-quality provider for live readings.',
        pollutants: deriveIllustrativePollutants(val),
      }));
    } else {
      setAqi((prev) => ({
        ...prev,
        sourceMode: connectedConfig.aqiProviderUrl ? 'error' : 'disconnected',
        sourceLabel: connectedConfig.aqiProviderUrl
          ? 'External AQI provider configured — no live response received.'
          : 'Hardware / AQI provider not configured. Switch to Demo Mode or configure an AQI endpoint.',
      }));
    }
  }, [settings.operatingMode, settings.demoAqiBase, connectedConfig.aqiProviderUrl]);

  // Detect overspeed transitions
  useEffect(() => {
    if (settings.operatingMode !== 'demo') return;

    (['carA', 'carB'] as const).forEach((id) => {
      const car = vehicles[id];
      const isOver = car.status === 'overspeed';
      if (isOver && !prevOverspeedRef.current[id]) {
        const diff = Math.max(1, Math.round(car.currentSpeedKmh - car.speedLimitKmh));
        pushAlert(`overspeed-${id}`, {
          type: 'overspeed',
          severity: 'warning',
          title: `${car.name} Above Demo Speed Limit`,
          message: `${car.name} (${car.roadName}) at ${Math.round(car.currentSpeedKmh)} km/h — ${diff} km/h above ${car.speedLimitKmh} km/h demo limit.`,
        });
      }
      prevOverspeedRef.current[id] = isOver;
    });
  }, [vehicles, settings.operatingMode, pushAlert]);

  // Detect sensor object-detection transitions
  useEffect(() => {
    if (settings.operatingMode !== 'demo') return;

    (['roadA', 'roadB'] as const).forEach((id) => {
      const sensor = sensors[id];
      if (sensor.detected && !prevSensorDetectRef.current[id]) {
        pushAlert(`sensor-${id}`, {
          type: 'sensor',
          severity: 'danger',
          title: `${sensor.roadName} Blind-Turn Alert`,
          message: `HC-SR04 detected object at ${sensor.distanceCm} cm (≤ ${sensor.thresholdCm} cm). LED & Active Buzzer ON.`,
        });
      }
      prevSensorDetectRef.current[id] = sensor.detected;
    });
  }, [sensors, settings.operatingMode, pushAlert]);

  // Main requestAnimationFrame Simulation Loop
  useEffect(() => {
    let rafId: number;
    let lastTimestamp = performance.now();

    const step = (now: number) => {
      const rawDt = Math.min(0.1, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      const currentSim = simulationRef.current;
      const currentSettings = settingsRef.current;

      if (currentSim.isRunning && currentSettings.operatingMode === 'demo' && rawDt > 0) {
        const simDt = rawDt * currentSim.multiplier;
        elapsedRef.current += simDt;
        const t = elapsedRef.current;
        const clockStr = formatSimClock(t);

        const pushHistory = t - lastHistoryPushRef.current >= 1.2;
        if (pushHistory) {
          lastHistoryPushRef.current = t;
        }

        setSimulation((prev) => ({
          ...prev,
          elapsedSeconds: t,
          simulatedClock: clockStr,
        }));

        let nextCarAPos = ROUTES.roadA.waypoints[0];
        let nextCarBPos = ROUTES.roadB.waypoints[0];

        setVehicles((prev) => {
          const nextVehicle = (
            car: Vehicle,
            routeLengthKm: number,
            waypoints: typeof ROUTES.roadA.waypoints,
            minKmh: number,
            maxKmh: number,
            phase: number
          ): Vehicle => {
            let nextSpeed = car.currentSpeedKmh;
            if (car.manualSpeedOverride !== null) {
              nextSpeed = car.manualSpeedOverride;
            } else if (currentSim.autoVarySpeed) {
              const mid = (minKmh + maxKmh) / 2;
              const amp = (maxKmh - minKmh) / 2;
              const target =
                mid +
                amp *
                  (0.72 * Math.sin(t * 0.22 + phase) +
                    0.28 * Math.cos(t * 0.09 + phase * 1.7));
              nextSpeed =
                car.currentSpeedKmh +
                (target - car.currentSpeedKmh) * Math.min(1, simDt * 1.5);
            }

            const kmCovered = (nextSpeed / 3600) * simDt * 2.2;
            const progressDelta = routeLengthKm > 0 ? kmCovered / routeLengthKm : 0;
            const nextProgress = (car.routeProgress + progressDelta) % 1;
            const geo = interpolateAlongPolyline(waypoints, nextProgress);

            const nextHistory = pushHistory
              ? [...car.speedHistory.slice(-19), Math.round(nextSpeed)]
              : car.speedHistory;

            return {
              ...car,
              currentSpeedKmh: nextSpeed,
              speedLimitKmh: currentSettings.speedLimitKmh,
              position: geo.position,
              elevationM: geo.elevationM,
              headingDeg: geo.headingDeg,
              routeProgress: nextProgress,
              distanceTravelledKm: car.distanceTravelledKm + kmCovered,
              status: computeSpeedStatus(nextSpeed, currentSettings.speedLimitKmh),
              speedHistory: nextHistory,
            };
          };

          const updatedA = nextVehicle(
            prev.carA,
            ROUTES.roadA.totalLengthKm,
            ROUTES.roadA.waypoints,
            20,
            55,
            0.75
          );
          const updatedB = nextVehicle(
            prev.carB,
            ROUTES.roadB.totalLengthKm,
            ROUTES.roadB.waypoints,
            15,
            45,
            3.4
          );

          nextCarAPos = updatedA.position;
          nextCarBPos = updatedB.position;

          return { carA: updatedA, carB: updatedB };
        });

        // Auto-simulate HC-SR04 detection when cars approach the blind-turn sensor zone
        if (currentSettings.autoSensorDetection) {
          const distToSensorAKm = haversineDistanceKm(
            nextCarAPos,
            ROUTES.roadA.sensorPosition
          );
          const distToSensorBKm = haversineDistanceKm(
            nextCarBPos,
            ROUTES.roadB.sensorPosition
          );

          const computeSensorCm = (geoDistKm: number, clearCm: number): number => {
            const triggerZoneKm = 0.13; // ~130m approach zone along mountain pass
            if (geoDistKm <= triggerZoneKm) {
              const ratio = geoDistKm / triggerZoneKm;
              return Math.max(6, Math.round(6 + ratio * 14)); // 6 cm to 20 cm
            }
            return clearCm;
          };

          const simCmA = computeSensorCm(distToSensorAKm, 35);
          const simCmB = computeSensorCm(distToSensorBKm, 32);
          const thresh = currentSettings.sensorThresholdCm;

          setSensors((prev) => {
            const detA = simCmA <= thresh;
            const detB = simCmB <= thresh;
            if (
              prev.roadA.distanceCm === simCmA &&
              prev.roadB.distanceCm === simCmB &&
              prev.roadA.detected === detA &&
              prev.roadB.detected === detB
            ) {
              return prev;
            }
            return {
              roadA: {
                ...prev.roadA,
                distanceCm: simCmA,
                thresholdCm: thresh,
                detected: detA,
                ledOn: detA,
                buzzerOn: detA,
                lastUpdated: clockStr,
              },
              roadB: {
                ...prev.roadB,
                distanceCm: simCmB,
                thresholdCm: thresh,
                detected: detB,
                ledOn: detB,
                buzzerOn: detB,
                lastUpdated: clockStr,
              },
            };
          });
        }

        // Subtle gradual demo AQI drift
        if (currentSettings.autoVaryAqi && pushHistory) {
          const drift = Math.round(Math.sin(t * 0.08) * 6 + Math.cos(t * 0.03) * 3);
          const nextAqi = Math.min(480, Math.max(15, currentSettings.demoAqiBase + drift));
          const meta = getIndianAQIMeta(nextAqi);
          setAqi((prev) => ({
            ...prev,
            value: nextAqi,
            category: meta.category,
            lastUpdated: clockStr,
            pollutants: deriveIllustrativePollutants(nextAqi),
          }));
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    if (partial.soundEnabled) {
      unlockAudio();
      setAudioUnlocked(true);
    }
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const togglePlayPause = useCallback(() => {
    unlockAudio();
    setAudioUnlocked(true);
    setSimulation((prev) => ({ ...prev, isRunning: !prev.isRunning }));
  }, []);

  const setMultiplier = useCallback((multiplier: number) => {
    setSimulation((prev) => ({ ...prev, multiplier }));
  }, []);

  const setAutoVarySpeed = useCallback((enabled: boolean) => {
    setSimulation((prev) => ({ ...prev, autoVarySpeed: enabled }));
    if (enabled) {
      setVehicles((prev) => ({
        carA: { ...prev.carA, manualSpeedOverride: null },
        carB: { ...prev.carB, manualSpeedOverride: null },
      }));
    }
  }, []);

  const setVehicleManualSpeed = useCallback((id: 'carA' | 'carB', speedKmh: number | null) => {
    setVehicles((prev) => {
      const car = prev[id];
      const nextSpeed = speedKmh !== null ? speedKmh : car.currentSpeedKmh;
      return {
        ...prev,
        [id]: {
          ...car,
          manualSpeedOverride: speedKmh,
          currentSpeedKmh: nextSpeed,
          status: computeSpeedStatus(nextSpeed, settingsRef.current.speedLimitKmh),
        },
      };
    });
  }, []);

  const setSensorDistance = useCallback(
    (id: 'roadA' | 'roadB', distanceCm: number, disableAuto = true) => {
      unlockAudio();
      setAudioUnlocked(true);
      if (disableAuto && settingsRef.current.autoSensorDetection) {
        setSettings((prev) => ({ ...prev, autoSensorDetection: false }));
      }
      const clamped = Math.min(60, Math.max(2, Math.round(distanceCm)));
      const threshold = settingsRef.current.sensorThresholdCm;
      const detected = clamped <= threshold;
      const clock = formatSimClock(elapsedRef.current);

      setSensors((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          distanceCm: clamped,
          thresholdCm: threshold,
          detected,
          ledOn: detected,
          buzzerOn: detected,
          lastUpdated: clock,
        },
      }));
    },
    []
  );

  const resetSimulation = useCallback(() => {
    elapsedRef.current = 0;
    lastHistoryPushRef.current = 0;
    prevOverspeedRef.current = { carA: false, carB: false };
    prevSensorDetectRef.current = { roadA: false, roadB: false };
    lastAlertTimeRef.current = {};

    setSimulation((prev) => ({
      ...prev,
      elapsedSeconds: 0,
      simulatedClock: formatSimClock(0),
      autoVarySpeed: true,
    }));

    setSettings((prev) => ({
      ...prev,
      autoSensorDetection: true,
    }));

    setVehicles(createInitialVehicles(settingsRef.current.speedLimitKmh));
    setSensors(
      createInitialSensors(
        settingsRef.current.sensorThresholdCm,
        settingsRef.current.operatingMode
      )
    );

    const meta = getIndianAQIMeta(settingsRef.current.demoAqiBase);
    setAqi({
      value: settingsRef.current.demoAqiBase,
      category: meta.category,
      sourceMode: settingsRef.current.operatingMode === 'demo' ? 'demo' : 'disconnected',
      sourceLabel:
        settingsRef.current.operatingMode === 'demo'
          ? 'Demo data — connect an air-quality provider for live readings.'
          : 'No live AQI provider configured.',
      scaleName: 'Indian National AQI (NAQI)',
      lastUpdated: formatSimClock(0),
      pollutants: deriveIllustrativePollutants(settingsRef.current.demoAqiBase),
    });

    setAlerts([]);
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const triggerMapRecenter = useCallback(() => {
    setRecenterSignal((s) => s + 1);
  }, []);

  const updateConnectedConfig = useCallback((partial: Partial<ConnectedModeConfig>) => {
    setConnectedConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const triggerTestBuzzer = useCallback(() => {
    setAudioUnlocked(true);
    setSettings((prev) => ({ ...prev, soundEnabled: true }));
    playTestBuzzerSequence();
  }, []);

  const testHardwareConnection = useCallback(async () => {
    setIsTestingConnection(true);
    try {
      const endpoint = connectedConfig.endpointOrPort.trim();
      if (!endpoint) {
        setConnectedConfig((prev) => ({
          ...prev,
          isConfigured: false,
          lastTestMessage:
            'Hardware connection not configured. Enter a local bridge URL or switch to Demo Mode to run the interactive simulation.',
        }));
        return;
      }

      if (connectedConfig.connectionType === 'http_api' && /^https?:\/\//i.test(endpoint)) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 3000);
        try {
          const res = await fetch(endpoint, { signal: controller.signal });
          window.clearTimeout(timer);
          if (!res.ok) {
            setConnectedConfig((prev) => ({
              ...prev,
              isConfigured: false,
              lastTestMessage: `Endpoint responded with HTTP ${res.status}. Telemetry stream unavailable.`,
            }));
          } else {
            const json = await res.json();
            if (json && json.roadA && json.roadB) {
              setConnectedConfig((prev) => ({
                ...prev,
                isConfigured: true,
                lastReceivedAt: new Date().toLocaleTimeString(),
                lastTestMessage: 'Live telemetry endpoint verified.',
              }));
            } else {
              setConnectedConfig((prev) => ({
                ...prev,
                isConfigured: false,
                lastTestMessage:
                  'Endpoint reachable, but payload does not match Mountain Guard telemetry schema.',
              }));
            }
          }
        } catch {
          window.clearTimeout(timer);
          setConnectedConfig((prev) => ({
            ...prev,
            isConfigured: false,
            lastTestMessage:
              'Unable to reach telemetry endpoint. Verify the local gateway or microcontroller bridge is running.',
          }));
        }
      } else {
        setConnectedConfig((prev) => ({
          ...prev,
          isConfigured: false,
          lastTestMessage:
            'Direct browser connection to Arduino UNO boards requires a local serial bridge or Wi-Fi gateway. Connection support is not configured.',
        }));
      }
    } finally {
      setIsTestingConnection(false);
    }
  }, [connectedConfig.endpointOrPort, connectedConfig.connectionType]);

  return (
    <AppStateContext.Provider
      value={{
        activePage,
        setActivePage,
        settings,
        updateSettings,
        simulation,
        togglePlayPause,
        setMultiplier,
        setAutoVarySpeed,
        resetSimulation,
        vehicles,
        setVehicleManualSpeed,
        sensors,
        setSensorDistance,
        aqi,
        alerts,
        dismissAlert,
        clearAlerts,
        recenterSignal,
        triggerMapRecenter,
        connectedConfig,
        updateConnectedConfig,
        testHardwareConnection,
        isTestingConnection,
        audioUnlocked,
        triggerTestBuzzer,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
