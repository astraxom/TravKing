/**
 * Travking Domain Types & Backend-Ready API Contracts
 * ---------------------------------------------------
 * All entities carry explicit `dataSource` markers so prototype sample data
 * is always cleanly separated from live provider feeds once connected.
 */

export type DataSourceType = 'sample' | 'live_api';

export type TransportMode = 'bus' | 'train' | 'flight' | 'cab';

export type TripCategoryId = 'solo' | 'family' | 'devotional';

export type SearchTab =
  | 'flights'
  | 'hotels'
  | 'trains'
  | 'buses'
  | 'cabs'
  | 'packages';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Attraction {
  id: string;
  destinationId: string;
  name: string;
  category:
    | 'Heritage'
    | 'Nature'
    | 'Spiritual'
    | 'Adventure'
    | 'Local Culture'
    | 'Viewpoint'
    | 'Beach'
    | 'Market';
  description: string;
  estimatedHours: number;
  entryFeeINR: number;
  bestTimeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Anytime';
  rating: number;
  coordinates: GeoPoint;
  neighbourhood: string;
  image: string;
  recommendedFor: TripCategoryId[];
  dataSource: DataSourceType;
  googlePlaceId?: string;
  userRatingCount?: number;
  googleMapsUri?: string;
}

export type PropertyType =
  | 'Hotel'
  | 'Resort'
  | 'Heritage Stay'
  | 'Homestay'
  | 'Boutique Hostel';

export type HotelFacility =
  | 'Free Wi-Fi'
  | 'Breakfast Included'
  | 'Swimming Pool'
  | 'Parking'
  | 'Air Conditioning'
  | 'Spa & Wellness'
  | 'In-house Restaurant'
  | 'Station / Airport Shuttle';

export interface RoomOption {
  id: string;
  name: string;
  bedType: string;
  maxGuests: number;
  pricePerNightINR: number;
  cancellable: boolean;
  breakfastIncluded: boolean;
}

export interface HotelReview {
  id: string;
  guestName: string;
  travelType: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Hotel {
  id: string;
  destinationId: string;
  name: string;
  neighbourhood: string;
  address: string;
  starRating: 3 | 4 | 5;
  guestScore: number;
  reviewCount: number;
  pricePerNightINR: number;
  propertyType: PropertyType;
  facilities: HotelFacility[];
  coordinates: GeoPoint;
  image: string;
  gallery: string[];
  shortSummary: string;
  connectivityNote: string;
  rooms: RoomOption[];
  reviews: HotelReview[];
  dataSource: DataSourceType;
  googlePlaceId?: string;
  googleMapsUri?: string;
  websiteUri?: string;
  isOyoTarget?: boolean;
  oyoOfficialUrl?: string;
  priceRangeLabel?: string;
  priceType?: 'ESTIMATED' | 'LIVE';
  estimatedPrice?: number;
  supplierProvider?: string;
  liveBookingUrl?: string;
  priceSource?:
    | 'google_price_range'
    | 'live_google_hotels'
    | 'oyo_tier_estimate'
    | 'user_synced'
    | 'sample';
}

export interface LiveHotelOffer {
  id: string;
  name: string;
  pricePerNightINR: number;
  priceType: 'LIVE';
  provider: string;
  bookingUrl?: string;
  propertyType?: PropertyType;
}

export interface HotelSearchResult {
  properties: Hotel[];
  liveOffers: LiveHotelOffer[];
  mergedHotels: Hotel[];
}

export interface Restaurant {
  id: string;
  destinationId: string;
  name: string;
  cuisine: string;
  dietaryTags: ('Veg Friendly' | 'Pure Veg' | 'Local Specialty' | 'Cafe')[];
  avgCostForTwoINR: number;
  rating: number;
  neighbourhood: string;
  signatureDish: string;
  coordinates: GeoPoint;
  openHours: string;
  dataSource: DataSourceType;
}

export interface LocalTransportOption {
  id: string;
  destinationId: string;
  mode: string;
  description: string;
  estimatedDailyCostINR: number;
  idealFor: string;
  bookingTip: string;
  dataSource: DataSourceType;
}

export interface TransportRoute {
  id: string;
  mode: TransportMode;
  fromCity: string;
  toDestinationId: string;
  toCity: string;
  operatorName: string;
  serviceCode: string;
  departureTime: string;
  arrivalTime: string;
  durationLabel: string;
  travelClass: string;
  fareINR: number;
  stopsLabel: string;
  amenities: string[];
  seatsNotice: string;
  dataSource: DataSourceType;
  apiProvider?: 'railradar' | 'irctc-dev' | 'loko' | 'sample';
  availableClasses?: string[];
  stationCodes?: {
    from: string;
    to: string;
  };
}

export interface LocalGuide {
  id: string;
  destinationId: string;
  name: string;
  languages: string[];
  specialty: string;
  experienceYears: number;
  rating: number;
  verifiedSince: string;
  dailyRateINR: number;
  bio: string;
  dataSource: DataSourceType;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  state: string;
  region: 'South India' | 'North India' | 'West India' | 'Himalayas';
  tagline: string;
  shortDescription: string;
  overview: string;
  bestTimeToVisit: string;
  idealDurationDays: number;
  startingBudgetPerDayINR: number;
  image: string;
  tags: string[];
  tripCategories: TripCategoryId[];
  popular: boolean;
  coordinates: GeoPoint;
  hubStationOrStand: string;
  dataSource: DataSourceType;
}

export interface HolidayPackage {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  durationDays: number;
  durationNights: number;
  startingFromCity: string;
  transportIncluded: 'Bus' | 'Train' | 'Flight' | 'Cab';
  pricePerPersonINR: number;
  highlights: string[];
  category: TripCategoryId | 'All-Rounder';
  image: string;
  dataSource: DataSourceType;
}

export interface TravelOffer {
  id: string;
  code: string;
  title: string;
  description: string;
  discountPercent?: number;
  flatDiscountINR?: number;
  minSpendINR: number;
  applicableOn: ('All' | 'Hotels' | 'Buses' | 'Trains' | 'Flights' | 'TripPlan')[];
  validTill: string;
  dataSource: DataSourceType;
}

export interface CustomerTestimonial {
  id: string;
  name: string;
  city: string;
  tripRoute: string;
  tripType: string;
  rating: number;
  quote: string;
  savedPercent: number;
}

export interface ItineraryItem {
  id: string;
  dayNumber: number;
  slot: 'Morning' | 'Afternoon' | 'Evening';
  title: string;
  itemType: 'attraction' | 'restaurant' | 'transit' | 'hotel' | 'custom';
  durationLabel: string;
  estimatedCostINR: number;
  notes: string;
  attractionId?: string;
}

export interface CustomTripPlan {
  id: string;
  title: string;
  fromCity: string;
  destinationId: string;
  startDate: string;
  endDate: string;
  travellers: number;
  targetBudgetINR: number;
  preferredTransportMode: 'bus' | 'train';
  selectedTransportId: string | null;
  selectedAttractionIds: string[];
  selectedHotelId: string | null;
  selectedRestaurantIds: string[];
  selectedLocalTransportId: string | null;
  selectedGuideId: string | null;
  itinerary: ItineraryItem[];
  updatedAt: string;
  dataSource: DataSourceType;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  bookingType:
    | 'flight'
    | 'hotel'
    | 'train'
    | 'bus'
    | 'cab'
    | 'package'
    | 'custom_trip';
  title: string;
  subtitle: string;
  travelDate: string;
  returnOrCheckoutDate?: string;
  travellersCount: number;
  baseFareINR: number;
  taxesAndFeesINR: number;
  discountINR: number;
  totalAmountINR: number;
  promoCodeUsed?: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: 'Confirmed (Sample Prototype)' | 'Saved Draft';
  paymentMethodPlaceholder: string;
  createdAt: string;
  dataSource: DataSourceType;
  metadata?: Record<string, string | number | string[]>;
}

export interface UserProfile {
  isSignedIn: boolean;
  name: string;
  email: string;
  phone: string;
  homeCity: string;
  preferredTransport: 'bus' | 'train';
  preferredTravelStyle: TripCategoryId;
  savedTravellers: { name: string; age: number; relation: string }[];
}

export interface WishlistItem {
  id: string;
  kind: 'destination' | 'hotel' | 'package';
  refId: string;
  title: string;
  subtitle: string;
  image: string;
  priceLabel?: string;
  addedAt: string;
}

export interface GoogleReviewSnippet {
  placeName: string;
  category: 'dining' | 'transit';
  rating?: number;
  authorName?: string;
  relativeTime?: string;
  text: string;
  extractedInrAmounts: number[];
  googleMapsUri?: string;
}

export interface ReviewEateryPlace {
  id: string;
  name: string;
  rating?: number;
  userRatingCount?: number;
  neighbourhood: string;
  priceLabel: string;
  googleMapsUri?: string;
}

export interface ReviewBasedBudgetIntel {
  destinationId: string;
  cityName: string;
  source: 'google_reviews' | 'city_baseline';
  breakfastPerPersonINR: number;
  lunchPerPersonINR: number;
  dinnerPerPersonINR: number;
  /** Enforced hard ceiling: lunchPerPersonINR + dinnerPerPersonINR <= 500 */
  lunchPlusDinnerPerPersonINR: number;
  totalDailyMealsPerPersonINR: number;
  cityBusDailyINR: number;
  autoDailyINR: number;
  localTransitSummary: string;
  diningSummary: string;
  budgetEateries: ReviewEateryPlace[];
  snippets: GoogleReviewSnippet[];
}
