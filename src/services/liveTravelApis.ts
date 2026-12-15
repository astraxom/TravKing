import { GeoPoint, TransportRoute } from '../types/travel';

/**
 * Live Travel API Integrations
 * -----------------------------------------------------------------------------
 * 1. RailRadar API (api.railradar.in via /api/railradar proxy) -> Primary live stations, trains & coach/class details
 * 2. IRCTC API Fallback/Fare (api.irctc.dev via /api/irctc proxy) -> Live fares, seat availability & fallback schedules
 * 3. Loko Rail Fallback (lokox.devh.in) -> Tertiary Indian Railways schedule lookup
 * 4. Google Maps Places (via /api/gmaps proxy) + Photon -> Cities, attractions & hotels
 * 5. OSRM Routing (router.project-osrm.org) -> Real road distance & travel duration
 * 6. Open-Meteo (api.open-meteo.com) -> Live destination weather forecast
 */

export interface CityStationMapping {
  city: string;
  stationCode: string;
  stationName: string;
  coordinates: GeoPoint;
  hasDirectRail: boolean;
}

export const CITY_RAIL_MAP: Record<string, CityStationMapping> = {
  bengaluru: {
    city: 'Bengaluru',
    stationCode: 'SBC',
    stationName: 'KSR Bengaluru City Jn',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    hasDirectRail: true,
  },
  mysore: {
    city: 'Mysore',
    stationCode: 'MYS',
    stationName: 'Mysuru Jn',
    coordinates: { lat: 12.3052, lng: 76.6552 },
    hasDirectRail: true,
  },
  mumbai: {
    city: 'Mumbai',
    stationCode: 'CSMT',
    stationName: 'Mumbai CSMT',
    coordinates: { lat: 19.076, lng: 72.8777 },
    hasDirectRail: true,
  },
  'new delhi': {
    city: 'New Delhi',
    stationCode: 'NDLS',
    stationName: 'New Delhi',
    coordinates: { lat: 28.6139, lng: 77.209 },
    hasDirectRail: true,
  },
  delhi: {
    city: 'New Delhi',
    stationCode: 'NDLS',
    stationName: 'New Delhi',
    coordinates: { lat: 28.6139, lng: 77.209 },
    hasDirectRail: true,
  },
  hyderabad: {
    city: 'Hyderabad',
    stationCode: 'SC',
    stationName: 'Secunderabad Jn',
    coordinates: { lat: 17.385, lng: 78.4867 },
    hasDirectRail: true,
  },
  chennai: {
    city: 'Chennai',
    stationCode: 'MAS',
    stationName: 'MGR Chennai Central',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    hasDirectRail: true,
  },
  pune: {
    city: 'Pune',
    stationCode: 'PUNE',
    stationName: 'Pune Jn',
    coordinates: { lat: 18.5204, lng: 73.8567 },
    hasDirectRail: true,
  },
  kolkata: {
    city: 'Kolkata',
    stationCode: 'HWH',
    stationName: 'Howrah Jn',
    coordinates: { lat: 22.5726, lng: 88.3639 },
    hasDirectRail: true,
  },
  ahmedabad: {
    city: 'Ahmedabad',
    stationCode: 'ADI',
    stationName: 'Ahmedabad Jn',
    coordinates: { lat: 23.0225, lng: 72.5714 },
    hasDirectRail: true,
  },
  jaipur: {
    city: 'Jaipur',
    stationCode: 'JP',
    stationName: 'Jaipur Jn',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    hasDirectRail: true,
  },
  kochi: {
    city: 'Kochi',
    stationCode: 'ERS',
    stationName: 'Ernakulam Jn',
    coordinates: { lat: 9.9312, lng: 76.2673 },
    hasDirectRail: true,
  },
  goa: {
    city: 'Goa',
    stationCode: 'MAO',
    stationName: 'Madgaon Jn',
    coordinates: { lat: 15.4909, lng: 73.8278 },
    hasDirectRail: true,
  },
  varanasi: {
    city: 'Varanasi',
    stationCode: 'BSB',
    stationName: 'Varanasi Jn',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    hasDirectRail: true,
  },
  udaipur: {
    city: 'Udaipur',
    stationCode: 'UDZ',
    stationName: 'Udaipur City',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    hasDirectRail: true,
  },
  kerala: {
    city: 'Kerala (Alappuzha)',
    stationCode: 'ALLP',
    stationName: 'Alappuzha',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    hasDirectRail: true,
  },
  ooty: {
    city: 'Ooty',
    stationCode: 'MTP',
    stationName: 'Mettupalayam (Nilgiri Toy Train Hub)',
    coordinates: { lat: 11.4102, lng: 76.695 },
    hasDirectRail: false,
  },
  manali: {
    city: 'Manali',
    stationCode: 'CDG',
    stationName: 'Chandigarh (Nearest Railhead + Hill Bus)',
    coordinates: { lat: 32.2432, lng: 77.1892 },
    hasDirectRail: false,
  },
  kashmir: {
    city: 'Kashmir (Srinagar)',
    stationCode: 'SVDK',
    stationName: 'SMVD Katra (Nearest Broad-Gauge Railhead)',
    coordinates: { lat: 34.0837, lng: 74.7973 },
    hasDirectRail: false,
  },
  hampi: {
    city: 'Hampi',
    stationCode: 'HPT',
    stationName: 'Hosapete Junction (HPT · 13 km from Hampi)',
    coordinates: { lat: 15.335, lng: 76.46 },
    hasDirectRail: false,
  },
  hosapete: {
    city: 'Hosapete',
    stationCode: 'HPT',
    stationName: 'Hosapete Junction (HPT)',
    coordinates: { lat: 15.2689, lng: 76.3909 },
    hasDirectRail: true,
  },
  coorg: {
    city: 'Coorg',
    stationCode: 'MYS',
    stationName: 'Mysuru Junction (MYS · Nearest Railhead)',
    coordinates: { lat: 12.4244, lng: 75.7382 },
    hasDirectRail: false,
  },
  madikeri: {
    city: 'Madikeri',
    stationCode: 'MYS',
    stationName: 'Mysuru Junction (MYS · Nearest Railhead)',
    coordinates: { lat: 12.4244, lng: 75.7382 },
    hasDirectRail: false,
  },
  munnar: {
    city: 'Munnar',
    stationCode: 'AWY',
    stationName: 'Aluva (AWY · Nearest Broad-Gauge Railhead)',
    coordinates: { lat: 10.0889, lng: 77.0595 },
    hasDirectRail: false,
  },
  rishikesh: {
    city: 'Rishikesh',
    stationCode: 'YNRK',
    stationName: 'Yog Nagari Rishikesh (YNRK)',
    coordinates: { lat: 30.0869, lng: 78.2676 },
    hasDirectRail: true,
  },
  haridwar: {
    city: 'Haridwar',
    stationCode: 'HW',
    stationName: 'Haridwar Jn (HW)',
    coordinates: { lat: 29.9457, lng: 78.1642 },
    hasDirectRail: true,
  },
  shimla: {
    city: 'Shimla',
    stationCode: 'KLK',
    stationName: 'Kalka (KLK · Toy Train Railhead)',
    coordinates: { lat: 31.1048, lng: 77.1734 },
    hasDirectRail: false,
  },
  amritsar: {
    city: 'Amritsar',
    stationCode: 'ASR',
    stationName: 'Amritsar Jn (ASR)',
    coordinates: { lat: 31.634, lng: 74.8723 },
    hasDirectRail: true,
  },
  jodhpur: {
    city: 'Jodhpur',
    stationCode: 'JU',
    stationName: 'Jodhpur Jn (JU)',
    coordinates: { lat: 26.2389, lng: 73.0243 },
    hasDirectRail: true,
  },
  puri: {
    city: 'Puri',
    stationCode: 'PURI',
    stationName: 'Puri (PURI)',
    coordinates: { lat: 19.8135, lng: 85.8312 },
    hasDirectRail: true,
  },
  shirdi: {
    city: 'Shirdi',
    stationCode: 'SNSI',
    stationName: 'Sainagar Shirdi (SNSI)',
    coordinates: { lat: 19.7645, lng: 74.4762 },
    hasDirectRail: true,
  },
  tirupati: {
    city: 'Tirupati',
    stationCode: 'TPTY',
    stationName: 'Tirupati (TPTY)',
    coordinates: { lat: 13.6288, lng: 79.4192 },
    hasDirectRail: true,
  },
  madurai: {
    city: 'Madurai',
    stationCode: 'MDU',
    stationName: 'Madurai Jn (MDU)',
    coordinates: { lat: 9.9252, lng: 78.1198 },
    hasDirectRail: true,
  },
  pondicherry: {
    city: 'Pondicherry',
    stationCode: 'PDY',
    stationName: 'Puducherry (PDY)',
    coordinates: { lat: 11.9416, lng: 79.8083 },
    hasDirectRail: true,
  },
  puducherry: {
    city: 'Puducherry',
    stationCode: 'PDY',
    stationName: 'Puducherry (PDY)',
    coordinates: { lat: 11.9416, lng: 79.8083 },
    hasDirectRail: true,
  },
  nainital: {
    city: 'Nainital',
    stationCode: 'KGM',
    stationName: 'Kathgodam (KGM · Nearest Railhead)',
    coordinates: { lat: 29.3919, lng: 79.4542 },
    hasDirectRail: false,
  },
  darjeeling: {
    city: 'Darjeeling',
    stationCode: 'NJP',
    stationName: 'New Jalpaiguri (NJP · Himalayan Railhead)',
    coordinates: { lat: 27.041, lng: 88.2663 },
    hasDirectRail: false,
  },
  gangtok: {
    city: 'Gangtok',
    stationCode: 'NJP',
    stationName: 'New Jalpaiguri (NJP · Nearest Railhead)',
    coordinates: { lat: 27.3314, lng: 88.6138 },
    hasDirectRail: false,
  },
  lucknow: {
    city: 'Lucknow',
    stationCode: 'LKO',
    stationName: 'Lucknow Charbagh (LKO)',
    coordinates: { lat: 26.8301, lng: 80.9245 },
    hasDirectRail: true,
  },
};

export interface LiveWeatherDay {
  date: string;
  maxC: number;
  minC: number;
}

export interface LiveOsmHotel {
  id: string;
  name: string;
  streetOrArea: string;
  coordinates: GeoPoint;
  distanceFromCenterKm?: number;
}

export interface LiveWikiLandmark {
  pageid: number;
  title: string;
  coordinates: GeoPoint;
  distMeters: number;
}

export interface LiveRoadMetrics {
  distanceKm: number;
  durationLabel: string;
  durationHours: number;
}

const CITY_TERMINALS: Record<string, string[]> = {
  bengaluru: ['SBC', 'YPR', 'SMVB', 'BNC'],
  bangalore: ['SBC', 'YPR', 'SMVB', 'BNC'],
  lucknow: ['LKO', 'LJN', 'GTNR', 'ASH'],
  mumbai: ['CSMT', 'LTT', 'BCT', 'BDTS', 'DR'],
  'new delhi': ['NDLS', 'NZM', 'DLI', 'ANVT'],
  delhi: ['NDLS', 'NZM', 'DLI', 'ANVT'],
  kolkata: ['HWH', 'SDAH', 'KOAA', 'SHM'],
  chennai: ['MAS', 'MS', 'TBM'],
  hyderabad: ['SC', 'HYB', 'KCG', 'CHZ'],
  pune: ['PUNE'],
  ahmedabad: ['ADI', 'SBIB'],
  jaipur: ['JP', 'DJP'],
  varanasi: ['BSB', 'BSBS', 'DDU'],
  kochi: ['ERS', 'ERN'],
};

interface RailRadarStationItem {
  code?: string;
  name?: string;
  popularity?: number;
  isActive?: boolean;
  lat?: number;
  lng?: number;
}

interface RailRadarTrainBetweenItem {
  train?: {
    number?: string;
    name?: string;
    type?: string;
    runDays?: string[];
  };
  from?: {
    code?: string;
    name?: string;
    city?: string;
    departure?: string;
    day?: number;
  };
  to?: {
    code?: string;
    name?: string;
    city?: string;
    arrival?: string;
    day?: number;
  };
  distance?: number;
  duration?: number;
  totalHaltsBetween?: number;
}

interface RailRadarTrainDetailsResponse {
  success?: boolean;
  data?: {
    train?: {
      number?: string;
      name?: string;
      runDays?: string[];
      availableClasses?: string[];
      coachPosition?: string;
      avgSpeed?: number;
    };
  };
}

interface IrctcStationItem {
  code?: string;
  name?: string;
  state?: string;
}

interface IrctcTrainItem {
  trainNo?: string;
  trainName?: string;
  trainType?: string;
  fromStation?: string;
  toStation?: string;
  fromStationName?: string;
  toStationName?: string;
  departure?: string;
  arrival?: string;
  durationMin?: number;
  durationStr?: string;
  runningDays?: string[];
  classes?: string[];
  distance?: string;
  estimatedFare?: number;
  halts?: number;
}

interface IrctcFareResponse {
  success?: boolean;
  trainNumber?: string;
  trainName?: string;
  availableClasses?: { code?: string; name?: string }[];
  fares?: {
    class?: string;
    className?: string;
    totalFare?: number;
  }[];
  error?: string;
  message?: string;
}

interface IrctcAvailabilityResponse {
  success?: boolean;
  availability?: {
    date?: string;
    status?: string;
    type?: string;
  }[];
  error?: string;
  message?: string;
}

export interface LiveTrainFareClass {
  classCode: string;
  className: string;
  totalFare: number;
}

export interface LiveTrainAvailability {
  date: string;
  status: string;
  type: string;
}

export interface LiveTrainDetailsResult {
  trainNo: string;
  trainName?: string;
  fares: LiveTrainFareClass[];
  availability: LiveTrainAvailability[];
  queriedClass?: string;
  queriedDateNote?: string;
  availableClasses?: string[];
  coachPosition?: string;
  avgSpeedKmph?: number;
  rateLimited?: boolean;
  error?: string;
}

interface LokoTrainItem {
  number?: string;
  name?: string;
  from_code?: string;
  from_name?: string;
  to_code?: string;
  to_name?: string;
  dep_time?: string;
  arr_time?: string;
  duration?: string;
  distance_km?: number;
  pantry_note?: string;
  rake?: string;
  from_stop?: { stn_code?: string; stn_name?: string };
  to_stop?: { stn_code?: string; stn_name?: string };
}

const trainDetailsCache = new Map<string, LiveTrainDetailsResult>();
const trainSearchCache = new Map<
  string,
  {
    trains: TransportRoute[];
    fromStation: string;
    toStation: string;
    isLive: boolean;
    provider?: 'railradar' | 'irctc-dev' | 'loko';
  }
>();

function rankStationCandidates(
  stations: { code?: string; name?: string; popularity?: number; isActive?: boolean }[],
  query: string
): string[] {
  const qLower = query.trim().toLowerCase();
  const escaped = qLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRegex = new RegExp(`\\b${escaped}`, 'i');

  const active = stations.filter((s) => Boolean(s.code) && s.isActive !== false);
  if (active.length === 0) return [];

  const wordMatches = active.filter(
    (s) =>
      wordRegex.test(s.name || '') ||
      (s.code || '').toLowerCase() === qLower
  );
  const pool = wordMatches.length > 0 ? wordMatches : active;

  const sorted = [...pool].sort((a, b) => {
    const aPop = a.popularity || 0;
    const bPop = b.popularity || 0;
    if (bPop !== aPop) return bPop - aPop;
    const aJn = /\b(jn|ksr|central)\b/i.test(a.name || '') ? 1 : 0;
    const bJn = /\b(jn|ksr|central)\b/i.test(b.name || '') ? 1 : 0;
    return bJn - aJn;
  });

  return Array.from(
    new Set(sorted.map((s) => s.code).filter((c): c is string => Boolean(c)))
  );
}

export async function lookupStationCodes(cityOrCode: string): Promise<string[]> {
  const trimmed = cityOrCode.trim();
  if (trimmed.length < 2) return [];

  const key = trimmed.toLowerCase();
  if (CITY_TERMINALS[key]) {
    return CITY_TERMINALS[key];
  }
  if (CITY_RAIL_MAP[key]) {
    return [CITY_RAIL_MAP[key].stationCode];
  }

  // 1. Primary: RailRadar station search (returns all major terminals for multi-station cities)
  try {
    const res = await fetch(
      `/api/railradar/lookup/search/stations?q=${encodeURIComponent(trimmed)}`
    );
    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        data?: RailRadarStationItem[];
      };
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        const codes = rankStationCandidates(json.data, trimmed).slice(0, 3);
        if (codes.length > 0) return codes;
      }
    }
  } catch {
    // Fall through to IRCTC API / Loko
  }

  // 2. Fallback: Authenticated irctc.dev station search via Vite proxy
  try {
    const res = await fetch(
      `/api/irctc/trains/stations?q=${encodeURIComponent(trimmed)}`
    );
    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        data?: IrctcStationItem[];
      };
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        const codes = rankStationCandidates(json.data, trimmed).slice(0, 2);
        if (codes.length > 0) return codes;
      }
    }
  } catch {
    // Fall through to Loko station lookup
  }

  try {
    const res = await fetch(
      `https://lokox.devh.in/api/v1/search/station?q=${encodeURIComponent(trimmed)}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { code?: string; name?: string }[];
    if (Array.isArray(data) && data.length > 0 && data[0].code) {
      return [data[0].code];
    }
    return [];
  } catch {
    return [];
  }
}

export async function lookupStationCode(cityOrCode: string): Promise<string | null> {
  const codes = await lookupStationCodes(cityOrCode);
  return codes[0] || null;
}

function estimateTrainFare(distanceKm: number, trainLabel: string): {
  travelClass: string;
  fareINR: number;
} {
  const dist = Math.max(80, distanceKm || 300);
  const upper = trainLabel.toUpperCase();
  if (upper.includes('VANDE') || upper.includes('SHATABDI')) {
    return {
      travelClass: 'AC Chair Car (CC)',
      fareINR: Math.round(Math.max(480, dist * 2.35)),
    };
  }
  if (upper.includes('MEMU') || upper.includes('PASS')) {
    return {
      travelClass: 'Second Sitting (2S)',
      fareINR: Math.round(Math.max(65, dist * 0.45)),
    };
  }
  return {
    travelClass: '3AC / Sleeper (SL)',
    fareINR: Math.round(Math.max(240, dist * 1.45)),
  };
}

function formatIrctcDuration(durationStr?: string, durationMin?: number): string {
  if (durationStr && durationStr.includes(':')) {
    const [h, m] = durationStr.split(':');
    return `${Number(h)}h ${m}m`;
  }
  if (typeof durationMin === 'number' && durationMin > 0) {
    const hrs = Math.floor(durationMin / 60);
    const mins = durationMin % 60;
    return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  }
  return 'Check IRCTC';
}

function inferIrctcTravelClass(
  trainType?: string,
  classes?: string[]
): string {
  if (Array.isArray(classes) && classes.length > 0) {
    return classes.slice(0, 3).join(' / ');
  }
  const upper = (trainType || '').toUpperCase();
  if (upper.includes('VANDE') || upper.includes('SHATABDI')) {
    return 'AC Chair Car (CC / EC)';
  }
  if (upper.includes('RAJDHANI') || upper.includes('DURONTO')) {
    return '3AC / 2AC';
  }
  if (
    upper.includes('MEMU') ||
    upper.includes('SUBURBAN') ||
    upper.includes('PASSENGER')
  ) {
    return 'Second Sitting (2S)';
  }
  return 'Sleeper / 3AC';
}

function getTrainTypePriority(trainType?: string): number {
  const upper = (trainType || '').toUpperCase();
  if (upper.includes('VANDE')) return 1;
  if (upper.includes('SHATABDI')) return 2;
  if (upper.includes('RAJDHANI')) return 3;
  if (upper.includes('DURONTO')) return 4;
  if (upper.includes('SUPERFAST')) return 5;
  if (upper.includes('MAIL') || upper.includes('EXPRESS')) return 6;
  if (upper.includes('SPECIAL')) return 7;
  if (upper.includes('PASS')) return 8;
  if (upper.includes('MEMU') || upper.includes('SUBURBAN')) return 9;
  return 6;
}

function formatRunDaysLabel(runDays?: string[]): string {
  if (!Array.isArray(runDays) || runDays.length === 0) return 'IRCTC Verified';
  if (runDays.length === 7) return 'Runs Daily';
  const formatted = runDays
    .slice(0, 4)
    .map((d) => d.charAt(0).toUpperCase() + d.slice(1, 3).toLowerCase());
  return `Runs: ${formatted.join(', ')}`;
}

function toDdMmYyyy(yyyyMmDd: string): string {
  const parts = yyyyMmDd.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return yyyyMmDd;
}

async function fetchRailRadarBetweenPair(
  fromCode: string,
  toCode: string
): Promise<RailRadarTrainBetweenItem[]> {
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    const url = `/api/railradar/trains/between/${encodeURIComponent(
      fromCode
    )}/${encodeURIComponent(toCode)}`;
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeout);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      success?: boolean;
      data?: { trains?: RailRadarTrainBetweenItem[] };
    };
    return json.success && Array.isArray(json.data?.trains)
      ? json.data!.trains!
      : [];
  } catch {
    return [];
  }
}

function resolveNextRunningDateYyyyMmDd(
  yyyyMmDd: string,
  runDays?: string[]
): { dateYyyyMmDd: string; adjustedNote?: string } {
  if (!Array.isArray(runDays) || runDays.length === 0 || runDays.length >= 7) {
    return { dateYyyyMmDd: yyyyMmDd };
  }
  const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const normalizedDays = new Set(runDays.map((d) => d.slice(0, 3).toLowerCase()));
  const baseDate = new Date(`${yyyyMmDd}T00:00:00`);
  if (Number.isNaN(baseDate.getTime())) return { dateYyyyMmDd: yyyyMmDd };

  for (let offset = 0; offset <= 7; offset++) {
    const candidate = new Date(baseDate.getTime());
    candidate.setDate(candidate.getDate() + offset);
    const dayKey = dayNames[candidate.getDay()];
    if (normalizedDays.has(dayKey)) {
      const y = candidate.getFullYear();
      const m = String(candidate.getMonth() + 1).padStart(2, '0');
      const d = String(candidate.getDate()).padStart(2, '0');
      const nextStr = `${y}-${m}-${d}`;
      return {
        dateYyyyMmDd: nextStr,
        adjustedNote:
          offset > 0
            ? `Next running day (${dayKey.toUpperCase()} ${d}/${m})`
            : undefined,
      };
    }
  }
  return { dateYyyyMmDd: yyyyMmDd };
}

/**
 * Fetches live Indian Railways schedules via RailRadar (/api/railradar -> api.railradar.in),
 * searching alternate city terminals (e.g. YPR/SMVB/SBC -> LKO/LJN) when primary junctions have 0 trains,
 * and falling back to /api/irctc and Loko Rail API if needed.
 */
export async function fetchLiveTrains(
  fromCity: string,
  toDestinationId: string,
  toCityName: string,
  travelDate: string
): Promise<{
  trains: TransportRoute[];
  fromStation: string;
  toStation: string;
  isLive: boolean;
  provider?: 'railradar' | 'irctc-dev' | 'loko';
}> {
  const cacheKey = `${fromCity.trim().toLowerCase()}:${toDestinationId.trim().toLowerCase()}:${toCityName.trim().toLowerCase()}:${travelDate}`;
  const cached = trainSearchCache.get(cacheKey);
  if (cached) return cached;

  const fromCodes = await lookupStationCodes(fromCity);
  const destLookupKey = CITY_RAIL_MAP[toDestinationId.trim().toLowerCase()]
    ? toDestinationId
    : toCityName;
  const toCodes = await lookupStationCodes(destLookupKey);

  const fromCode = fromCodes[0];
  const toCode = toCodes[0];

  if (!fromCode || !toCode || fromCode === toCode) {
    return {
      trains: [],
      fromStation: fromCode || fromCity,
      toStation: toCode || toCityName,
      isLive: false,
    };
  }

  // 1. Primary: RailRadar Trains Between Stations (multi-terminal aware)
  let rawList = await fetchRailRadarBetweenPair(fromCode, toCode);

  if (rawList.length === 0 && (fromCodes.length > 1 || toCodes.length > 1)) {
    const candidatePairs: [string, string][] = [];
    for (const f of fromCodes.slice(0, 3)) {
      for (const t of toCodes.slice(0, 2)) {
        if (f !== t && !(f === fromCode && t === toCode)) {
          candidatePairs.push([f, t]);
        }
      }
    }
    const batchResults = await Promise.all(
      candidatePairs.slice(0, 5).map(([f, t]) => fetchRailRadarBetweenPair(f, t))
    );
    rawList = batchResults.flat();
  }

  if (rawList.length > 0) {
    const dedupedByTrain = new Map<string, RailRadarTrainBetweenItem>();
    rawList.forEach((item) => {
      const num = item.train?.number;
      if (num && !dedupedByTrain.has(num)) {
        dedupedByTrain.set(num, item);
      }
    });

    const sorted = Array.from(dedupedByTrain.values()).sort((a, b) => {
      const pDiff =
        getTrainTypePriority(a.train?.type) -
        getTrainTypePriority(b.train?.type);
      if (pDiff !== 0) return pDiff;
      return (a.duration || 9999) - (b.duration || 9999);
    });

    const mapped: TransportRoute[] = sorted.slice(0, 10).map((item, idx) => {
      const tr = item.train || {};
      const name = tr.name || `Indian Railways ${tr.number || ''}`.trim();
      const distNum = Math.round(item.distance || 300);
      const est = estimateTrainFare(distNum, `${name} ${tr.type || ''}`);
      const fromStn = item.from?.code || fromCode;
      const toStn = item.to?.code || toCode;
      const boardName = item.from?.name || item.from?.city || fromCity;
      const dropName = item.to?.name || item.to?.city || toCityName;
      const dayDiff =
        typeof item.from?.day === 'number' &&
        typeof item.to?.day === 'number' &&
        item.to.day > item.from.day
          ? item.to.day - item.from.day
          : 0;
      const arrivalStr = item.to?.arrival || '12:00';
      const arrivalDisplay =
        dayDiff > 0 ? `${arrivalStr} (+${dayDiff}d)` : arrivalStr;

      const stopParts = [
        distNum ? `${distNum} km Rail` : null,
        typeof item.totalHaltsBetween === 'number'
          ? item.totalHaltsBetween === 0
            ? 'Non-stop'
            : `${item.totalHaltsBetween} halts`
          : null,
      ].filter(Boolean);

      return {
        id: `railradar-train-${tr.number || idx}-${fromStn}-${toStn}`,
        mode: 'train',
        fromCity: `${boardName} (${fromStn})`,
        toDestinationId,
        toCity: `${dropName} (${toStn})`,
        operatorName: name,
        serviceCode: tr.number || `IR-${idx + 1}`,
        departureTime: item.from?.departure || '06:00',
        arrivalTime: arrivalDisplay,
        durationLabel: formatIrctcDuration(undefined, item.duration),
        travelClass: inferIrctcTravelClass(tr.type),
        fareINR: est.fareINR,
        stopsLabel: stopParts.join(' · ') || 'Indian Railways',
        amenities: [
          'Live RailRadar IRCTC',
          formatRunDaysLabel(tr.runDays),
          tr.type || 'Express',
        ],
        seatsNotice:
          'Live schedule via RailRadar IRCTC • Check class & live status',
        dataSource: 'live_api',
        apiProvider: 'railradar',
        stationCodes: { from: fromStn, to: toStn },
      };
    });

    const result = {
      trains: mapped,
      fromStation: mapped[0]?.stationCodes?.from || fromCode,
      toStation: mapped[0]?.stationCodes?.to || toCode,
      isLive: mapped.length > 0,
      provider: 'railradar' as const,
    };
    trainSearchCache.set(cacheKey, result);
    return result;
  }

  // 2. Fallback: Authenticated irctc.dev API via Vite server proxy (/api/irctc)
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    const url = `/api/irctc/trains/search?from=${encodeURIComponent(
      fromCode
    )}&to=${encodeURIComponent(toCode)}&date=${encodeURIComponent(travelDate)}`;
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timeout);

    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        data?: IrctcTrainItem[];
      };
      const rawList = Array.isArray(json.data) ? json.data : [];

      if (json.success && rawList.length > 0) {
        const sorted = [...rawList].sort((a, b) => {
          const pDiff =
            getTrainTypePriority(a.trainType) -
            getTrainTypePriority(b.trainType);
          if (pDiff !== 0) return pDiff;
          return (a.durationMin || 9999) - (b.durationMin || 9999);
        });

        const mapped: TransportRoute[] = sorted.slice(0, 10).map((t, idx) => {
          const name = t.trainName || `Indian Railways ${t.trainNo || ''}`.trim();
          const distNum = Number(t.distance) || 300;
          const fallbackEstimate = estimateTrainFare(distNum, name);
          const fareINR =
            typeof t.estimatedFare === 'number' && t.estimatedFare > 0
              ? Math.round(t.estimatedFare)
              : fallbackEstimate.fareINR;
          const fromStn = t.fromStation || fromCode;
          const toStn = t.toStation || toCode;
          const boardName = t.fromStationName || fromCity;
          const dropName = t.toStationName || toCityName;
          const daysLabel =
            t.runningDays?.length === 7
              ? 'Runs Daily'
              : t.runningDays && t.runningDays.length > 0
              ? `Runs: ${t.runningDays.slice(0, 4).join(', ')}`
              : 'IRCTC Verified';
          const stopParts = [
            t.distance ? `${t.distance} km Rail` : null,
            typeof t.halts === 'number'
              ? t.halts === 0
                ? 'Non-stop'
                : `${t.halts} halts`
              : null,
          ].filter(Boolean);

          return {
            id: `irctc-train-${t.trainNo || idx}-${fromStn}-${toStn}`,
            mode: 'train',
            fromCity: `${boardName} (${fromStn})`,
            toDestinationId,
            toCity: `${dropName} (${toStn})`,
            operatorName: name,
            serviceCode: t.trainNo || `IR-${idx + 1}`,
            departureTime: t.departure || '06:00',
            arrivalTime: t.arrival || '12:00',
            durationLabel: formatIrctcDuration(t.durationStr, t.durationMin),
            travelClass: inferIrctcTravelClass(t.trainType, t.classes),
            availableClasses: Array.isArray(t.classes) ? t.classes : undefined,
            fareINR,
            stopsLabel: stopParts.join(' · ') || 'Indian Railways',
            amenities: [
              'Live IRCTC API',
              daysLabel,
              t.trainType ? t.trainType.replace('_', ' ') : 'IRCTC Verified',
            ],
            seatsNotice:
              'Live IRCTC schedule • Check class fare & seat availability',
            dataSource: 'live_api',
            apiProvider: 'irctc-dev',
            stationCodes: { from: fromStn, to: toStn },
          };
        });

        return {
          trains: mapped,
          fromStation: fromCode,
          toStation: toCode,
          isLive: mapped.length > 0,
          provider: 'irctc-dev',
        };
      }
    }
  } catch {
    // Fall through to Loko Rail fallback
  }

  // 2. Fallback: Free CORS-enabled Loko Rail API
  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch('https://lokox.devh.in/api/v1/search/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: fromCode,
        to: toCode,
        date: travelDate,
      }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!res.ok) {
      return {
        trains: [],
        fromStation: fromCode,
        toStation: toCode,
        isLive: false,
      };
    }

    const json = (await res.json()) as { trains?: LokoTrainItem[] };
    const rawList = Array.isArray(json.trains) ? json.trains : [];
    const mapped: TransportRoute[] = rawList.slice(0, 8).map((t, idx) => {
      const name = t.name || `Indian Railways ${t.number || ''}`.trim();
      const { travelClass, fareINR } = estimateTrainFare(
        t.distance_km || 300,
        name
      );
      const boardName = t.from_stop?.stn_name || t.from_name || fromCity;
      const dropName = t.to_stop?.stn_name || t.to_name || toCityName;
      const fromStn = t.from_stop?.stn_code || fromCode;
      const toStn = t.to_stop?.stn_code || toCode;
      return {
        id: `live-train-${t.number || idx}-${fromStn}-${toStn}`,
        mode: 'train',
        fromCity: `${boardName} (${fromStn})`,
        toDestinationId,
        toCity: `${dropName} (${toStn})`,
        operatorName: name,
        serviceCode: t.number || `IR-${idx + 1}`,
        departureTime: t.dep_time || '06:00',
        arrivalTime: t.arr_time || '12:00',
        durationLabel: t.duration || 'Check IRCTC',
        travelClass,
        fareINR,
        stopsLabel: t.distance_km ? `${t.distance_km} km Rail` : 'Indian Railways',
        amenities: [
          'Live Loko Rail Schedule',
          t.pantry_note ? 'Pantry / E-Catering' : 'IRCTC Verified Route',
          'Est. IRCTC Fare',
        ],
        seatsNotice: 'Live schedule via Loko Rail API • Book ticket on IRCTC',
        dataSource: 'live_api',
        apiProvider: 'loko',
        stationCodes: { from: fromStn, to: toStn },
      };
    });

    return {
      trains: mapped,
      fromStation: fromCode,
      toStation: toCode,
      isLive: mapped.length > 0,
      provider: mapped.length > 0 ? 'loko' : undefined,
    };
  } catch {
    return {
      trains: [],
      fromStation: fromCode,
      toStation: toCode,
      isLive: false,
    };
  }
}

/**
 * Fetches live IRCTC class-wise fares and seat availability on demand for a single train.
 * Uses an in-memory cache so repeated views do not consume the 10 req/min fare/seat quota.
 */
export async function fetchLiveTrainDetails(
  trainNo: string,
  fromCode: string,
  toCode: string,
  travelDateYyyyMmDd: string
): Promise<LiveTrainDetailsResult> {
  const cacheKey = `${trainNo}:${fromCode}:${toCode}:${travelDateYyyyMmDd}`;
  const cached = trainDetailsCache.get(cacheKey);
  if (cached) return cached;

  let availableClasses: string[] = [];
  let coachPosition: string | undefined;
  let avgSpeedKmph: number | undefined;
  let radarTrainName: string | undefined;
  let runDays: string[] | undefined;

  try {
    const radarPromise = fetch(
      `/api/railradar/trains/${encodeURIComponent(trainNo)}`
    )
      .then((r) => (r.ok ? (r.json() as Promise<RailRadarTrainDetailsResponse>) : null))
      .catch(() => null);

    const farePromise = fetch(
      `/api/irctc/trains/${encodeURIComponent(
        trainNo
      )}/fare?from=${encodeURIComponent(fromCode)}&to=${encodeURIComponent(
        toCode
      )}&class=all&quota=GN`
    ).catch(() => null);

    const [radarJson, fareRes] = await Promise.all([radarPromise, farePromise]);

    if (radarJson?.success && radarJson.data?.train) {
      availableClasses = radarJson.data.train.availableClasses || [];
      coachPosition = radarJson.data.train.coachPosition;
      avgSpeedKmph = radarJson.data.train.avgSpeed;
      radarTrainName = radarJson.data.train.name;
      runDays = radarJson.data.train.runDays;
    }

    if (!fareRes) {
      return {
        trainNo,
        trainName: radarTrainName,
        fares: [],
        availability: [],
        availableClasses,
        coachPosition,
        avgSpeedKmph,
        error:
          availableClasses.length > 0
            ? 'Loaded coach & class composition via RailRadar.'
            : 'Could not reach live fare server.',
      };
    }

    if (fareRes.status === 429) {
      return {
        trainNo,
        trainName: radarTrainName,
        fares: [],
        availability: [],
        availableClasses,
        coachPosition,
        avgSpeedKmph,
        rateLimited: true,
        error: 'IRCTC live fare limit (10/min) reached — retry in a few seconds.',
      };
    }

    if (!fareRes.ok) {
      return {
        trainNo,
        trainName: radarTrainName,
        fares: [],
        availability: [],
        availableClasses,
        coachPosition,
        avgSpeedKmph,
        error:
          availableClasses.length > 0
            ? 'RailRadar classes loaded; book or verify ticket price directly on IRCTC.'
            : 'Unreserved / suburban train or fare unavailable via API.',
      };
    }

    const fareJson = (await fareRes.json()) as IrctcFareResponse;
    const fares: LiveTrainFareClass[] = Array.isArray(fareJson.fares)
      ? fareJson.fares
          .filter((f) => f.class && typeof f.totalFare === 'number')
          .map((f) => ({
            classCode: f.class as string,
            className: f.className || (f.class as string),
            totalFare: f.totalFare as number,
          }))
      : [];

    const availClasses = Array.from(
      new Set([
        ...((fareJson.availableClasses || [])
          .map((c) => c.code)
          .filter((c): c is string => Boolean(c))),
        ...availableClasses,
      ])
    );
    const preferredOrder = ['3A', 'CC', 'SL', '2A', 'EC', 'EA', '2S'];
    const targetClass =
      preferredOrder.find((code) => availClasses.includes(code)) ||
      fares[0]?.classCode ||
      availClasses[0];

    let availability: LiveTrainAvailability[] = [];
    let rateLimited = false;
    const { dateYyyyMmDd: resolvedDate, adjustedNote } =
      resolveNextRunningDateYyyyMmDd(travelDateYyyyMmDd, runDays);

    if (targetClass && targetClass !== 'GN') {
      const availRes = await fetch(
        `/api/irctc/trains/${encodeURIComponent(
          trainNo
        )}/availability?from=${encodeURIComponent(
          fromCode
        )}&to=${encodeURIComponent(toCode)}&date=${encodeURIComponent(
          toDdMmYyyy(resolvedDate)
        )}&class=${encodeURIComponent(targetClass)}&quota=GN`
      );
      if (availRes.status === 429) {
        rateLimited = true;
      } else if (availRes.ok) {
        const availJson = (await availRes.json()) as IrctcAvailabilityResponse;
        if (Array.isArray(availJson.availability)) {
          availability = availJson.availability
            .filter((a) => a.date && a.status)
            .slice(0, 4)
            .map((a) => ({
              date: a.date as string,
              status: a.status as string,
              type: a.type || 'INFO',
            }));
        }
      }
    }

    const result: LiveTrainDetailsResult = {
      trainNo,
      trainName: fareJson.trainName || radarTrainName,
      fares,
      availability,
      queriedClass: targetClass,
      queriedDateNote: adjustedNote,
      availableClasses: availClasses,
      coachPosition,
      avgSpeedKmph,
      rateLimited,
    };

    if (
      !rateLimited &&
      (fares.length > 0 || availability.length > 0 || availClasses.length > 0)
    ) {
      trainDetailsCache.set(cacheKey, result);
    }
    return result;
  } catch {
    return {
      trainNo,
      fares: [],
      availability: [],
      error: 'Could not reach IRCTC live fare proxy.',
    };
  }
}

export function scaleSampleRoutesWithDistance(
  routes: TransportRoute[],
  roadMetrics: LiveRoadMetrics | null
): TransportRoute[] {
  if (!roadMetrics || roadMetrics.distanceKm <= 0) return routes;

  const formatWithDayOffset = (depHHMM: string, mins: number): string => {
    const [h, m] = depHHMM.split(':').map(Number);
    const startMins = Number.isNaN(h) || Number.isNaN(m) ? 360 : h * 60 + m;
    const endTotal = startMins + Math.round(mins);
    const daysAdded = Math.floor(endTotal / (24 * 60));
    const rem = endTotal % (24 * 60);
    const hh = String(Math.floor(rem / 60)).padStart(2, '0');
    const mm = String(rem % 60).padStart(2, '0');
    return daysAdded > 0 ? `${hh}:${mm} (+${daysAdded}d)` : `${hh}:${mm}`;
  };

  return routes.map((r, idx) => {
    if (r.mode === 'train') {
      const railKm = Math.round(roadMetrics.distanceKm * 1.12);
      const speedKmph = idx === 0 ? 58 : idx === 1 ? 50 : 45;
      const totalMins = Math.max(90, Math.round((railKm / speedKmph) * 60));
      const hrs = Math.floor(totalMins / 60);
      const mins = totalMins % 60;
      const fareRate = idx === 0 ? 1.55 : idx === 1 ? 1.15 : 0.65;
      const operatorName =
        railKm > 650 && r.operatorName.includes('Shatabdi')
          ? r.operatorName.replace('Shatabdi / Intercity Superfast', 'Superfast Express')
          : r.operatorName;

      return {
        ...r,
        operatorName,
        arrivalTime: formatWithDayOffset(r.departureTime, totalMins),
        durationLabel: `${hrs}h ${String(mins).padStart(2, '0')}m (est.)`,
        stopsLabel: `~${railKm} km Rail`,
        fareINR: Math.round(Math.max(240, railKm * fareRate)),
        seatsNotice: 'Estimated schedule from route distance • Verify on IRCTC',
      };
    }

    if (r.mode === 'bus') {
      const busMins = Math.round(roadMetrics.durationHours * 60);
      return {
        ...r,
        arrivalTime: formatWithDayOffset(r.departureTime, busMins),
        durationLabel: roadMetrics.durationLabel,
        stopsLabel: `${roadMetrics.distanceKm} km highway`,
        fareINR: Math.round(
          Math.max(
            350,
            roadMetrics.distanceKm * (idx === 0 ? 2.1 : idx === 1 ? 1.45 : 1.05)
          )
        ),
      };
    }

    if (r.mode === 'cab') {
      return {
        ...r,
        durationLabel: roadMetrics.durationLabel,
        stopsLabel: `${roadMetrics.distanceKm} km highway`,
        fareINR: Math.round(
          Math.max(1800, roadMetrics.distanceKm * (idx === 0 ? 14 : 20))
        ),
      };
    }

    return r;
  });
}

export async function fetchLiveRoadMetrics(
  fromCity: string,
  toCoords: GeoPoint,
  fromCoordsOverride?: GeoPoint | null
): Promise<LiveRoadMetrics | null> {
  const fromMapping = CITY_RAIL_MAP[fromCity.trim().toLowerCase()];
  let fromCoords: GeoPoint | null =
    fromCoordsOverride || fromMapping?.coordinates || null;

  if (!fromCoords) {
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
        fromCity.trim() + ' India'
      )}&limit=1`;
      const geoRes = await fetch(url);
      if (geoRes.ok) {
        const geoJson = (await geoRes.json()) as {
          features?: { geometry?: { coordinates?: [number, number] } }[];
        };
        const coords = geoJson.features?.[0]?.geometry?.coordinates;
        if (coords && coords.length === 2) {
          fromCoords = { lat: coords[1], lng: coords[0] };
        }
      }
    } catch {
      fromCoords = null;
    }
  }

  if (!fromCoords) return null;

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords.lng},${fromCoords.lat};${toCoords.lng},${toCoords.lat}?overview=false`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      routes?: { distance: number; duration: number }[];
    };
    const r = data.routes?.[0];
    if (!r) return null;

    const distanceKm = Math.round(r.distance / 1000);
    // Coaches typically take ~18% longer than OSRM passenger car estimates
    const busMinutes = Math.round((r.duration / 60) * 1.18);
    const hrs = Math.floor(busMinutes / 60);
    const mins = busMinutes % 60;
    return {
      distanceKm,
      durationLabel: `${hrs}h ${mins}m`,
      durationHours: Number((busMinutes / 60).toFixed(1)),
    };
  } catch {
    return null;
  }
}

export async function fetchLiveWeather(
  coords: GeoPoint
): Promise<LiveWeatherDay[]> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      daily?: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
      };
    };
    if (!data.daily?.time) return [];
    return data.daily.time.map((date, idx) => ({
      date,
      maxC: Math.round(data.daily!.temperature_2m_max[idx]),
      minC: Math.round(data.daily!.temperature_2m_min[idx]),
    }));
  } catch {
    return [];
  }
}

export async function fetchLiveOsmHotels(
  coords: GeoPoint
): Promise<LiveOsmHotel[]> {
  try {
    const url = `https://photon.komoot.io/api/?q=hotel&lat=${coords.lat}&lon=${coords.lng}&limit=8`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      features?: {
        geometry?: { coordinates?: [number, number] };
        properties?: {
          osm_id?: number;
          name?: string;
          street?: string;
          district?: string;
          city?: string;
        };
      }[];
    };
    if (!data.features) return [];

    return data.features
      .filter((f) => f.properties?.name && f.properties.name.toLowerCase() !== 'hotel')
      .slice(0, 5)
      .map((f, idx) => {
        const [lng, lat] = f.geometry?.coordinates || [coords.lng, coords.lat];
        return {
          id: `osm-hotel-${f.properties?.osm_id || idx}`,
          name: f.properties!.name!,
          streetOrArea:
            f.properties?.street ||
            f.properties?.district ||
            f.properties?.city ||
            'Central City Area',
          coordinates: { lat, lng },
        };
      });
  } catch {
    return [];
  }
}

export async function fetchLiveWikiLandmarks(
  coords: GeoPoint
): Promise<LiveWikiLandmark[]> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${coords.lat}|${coords.lng}&gsradius=9000&gslimit=8&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: {
        geosearch?: {
          pageid: number;
          title: string;
          lat: number;
          lon: number;
          dist: number;
        }[];
      };
    };
    if (!data.query?.geosearch) return [];
    return data.query.geosearch.map((item) => ({
      pageid: item.pageid,
      title: item.title,
      coordinates: { lat: item.lat, lng: item.lon },
      distMeters: Math.round(item.dist),
    }));
  } catch {
    return [];
  }
}

export async function searchCitiesPhoton(query: string): Promise<string[]> {
  if (query.trim().length < 2) return [];
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      query.trim() + ' India'
    )}&limit=5`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      features?: { properties?: { name?: string; city?: string; state?: string } }[];
    };
    const names = (data.features || [])
      .map((f) => f.properties?.city || f.properties?.name)
      .filter((n): n is string => Boolean(n));
    return Array.from(new Set(names)).slice(0, 5);
  } catch {
    return [];
  }
}
