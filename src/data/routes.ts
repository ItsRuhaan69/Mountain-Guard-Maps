import { LatLngPoint, RouteDefinition } from '../types';

/**
 * Himalayan Mountain Pass Demonstration Corridor (Mussoorie–Kempty Ridge topography).
 * Illustrative route geometry for demonstrating blind-turn ultrasonic monitoring.
 * Road A climbs from the west valley (1,845m) up to the blind hairpin apex (2,045m).
 * Road B descends from the east summit (2,085m) through the same blind hairpin apex (2,045m).
 */
export const MAP_CENTER: LatLngPoint = {
  lat: 30.4836,
  lng: 78.0402,
  elevationM: 1980,
};

export const BLIND_TURN_POINT: LatLngPoint = {
  lat: 30.4848,
  lng: 78.0404,
  elevationM: 2045,
};

export const ROAD_A_WAYPOINTS: LatLngPoint[] = [
  { lat: 30.4806, lng: 78.0332, elevationM: 1845 },
  { lat: 30.4814, lng: 78.0348, elevationM: 1880 },
  { lat: 30.4824, lng: 78.0362, elevationM: 1915 },
  { lat: 30.4829, lng: 78.0378, elevationM: 1950 },
  { lat: 30.4838, lng: 78.0389, elevationM: 1988 },
  { lat: 30.4845, lng: 78.0398, elevationM: 2022 },
  { lat: 30.4848, lng: 78.0404, elevationM: 2045 }, // Blind hairpin apex
  { lat: 30.4856, lng: 78.0397, elevationM: 2058 },
  { lat: 30.4864, lng: 78.0384, elevationM: 2072 },
  { lat: 30.4872, lng: 78.0369, elevationM: 2088 },
];

export const ROAD_B_WAYPOINTS: LatLngPoint[] = [
  { lat: 30.4874, lng: 78.0472, elevationM: 2095 },
  { lat: 30.4868, lng: 78.0456, elevationM: 2080 },
  { lat: 30.4861, lng: 78.0441, elevationM: 2068 },
  { lat: 30.4855, lng: 78.0427, elevationM: 2058 },
  { lat: 30.4851, lng: 78.0414, elevationM: 2050 },
  { lat: 30.4848, lng: 78.0405, elevationM: 2045 }, // Blind hairpin apex
  { lat: 30.4839, lng: 78.0412, elevationM: 2012 },
  { lat: 30.4830, lng: 78.0425, elevationM: 1978 },
  { lat: 30.4821, lng: 78.0440, elevationM: 1940 },
  { lat: 30.4813, lng: 78.0458, elevationM: 1902 },
];

export function haversineDistanceKm(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function computePolylineLengthKm(points: LatLngPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineDistanceKm(points[i - 1], points[i]);
  }
  return total;
}

export function computeBearingDeg(a: LatLngPoint, b: LatLngPoint): number {
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return (deg + 360) % 360;
}

export function interpolateAlongPolyline(
  points: LatLngPoint[],
  progress: number
): { position: LatLngPoint; headingDeg: number; elevationM: number } {
  const clamped = ((progress % 1) + 1) % 1;
  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 1; i < points.length; i++) {
    const len = haversineDistanceKm(points[i - 1], points[i]);
    segmentLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0 || points.length < 2) {
    return {
      position: points[0],
      headingDeg: 0,
      elevationM: points[0].elevationM ?? 1950,
    };
  }

  const targetDist = clamped * totalLength;
  let accum = 0;

  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (accum + segLen >= targetDist || i === segmentLengths.length - 1) {
      const localT = segLen > 0 ? Math.min(1, Math.max(0, (targetDist - accum) / segLen)) : 0;
      const p1 = points[i];
      const p2 = points[i + 1];
      const e1 = p1.elevationM ?? 1950;
      const e2 = p2.elevationM ?? 1950;
      return {
        position: {
          lat: p1.lat + (p2.lat - p1.lat) * localT,
          lng: p1.lng + (p2.lng - p1.lng) * localT,
        },
        headingDeg: computeBearingDeg(p1, p2),
        elevationM: Math.round(e1 + (e2 - e1) * localT),
      };
    }
    accum += segLen;
  }

  const last = points[points.length - 1];
  return {
    position: last,
    headingDeg: computeBearingDeg(points[points.length - 2], last),
    elevationM: last.elevationM ?? 1950,
  };
}

export const ROUTES: Record<'roadA' | 'roadB', RouteDefinition> = {
  roadA: {
    id: 'roadA',
    name: 'Road A',
    label: 'West Ridge Uphill',
    description: 'Steep uphill mountain climb approaching the blind hairpin turn from 1,845m to 2,088m.',
    color: '#54B8FF',
    waypoints: ROAD_A_WAYPOINTS,
    totalLengthKm: computePolylineLengthKm(ROAD_A_WAYPOINTS),
    sensorPosition: { lat: 30.4843, lng: 78.0394, elevationM: 2010 },
    speedSignPosition: { lat: 30.4824, lng: 78.0365, elevationM: 1920 },
  },
  roadB: {
    id: 'roadB',
    name: 'Road B',
    label: 'East Summit Descent',
    description: 'Winding mountain descent approaching the blind hairpin turn from 2,095m down to 1,902m.',
    color: '#FB923C',
    waypoints: ROAD_B_WAYPOINTS,
    totalLengthKm: computePolylineLengthKm(ROAD_B_WAYPOINTS),
    sensorPosition: { lat: 30.4852, lng: 78.0416, elevationM: 2052 },
    speedSignPosition: { lat: 30.4863, lng: 78.0445, elevationM: 2070 },
  },
};
