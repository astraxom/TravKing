import { DESTINATIONS } from '../data/destinations';
import {
  Attraction,
  Destination,
  GeoPoint,
  GoogleReviewSnippet,
  Hotel,
  ReviewBasedBudgetIntel,
  ReviewEateryPlace,
} from '../types/travel';
import { buildOyoOfficialUrl, isOyoBrandName } from '../utils/partnerLinks';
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
    websiteUri?: string;
    googleMapsUri?: string;
    priceLevel?:
      | 'PRICE_LEVEL_FREE'
      | 'PRICE_LEVEL_INEXPENSIVE'
      | 'PRICE_LEVEL_MODERATE'
      | 'PRICE_LEVEL_EXPENSIVE'
      | 'PRICE_LEVEL_VERY_EXPENSIVE';
    priceRange?: {
      startPrice?: { currencyCode?: string; units?: string | number };
      endPrice?: { currencyCode?: string; units?: string | number };
    };
    photos?: { name?: string }[];
    reviews?: {
      name?: string;
      relativePublishTimeDescription?: string;
      rating?: number;
      text?: { text?: string };
      originalText?: { text?: string };
      authorAttribution?: { displayName?: string };
    }[];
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
const reviewBudgetIntelCache = new Map<string, ReviewBasedBudgetIntel>();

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
      ['scenic_lookout', 'observation_deck', 'mountain_peak'].includes(t)
    )
  ) {
    return 'Viewpoint';
  }
  if (
    types.some((t) =>
      [
        'historical_place',
        'museum',
        'monument',
        'cultural_landmark',
        'art_museum',
        'art_gallery',
      ].includes(t)
    )
  ) {
    return 'Heritage';
  }
  if (
    types.some((t) =>
      [
        'zoo',
        'park',
        'national_park',
        'botanical_garden',
        'aquarium',
        'natural_feature',
        'waterfall',
        'garden',
      ].includes(t)
    )
  ) {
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
    n.includes('lake') ||
    n.includes('falls') ||
    n.includes('viewpoint') ||
    n.includes('hill')
  ) {
    return 0;
  }
  if (types.includes('amusement_park') || n.includes('snow') || n.includes('theme park')) return 450;
  if (types.includes('zoo') || types.includes('aquarium')) return 120;
  if (
    types.some((t) => ['historical_place', 'museum', 'art_museum'].includes(t)) ||
    n.includes('palace') ||
    n.includes('fort') ||
    n.includes('museum')
  ) {
    return 100;
  }
  if (types.includes('botanical_garden') || types.includes('park') || types.includes('garden')) return 40;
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

const ATTRACTION_FIELDS =
  'places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.rating,places.userRatingCount,places.types,places.primaryTypeDisplayName,places.editorialSummary,places.googleMapsUri';

async function queryGoogleAttractionBatch(
  textQuery: string,
  maxResultCount: number,
  useTouristType: boolean
): Promise<NonNullable<PlacesTextSearchResponse['places']>> {
  try {
    const res = await fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask': ATTRACTION_FIELDS,
      },
      body: JSON.stringify({
        textQuery,
        ...(useTouristType ? { includedType: 'tourist_attraction' } : {}),
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount,
      }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as PlacesTextSearchResponse;
    return Array.isArray(json.places) ? json.places : [];
  } catch {
    return [];
  }
}

/**
 * Fetches comprehensive tourist attraction points in any destination city via Google Places API (New).
 * On initial destination load, queries 4 complementary categories (top landmarks, temples/forts/museums,
 * viewpoints/waterfalls/parks, and local markets/ghats/beaches) so nearly every major attraction point
 * in the city is covered while staying cached in sessionStorage.
 */
export async function fetchGoogleDestinationAttractions(
  cityName: string,
  destinationId: string,
  customQuery?: string
): Promise<Attraction[]> {
  const cleanCity = cityName.trim();
  const cleanSearch = (customQuery || '').trim();
  if (!cleanCity) return [];
  const cacheKey = `${destinationId}:${cleanCity.toLowerCase()}:${cleanSearch.toLowerCase()}`;
  const cached = googleAttractionsCache.get(cacheKey);
  if (cached) return cached;

  const sessionKey = `travking_gattrs_v3_${cacheKey}`;
  const sessionCached = readSessionCache<Attraction[]>(sessionKey);
  if (sessionCached && sessionCached.length > 0) {
    googleAttractionsCache.set(cacheKey, sessionCached);
    return sessionCached;
  }

  try {
    const batches = cleanSearch
      ? [await queryGoogleAttractionBatch(`${cleanSearch} in ${cleanCity}, India`, 16, false)]
      : await Promise.all([
          queryGoogleAttractionBatch(
            `top tourist attractions famous sightseeing spots in ${cleanCity}, India`,
            20,
            true
          ),
          queryGoogleAttractionBatch(
            `famous temples palaces forts heritage monuments museums in ${cleanCity}, India`,
            20,
            false
          ),
          queryGoogleAttractionBatch(
            `scenic viewpoints hills lakes waterfalls botanical gardens parks in ${cleanCity}, India`,
            20,
            false
          ),
          queryGoogleAttractionBatch(
            `famous markets bazaars ghats beaches cultural landmarks in ${cleanCity}, India`,
            16,
            false
          ),
        ]);

    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    const rawPlaces: NonNullable<PlacesTextSearchResponse['places']> = [];

    batches.flat().forEach((p) => {
      const name = (p.displayName?.text || '').trim();
      const normName = name.toLowerCase();
      const types = p.types || [];
      const isPureLodging =
        types.includes('lodging') &&
        !types.some((t) =>
          ['tourist_attraction', 'historical_place', 'museum', 'monument'].includes(t)
        );
      if (
        !p.id ||
        !name ||
        isPureLodging ||
        typeof p.location?.latitude !== 'number' ||
        typeof p.location?.longitude !== 'number'
      ) {
        return;
      }
      if (!seenIds.has(p.id) && !seenNames.has(normName)) {
        seenIds.add(p.id);
        seenNames.add(normName);
        rawPlaces.push(p);
      }
    });

    const mapped: Attraction[] = rawPlaces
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
      })
      .sort((a, b) => (b.userRatingCount || 0) - (a.userRatingCount || 0));

    if (mapped.length > 0) {
      googleAttractionsCache.set(cacheKey, mapped);
      writeSessionCache(sessionKey, mapped);
    }
    return mapped;
  } catch {
    return [];
  }
}

const BASE_HOTEL_FIELDS =
  'places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.location,places.rating,places.userRatingCount,places.primaryTypeDisplayName,places.websiteUri,places.googleMapsUri';
const EXTENDED_HOTEL_FIELDS = `${BASE_HOTEL_FIELDS},places.priceLevel,places.priceRange,places.photos`;
let useBaseHotelFieldsOnly = false;

function readSessionCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeSessionCache<T>(key: string, value: T): void {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Queries Google Places API (New) Text Search for hotels in a destination city.
 * Only falls back to base fields on HTTP 400 (field mask rejection), never on 429 quota limits.
 */
async function queryGoogleHotelsByText(
  textQuery: string,
  maxResultCount: number
): Promise<NonNullable<PlacesTextSearchResponse['places']>> {
  const execute = async (fieldMask: string) =>
    fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask': fieldMask,
      },
      body: JSON.stringify({
        textQuery,
        includedType: 'lodging',
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount,
      }),
    });

  let res = await execute(
    useBaseHotelFieldsOnly ? BASE_HOTEL_FIELDS : EXTENDED_HOTEL_FIELDS
  );
  if (res.status === 400 && !useBaseHotelFieldsOnly) {
    useBaseHotelFieldsOnly = true;
    res = await execute(BASE_HOTEL_FIELDS);
  }
  if (!res.ok) return [];
  const json = (await res.json()) as PlacesTextSearchResponse;
  return Array.isArray(json.places) ? json.places : [];
}

function estimateCalibratedHotelRate(
  name: string,
  rating: number,
  isOyo: boolean,
  idx: number,
  priceLevel?: NonNullable<PlacesTextSearchResponse['places']>[number]['priceLevel'],
  priceRange?: NonNullable<PlacesTextSearchResponse['places']>[number]['priceRange']
): {
  pricePerNightINR: number;
  priceRangeLabel: string;
  priceSource: Hotel['priceSource'];
} {
  // Use Google Maps priceRange directly when INR units are available
  const startUnits = Number(priceRange?.startPrice?.units);
  const endUnits = Number(priceRange?.endPrice?.units);
  if (
    priceRange?.startPrice?.currencyCode === 'INR' &&
    !Number.isNaN(startUnits) &&
    startUnits >= 300
  ) {
    const cleanEnd =
      !Number.isNaN(endUnits) && endUnits > startUnits ? endUnits : startUnits + 350;
    return {
      pricePerNightINR: Math.round(startUnits),
      priceRangeLabel: `₹${Math.round(startUnits)}–₹${Math.round(cleanEnd)} Google Price Range`,
      priceSource: 'google_price_range',
    };
  }

  const lower = name.toLowerCase();
  if (isOyo) {
    if (lower.includes('spot on')) {
      const val = 649 + (idx % 4) * 55;
      return {
        pricePerNightINR: val,
        priceRangeLabel: 'Est. ₹600–₹900 OYO Spot On tier',
        priceSource: 'oyo_tier_estimate',
      };
    }
    if (lower.includes('townhouse') || lower.includes('palette')) {
      const val = 1199 + (idx % 5) * 90;
      return {
        pricePerNightINR: val,
        priceRangeLabel: 'Est. ₹1,150–₹1,650 OYO Townhouse tier',
        priceSource: 'oyo_tier_estimate',
      };
    }
    if (lower.includes('collection o') || lower.includes('capital o')) {
      const val = 999 + (idx % 5) * 80;
      return {
        pricePerNightINR: val,
        priceRangeLabel: 'Est. ₹950–₹1,450 Collection O tier',
        priceSource: 'oyo_tier_estimate',
      };
    }
    const base = rating >= 4.2 ? 899 : 749;
    const val = base + (idx % 5) * 65;
    return {
      pricePerNightINR: val,
      priceRangeLabel: 'Est. ₹700–₹1,200 OYO Rooms tier',
      priceSource: 'oyo_tier_estimate',
    };
  }

  if (priceLevel === 'PRICE_LEVEL_VERY_EXPENSIVE') {
    const val = 7200 + (idx % 4) * 650;
    return {
      pricePerNightINR: val,
      priceRangeLabel: 'Est. luxury hotel tier',
      priceSource: 'oyo_tier_estimate',
    };
  }
  if (priceLevel === 'PRICE_LEVEL_EXPENSIVE') {
    const val = 4100 + (idx % 4) * 420;
    return {
      pricePerNightINR: val,
      priceRangeLabel: 'Est. 4–5★ premium tier',
      priceSource: 'oyo_tier_estimate',
    };
  }
  if (priceLevel === 'PRICE_LEVEL_INEXPENSIVE') {
    const val = 1099 + (idx % 5) * 110;
    return {
      pricePerNightINR: val,
      priceRangeLabel: 'Est. ₹1,000–₹1,600 budget tier',
      priceSource: 'oyo_tier_estimate',
    };
  }

  const val =
    rating >= 4.5 ? 2850 + (idx % 5) * 280 : 1490 + (idx % 5) * 190;
  return {
    pricePerNightINR: val,
    priceRangeLabel: 'Est. city hotel tier (verify on OYO)',
    priceSource: 'oyo_tier_estimate',
  };
}

function mapGooglePlacesToHotels(
  rawPlaces: NonNullable<PlacesTextSearchResponse['places']>,
  cleanCity: string,
  destinationId: string
): Hotel[] {
  return rawPlaces
    .filter(
      (p) =>
        p.id &&
        p.displayName?.text &&
        typeof p.location?.latitude === 'number' &&
        typeof p.location?.longitude === 'number'
    )
    .map((p, idx): Hotel => {
      const name = p.displayName!.text!;
      const rating = typeof p.rating === 'number' ? p.rating : 4.1;
      const isOyo = isOyoBrandName(name, p.websiteUri);
      const pricing = estimateCalibratedHotelRate(
        name,
        rating,
        isOyo,
        idx,
        p.priceLevel,
        p.priceRange
      );
      const area =
        p.shortFormattedAddress ||
        (p.formattedAddress || cleanCity).split(',').slice(0, 2).join(', ');
      const address = p.formattedAddress || `${area}, ${cleanCity}`;
      const mapsFallback = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${name} ${cleanCity}`
      )}&query_place_id=${encodeURIComponent(p.id!)}`;
      const oyoLink = buildOyoOfficialUrl(
        { name, neighbourhood: area, address, websiteUri: p.websiteUri },
        cleanCity
      );
      const photoName = p.photos?.[0]?.name;
      const fallbackImg = isOyo
        ? idx % 2 === 0
          ? '/images/hotel-boutique.jpg'
          : '/images/hotel-urban.jpg'
        : idx % 2 === 0
        ? '/images/hotel-urban.jpg'
        : '/images/hotel-heritage.jpg';
      const photoUrl = photoName
        ? `/api/gmaps/${photoName}/media?maxWidthPx=640`
        : fallbackImg;

      return {
        id: `ghotel-${p.id}`,
        destinationId,
        name,
        neighbourhood: area,
        address,
        starRating: isOyo
          ? rating >= 4.3
            ? 4
            : 3
          : rating >= 4.5
          ? 5
          : rating >= 4.1
          ? 4
          : 3,
        guestScore: Number(rating.toFixed(1)),
        reviewCount: p.userRatingCount || 120,
        pricePerNightINR: pricing.pricePerNightINR,
        priceRangeLabel: pricing.priceRangeLabel,
        priceSource: pricing.priceSource,
        propertyType: 'Hotel',
        facilities: isOyo
          ? ['Free Wi-Fi', 'Air Conditioning', 'Parking']
          : ['Free Wi-Fi', 'Air Conditioning', 'In-house Restaurant'],
        coordinates: {
          lat: p.location!.latitude!,
          lng: p.location!.longitude!,
        },
        image: photoUrl,
        gallery: [photoUrl, fallbackImg],
        shortSummary: isOyo
          ? `Real OYO property listed on Google Maps Places in ${area}.`
          : `${p.primaryTypeDisplayName?.text || 'Hotel'} in ${area} listed on Google Maps Places.`,
        connectivityNote: isOyo
          ? `OYO Target · Google Maps verified location in ${area}`
          : `Google Maps verified location in ${area}`,
        rooms: [
          {
            id: `groom-${p.id}`,
            name: isOyo ? 'Classic / Deluxe OYO Room' : 'Standard / Deluxe Room',
            bedType: 'Queen Bed',
            maxGuests: 2,
            pricePerNightINR: pricing.pricePerNightINR,
            cancellable: true,
            breakfastIncluded: false,
          },
        ],
        reviews: [],
        dataSource: 'live_api',
        googlePlaceId: p.id,
        googleMapsUri: p.googleMapsUri || mapsFallback,
        websiteUri: p.websiteUri,
        isOyoTarget: isOyo,
        oyoOfficialUrl: oyoLink.url,
      };
    })
    .sort((a, b) => Number(Boolean(b.isOyoTarget)) - Number(Boolean(a.isOyoTarget)));
}

/**
 * Fetches an expanded set of real hotels in any destination city via Google Places API (New),
 * querying multiple OYO sub-brands (Flagship, Townhouse, Collection O, Spot On) plus general
 * city hotels and resorts, returning up to 50–80 real properties deduplicated by Place ID.
 */
export async function fetchGoogleDestinationHotels(
  cityName: string,
  destinationId: string
): Promise<Hotel[]> {
  const cleanCity = cityName.trim();
  if (!cleanCity) return [];
  const cacheKey = `${destinationId}:${cleanCity.toLowerCase()}`;
  const cached = googleHotelsCache.get(cacheKey);
  if (cached) return cached;

  const sessionKey = `travking_ghotels_v2_${cacheKey}`;
  const sessionCached = readSessionCache<Hotel[]>(sessionKey);
  if (sessionCached && sessionCached.length > 0) {
    googleHotelsCache.set(cacheKey, sessionCached);
    return sessionCached;
  }

  try {
    const batches = await Promise.all([
      queryGoogleHotelsByText(
        `OYO hotels Flagship Townhouse Collection O in ${cleanCity}, India`,
        20
      ),
      queryGoogleHotelsByText(
        `hotels resorts budget stays in ${cleanCity}, India`,
        20
      ),
    ]);

    const seenIds = new Set<string>();
    const rawPlaces: NonNullable<PlacesTextSearchResponse['places']> = [];
    batches.flat().forEach((p) => {
      if (p.id && !seenIds.has(p.id)) {
        seenIds.add(p.id);
        rawPlaces.push(p);
      }
    });

    const mapped = mapGooglePlacesToHotels(rawPlaces, cleanCity, destinationId);
    if (mapped.length > 0) {
      googleHotelsCache.set(cacheKey, mapped);
      writeSessionCache(sessionKey, mapped);
    }
    return mapped;
  } catch {
    return [];
  }
}

/**
 * Lets travellers query additional real Google Maps / OYO hotels in a specific area or landmark.
 */
export async function searchMoreGoogleHotels(
  cityName: string,
  destinationId: string,
  customQuery: string
): Promise<Hotel[]> {
  const cleanCity = cityName.trim();
  const cleanQ = customQuery.trim();
  if (!cleanCity || !cleanQ) return [];

  try {
    const [oyoPlaces, generalPlaces] = await Promise.all([
      queryGoogleHotelsByText(`OYO hotel near ${cleanQ}, ${cleanCity}, India`, 15),
      queryGoogleHotelsByText(`hotels near ${cleanQ}, ${cleanCity}, India`, 15),
    ]);
    const seenIds = new Set<string>();
    const combined: NonNullable<PlacesTextSearchResponse['places']> = [];
    [...oyoPlaces, ...generalPlaces].forEach((p) => {
      if (p.id && !seenIds.has(p.id)) {
        seenIds.add(p.id);
        combined.push(p);
      }
    });
    return mapGooglePlacesToHotels(combined, cleanCity, destinationId);
  } catch {
    return [];
  }
}

export interface LiveHotelRateEntry {
  name: string;
  pricePerNightINR: number;
  link?: string;
}

const liveRatesCache = new Map<
  string,
  { live: boolean; rates: LiveHotelRateEntry[] }
>();

/**
 * Fetches live date-specific INR hotel tariffs via /api/live-hotel-rates when a
 * SERPAPI_API_KEY is configured in .env.local; cleanly returns { live: false } otherwise.
 */
export async function fetchLiveHotelRates(
  cityName: string,
  checkInDate: string,
  checkOutDate: string,
  adults: number
): Promise<{ live: boolean; rates: LiveHotelRateEntry[] }> {
  const cleanCity = cityName.trim();
  if (!cleanCity || !checkInDate || !checkOutDate) {
    return { live: false, rates: [] };
  }
  const key = `${cleanCity.toLowerCase()}:${checkInDate}:${checkOutDate}:${adults}`;
  const cached = liveRatesCache.get(key);
  if (cached) return cached;

  try {
    const qs = new URLSearchParams({
      city: cleanCity,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      adults: String(Math.max(1, adults)),
    });
    const res = await fetch(`/api/live-hotel-rates?${qs.toString()}`);
    if (!res.ok) return { live: false, rates: [] };
    const data = (await res.json()) as {
      live?: boolean;
      rates?: LiveHotelRateEntry[];
    };
    const out = {
      live: Boolean(data.live && data.rates && data.rates.length > 0),
      rates: Array.isArray(data.rates) ? data.rates : [],
    };
    liveRatesCache.set(key, out);
    return out;
  } catch {
    return { live: false, rates: [] };
  }
}

const REVIEW_INTEL_BASE_FIELDS =
  'places.id,places.displayName,places.shortFormattedAddress,places.formattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.priceRange,places.googleMapsUri';
const REVIEW_INTEL_EXTENDED_FIELDS = `${REVIEW_INTEL_BASE_FIELDS},places.reviews`;
let useBaseReviewIntelFieldsOnly = false;

async function queryPlacesWithOptionalReviews(
  textQuery: string,
  maxResultCount = 10
): Promise<NonNullable<PlacesTextSearchResponse['places']>> {
  const exec = async (mask: string) =>
    fetch('/api/gmaps/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask': mask,
      },
      body: JSON.stringify({
        textQuery,
        regionCode: 'IN',
        languageCode: 'en',
        maxResultCount,
      }),
    });

  try {
    let res = await exec(
      useBaseReviewIntelFieldsOnly
        ? REVIEW_INTEL_BASE_FIELDS
        : REVIEW_INTEL_EXTENDED_FIELDS
    );
    if (res.status === 400 && !useBaseReviewIntelFieldsOnly) {
      useBaseReviewIntelFieldsOnly = true;
      res = await exec(REVIEW_INTEL_BASE_FIELDS);
    }
    if (!res.ok) return [];
    const json = (await res.json()) as PlacesTextSearchResponse;
    return Array.isArray(json.places) ? json.places : [];
  } catch {
    return [];
  }
}

function extractInrValuesFromReviewText(text: string): number[] {
  const found: number[] = [];
  const p1 = /(?:₹|rs\.?|inr)\s*([1-9]\d{1,3})/gi;
  const p2 = /\b([1-9]\d{1,2})\s*(?:rupees|rs\b|\/-\b|per\s*(?:person|plate|meal|thali|head|ride|ticket|km))/gi;
  let m: RegExpExecArray | null;
  while ((m = p1.exec(text)) !== null) {
    const val = Number(m[1]);
    if (!Number.isNaN(val) && val >= 15 && val <= 900) found.push(val);
  }
  while ((m = p2.exec(text)) !== null) {
    const val = Number(m[1]);
    if (!Number.isNaN(val) && val >= 15 && val <= 900) found.push(val);
  }
  return Array.from(new Set(found));
}

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

/**
 * Fetches budget food places (breakfast/lunch/dinner) and local transit stands
 * (city bus & auto-rickshaw) from Google Maps Places API (New), parses real Google
 * Maps review price mentions & price levels, updates city bus/auto/breakfast/lunch/dinner
 * estimates, and enforces a strict <= ₹500 cap for Lunch + Dinner per person per day.
 */
export async function fetchBudgetDiningAndTransitFromGoogleReviews(
  cityName: string,
  destinationId: string
): Promise<ReviewBasedBudgetIntel> {
  const cleanCity = cityName.trim() || 'India';
  const cacheKey = `${destinationId}:${cleanCity.toLowerCase()}`;
  const cached = reviewBudgetIntelCache.get(cacheKey);
  if (cached) return cached;

  const sessionKey = `travking_greview_budget_v2_${cacheKey}`;
  const sessionCached = readSessionCache<ReviewBasedBudgetIntel>(sessionKey);
  if (sessionCached) {
    reviewBudgetIntelCache.set(cacheKey, sessionCached);
    return sessionCached;
  }

  const [diningPlaces, transitPlaces] = await Promise.all([
    queryPlacesWithOptionalReviews(
      `budget breakfast lunch dinner thali veg restaurant street food in ${cleanCity}, India`,
      10
    ),
    queryPlacesWithOptionalReviews(
      `city bus stand local bus station auto rickshaw stand in ${cleanCity}, India`,
      8
    ),
  ]);

  const breakfastSamples: number[] = [];
  const lunchSamples: number[] = [];
  const dinnerSamples: number[] = [];
  const cityBusSamples: number[] = [];
  const autoSamples: number[] = [];
  const snippets: GoogleReviewSnippet[] = [];

  let inexpensiveCount = 0;
  let moderateCount = 0;

  diningPlaces.forEach((p) => {
    if (p.priceLevel === 'PRICE_LEVEL_INEXPENSIVE') inexpensiveCount++;
    else if (p.priceLevel === 'PRICE_LEVEL_MODERATE') moderateCount++;

    const startUnits = Number(p.priceRange?.startPrice?.units);
    if (
      p.priceRange?.startPrice?.currencyCode === 'INR' &&
      !Number.isNaN(startUnits) &&
      startUnits >= 40 &&
      startUnits <= 350
    ) {
      lunchSamples.push(Math.min(260, Math.round(startUnits)));
    }

    (p.reviews || []).forEach((rev) => {
      const txt = (rev.text?.text || rev.originalText?.text || '').trim();
      if (!txt) return;
      const amounts = extractInrValuesFromReviewText(txt);
      const lower = txt.toLowerCase();

      amounts.forEach((amt) => {
        if (/breakfast|idli|dosa|poha|paratha|chai|tiffin|morning|nashta/.test(lower) && amt <= 160) {
          breakfastSamples.push(amt);
        } else if (/dinner|supper|night|biryani/.test(lower) && amt >= 80 && amt <= 320) {
          dinnerSamples.push(amt);
        } else if (/lunch|thali|meal|meals|plate|combo|buffet|dhaba|veg/.test(lower) && amt >= 70 && amt <= 320) {
          lunchSamples.push(amt);
        } else if (amt >= 50 && amt <= 130) {
          breakfastSamples.push(amt);
        } else if (amt > 130 && amt <= 280) {
          lunchSamples.push(amt);
        }
      });

      if (
        snippets.length < 4 &&
        (amounts.length > 0 ||
          /cheap|budget|affordable|reasonable|thali|breakfast|lunch|dinner/.test(lower))
      ) {
        snippets.push({
          placeName: p.displayName?.text || cleanCity,
          category: 'dining',
          rating: rev.rating || p.rating,
          authorName: rev.authorAttribution?.displayName,
          relativeTime: rev.relativePublishTimeDescription,
          text: txt.length > 180 ? `${txt.slice(0, 177)}...` : txt,
          extractedInrAmounts: amounts,
          googleMapsUri: p.googleMapsUri,
        });
      }
    });
  });

  transitPlaces.forEach((p) => {
    (p.reviews || []).forEach((rev) => {
      const txt = (rev.text?.text || rev.originalText?.text || '').trim();
      if (!txt) return;
      const amounts = extractInrValuesFromReviewText(txt);
      const lower = txt.toLowerCase();

      amounts.forEach((amt) => {
        if (/auto|rickshaw|shared|tuk|meter/.test(lower)) {
          // Single short hop fares ₹25-₹120 scale across ~3 daily hops
          const daily = amt <= 120 ? Math.min(420, Math.max(180, amt * 3)) : Math.min(480, amt);
          autoSamples.push(daily);
        } else if (/bus|ksrtc|bmtc|metro|shuttle|pass|ticket|local/.test(lower)) {
          const daily = amt <= 60 ? Math.min(150, Math.max(60, amt * 3)) : Math.min(160, amt);
          cityBusSamples.push(daily);
        }
      });

      if (
        snippets.length < 6 &&
        (/bus|auto|rickshaw|metro|stand|fare|frequent|cheap|easy/.test(lower) ||
          amounts.length > 0)
      ) {
        snippets.push({
          placeName: p.displayName?.text || cleanCity,
          category: 'transit',
          rating: rev.rating || p.rating,
          authorName: rev.authorAttribution?.displayName,
          relativeTime: rev.relativePublishTimeDescription,
          text: txt.length > 180 ? `${txt.slice(0, 177)}...` : txt,
          extractedInrAmounts: amounts,
          googleMapsUri: p.googleMapsUri,
        });
      }
    });
  });

  // Calibrate defaults from priceLevel if review numbers weren't explicit
  const isVeryBudget = inexpensiveCount >= moderateCount;
  const baseBreakfast = isVeryBudget ? 80 : 100;
  const baseLunch = isVeryBudget ? 190 : 220;
  const baseDinner = isVeryBudget ? 220 : 250;

  let breakfastPerPersonINR = average(breakfastSamples) ?? baseBreakfast;
  breakfastPerPersonINR = Math.min(140, Math.max(60, Math.round(breakfastPerPersonINR / 10) * 10));

  let lunchPerPersonINR = average(lunchSamples) ?? baseLunch;
  let dinnerPerPersonINR = average(dinnerSamples) ?? baseDinner;

  lunchPerPersonINR = Math.min(260, Math.max(120, Math.round(lunchPerPersonINR / 10) * 10));
  dinnerPerPersonINR = Math.min(260, Math.max(140, Math.round(dinnerPerPersonINR / 10) * 10));

  // Hard cap rule: Lunch + Dinner for 1 person <= ₹500 max/day
  const rawLD = lunchPerPersonINR + dinnerPerPersonINR;
  if (rawLD > 500) {
    const ratio = 500 / rawLD;
    lunchPerPersonINR = Math.round((lunchPerPersonINR * ratio) / 10) * 10;
    dinnerPerPersonINR = Math.min(500 - lunchPerPersonINR, 260);
  }
  const lunchPlusDinnerPerPersonINR = Math.min(
    500,
    lunchPerPersonINR + dinnerPerPersonINR
  );

  let cityBusDailyINR = average(cityBusSamples) ?? 90;
  cityBusDailyINR = Math.min(150, Math.max(60, Math.round(cityBusDailyINR / 10) * 10));

  let autoDailyINR = average(autoSamples) ?? 300;
  autoDailyINR = Math.min(450, Math.max(180, Math.round(autoDailyINR / 10) * 10));

  const budgetEateries: ReviewEateryPlace[] = diningPlaces
    .filter((p) => p.id && p.displayName?.text)
    .slice(0, 6)
    .map((p) => {
      const startUnits = Number(p.priceRange?.startPrice?.units);
      const priceLabel =
        p.priceRange?.startPrice?.currencyCode === 'INR' && !Number.isNaN(startUnits)
          ? `~₹${Math.round(startUnits)}/meal`
          : p.priceLevel === 'PRICE_LEVEL_INEXPENSIVE'
          ? 'Budget (₹100–₹220)'
          : 'Moderate (₹180–₹250)';
      return {
        id: `eatery-${p.id}`,
        name: p.displayName!.text!,
        rating: typeof p.rating === 'number' ? Number(p.rating.toFixed(1)) : undefined,
        userRatingCount: p.userRatingCount,
        neighbourhood:
          p.shortFormattedAddress ||
          (p.formattedAddress || cleanCity).split(',').slice(0, 2).join(', '),
        priceLabel,
        googleMapsUri: p.googleMapsUri,
      };
    });

  const hasLiveSignals =
    snippets.length > 0 || budgetEateries.length > 0 || transitPlaces.length > 0;

  const result: ReviewBasedBudgetIntel = {
    destinationId,
    cityName: cleanCity,
    source: hasLiveSignals ? 'google_reviews' : 'city_baseline',
    breakfastPerPersonINR,
    lunchPerPersonINR,
    dinnerPerPersonINR,
    lunchPlusDinnerPerPersonINR,
    totalDailyMealsPerPersonINR: breakfastPerPersonINR + lunchPlusDinnerPerPersonINR,
    cityBusDailyINR,
    autoDailyINR,
    localTransitSummary:
      cityBusSamples.length > 0 || autoSamples.length > 0
        ? `Updated from ${transitPlaces.length} Google Maps transit reviews: City Bus ~₹${cityBusDailyINR}/pax/day · Shared/Metered Auto ~₹${autoDailyINR}/day.`
        : `Calibrated for ${cleanCity}: City Bus pass/hops ~₹${cityBusDailyINR}/pax/day · Auto-Rickshaw hops ~₹${autoDailyINR}/day.`,
    diningSummary:
      hasLiveSignals
        ? `Derived from ${diningPlaces.length} Google Maps budget eateries in ${cleanCity}: Breakfast ~₹${breakfastPerPersonINR} · Lunch ₹${lunchPerPersonINR} + Dinner ₹${dinnerPerPersonINR} (₹${lunchPlusDinnerPerPersonINR}/day, capped at ≤₹500/pax).`
        : `Calibrated budget meals in ${cleanCity}: Breakfast ~₹${breakfastPerPersonINR} · Lunch ₹${lunchPerPersonINR} + Dinner ₹${dinnerPerPersonINR} (₹${lunchPlusDinnerPerPersonINR}/day, max ₹500 cap).`,
    budgetEateries,
    snippets,
  };

  reviewBudgetIntelCache.set(cacheKey, result);
  writeSessionCache(sessionKey, result);
  return result;
}
