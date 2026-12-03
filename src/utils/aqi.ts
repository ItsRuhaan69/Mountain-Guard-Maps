import { AQICategory } from '../types';

export interface AQICategoryMeta {
  category: AQICategory;
  range: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  advisory: string;
}

/**
 * Indian National Air Quality Index (NAQI) scale
 * 0-50 Good, 51-100 Satisfactory, 101-200 Moderate,
 * 201-300 Poor, 301-400 Very Poor, 401-500 Severe
 */
export const INDIAN_AQI_SCALE: AQICategoryMeta[] = [
  {
    category: 'Good',
    range: '0–50',
    color: '#55E6B0',
    bgClass: 'bg-emerald-500/12',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/25',
    advisory: 'Minimal impact. Crisp mountain air conditions.',
  },
  {
    category: 'Satisfactory',
    range: '51–100',
    color: '#54B8FF',
    bgClass: 'bg-sky-500/12',
    textClass: 'text-sky-400',
    borderClass: 'border-sky-500/25',
    advisory: 'Minor breathing discomfort possible only for very sensitive people.',
  },
  {
    category: 'Moderate',
    range: '101–200',
    color: '#F4B740',
    bgClass: 'bg-amber-500/12',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/25',
    advisory: 'Moderate particulates along busy pass corridors.',
  },
  {
    category: 'Poor',
    range: '201–300',
    color: '#FB923C',
    bgClass: 'bg-orange-500/12',
    textClass: 'text-orange-400',
    borderClass: 'border-orange-500/25',
    advisory: 'Prolonged exposure may cause breathing discomfort.',
  },
  {
    category: 'Very Poor',
    range: '301–400',
    color: '#FF5C67',
    bgClass: 'bg-rose-500/12',
    textClass: 'text-rose-400',
    borderClass: 'border-rose-500/25',
    advisory: 'Respiratory illness risk on prolonged exposure.',
  },
  {
    category: 'Severe',
    range: '401–500',
    color: '#E11D48',
    bgClass: 'bg-red-600/15',
    textClass: 'text-red-400',
    borderClass: 'border-red-600/30',
    advisory: 'Severe air quality degradation. Avoid outdoor exertion.',
  },
];

export function getIndianAQIMeta(value: number): AQICategoryMeta {
  if (value <= 50) return INDIAN_AQI_SCALE[0];
  if (value <= 100) return INDIAN_AQI_SCALE[1];
  if (value <= 200) return INDIAN_AQI_SCALE[2];
  if (value <= 300) return INDIAN_AQI_SCALE[3];
  if (value <= 400) return INDIAN_AQI_SCALE[4];
  return INDIAN_AQI_SCALE[5];
}

export function deriveIllustrativePollutants(aqi: number) {
  return {
    pm25: Math.round(aqi * 0.52 * 10) / 10,
    pm10: Math.round(aqi * 0.88 * 10) / 10,
    no2: Math.round((12 + aqi * 0.24) * 10) / 10,
    o3: Math.round((18 + aqi * 0.19) * 10) / 10,
    co: Math.round((0.35 + aqi * 0.008) * 100) / 100,
  };
}
