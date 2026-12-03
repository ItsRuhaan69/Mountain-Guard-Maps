import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  Minus,
  Plus,
  RefreshCw,
  AlertTriangle,
  Mountain,
  CheckCircle2,
  Volume2,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  BLIND_TURN_POINT,
  MAP_CENTER,
  ROAD_A_WAYPOINTS,
  ROAD_B_WAYPOINTS,
  ROUTES,
} from '../data/routes';
import { LatLngPoint, MapStyleMode, SensorUnit, Vehicle } from '../types';

interface LiveMapCanvasProps {
  heightClass?: string;
}

type PopupSelection =
  | { type: 'vehicle'; id: 'carA' | 'carB' }
  | { type: 'sensor'; id: 'roadA' | 'roadB' }
  | null;

// Geographic bounds matching Mussoorie–Kempty mountain ridge corridor
const BOUNDS = {
  minLat: 30.4792,
  maxLat: 30.4888,
  minLng: 78.0315,
  maxLng: 78.0492,
};

function projectToSvg(pt: LatLngPoint): { x: number; y: number } {
  const x = ((pt.lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * 1000;
  const y = ((BOUNDS.maxLat - pt.lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * 620;
  return { x, y };
}

function buildSvgPath(points: LatLngPoint[]): string {
  return points
    .map((p, idx) => {
      const { x, y } = projectToSvg(p);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function createVehicleDivIcon(vehicle: Vehicle, isConnectedMode: boolean): L.DivIcon {
  const speedText = isConnectedMode ? '--' : `${Math.round(vehicle.currentSpeedKmh)}`;
  const isOver = !isConnectedMode && vehicle.status === 'overspeed';
  const ringColor = isOver ? '#FF5C67' : vehicle.color;

  return L.divIcon({
    className: 'mg-vehicle-icon',
    iconSize: [52, 54],
    iconAnchor: [26, 26],
    html: `
      <div style="position:relative;width:52px;height:54px;display:flex;align-items:center;justify-content:center;">
        <div style="width:38px;height:38px;border-radius:999px;background:#08111B;border:3px solid ${ringColor};box-shadow:0 6px 16px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;transform:rotate(${vehicle.headingDeg}deg);transition:transform 0.12s linear;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2.5L18.5 19.5L12 15.8L5.5 19.5L12 2.5Z" fill="${vehicle.color}" />
          </svg>
        </div>
        <div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);background:#0D1925;color:#F2F6FA;border:1.5px solid ${ringColor};border-radius:7px;padding:1px 6px;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;line-height:1.25;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.4);">
          ${vehicle.name}: ${speedText}
        </div>
      </div>
    `,
  });
}

function createSensorDivIcon(sensor: SensorUnit, isConnectedMode: boolean): L.DivIcon {
  const isAlert = !isConnectedMode && sensor.detected;
  const color = isConnectedMode ? '#91A4B7' : isAlert ? '#FF5C67' : '#55E6B0';

  return L.divIcon({
    className: 'mg-sensor-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    html: `
      <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
        ${
          isAlert
            ? `<div class="sensor-warning-ring" style="position:absolute;inset:0;border-radius:999px;border:2.5px solid #FF5C67;"></div>`
            : ''
        }
        <div style="width:26px;height:26px;border-radius:8px;background:#0D1925;border:2px solid ${color};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">
            <circle cx="12" cy="14" r="2.2" fill="${color}" />
            <path d="M8.5 10.5a5 5 0 0 1 7 0" />
            <path d="M5.5 7.5a9.5 9.5 0 0 1 13 0" />
          </svg>
        </div>
      </div>
    `,
  });
}

function createSpeedSignIcon(limitKmh: number): L.DivIcon {
  return L.divIcon({
    className: 'mg-speed-sign-icon',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    html: `
      <div style="width:34px;height:34px;border-radius:999px;background:#FFFFFF;border:4px solid #E12D39;color:#0F172A;display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;box-shadow:0 4px 10px rgba(0,0,0,0.4);">
        ${limitKmh}
      </div>
    `,
  });
}

function createRoadLabelIcon(text: string, color: string): L.DivIcon {
  return L.divIcon({
    className: 'mg-road-label',
    iconSize: [130, 24],
    iconAnchor: [65, 12],
    html: `
      <div style="display:inline-flex;align-items:center;justify-content:center;background:rgba(8,17,27,0.88);border:1px solid ${color};color:#F2F6FA;border-radius:8px;padding:2px 8px;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.35);">
        ${text}
      </div>
    `,
  });
}

function createBlindTurnIcon(): L.DivIcon {
  return L.divIcon({
    className: 'mg-blind-turn-icon',
    iconSize: [140, 32],
    iconAnchor: [70, 16],
    html: `
      <div style="display:inline-flex;align-items:center;gap:5px;background:#172838;border:1.5px solid #F4B740;color:#F4B740;border-radius:9px;padding:3px 9px;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
        <span>▲ Blind Hairpin</span>
      </div>
    `,
  });
}

const MAP_STYLES: { id: MapStyleMode; label: string }[] = [
  { id: 'terrain', label: 'Mountain Terrain' },
  { id: 'satellite', label: 'Satellite' },
  { id: 'dark', label: 'Dark Nav' },
  { id: 'vector', label: 'Topographic 2D' },
];

export function LiveMapCanvas({
  heightClass = 'h-[480px] sm:h-[560px] lg:h-[620px]',
}: LiveMapCanvasProps) {
  const {
    settings,
    updateSettings,
    vehicles,
    sensors,
    recenterSignal,
    triggerMapRecenter,
  } = useAppState();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const carAMarkerRef = useRef<L.Marker | null>(null);
  const carBMarkerRef = useRef<L.Marker | null>(null);
  const sensorAMarkerRef = useRef<L.Marker | null>(null);
  const sensorBMarkerRef = useRef<L.Marker | null>(null);
  const sensorAZoneRef = useRef<L.Circle | null>(null);
  const sensorBZoneRef = useRef<L.Circle | null>(null);
  const speedSignAMarkerRef = useRef<L.Marker | null>(null);
  const speedSignBMarkerRef = useRef<L.Marker | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const sensorLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const speedSignLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [tilesFailed, setTilesFailed] = useState(false);
  const [tileRetryKey, setTileRetryKey] = useState(0);
  const [vectorZoom, setVectorZoom] = useState(1);
  const [vectorPan, setVectorPan] = useState({ x: 0, y: 0 });
  const [isDraggingVector, setIsDraggingVector] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [selectedPopup, setSelectedPopup] = useState<PopupSelection>(null);

  const isConnectedMode = settings.operatingMode === 'connected';
  const useVectorFallback = settings.mapStyle === 'vector' || tilesFailed;

  const anySensorAlert = !isConnectedMode && (sensors.roadA.detected || sensors.roadB.detected);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [MAP_CENTER.lat, MAP_CENTER.lng],
      zoom: 16,
      minZoom: 13,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    const routeGroup = L.layerGroup().addTo(map);
    const sensorGroup = L.layerGroup().addTo(map);
    const speedSignGroup = L.layerGroup().addTo(map);

    // Road asphalt outer casing for visual clarity
    L.polyline(
      ROAD_A_WAYPOINTS.map((p): L.LatLngTuple => [p.lat, p.lng]),
      {
        color: '#08111B',
        weight: 11,
        opacity: 0.75,
        lineJoin: 'round',
      }
    ).addTo(routeGroup);

    L.polyline(
      ROAD_B_WAYPOINTS.map((p): L.LatLngTuple => [p.lat, p.lng]),
      {
        color: '#08111B',
        weight: 11,
        opacity: 0.75,
        lineJoin: 'round',
      }
    ).addTo(routeGroup);

    // Colored Road A & Road B center paths
    L.polyline(
      ROAD_A_WAYPOINTS.map((p): L.LatLngTuple => [p.lat, p.lng]),
      {
        color: '#54B8FF',
        weight: 5,
        opacity: 0.95,
        lineJoin: 'round',
      }
    ).addTo(routeGroup);

    L.polyline(
      ROAD_B_WAYPOINTS.map((p): L.LatLngTuple => [p.lat, p.lng]),
      {
        color: '#FB923C',
        weight: 5,
        opacity: 0.95,
        dashArray: '10 7',
        lineJoin: 'round',
      }
    ).addTo(routeGroup);

    // Clear beginner-friendly road labels
    L.marker([30.4818, 78.0352], {
      icon: createRoadLabelIcon('Road A · Uphill', '#54B8FF'),
      interactive: false,
    }).addTo(routeGroup);

    L.marker([30.4867, 78.0454], {
      icon: createRoadLabelIcon('Road B · Downhill', '#FB923C'),
      interactive: false,
    }).addTo(routeGroup);

    // Blind Turn Apex Marker
    L.marker([BLIND_TURN_POINT.lat, BLIND_TURN_POINT.lng], {
      icon: createBlindTurnIcon(),
      zIndexOffset: 250,
    })
      .bindPopup(
        `<div style="font-size:12px;line-height:1.45;"><strong>Blind Hairpin Turn (2,045m)</strong><br/>Cars cannot see around this mountain bend. Road A &amp; Road B ultrasonic sensors monitor both approaches.</div>`
      )
      .addTo(routeGroup);

    // Ultrasonic Sensor Detection Zones
    const zoneA = L.circle([sensors.roadA.position.lat, sensors.roadA.position.lng], {
      radius: 95,
      color: '#55E6B0',
      fillColor: '#55E6B0',
      fillOpacity: 0.12,
      weight: 1.5,
      dashArray: '4 4',
    }).addTo(sensorGroup);

    const zoneB = L.circle([sensors.roadB.position.lat, sensors.roadB.position.lng], {
      radius: 95,
      color: '#55E6B0',
      fillColor: '#55E6B0',
      fillOpacity: 0.12,
      weight: 1.5,
      dashArray: '4 4',
    }).addTo(sensorGroup);

    // Sensor Markers
    const sensorAMarker = L.marker(
      [sensors.roadA.position.lat, sensors.roadA.position.lng],
      { icon: createSensorDivIcon(sensors.roadA, isConnectedMode), zIndexOffset: 350 }
    ).addTo(sensorGroup);

    const sensorBMarker = L.marker(
      [sensors.roadB.position.lat, sensors.roadB.position.lng],
      { icon: createSensorDivIcon(sensors.roadB, isConnectedMode), zIndexOffset: 350 }
    ).addTo(sensorGroup);

    sensorAMarker.on('click', () => setSelectedPopup({ type: 'sensor', id: 'roadA' }));
    sensorBMarker.on('click', () => setSelectedPopup({ type: 'sensor', id: 'roadB' }));

    // Vehicle Markers
    const carAMarker = L.marker(
      [vehicles.carA.position.lat, vehicles.carA.position.lng],
      { icon: createVehicleDivIcon(vehicles.carA, isConnectedMode), zIndexOffset: 550 }
    ).addTo(map);

    const carBMarker = L.marker(
      [vehicles.carB.position.lat, vehicles.carB.position.lng],
      { icon: createVehicleDivIcon(vehicles.carB, isConnectedMode), zIndexOffset: 550 }
    ).addTo(map);

    carAMarker.on('click', () => setSelectedPopup({ type: 'vehicle', id: 'carA' }));
    carBMarker.on('click', () => setSelectedPopup({ type: 'vehicle', id: 'carB' }));

    // Speed Sign Markers
    const signAMarker = L.marker(
      [ROUTES.roadA.speedSignPosition.lat, ROUTES.roadA.speedSignPosition.lng],
      { icon: createSpeedSignIcon(settings.speedLimitKmh), zIndexOffset: 220 }
    ).addTo(speedSignGroup);

    const signBMarker = L.marker(
      [ROUTES.roadB.speedSignPosition.lat, ROUTES.roadB.speedSignPosition.lng],
      { icon: createSpeedSignIcon(settings.speedLimitKmh), zIndexOffset: 220 }
    ).addTo(speedSignGroup);

    mapRef.current = map;
    routeLayerGroupRef.current = routeGroup;
    sensorLayerGroupRef.current = sensorGroup;
    speedSignLayerGroupRef.current = speedSignGroup;
    carAMarkerRef.current = carAMarker;
    carBMarkerRef.current = carBMarker;
    sensorAMarkerRef.current = sensorAMarker;
    sensorBMarkerRef.current = sensorBMarker;
    sensorAZoneRef.current = zoneA;
    sensorBZoneRef.current = zoneB;
    speedSignAMarkerRef.current = signAMarker;
    speedSignBMarkerRef.current = signBMarker;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Manage Leaflet Tile Layer (Mountain Terrain, Satellite, Dark Nav) + Fallback
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (settings.mapStyle === 'vector') {
      return;
    }

    let errorCount = 0;
    let loadCount = 0;

    let tileUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
    let attribution =
      'Tiles &copy; Esri &mdash; OpenStreetMap contributors';

    if (settings.mapStyle === 'satellite') {
      tileUrl =
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Imagery &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics';
    } else if (settings.mapStyle === 'dark') {
      tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO';
    }

    const layer = L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 18,
      crossOrigin: true,
    });

    layer.on('tileload', () => {
      loadCount += 1;
      setTilesFailed(false);
    });

    layer.on('tileerror', () => {
      errorCount += 1;
      if (loadCount === 0 && errorCount >= 3) {
        setTilesFailed(true);
      }
    });

    layer.addTo(map);
    tileLayerRef.current = layer;

    const timeout = window.setTimeout(() => {
      if (loadCount === 0 && errorCount > 0) {
        setTilesFailed(true);
      }
    }, 3500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [settings.mapStyle, tileRetryKey]);

  // Toggle Layer Visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerGroupRef.current) {
      if (settings.showRoute && !map.hasLayer(routeLayerGroupRef.current)) {
        routeLayerGroupRef.current.addTo(map);
      } else if (!settings.showRoute && map.hasLayer(routeLayerGroupRef.current)) {
        map.removeLayer(routeLayerGroupRef.current);
      }
    }

    if (sensorLayerGroupRef.current) {
      if (settings.showSensors && !map.hasLayer(sensorLayerGroupRef.current)) {
        sensorLayerGroupRef.current.addTo(map);
      } else if (!settings.showSensors && map.hasLayer(sensorLayerGroupRef.current)) {
        map.removeLayer(sensorLayerGroupRef.current);
      }
    }

    if (speedSignLayerGroupRef.current) {
      if (settings.showSpeedSigns && !map.hasLayer(speedSignLayerGroupRef.current)) {
        speedSignLayerGroupRef.current.addTo(map);
      } else if (!settings.showSpeedSigns && map.hasLayer(speedSignLayerGroupRef.current)) {
        map.removeLayer(speedSignLayerGroupRef.current);
      }
    }
  }, [settings.showRoute, settings.showSensors, settings.showSpeedSigns]);

  // Update Vehicle Markers
  useEffect(() => {
    if (carAMarkerRef.current) {
      carAMarkerRef.current.setLatLng([vehicles.carA.position.lat, vehicles.carA.position.lng]);
      carAMarkerRef.current.setIcon(createVehicleDivIcon(vehicles.carA, isConnectedMode));
    }
    if (carBMarkerRef.current) {
      carBMarkerRef.current.setLatLng([vehicles.carB.position.lat, vehicles.carB.position.lng]);
      carBMarkerRef.current.setIcon(createVehicleDivIcon(vehicles.carB, isConnectedMode));
    }
  }, [vehicles, isConnectedMode]);

  // Update Sensor Markers & Detection Zone Color
  useEffect(() => {
    if (sensorAMarkerRef.current) {
      sensorAMarkerRef.current.setIcon(createSensorDivIcon(sensors.roadA, isConnectedMode));
    }
    if (sensorBMarkerRef.current) {
      sensorBMarkerRef.current.setIcon(createSensorDivIcon(sensors.roadB, isConnectedMode));
    }
    if (sensorAZoneRef.current) {
      const colA = isConnectedMode ? '#91A4B7' : sensors.roadA.detected ? '#FF5C67' : '#55E6B0';
      sensorAZoneRef.current.setStyle({ color: colA, fillColor: colA, fillOpacity: sensors.roadA.detected ? 0.22 : 0.1 });
    }
    if (sensorBZoneRef.current) {
      const colB = isConnectedMode ? '#91A4B7' : sensors.roadB.detected ? '#FF5C67' : '#55E6B0';
      sensorBZoneRef.current.setStyle({ color: colB, fillColor: colB, fillOpacity: sensors.roadB.detected ? 0.22 : 0.1 });
    }
  }, [sensors, isConnectedMode]);

  // Update Speed Limit Sign Icons
  useEffect(() => {
    const icon = createSpeedSignIcon(settings.speedLimitKmh);
    speedSignAMarkerRef.current?.setIcon(icon);
    speedSignBMarkerRef.current?.setIcon(icon);
  }, [settings.speedLimitKmh]);

  // Handle Recenter Signal
  useEffect(() => {
    if (recenterSignal === 0) return;
    if (mapRef.current) {
      mapRef.current.setView([MAP_CENTER.lat, MAP_CENTER.lng], 16, { animate: true });
    }
    setVectorZoom(1);
    setVectorPan({ x: 0, y: 0 });
  }, [recenterSignal]);

  const handleZoomIn = () => {
    if (useVectorFallback) {
      setVectorZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)));
    } else {
      mapRef.current?.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (useVectorFallback) {
      setVectorZoom((z) => Math.max(0.85, +(z - 0.25).toFixed(2)));
    } else {
      mapRef.current?.zoomOut();
    }
  };

  const roadAPath = useMemo(() => buildSvgPath(ROAD_A_WAYPOINTS), []);
  const roadBPath = useMemo(() => buildSvgPath(ROAD_B_WAYPOINTS), []);
  const carASvg = projectToSvg(vehicles.carA.position);
  const carBSvg = projectToSvg(vehicles.carB.position);
  const sensorASvg = projectToSvg(sensors.roadA.position);
  const sensorBSvg = projectToSvg(sensors.roadB.position);
  const signASvg = projectToSvg(ROUTES.roadA.speedSignPosition);
  const signBSvg = projectToSvg(ROUTES.roadB.speedSignPosition);
  const blindApexSvg = projectToSvg(BLIND_TURN_POINT);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)] select-none shadow-lg`}
    >
      {/* Leaflet Interactive Map Layer */}
      <div
        ref={mapContainerRef}
        className={`absolute inset-0 w-full h-full z-0 ${
          useVectorFallback ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-label="Interactive Mountain Guard mountain pass map"
      />

      {/* Rich Alpine Topographic Vector Map (used when Topographic 2D selected or tiles offline) */}
      {useVectorFallback && (
        <div
          className="absolute inset-0 z-10 overflow-hidden cursor-grab active:cursor-grabbing bg-[#091521]"
          onPointerDown={(e) => {
            setIsDraggingVector(true);
            dragStartRef.current = {
              x: e.clientX,
              y: e.clientY,
              panX: vectorPan.x,
              panY: vectorPan.y,
            };
          }}
          onPointerMove={(e) => {
            if (!isDraggingVector) return;
            setVectorPan({
              x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
              y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
            });
          }}
          onPointerUp={() => setIsDraggingVector(false)}
          onPointerLeave={() => setIsDraggingVector(false)}
        >
          <svg
            viewBox="0 0 1000 620"
            className="w-full h-full"
            style={{
              transform: `translate(${vectorPan.x}px, ${vectorPan.y}px) scale(${vectorZoom})`,
              transformOrigin: 'center center',
              transition: isDraggingVector ? 'none' : 'transform 0.2s ease',
            }}
          >
            <defs>
              <linearGradient id="alpine-bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C1E2E" />
                <stop offset="55%" stopColor="#091521" />
                <stop offset="100%" stopColor="#060E17" />
              </linearGradient>
              <linearGradient id="ridge-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#163046" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#091521" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            <rect width="1000" height="620" fill="url(#alpine-bg)" />

            {/* Distant Himalayan Mountain Peaks Backdrop */}
            <path
              d="M 0 210 L 120 120 L 235 175 L 365 88 L 495 150 L 635 72 L 775 142 L 900 95 L 1000 155 L 1000 320 L 0 320 Z"
              fill="url(#ridge-fill)"
            />
            <path
              d="M 0 210 L 120 120 L 235 175 L 365 88 L 495 150 L 635 72 L 775 142 L 900 95 L 1000 155"
              fill="none"
              stroke="#54B8FF"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />

            {/* Topographic Elevation Contours */}
            <g fill="none" stroke="#55E6B0" strokeOpacity="0.14">
              <ellipse cx="505" cy="245" rx="340" ry="165" strokeWidth="1.2" />
              <ellipse cx="505" cy="245" rx="245" ry="120" strokeWidth="1.2" />
              <ellipse cx="505" cy="245" rx="150" ry="78" strokeDasharray="5 5" strokeWidth="1.2" />
              <path d="M -30 560 Q 240 440 500 370 T 1030 280" strokeWidth="1.2" />
              <path d="M -30 500 Q 250 385 500 315 T 1030 220" strokeWidth="1.2" />
            </g>

            {/* Elevation Labels */}
            <text x="505" y="182" textAnchor="middle" fill="#91A4B7" fontSize="10" fontFamily="JetBrains Mono, monospace">
              SUMMIT RIDGE · 2,085m ASL
            </text>
            <text x="120" y="578" fill="#91A4B7" fontSize="10" fontFamily="JetBrains Mono, monospace">
              WEST VALLEY · 1,845m ASL
            </text>
            <text x="865" y="578" textAnchor="end" fill="#91A4B7" fontSize="10" fontFamily="JetBrains Mono, monospace">
              EAST VALLEY · 1,902m ASL
            </text>

            {/* Alpine Pine Tree Clusters */}
            {[
              [140, 290], [170, 310], [205, 285], [760, 315], [800, 335], [835, 295],
              [310, 495], [345, 515], [685, 480], [720, 505],
            ].map(([tx, ty], idx) => (
              <g key={idx} transform={`translate(${tx}, ${ty})`} opacity="0.45">
                <polygon points="0,-14 -7,0 7,0" fill="#55E6B0" fillOpacity="0.35" />
                <polygon points="0,-8 -9,6 9,6" fill="#55E6B0" fillOpacity="0.25" />
              </g>
            ))}

            {/* Mountain Roads */}
            {settings.showRoute && (
              <g>
                <path
                  d={roadAPath}
                  fill="none"
                  stroke="#040A11"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={roadBPath}
                  fill="none"
                  stroke="#040A11"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={roadAPath}
                  fill="none"
                  stroke="#54B8FF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={roadBPath}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth="6"
                  strokeDasharray="12 8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Beginner-Friendly Road Callouts */}
                <g transform="translate(180, 485)">
                  <rect x="-66" y="-14" width="132" height="24" rx="8" fill="#08111B" stroke="#54B8FF" strokeWidth="1.2" />
                  <text x="0" y="2" textAnchor="middle" fill="#F2F6FA" fontSize="11" fontWeight="600">
                    Road A · Uphill
                  </text>
                </g>

                <g transform="translate(810, 145)">
                  <rect x="-72" y="-14" width="144" height="24" rx="8" fill="#08111B" stroke="#FB923C" strokeWidth="1.2" />
                  <text x="0" y="2" textAnchor="middle" fill="#F2F6FA" fontSize="11" fontWeight="600">
                    Road B · Downhill
                  </text>
                </g>

                {/* Blind Hairpin Turn Apex */}
                <g transform={`translate(${blindApexSvg.x}, ${blindApexSvg.y})`}>
                  <rect
                    x="-62"
                    y="-40"
                    width="124"
                    height="26"
                    rx="8"
                    fill="#172838"
                    stroke="#F4B740"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-23"
                    textAnchor="middle"
                    fill="#F4B740"
                    fontSize="11"
                    fontWeight="700"
                  >
                    ▲ Blind Hairpin
                  </text>
                  <circle r="7" fill="#F4B740" />
                </g>
              </g>
            )}

            {/* Speed Limit Signs */}
            {settings.showSpeedSigns && (
              <g>
                {[signASvg, signBSvg].map((pt, i) => (
                  <g key={i} transform={`translate(${pt.x}, ${pt.y})`}>
                    <circle r="17" fill="#FFFFFF" stroke="#E12D39" strokeWidth="4" />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fill="#0F172A"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {settings.speedLimitKmh}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Ultrasonic Sensor Nodes + Detection Zone */}
            {settings.showSensors && (
              <g>
                {[
                  { unit: sensors.roadA, pt: sensorASvg, label: 'Sensor A' },
                  { unit: sensors.roadB, pt: sensorBSvg, label: 'Sensor B' },
                ].map(({ unit, pt, label }) => {
                  const isAlert = !isConnectedMode && unit.detected;
                  const strokeCol = isConnectedMode
                    ? '#91A4B7'
                    : isAlert
                      ? '#FF5C67'
                      : '#55E6B0';
                  return (
                    <g
                      key={unit.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPopup({ type: 'sensor', id: unit.id });
                      }}
                    >
                      <circle
                        r="38"
                        fill={strokeCol}
                        fillOpacity={isAlert ? 0.2 : 0.08}
                        stroke={strokeCol}
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                      />
                      <rect
                        x="-13"
                        y="-13"
                        width="26"
                        height="26"
                        rx="7"
                        fill="#0D1925"
                        stroke={strokeCol}
                        strokeWidth="2"
                      />
                      <circle r="4" fill={strokeCol} />
                      <text
                        x="0"
                        y="26"
                        textAnchor="middle"
                        fill={strokeCol}
                        fontSize="11"
                        fontWeight="700"
                      >
                        {label}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Moving Car A & Car B */}
            {[
              { car: vehicles.carA, pt: carASvg },
              { car: vehicles.carB, pt: carBSvg },
            ].map(({ car, pt }) => {
              const isOver = !isConnectedMode && car.status === 'overspeed';
              const ringCol = isOver ? '#FF5C67' : car.color;
              return (
                <g
                  key={car.id}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPopup({ type: 'vehicle', id: car.id });
                  }}
                >
                  <circle r="19" fill="#08111B" stroke={ringCol} strokeWidth="3" />
                  <g transform={`rotate(${car.headingDeg})`}>
                    <path d="M 0 -10 L 7 8 L 0 4 L -7 8 Z" fill={car.color} />
                  </g>
                  <rect
                    x="-34"
                    y="21"
                    width="68"
                    height="19"
                    rx="6"
                    fill="#0D1925"
                    stroke={ringCol}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="34"
                    textAnchor="middle"
                    fill="#F2F6FA"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {car.name}: {isConnectedMode ? '--' : Math.round(car.currentSpeedKmh)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Top-Left Beginner-Friendly Blind-Turn Status Banner */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2 max-w-[calc(100%-7rem)] pointer-events-none">
        <div
          className={`pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium shadow-md ${
            isConnectedMode
              ? 'bg-[var(--bg-card)]/95 border-[var(--border-subtle)] text-[var(--text-secondary)]'
              : anySensorAlert
                ? 'bg-[#2a1219]/95 border-[#FF5C67]/60 text-[#FF5C67]'
                : 'bg-[#0b1f1b]/95 border-[#55E6B0]/45 text-[#55E6B0]'
          }`}
        >
          {anySensorAlert ? (
            <>
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Blind-Turn Alert:</strong>{' '}
                {sensors.roadA.detected && sensors.roadB.detected
                  ? 'Vehicles approaching on both Road A & Road B — LED & Buzzer ON'
                  : sensors.roadA.detected
                    ? 'Vehicle approaching on Road A — Warning Car B side (LED & Buzzer ON)'
                    : 'Vehicle approaching on Road B — Warning Car A side (LED & Buzzer ON)'}
              </span>
            </>
          ) : isConnectedMode ? (
            <>
              <Mountain className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mussoorie–Kempty Ridge · Connected Mode (Awaiting Hardware)</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                <strong>Blind Turn Clear:</strong> Safe approach · Mussoorie Mountain Pass (2,045m)
              </span>
            </>
          )}
        </div>

        {/* Map Style Switcher Pill Strip */}
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)]/92 border border-[var(--border-subtle)] shadow-sm self-start">
          {MAP_STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => {
                setTilesFailed(false);
                updateSettings({ mapStyle: style.id });
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                settings.mapStyle === style.id
                  ? 'bg-[#54B8FF] text-[#08111B] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>

        {tilesFailed && settings.mapStyle !== 'vector' && (
          <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-card)]/95 border border-[#F4B740]/40 text-xs text-[var(--text-primary)] shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-[#F4B740] shrink-0" aria-hidden="true" />
            <span className="text-[var(--text-secondary)]">
              Map tiles unavailable — showing stylized mountain topography.
            </span>
            <button
              type="button"
              onClick={() => {
                setTilesFailed(false);
                setTileRetryKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-1 text-[#54B8FF] font-medium hover:underline whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </div>

      {/* Top-Right Zoom & Recenter Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          className="w-10 h-10 rounded-xl bg-[var(--bg-card)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#54B8FF]/50 flex items-center justify-center shadow-md transition-colors"
          aria-label="Zoom in map"
          title="Zoom in"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="w-10 h-10 rounded-xl bg-[var(--bg-card)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#54B8FF]/50 flex items-center justify-center shadow-md transition-colors"
          aria-label="Zoom out map"
          title="Zoom out"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={triggerMapRecenter}
          className="w-10 h-10 rounded-xl bg-[var(--bg-card)]/95 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#55E6B0]/50 flex items-center justify-center shadow-md transition-colors"
          aria-label="Recenter map"
          title="Recenter map"
        >
          <Crosshair className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Interactive Marker Details Popup */}
      {selectedPopup && (
        <div
          className="absolute bottom-14 left-3 z-30 w-72 rounded-2xl bg-[var(--bg-card)]/96 border border-[var(--border-subtle)] p-4 shadow-xl"
          role="dialog"
          aria-label="Selected map marker details"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              {selectedPopup.type === 'vehicle' ? (
                <>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    {vehicles[selectedPopup.id].name} · {vehicles[selectedPopup.id].roadName}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Elevation: {vehicles[selectedPopup.id].elevationM}m ASL
                  </p>
                </>
              ) : (
                <>
                  <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                    {sensors[selectedPopup.id].roadName} Sensor
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {sensors[selectedPopup.id].boardName} · {sensors[selectedPopup.id].sensorModel}
                  </p>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedPopup(null)}
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Close marker info"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {selectedPopup.type === 'vehicle' ? (
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Current Speed</span>
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {isConnectedMode
                    ? '-- km/h'
                    : `${Math.round(vehicles[selectedPopup.id].currentSpeedKmh)} km/h`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Speed Limit</span>
                <span className="font-mono-tabular text-[var(--text-primary)]">
                  {settings.speedLimitKmh} km/h
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Status</span>
                <span
                  className={`font-medium ${
                    isConnectedMode
                      ? 'text-[var(--text-secondary)]'
                      : vehicles[selectedPopup.id].status === 'overspeed'
                        ? 'text-[#FF5C67]'
                        : vehicles[selectedPopup.id].status === 'at_limit'
                          ? 'text-[#F4B740]'
                          : 'text-[#55E6B0]'
                  }`}
                >
                  {isConnectedMode
                    ? 'Disconnected'
                    : vehicles[selectedPopup.id].status === 'overspeed'
                      ? `${Math.max(
                          1,
                          Math.round(
                            vehicles[selectedPopup.id].currentSpeedKmh -
                              settings.speedLimitKmh
                          )
                        )} km/h above limit`
                      : vehicles[selectedPopup.id].status === 'at_limit'
                        ? 'At limit'
                        : 'Safe'}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Connection</span>
                <span className="font-medium text-[var(--text-primary)] capitalize">
                  {sensors[selectedPopup.id].connectionState}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">
                  {isConnectedMode ? 'Live Distance' : 'Detected Distance'}
                </span>
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {isConnectedMode
                    ? '-- cm'
                    : `${sensors[selectedPopup.id].distanceCm} cm`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">LED &amp; Buzzer</span>
                <span
                  className={`font-medium ${
                    isConnectedMode
                      ? 'text-[var(--text-secondary)]'
                      : sensors[selectedPopup.id].detected
                        ? 'text-[#FF5C67]'
                        : 'text-[#55E6B0]'
                  }`}
                >
                  {isConnectedMode
                    ? 'Not Configured'
                    : sensors[selectedPopup.id].detected
                      ? 'ON (Object Detected)'
                      : 'OFF (Clear)'}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom-Left Compact Map Legend */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-x-3.5 gap-y-1 px-3 py-1.5 rounded-xl bg-[var(--bg-card)]/92 border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#54B8FF]" aria-hidden="true" />
          <span>Car A (Road A)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" aria-hidden="true" />
          <span>Car B (Road B)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#55E6B0]" aria-hidden="true" />
          <span>Sensor Clear</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#FF5C67]" aria-hidden="true" />
          <span>Buzzer Alert</span>
        </span>
      </div>
    </div>
  );
}
