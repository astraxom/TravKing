import {
  Attraction,
  BookingRecord,
  CustomTripPlan,
  Destination,
  HolidayPackage,
  Hotel,
  ItineraryItem,
  LocalGuide,
  LocalTransportOption,
  Restaurant,
  TransportMode,
  TransportRoute,
  TravelOffer,
} from '../types/travel';
import { ATTRACTIONS, DESTINATIONS } from '../data/destinations';
import {
  HOTELS,
  LOCAL_TRANSPORT_OPTIONS,
  RESTAURANTS,
} from '../data/hotelsAndDining';
import {
  HOLIDAY_PACKAGES,
  TRAVEL_OFFERS,
  VERIFIED_LOCAL_GUIDES,
  getRoutesForTrip,
} from '../data/transportAndExtras';
import {
  HotelProximityScore,
  RestaurantProximity,
  getDaysBetween,
  rankHotelsByProximity,
  rankRestaurantsByProximity,
} from '../utils/geoAndFormat';

/**
 * Backend-Ready Travel API Client & Repository Interface
 * ------------------------------------------------------
 * Swap individual methods with `fetch(API_BASE_URL + ...)` calls when connecting
 * live GDS/OTA hotel, rail, bus, or payment gateway providers.
 */
export interface TravelServiceConfig {
  mode: 'sample_prototype' | 'live_api';
  apiBaseUrl: string;
}

export const TRAVEL_SERVICE_CONFIG: TravelServiceConfig = {
  mode: 'sample_prototype',
  apiBaseUrl: '/api/v1',
};

export const travelService = {
  getDestinations(): Destination[] {
    return DESTINATIONS;
  },

  getDestinationBySlug(slug: string): Destination | undefined {
    return DESTINATIONS.find(
      (d) => d.slug.toLowerCase() === slug.toLowerCase() || d.id === slug
    );
  },

  getAttractionsByDestination(destinationId: string): Attraction[] {
    return ATTRACTIONS.filter((a) => a.destinationId === destinationId);
  },

  getAllHotels(): Hotel[] {
    return HOTELS;
  },

  getHotelById(hotelId: string, extraHotels: Hotel[] = []): Hotel | undefined {
    return (
      extraHotels.find((h) => h.id === hotelId) ||
      HOTELS.find((h) => h.id === hotelId)
    );
  },

  getHotelsByDestination(destinationId: string): Hotel[] {
    return HOTELS.filter((h) => h.destinationId === destinationId);
  },

  getRecommendedHotels(
    destinationId: string,
    selectedAttractionIds: string[],
    customAttractions: Attraction[] = [],
    customHotels: Hotel[] = []
  ): HotelProximityScore[] {
    const builtInHotels = HOTELS.filter((h) => h.destinationId === destinationId);
    const hotelPool: Hotel[] = [];
    const seenNames = new Set<string>();

    // Include all Google Maps hotels (OYO targets + city hotels) across every city,
    // and retain non-duplicate curated properties as secondary options/fallback.
    [...customHotels, ...builtInHotels].forEach((hotel) => {
      const normalized = hotel.name.trim().toLowerCase();
      if (!seenNames.has(normalized)) {
        seenNames.add(normalized);
        hotelPool.push(hotel);
      }
    });

    const builtInAttractions = ATTRACTIONS.filter(
      (a) => a.destinationId === destinationId
    );
    const attractionPool = [...builtInAttractions];
    customAttractions.forEach((ca) => {
      if (!attractionPool.some((existing) => existing.id === ca.id)) {
        attractionPool.push(ca);
      }
    });
    const selectedAttractions = attractionPool.filter((a) =>
      selectedAttractionIds.includes(a.id)
    );
    return rankHotelsByProximity(hotelPool, selectedAttractions, attractionPool);
  },

  getRecommendedRestaurants(
    destinationId: string,
    selectedAttractionIds: string[],
    customAttractions: Attraction[] = []
  ): RestaurantProximity[] {
    const destRestaurants = RESTAURANTS.filter(
      (r) => r.destinationId === destinationId
    );
    const builtInAttractions = ATTRACTIONS.filter(
      (a) => a.destinationId === destinationId
    );
    const attractionPool = [...builtInAttractions];
    customAttractions.forEach((ca) => {
      if (!attractionPool.some((existing) => existing.id === ca.id)) {
        attractionPool.push(ca);
      }
    });
    const selectedAttractions = attractionPool.filter((a) =>
      selectedAttractionIds.includes(a.id)
    );
    return rankRestaurantsByProximity(
      destRestaurants,
      selectedAttractions,
      attractionPool
    );
  },

  getRestaurantsByDestination(destinationId: string): Restaurant[] {
    return RESTAURANTS.filter((r) => r.destinationId === destinationId);
  },

  getLocalTransportByDestination(destinationId: string): LocalTransportOption[] {
    const found = LOCAL_TRANSPORT_OPTIONS.filter(
      (opt) => opt.destinationId === destinationId
    );
    if (found.length > 0) return found;
    return [
      {
        id: `lt-${destinationId}-auto`,
        destinationId,
        mode: 'Local Auto / App Cab & Scooter Rental',
        description: 'Point-to-point local cabs, autos, and day sightseeing rentals.',
        estimatedDailyCostINR: 650,
        idealFor: 'Flexible hops between chosen attractions & central hotel',
        bookingTip: 'Agree on meter/app fare before boarding from station or market.',
        dataSource: 'sample',
      },
    ];
  },

  searchTransportRoutes(params: {
    mode: TransportMode;
    fromCity: string;
    destinationId: string;
    destinationName?: string;
  }): TransportRoute[] {
    const all = getRoutesForTrip(
      params.fromCity,
      params.destinationId,
      params.destinationName
    );
    return all.filter((r) => r.mode === params.mode);
  },

  getBusAndTrainRoutes(
    fromCity: string,
    destinationId: string
  ): TransportRoute[] {
    return getRoutesForTrip(fromCity, destinationId).filter(
      (r) => r.mode === 'bus' || r.mode === 'train'
    );
  },

  getHolidayPackages(): HolidayPackage[] {
    return HOLIDAY_PACKAGES;
  },

  getGuidesByDestination(destinationId?: string): LocalGuide[] {
    if (!destinationId) return VERIFIED_LOCAL_GUIDES;
    return VERIFIED_LOCAL_GUIDES.filter(
      (g) => g.destinationId === destinationId
    );
  },

  getOffers(): TravelOffer[] {
    return TRAVEL_OFFERS;
  },

  /**
   * Generates a balanced, modifiable day-wise itinerary based on the user's
   * selected transport, attractions, central hotel, dining spots, and dates.
   */
  generateDayWiseItinerary(input: {
    fromCity: string;
    destination: Destination;
    startDate: string;
    endDate: string;
    transport: TransportRoute | null;
    returnTransport?: TransportRoute | null;
    includeReturnTransport?: boolean;
    attractions: Attraction[];
    hotel: Hotel | null;
    restaurants: Restaurant[];
    localTransport: LocalTransportOption | null;
  }): ItineraryItem[] {
    const totalDays = Math.max(2, getDaysBetween(input.startDate, input.endDate));
    const items: ItineraryItem[] = [];

    // Day 1 arrival & check-in
    items.push({
      id: `itin-arrival-${Date.now()}`,
      dayNumber: 1,
      slot: 'Morning',
      title: input.transport
        ? `Arrive in ${input.destination.name} via ${input.transport.operatorName} (${input.transport.travelClass})`
        : `Arrive in ${input.destination.name} from ${input.fromCity}`,
      itemType: 'transit',
      durationLabel: input.transport ? input.transport.durationLabel : 'Arrival',
      estimatedCostINR: 0,
      notes: `Arrival hub: ${input.destination.hubStationOrStand}.`,
    });

    if (input.hotel) {
      items.push({
        id: `itin-hotel-${Date.now()}`,
        dayNumber: 1,
        slot: 'Morning',
        title: `Check in at ${input.hotel.name} (${input.hotel.neighbourhood})`,
        itemType: 'hotel',
        durationLabel: '45 mins',
        estimatedCostINR: 0,
        notes: input.hotel.connectivityNote,
      });
    }

    // Sort selected attractions by preferred time of day so morning/evening slots make sense
    const slotOrder: Record<Attraction['bestTimeOfDay'], number> = {
      Morning: 1,
      Afternoon: 2,
      Anytime: 2,
      Evening: 3,
    };
    const sortedAttractions = [...input.attractions].sort(
      (a, b) => slotOrder[a.bestTimeOfDay] - slotOrder[b.bestTimeOfDay]
    );

    sortedAttractions.forEach((attr, index) => {
      const dayNumber = (index % totalDays) + 1;
      const slot: ItineraryItem['slot'] =
        attr.bestTimeOfDay === 'Anytime'
          ? index % 2 === 0
            ? 'Morning'
            : 'Afternoon'
          : attr.bestTimeOfDay;

      items.push({
        id: `itin-attr-${attr.id}`,
        dayNumber,
        slot,
        title: attr.name,
        itemType: 'attraction',
        durationLabel: `${attr.estimatedHours} hrs`,
        estimatedCostINR: attr.entryFeeINR,
        notes: `${attr.category} • ${attr.neighbourhood}. ${attr.description}`,
        attractionId: attr.id,
      });
    });

    // Insert dining highlights across days
    input.restaurants.forEach((res, idx) => {
      const dayNumber = (idx % totalDays) + 1;
      items.push({
        id: `itin-food-${res.id}`,
        dayNumber,
        slot: idx % 2 === 0 ? 'Afternoon' : 'Evening',
        title: `Dine at ${res.name} (${res.neighbourhood})`,
        itemType: 'restaurant',
        durationLabel: '1.5 hrs',
        estimatedCostINR: Math.round(res.avgCostForTwoINR / 2),
        notes: `Try: ${res.signatureDish} • ${res.cuisine}`,
      });
    });

    // Departure note on final day
    if (input.includeReturnTransport !== false) {
      items.push({
        id: `itin-depart-${Date.now()}`,
        dayNumber: totalDays,
        slot: 'Evening',
        title: input.returnTransport
          ? `Return from ${input.destination.name} to ${input.fromCity} via ${input.returnTransport.operatorName} (${input.returnTransport.travelClass})`
          : `Return journey from ${input.destination.name} to ${input.fromCity}`,
        itemType: 'transit',
        durationLabel:
          input.returnTransport?.durationLabel ||
          input.transport?.durationLabel ||
          'Return',
        estimatedCostINR: 0,
        notes: input.returnTransport
          ? `${input.returnTransport.mode.toUpperCase()} ${input.returnTransport.departureTime} → ${input.returnTransport.arrivalTime}. ${
              input.localTransport
                ? `Local travel used: ${input.localTransport.mode}.`
                : ''
            }`
          : input.localTransport
          ? `Local travel used: ${input.localTransport.mode}. Pack memories & check out cleanly.`
          : 'Head back to central station / bus terminus.',
      });
    }

    const slotRank = { Morning: 1, Afternoon: 2, Evening: 3 };
    return items.sort((a, b) =>
      a.dayNumber !== b.dayNumber
        ? a.dayNumber - b.dayNumber
        : slotRank[a.slot] - slotRank[b.slot]
    );
  },

  /**
   * Simulates persisting a booking to a backend API; stored locally as a clearly
   * marked prototype record without faking real payments or live inventory.
   */
  createPrototypeBooking(
    payload: Omit<
      BookingRecord,
      'id' | 'referenceCode' | 'createdAt' | 'status' | 'dataSource'
    >
  ): BookingRecord {
    const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    return {
      ...payload,
      id: `bk-${Date.now()}`,
      referenceCode: `TRK-SAMPLE-${suffix}`,
      status: 'Confirmed (Sample Prototype)',
      createdAt: new Date().toISOString(),
      dataSource: 'sample',
    };
  },

  createSavedTripPlan(plan: Omit<CustomTripPlan, 'id' | 'updatedAt' | 'dataSource'>): CustomTripPlan {
    return {
      ...plan,
      id: `trip-${Date.now()}`,
      updatedAt: new Date().toISOString(),
      dataSource: 'sample',
    };
  },
};
