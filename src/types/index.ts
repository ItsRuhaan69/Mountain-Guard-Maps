export type AppPage =
  | 'overview'
  | 'map'
  | 'vehicles'
  | 'sensors'
  | 'aqi'
  | 'settings';

export type OperatingMode = 'demo' | 'connected';

export type SpeedStatus = 'safe' | 'at_limit' | 'overspeed';

export type MapStyleMode = 'satellite' | 'terrain' | 'dark' | 'vector';

export interface LatLngPoint {
  lat: number;
  lng: number;
  elevationM?: number;
}

export interface RouteDefinition {
  id: 'roadA' | 'roadB';
  name: string;
  label: string;
  description: string;
  color: string;
  waypoints: LatLngPoint[];
  totalLengthKm: number;
  sensorPosition: LatLngPoint;
  speedSignPosition: LatLngPoint;
}

export interface Vehicle {
  id: 'carA' | 'carB';
  name: string;
  roadId: 'roadA' | 'roadB';
  roadName: string;
  color: string;
  colorName: 'blue' | 'orange';
  currentSpeedKmh: number;
  manualSpeedOverride: number | null;
  speedLimitKmh: number;
  position: LatLngPoint;
  elevationM: number;
  headingDeg: number;
  routeProgress: number; // 0 to 1
  distanceTravelledKm: number;
  status: SpeedStatus;
  speedHistory: number[];
}

export interface SensorUnit {
  id: 'roadA' | 'roadB';
  name: string;
  roadName: string;
  boardName: string;
  sensorModel: string;
  distanceCm: number;
  thresholdCm: number;
  detected: boolean;
  ledOn: boolean;
  buzzerOn: boolean;
  connectionState: 'simulated' | 'disconnected' | 'connected';
  position: LatLngPoint;
  lastUpdated: string;
}

export type AQICategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface AQIData {
  value: number;
  category: AQICategory;
  sourceMode: 'demo' | 'disconnected' | 'error' | 'live';
  sourceLabel: string;
  scaleName: string;
  lastUpdated: string;
  pollutants: {
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    co: number;
  };
}

export interface SimulationState {
  isRunning: boolean;
  multiplier: number; // 0.5, 1, 2, 5
  autoVarySpeed: boolean;
  elapsedSeconds: number;
  simulatedClock: string;
}

export type ConnectionType = 'usb_serial' | 'bluetooth' | 'wifi_gateway' | 'http_api';

export interface ConnectedModeConfig {
  connectionType: ConnectionType;
  deviceName: string;
  endpointOrPort: string;
  aqiProviderUrl: string;
  lastReceivedAt: string | null;
  lastTestMessage: string | null;
  isConfigured: boolean;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  operatingMode: OperatingMode;
  speedLimitKmh: number;
  sensorThresholdCm: number;
  autoSensorDetection: boolean;
  showRoute: boolean;
  showSensors: boolean;
  showSpeedSigns: boolean;
  mapStyle: MapStyleMode;
  soundEnabled: boolean;
  demoAqiBase: number;
  autoVaryAqi: boolean;
}

export interface AlertItem {
  id: string;
  type: 'overspeed' | 'sensor' | 'info';
  severity: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  timestamp: string;
}

export interface TelemetryPayloadSchema {
  roadA: {
    distanceCm: number;
    detected: boolean;
    led: boolean;
    buzzer: boolean;
  };
  roadB: {
    distanceCm: number;
    detected: boolean;
    led: boolean;
    buzzer: boolean;
  };
  vehicles: {
    carA: {
      speedKmh: number;
    };
    carB: {
      speedKmh: number;
    };
  };
}
