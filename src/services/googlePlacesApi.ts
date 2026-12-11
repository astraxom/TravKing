import { DESTINATIONS } from '../data/destinations';
import {
  Attraction,
  Destination,
  GeoPoint,
  Hotel,
} from '../types/travel';
import { searchCitiesPhoton } from './liveTravelApis';

export interface GoogleCitySuggestion {
  placeId?: string;
  primaryName: string;
  fullText: string;
  source: 'google_places' | 'curated' | 'osm_fallback';
  matchedDestinationId?: string;
}

interface PlacesAutocompleteResponse {
  suggestions?: {
    placePrediction?: {
      placeId?: string;
      text?: { text?: string };
      structuredFormat?: {
        mainText?: { text?: string };
        secondaryText?: { text?: string };
      };
    };
  }[];
}

interface PlaceDetailsResponse {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  addressComponents?: {
    longText?: string;
    shortText?: string;
    types?: string[];
  }[];
}

interface PlacesTextSearchResponse {
  places?: {
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    shortFormattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
    rating?: number;
    userRatingCount?: number;
    types?: string[];
    primaryTypeDisplayName?: { text?: string };
    editorialSummary?: { text?: string };
    googleMapsUri?: string;
  }[];
}

const cityAutocompleteCache = new Map<string, GoogleCitySuggestion[]>();
const placeDetailsCache = new Map<
  string,
  {
    name: string;
    state: string;
    formattedAddress: string;
    coordinates: GeoPoint;
  }
>();
const googleAttractionsCache = new Map<string, Attraction[]>();
const googleHotelsCache = new Map<string, Hotel[]>();

const DESTINATION_ALIASES: Record<string, string> = {
  mysore: 'mysore',
  mysuru: 'mysore',
  bengaluru: 'bengaluru',
  bangalore: 'bengaluru',
  goa: 'goa',
  panaji: 'goa',
  madgaon: 'goa',
  margao: 'goa',
  manali: 'manali',
  jaipur: 'jaipur',
  kashmir: 'kashmir',
  srinagar: 'kashmir',
  kerala: 'kerala',
  kochi: 'kerala',
  cochin: 'kerala',
  alappuzha: 'kerala',
  alleppey: 'kerala',
  munnar: 'kerala',
  varanasi: 'varanasi',
  banaras: 'varanasi',
  kashi: 'varanasi',
  ooty: 'ooty',
  udhagamandalam: 'ooty',
  udaipur: 'udaipur',
};

export function matchCuratedDestination(cityOrSlug: string): Destination | undefined {
  const normalized = cityOrSlug
    .split(',')[0]
    .trim()
    .toLowerCase();
  const aliasId = DESTINATION_ALIASES[normalized];
  if (aliasId) {
    return DESTINATIONS.find((d) => d.id === aliasId);
  }
  return DESTINATIONS.find(
    (d) =>
      d.id.toLowerCase() === normalized ||
      d.slug.toLowerCase() === normalized ||
      d.name.toLowerCase() === normalized
  );
}

/**
 * Autocompletes Indian cities via Google Places API (New) proxied at /api/gmaps.
 * Automatically falls back to OpenStreetMap Photon if the proxy is unreachable.
 */
export async function searchIndianCitiesGooglePlaces(
  query: string
): Promise<GoogleCitySuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const cacheKey = trimmed.toLowerCase();
  const cached = cityAutocompleteCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch('/api/gmaps/places:autocomplete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask':
          'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat',
      },
      body: JSON.stringify({
        input: trimmed,
        includedPrimaryTypes: [
          'locality',
          'administrative_area_level_2',
          'administrative_area_level_3',
        ],
        includedRegionCodes: ['IN'],
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as PlacesAutocompleteResponse;
      const items = (json.suggestions || [])
        .map((s) => s.placePrediction)
        .filter((p): p is NonNullable<typeof p> => Boolean(p?.text?.text))
        .map((p): GoogleCitySuggestion => {
          const fullText = p.text!.text!;
          const primaryName =
            p.structuredFormat?.mainText?.text || fullText.split(',')[0].trim();
          const curated = matchCuratedDestination(primaryName);
          return {
            placeId: p.placeId,
            primaryName,
            fullText,
            source: 'google_places',
            matchedDestinationId: curated?.id,
          };
        });

      if (items.length > 0) {
        cityAutocompleteCache.set(cacheKey, items);
        return items;
      }
    }
  } catch {
    // Fall through to OSM Photon fallback
  }

  const fallbackNames = await searchCitiesPhoton(trimmed);
  return fallbackNames.map((name) => ({
    primaryName: name,
    fullText: `${name}, India`,
    source: 'osm_fallback' as const,
    matchedDestinationId: matchCuratedDestination(name)?.id,
  }));
}

export async function getGooglePlaceDetails(placeId: string): Promise<{
  name: string;
  state: string;
  formattedAddress: string;
  coordinates: GeoPoint;
} | null> {
  const cached = placeDetailsCache.get(placeId);
  if (cached) return cached;

  try {
    const res = await fetch(
      `/api/gmaps/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          'X-Goog-FieldMask':
            'id,displayName,formattedAddress,location,addressComponents',
        },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as PlaceDetailsResponse;
    if (
      typeof data.location?.latitude !== 'number' ||
      typeof data.location?.longitude !== 'number'
    ) {
      return null;
    }
    const stateComp = (data.addressComponents || []).find((c) =>
      c.types?.includes('administrative_area_level_1')
    );
    const result = {
      name: data.displayName?.text || data.formattedAddress?.split(',')[0] || 'City',
      state: stateComp?.longText || 'India',
      formattedAddress: data.formattedAddress || '',
      coordinates: {
        lat: data.location.latitude,
        lng: data.location.longitude,
      },
    };
    placeDetailsCache.set(placeId, result);
    return result;
  } catch {
    return null;
  }
}

export async function geocodeIndianCityViaGoogle(
  cityName: string
): Promise<{
  name: string;
  state: string;
  coordinates: GeoPoint;
} | null> {
  const clean = cityName.trim();
  if (!clean) return null;

  try {
    const res = await fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.location',
      },
      body: JSON.stringify({
        textQuery: `${clean}, India`,
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount: 1,
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as PlacesTextSearchResponse;
    const top = json.places?.[0];
    if (
      !top ||
      typeof top.location?.latitude !== 'number' ||
      typeof top.location?.longitude !== 'number'
    ) {
      return null;
    }
    const parts = (top.formattedAddress || '').split(',').map((s) => s.trim());
    return {
      name: top.displayName?.text || clean,
      state: parts.length >= 2 ? parts[parts.length - 2] : 'India',
      coordinates: {
        lat: top.location.latitude,
        lng: top.location.longitude,
      },
    };
  } catch {
    return null;
  }
}

function slugifyCity(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'custom-city';
}

/**
 * Resolves any chosen city (either one of Travking's 10 curated hubs or any
 * city picked from Google Maps Places) into a full Destination object.
 */
export async function resolveCitySelectionToDestination(
  cityName: string,
  placeId?: string
): Promise<Destination> {
  const curated = matchCuratedDestination(cityName);
  if (curated) return curated;

  const details = placeId
    ? await getGooglePlaceDetails(placeId)
    : await geocodeIndianCityViaGoogle(cityName);

  const cleanName = (details?.name || cityName.split(',')[0]).trim();
  const slug = slugifyCity(cleanName);

  return {
    id: slug,
    slug,
    name: cleanName,
    state: details?.state || 'India',
    region: 'South India',
    tagline: 'Custom Google Maps Destination · Build Your Own Rules',
    shortDescription: `Explore live attractions, rail/bus routes, and central stays in ${cleanName}.`,
    overview: `Travking pulled live coordinates and Google Maps attractions for ${cleanName}, ${details?.state || 'India'} so you can design your custom budget trip.`,
    bestTimeToVisit: 'October – March',
    idealDurationDays: 3,
    startingBudgetPerDayINR: 2100,
    image: '/images/hero-travel.jpg',
    tags: ['Google Places', 'Custom Route', 'Flexible Budget'],
    tripCategories: ['solo', 'family'],
    popular: false,
    coordinates: details?.coordinates || { lat: 20.5937, lng: 78.9629 },
    hubStationOrStand: `${cleanName} Railway Station / Central Bus Stand`,
    dataSource: 'live_api',
  };
}

function mapPlaceTypesToCategory(
  types: string[] = []
): Attraction['category'] {
  if (
    types.some((t) =>
      ['hindu_temple', 'church', 'mosque', 'gurudwara', 'place_of_worship'].includes(t)
    )
  ) {
    return 'Spiritual';
  }
  if (types.includes('beach')) return 'Beach';
  if (
    types.some((t) =>
      ['historical_place', 'museum', 'monument', 'art_museum', 'art_gallery'].includes(t)
    )
  ) {
    return 'Heritage';
  }
  if (types.some((t) => ['zoo', 'park', 'national_park', 'botanical_garden', 'aquarium'].includes(t))) {
    return 'Nature';
  }
  if (types.some((t) => ['market', 'shopping_mall', 'bazaar'].includes(t))) {
    return 'Market';
  }
  if (types.includes('amusement_park') || types.includes('hiking_area')) {
    return 'Adventure';
  }
  return 'Local Culture';
}

function estimateAttractionTicketINR(types: string[] = [], name: string): number {
  const n = name.toLowerCase();
  if (
    types.some((t) =>
      ['hindu_temple', 'church', 'mosque', 'place_of_worship', 'beach', 'market'].includes(t)
    ) ||
    n.includes('temple') ||
    n.includes('ghat') ||
    n.includes('beach') ||
    n.includes('market') ||
    n.includes('bazaar') ||
    n.includes('lake')
  ) {
    return 0;
  }
  if (types.includes('amusement_park') || n.includes('snow')) return 450;
  if (types.includes('zoo') || types.includes('aquarium')) return 120;
  if (
    types.some((t) => ['historical_place', 'museum', 'art_museum'].includes(t)) ||
    n.includes('palace') ||
    n.includes('fort') ||
    n.includes('museum')
  ) {
    return 100;
  }
  if (types.includes('botanical_garden') || types.includes('park')) return 40;
  return 0;
}

function inferBestTimeOfDay(
  category: Attraction['category']
): Attraction['bestTimeOfDay'] {
  if (category === 'Market' || category === 'Beach') return 'Evening';
  if (category === 'Nature' || category === 'Spiritual' || category === 'Viewpoint') {
    return 'Morning';
  }
  return 'Anytime';
}

/**
 * Fetches rated tourist attractions in any destination city via Google Places API (New).
 * Optional `customQuery` lets travellers search for specific temples, viewpoints, museums, etc.
 */
export async function fetchGoogleDestinationAttractions(
  cityName: string,
  destinationId: string,
  customQuery?: string
): Promise<Attraction[]> {
  const cleanCity = cityName.trim();
  const cleanSearch = (customQuery || '').trim();
  const cacheKey = `${destinationId}:${cleanCity.toLowerCase()}:${cleanSearch.toLowerCase()}`;
  const cached = googleAttractionsCache.get(cacheKey);
  if (cached) return cached;

  const textQuery = cleanSearch
    ? `${cleanSearch} in ${cleanCity}, India`
    : `top tourist attractions in ${cleanCity}, India`;

  try {
    const res = await fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.rating,places.userRatingCount,places.types,places.primaryTypeDisplayName,places.editorialSummary,places.googleMapsUri',
      },
      body: JSON.stringify({
        textQuery,
        ...(cleanSearch ? {} : { includedType: 'tourist_attraction' }),
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount: cleanSearch ? 8 : 10,
      }),
    });

    if (!res.ok) return [];
    const json = (await res.json()) as PlacesTextSearchResponse;
    const rawPlaces = Array.isArray(json.places) ? json.places : [];

    const mapped: Attraction[] = rawPlaces
      .filter(
        (p) =>
          p.id &&
          p.displayName?.text &&
          typeof p.location?.latitude === 'number' &&
          typeof p.location?.longitude === 'number'
      )
      .map((p): Attraction => {
        const name = p.displayName!.text!;
        const types = p.types || [];
        const category = mapPlaceTypesToCategory(types);
        const entryFeeINR = estimateAttractionTicketINR(types, name);
        const neighborhood =
          p.shortFormattedAddress ||
          (p.formattedAddress || cleanCity).split(',').slice(0, 2).join(', ');
        const typeLabel = p.primaryTypeDisplayName?.text || category;

        return {
          id: `gplace-${p.id}`,
          destinationId,
          name,
          category,
          description:
            p.editorialSummary?.text ||
            `${typeLabel} in ${neighborhood} — discovered live via Google Maps Places.`,
          estimatedHours:
            category === 'Heritage' || category === 'Nature' ? 2 : 1.5,
          entryFeeINR,
          bestTimeOfDay: inferBestTimeOfDay(category),
          rating: typeof p.rating === 'number' ? Number(p.rating.toFixed(1)) : 4.4,
          coordinates: {
            lat: p.location!.latitude!,
            lng: p.location!.longitude!,
          },
          neighbourhood: neighborhood,
          image: '/images/hero-travel.jpg',
          recommendedFor: ['solo', 'family'],
          dataSource: 'live_api',
          googlePlaceId: p.id,
          userRatingCount: p.userRatingCount,
          googleMapsUri:
            p.googleMapsUri ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              name + ' ' + cleanCity
            )}&query_place_id=${encodeURIComponent(p.id!)}`,
        };
      });

    if (mapped.length > 0) {
      googleAttractionsCache.set(cacheKey, mapped);
    }
    return mapped;
  } catch {
    return [];
  }
}

/**
 * Fetches live hotels in any destination city via Google Places API (New),
 * providing real coordinates so Step 3 hotel connectivity works even for
 * custom cities outside Travking's 10 built-in destinations.
 */
export async function fetchGoogleDestinationHotels(
  cityName: string,
  destinationId: string
): Promise<Hotel[]> {
  const cleanCity = cityName.trim();
  const cacheKey = `${destinationId}:${cleanCity.toLowerCase()}`;
  const cached = googleHotelsCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.rating,places.userRatingCount,places.primaryTypeDisplayName',
      },
      body: JSON.stringify({
        textQuery: `top rated hotels and resorts in ${cleanCity}, India`,
        includedType: 'lodging',
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount: 6,
      }),
    });

    if (!res.ok) return [];
    const json = (await res.json()) as PlacesTextSearchResponse;
    const rawPlaces = Array.isArray(json.places) ? json.places : [];

    const mapped: Hotel[] = rawPlaces
      .filter(
        (p) =>
          p.id &&
          p.displayName?.text &&
          typeof p.location?.latitude === 'number' &&
          typeof p.location?.longitude === 'number'
      )
      .map((p, idx): Hotel => {
        const rating = typeof p.rating === 'number' ? p.rating : 4.2;
        const pricePerNightINR =
          rating >= 4.5 ? 3600 + idx * 350 : 2100 + idx * 250;
        const area =
          p.shortFormattedAddress ||
          (p.formattedAddress || cleanCity).split(',').slice(0, 2).join(', ');
        return {
          id: `ghotel-${p.id}`,
          destinationId,
          name: p.displayName!.text!,
          neighbourhood: area,
          address: p.formattedAddress || `${area}, ${cleanCity}`,
          starRating: rating >= 4.5 ? 5 : rating >= 4.1 ? 4 : 3,
          guestScore: Number(rating.toFixed(1)),
          reviewCount: p.userRatingCount || 120,
          pricePerNightINR,
          propertyType: 'Hotel',
          facilities: ['Free Wi-Fi', 'Air Conditioning', 'In-house Restaurant'],
          coordinates: {
            lat: p.location!.latitude!,
            lng: p.location!.longitude!,
          },
          image: idx % 2 === 0 ? '/images/hotel-urban.jpg' : '/images/hotel-heritage.jpg',
          gallery: ['/images/hotel-urban.jpg'],
          shortSummary: `${p.primaryTypeDisplayName?.text || 'Hotel'} in ${area} listed on Google Maps Places.`,
          connectivityNote: `Google Maps verified location in ${area}`,
          rooms: [
            {
              id: `groom-${p.id}`,
              name: 'Standard / Deluxe Room (Est.)',
              bedType: 'Queen Bed',
              maxGuests: 2,
              pricePerNightINR,
              cancellable: true,
              breakfastIncluded: false,
            },
          ],
          reviews: [],
          dataSource: 'live_api',
        };
      });

    if (mapped.length > 0) {
      googleHotelsCache.set(cacheKey, mapped);
    }
    return mapped;
  } catch {
    return [];
  }
}
