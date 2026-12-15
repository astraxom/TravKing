import { Hotel, HotelSearchResult, LiveHotelOffer } from '../types/travel';
import {
  fetchGoogleDestinationHotels,
  fetchLiveHotelRates,
} from './googlePlacesApi';

/**
 * Verified property lookup backed by Google Maps Places API (New),
 * prioritizing OYO properties while retaining all city hotels.
 */
export const mapsService = {
  async searchHotels(
    city: string,
    destinationId?: string
  ): Promise<Hotel[]> {
    const cleanCity = city.trim();
    if (!cleanCity) return [];
    const destSlug =
      destinationId ||
      cleanCity
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      'custom';
    return fetchGoogleDestinationHotels(cleanCity, destSlug);
  },
};

/**
 * Computes Travking's transparent estimated nightly budget for a verified
 * Google Maps property using Google priceRange (when available) or calibrated
 * OYO/city property tier pricing.
 */
export function calculateBudget(hotel: Hotel): number {
  return Math.max(250, Math.round(hotel.pricePerNightINR));
}

/**
 * Approved hotel supplier adapter (checks if SERPAPI_API_KEY / supplier
 * integration is configured on the server proxy before issuing requests).
 */
export const hotelProvider = {
  isConfigured(): boolean {
    try {
      return Boolean(__HOTEL_SUPPLIER_CONFIGURED__);
    } catch {
      return false;
    }
  },

  async search(params: {
    city: string;
    checkIn: string;
    checkOut: string;
    guests?: number;
  }): Promise<Array<LiveHotelOffer>> {
    if (!this.isConfigured()) return [];
    const res = await fetchLiveHotelRates(
      params.city,
      params.checkIn,
      params.checkOut,
      params.guests ?? 2
    );
    if (!res.live || res.rates.length === 0) return [];
    return res.rates.map((offer, idx) => ({
      id: `live-offer-${idx}-${offer.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name: offer.name,
      pricePerNightINR: offer.pricePerNightINR,
      priceType: 'LIVE' as const,
      provider: 'Google Hotels · SerpApi',
      bookingUrl: offer.link,
      propertyType: 'Hotel' as const,
    }));
  },
};

/**
 * Unified 3-step hotel search pipeline:
 * 1. Fetch verified properties via mapsService.searchHotels(city)
 * 2. Attach estimated budget (priceType: "ESTIMATED", estimatedPrice)
 * 3. Query approved suppliers if configured (priceType: "LIVE", provider)
 */
export async function searchHotels({
  city,
  destinationId,
  checkIn,
  checkOut,
  guests = 2,
}: {
  city: string;
  destinationId?: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
}): Promise<HotelSearchResult> {
  const results: LiveHotelOffer[] = [];

  // 1. Get verified property information
  const properties = await mapsService.searchHotels(city, destinationId);

  // 2. Attach Travking's estimated budget
  const estimatedProperties: Hotel[] = properties.map((hotel) => {
    const estimatedPrice = calculateBudget(hotel);
    return {
      ...hotel,
      priceType: 'ESTIMATED',
      estimatedPrice,
      pricePerNightINR: estimatedPrice,
    };
  });

  // 3. Query approved suppliers if configured
  if (hotelProvider.isConfigured()) {
    const liveOffers = await hotelProvider.search({
      city,
      checkIn,
      checkOut,
      guests,
    });

    results.push(
      ...liveOffers.map((offer) => ({
        ...offer,
        priceType: 'LIVE' as const,
        provider: offer.provider,
      }))
    );
  }

  // Merge matched LIVE supplier tariffs onto estimated properties while keeping
  // standalone supplier offers visible if a supplier returns an extra hotel.
  const mergedHotels: Hotel[] = estimatedProperties.map((prop) => {
    if (results.length === 0) return prop;
    const lowerName = prop.name.toLowerCase();
    const matched = results.find((offer) => {
      const oName = offer.name.toLowerCase();
      return (
        oName === lowerName ||
        oName.includes(lowerName) ||
        lowerName.includes(oName)
      );
    });
    if (!matched) return prop;
    return {
      ...prop,
      priceType: 'LIVE',
      supplierProvider: matched.provider,
      liveBookingUrl: matched.bookingUrl,
      pricePerNightINR: matched.pricePerNightINR,
      priceSource: 'live_google_hotels',
      priceRangeLabel: `LIVE via ${matched.provider} (${checkIn})`,
    };
  });

  return {
    properties: estimatedProperties,
    liveOffers: results,
    mergedHotels,
  };
}
