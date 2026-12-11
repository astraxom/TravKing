import { Attraction, GeoPoint, Hotel, Restaurant } from '../types/travel';

/**
 * Computes great-circle Haversine distance in kilometres between two points.
 */
export function calculateDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLon * sinLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Number((R * c).toFixed(1));
}

export interface HotelProximityScore {
  hotel: Hotel;
  avgDistanceKm: number;
  maxDistanceKm: number;
  nearestAttraction: { name: string; distanceKm: number } | null;
  perAttractionDistances: { attractionId: string; name: string; distanceKm: number }[];
  connectivityRating: 'Prime Central Hub' | 'Well Connected' | 'Scenic Outskirts';
}

/**
 * Ranks hotels by central proximity to the user's selected tourist attractions.
 * If no attractions are selected yet, falls back to all attractions in that destination.
 */
export function rankHotelsByProximity(
  hotels: Hotel[],
  selectedAttractions: Attraction[],
  fallbackAttractions: Attraction[]
): HotelProximityScore[] {
  const referenceAttractions =
    selectedAttractions.length > 0 ? selectedAttractions : fallbackAttractions;

  return hotels
    .map((hotel) => {
      if (referenceAttractions.length === 0) {
        return {
          hotel,
          avgDistanceKm: 1.5,
          maxDistanceKm: 2.5,
          nearestAttraction: null,
          perAttractionDistances: [],
          connectivityRating: 'Prime Central Hub' as const,
        };
      }

      const distances = referenceAttractions.map((attr) => ({
        attractionId: attr.id,
        name: attr.name,
        distanceKm: calculateDistanceKm(hotel.coordinates, attr.coordinates),
      }));

      distances.sort((a, b) => a.distanceKm - b.distanceKm);
      const total = distances.reduce((sum, item) => sum + item.distanceKm, 0);
      const avgDistanceKm = Number((total / distances.length).toFixed(1));
      const maxDistanceKm = distances[distances.length - 1].distanceKm;

      let connectivityRating: HotelProximityScore['connectivityRating'] =
        'Well Connected';
      if (avgDistanceKm <= 3.5) {
        connectivityRating = 'Prime Central Hub';
      } else if (avgDistanceKm > 9) {
        connectivityRating = 'Scenic Outskirts';
      }

      return {
        hotel,
        avgDistanceKm,
        maxDistanceKm,
        nearestAttraction: distances[0]
          ? { name: distances[0].name, distanceKm: distances[0].distanceKm }
          : null,
        perAttractionDistances: distances,
        connectivityRating,
      };
    })
    .sort((a, b) => a.avgDistanceKm - b.avgDistanceKm);
}

export interface RestaurantProximity {
  restaurant: Restaurant;
  avgDistanceKm: number;
  nearestAttractionName: string;
  nearestDistanceKm: number;
}

export function rankRestaurantsByProximity(
  restaurants: Restaurant[],
  selectedAttractions: Attraction[],
  fallbackAttractions: Attraction[]
): RestaurantProximity[] {
  const referenceAttractions =
    selectedAttractions.length > 0 ? selectedAttractions : fallbackAttractions;

  return restaurants
    .map((restaurant) => {
      if (referenceAttractions.length === 0) {
        return {
          restaurant,
          avgDistanceKm: 1.0,
          nearestAttractionName: 'City Centre',
          nearestDistanceKm: 1.0,
        };
      }

      const distances = referenceAttractions.map((attr) => ({
        name: attr.name,
        distanceKm: calculateDistanceKm(restaurant.coordinates, attr.coordinates),
      }));
      distances.sort((a, b) => a.distanceKm - b.distanceKm);
      const avgDistanceKm = Number(
        (
          distances.reduce((sum, item) => sum + item.distanceKm, 0) /
          distances.length
        ).toFixed(1)
      );

      return {
        restaurant,
        avgDistanceKm,
        nearestAttractionName: distances[0].name,
        nearestDistanceKm: distances[0].distanceKm,
      };
    })
    .sort((a, b) => a.nearestDistanceKm - b.nearestDistanceKm);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDaysBetween(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 3;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (Number.isNaN(diff) || diff < 1) return 1;
  return Math.min(diff, 14);
}

export function getDefaultDates(offsetDays = 7, tripLengthDays = 3): {
  startDate: string;
  endDate: string;
} {
  const start = new Date();
  start.setDate(start.getDate() + offsetDays);
  const end = new Date(start);
  end.setDate(end.getDate() + tripLengthDays);

  const fmt = (d: Date) => d.toISOString().split('T')[0];
  return { startDate: fmt(start), endDate: fmt(end) };
}

export function addMinutesToHHMM(hhmm: string, addMinutes: number): string {
  const parts = hhmm.split(':');
  if (parts.length !== 2) return hhmm;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const total = (h * 60 + m + Math.round(addMinutes)) % (24 * 60);
  const outH = Math.floor(total / 60)
    .toString()
    .padStart(2, '0');
  const outM = (total % 60).toString().padStart(2, '0');
  return `${outH}:${outM}`;
}
