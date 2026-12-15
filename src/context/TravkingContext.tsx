import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  Attraction,
  BookingRecord,
  CustomTripPlan,
  Destination,
  GeoPoint,
  Hotel,
  ItineraryItem,
  UserProfile,
  WishlistItem,
} from '../types/travel';
import { getDefaultDates } from '../utils/geoAndFormat';
import { travelService } from '../services/travelService';

export interface BookingIntent {
  bookingType: BookingRecord['bookingType'];
  title: string;
  subtitle: string;
  travelDate: string;
  returnOrCheckoutDate?: string;
  travellersCount: number;
  baseFareINR: number;
  taxesAndFeesINR: number;
  metadata?: Record<string, string | number | string[]>;
}

export interface PlannerDraft {
  fromCity: string;
  fromCoordinates?: GeoPoint | null;
  destinationId: string;
  customDestination?: Destination | null;
  startDate: string;
  endDate: string;
  travellers: number;
  targetBudgetINR: number;
  preferredTransportMode: 'bus' | 'train';
  includeReturnTransport?: boolean;
  returnTransportMode?: 'bus' | 'train';
  selectedTransportId: string | null;
  selectedReturnTransportId?: string | null;
  selectedTrainClassOverrides?: Record<
    string,
    { travelClass: string; fareINR: number }
  >;
  selectedAttractionIds: string[];
  customAttractions?: Attraction[];
  customHotels?: Hotel[];
  selectedHotelId: string | null;
  hotelPriceOverrides?: Record<string, number>;
  selectedRestaurantIds: string[];
  selectedLocalTransportId: string | null;
  selectedGuideId: string | null;
  customItinerary: ItineraryItem[] | null;
}

interface TravkingContextValue {
  userProfile: UserProfile;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInDemo: (payload: { name: string; email: string; phone?: string }) => void;
  signOutDemo: () => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;

  wishlist: WishlistItem[];
  toggleWishlist: (item: Omit<WishlistItem, 'id' | 'addedAt'>) => void;
  isWishlisted: (refId: string) => boolean;

  recentlyViewedIds: string[];
  recordDestinationView: (destinationId: string) => void;

  savedTrips: CustomTripPlan[];
  saveTripPlan: (plan: Omit<CustomTripPlan, 'id' | 'updatedAt' | 'dataSource'>) => CustomTripPlan;
  deleteTripPlan: (planId: string) => void;

  bookings: BookingRecord[];
  addBooking: (booking: BookingRecord) => void;

  plannerDraft: PlannerDraft;
  updatePlannerDraft: (patch: Partial<PlannerDraft>) => void;
  startPlannerForDestination: (
    destinationId: string,
    opts?: {
      fromCity?: string;
      preferredMode?: 'bus' | 'train';
      attractionIds?: string[];
      customDestination?: Destination | null;
    }
  ) => void;
  loadSavedTripIntoPlanner: (plan: CustomTripPlan) => void;

  activeBookingIntent: BookingIntent | null;
  openBookingCheckout: (intent: BookingIntent) => void;
  closeBookingCheckout: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_DATES = getDefaultDates(10, 3);

const INITIAL_DRAFT: PlannerDraft = {
  fromCity: 'Bengaluru',
  fromCoordinates: null,
  destinationId: 'mysore',
  customDestination: null,
  startDate: DEFAULT_DATES.startDate,
  endDate: DEFAULT_DATES.endDate,
  travellers: 2,
  targetBudgetINR: 12000,
  preferredTransportMode: 'train',
  includeReturnTransport: true,
  returnTransportMode: 'train',
  selectedTransportId: 'train-mysore-1',
  selectedReturnTransportId: null,
  selectedTrainClassOverrides: {},
  selectedAttractionIds: ['mys-palace', 'mys-chamundi', 'mys-devaraja'],
  customAttractions: [],
  customHotels: [],
  selectedHotelId: 'hotel-mys-royal-inn',
  hotelPriceOverrides: {},
  selectedRestaurantIds: ['res-mys-1', 'res-mys-2'],
  selectedLocalTransportId: 'lt-mys-1',
  selectedGuideId: null,
  customItinerary: null,
};

const INITIAL_PROFILE: UserProfile = {
  isSignedIn: false,
  name: 'Guest Traveller',
  email: '',
  phone: '',
  homeCity: 'Bengaluru',
  preferredTransport: 'train',
  preferredTravelStyle: 'solo',
  savedTravellers: [],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely
  }
}

const TravkingContext = createContext<TravkingContextValue | undefined>(
  undefined
);

export const TravkingProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    readStorage('travking_profile_v1', INITIAL_PROFILE)
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [wishlist, setWishlist] = useState<WishlistItem[]>(() =>
    readStorage('travking_wishlist_v1', [])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage('travking_recent_dests_v1', ['mysore', 'jaipur'])
  );
  const [savedTrips, setSavedTrips] = useState<CustomTripPlan[]>(() =>
    readStorage('travking_saved_trips_v1', [])
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    readStorage('travking_bookings_v1', [])
  );
  const [plannerDraft, setPlannerDraft] = useState<PlannerDraft>(() =>
    readStorage('travking_planner_draft_v1', INITIAL_DRAFT)
  );
  const [activeBookingIntent, setActiveBookingIntent] =
    useState<BookingIntent | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    writeStorage('travking_profile_v1', userProfile);
  }, [userProfile]);

  useEffect(() => {
    writeStorage('travking_wishlist_v1', wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage('travking_recent_dests_v1', recentlyViewedIds);
  }, [recentlyViewedIds]);

  useEffect(() => {
    writeStorage('travking_saved_trips_v1', savedTrips);
  }, [savedTrips]);

  useEffect(() => {
    writeStorage('travking_bookings_v1', bookings);
  }, [bookings]);

  useEffect(() => {
    writeStorage('travking_planner_draft_v1', plannerDraft);
  }, [plannerDraft]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const signInDemo = useCallback(
    (payload: { name: string; email: string; phone?: string }) => {
      setUserProfile((prev) => ({
        ...prev,
        isSignedIn: true,
        name: payload.name,
        email: payload.email,
        phone: payload.phone || prev.phone,
      }));
      setIsAuthModalOpen(false);
      showToast(`Welcome back, ${payload.name}!`);
    },
    [showToast]
  );

  const signOutDemo = useCallback(() => {
    setUserProfile((prev) => ({
      ...INITIAL_PROFILE,
      homeCity: prev.homeCity,
    }));
    showToast('Signed out of demo session.');
  }, [showToast]);

  const updateUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleWishlist = useCallback(
    (item: Omit<WishlistItem, 'id' | 'addedAt'>) => {
      setWishlist((prev) => {
        const exists = prev.some((w) => w.refId === item.refId);
        if (exists) {
          showToast(`Removed ${item.title} from wishlist.`);
          return prev.filter((w) => w.refId !== item.refId);
        }
        showToast(`Saved ${item.title} to wishlist.`);
        return [
          {
            ...item,
            id: `wish-${Date.now()}`,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (refId: string) => wishlist.some((w) => w.refId === refId),
    [wishlist]
  );

  const recordDestinationView = useCallback((destinationId: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== destinationId);
      return [destinationId, ...filtered].slice(0, 6);
    });
  }, []);

  const saveTripPlan = useCallback(
    (plan: Omit<CustomTripPlan, 'id' | 'updatedAt' | 'dataSource'>) => {
      const saved = travelService.createSavedTripPlan(plan);
      setSavedTrips((prev) => [saved, ...prev]);
      showToast(`Saved "${saved.title}" to My Trips.`);
      return saved;
    },
    [showToast]
  );

  const deleteTripPlan = useCallback(
    (planId: string) => {
      setSavedTrips((prev) => prev.filter((p) => p.id !== planId));
      showToast('Trip plan deleted.');
    },
    [showToast]
  );

  const addBooking = useCallback(
    (booking: BookingRecord) => {
      setBookings((prev) => [booking, ...prev]);
      showToast(`Prototype booking ${booking.referenceCode} saved.`);
    },
    [showToast]
  );

  const updatePlannerDraft = useCallback((patch: Partial<PlannerDraft>) => {
    setPlannerDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const startPlannerForDestination = useCallback(
    (
      destinationId: string,
      opts?: {
        fromCity?: string;
        preferredMode?: 'bus' | 'train';
        attractionIds?: string[];
        customDestination?: Destination | null;
      }
    ) => {
      const attractions = travelService.getAttractionsByDestination(destinationId);
      const defaultAttractions =
        opts?.attractionIds && opts.attractionIds.length > 0
          ? opts.attractionIds
          : attractions.slice(0, 3).map((a) => a.id);

      const mode = opts?.preferredMode || plannerDraft.preferredTransportMode;
      const fromCity = opts?.fromCity || plannerDraft.fromCity;
      const routes = travelService.searchTransportRoutes({
        mode,
        fromCity,
        destinationId,
        destinationName: opts?.customDestination?.name,
      });
      const recHotels = travelService.getRecommendedHotels(
        destinationId,
        defaultAttractions
      );
      const recRestaurants = travelService.getRecommendedRestaurants(
        destinationId,
        defaultAttractions
      );
      const localOpts =
        travelService.getLocalTransportByDestination(destinationId);

      setPlannerDraft((prev) => ({
        ...prev,
        fromCity,
        destinationId,
        customDestination: opts?.customDestination ?? null,
        preferredTransportMode: mode,
        selectedTransportId: routes[0]?.id ?? null,
        selectedTrainClassOverrides: {},
        selectedAttractionIds: defaultAttractions,
        customAttractions: [],
        customHotels: [],
        selectedHotelId: recHotels[0]?.hotel.id ?? null,
        hotelPriceOverrides: {},
        selectedRestaurantIds: recRestaurants
          .slice(0, 2)
          .map((r) => r.restaurant.id),
        selectedLocalTransportId: localOpts[0]?.id ?? null,
        selectedGuideId: null,
        customItinerary: null,
      }));
    },
    [plannerDraft.fromCity, plannerDraft.preferredTransportMode]
  );

  const loadSavedTripIntoPlanner = useCallback((plan: CustomTripPlan) => {
    setPlannerDraft({
      fromCity: plan.fromCity,
      destinationId: plan.destinationId,
      startDate: plan.startDate,
      endDate: plan.endDate,
      travellers: plan.travellers,
      targetBudgetINR: plan.targetBudgetINR,
      preferredTransportMode: plan.preferredTransportMode,
      selectedTransportId: plan.selectedTransportId,
      selectedAttractionIds: plan.selectedAttractionIds,
      selectedHotelId: plan.selectedHotelId,
      selectedRestaurantIds: plan.selectedRestaurantIds,
      selectedLocalTransportId: plan.selectedLocalTransportId,
      selectedGuideId: plan.selectedGuideId,
      customItinerary: plan.itinerary,
    });
  }, []);

  const openBookingCheckout = useCallback((intent: BookingIntent) => {
    setActiveBookingIntent(intent);
  }, []);

  const closeBookingCheckout = useCallback(() => {
    setActiveBookingIntent(null);
  }, []);

  return (
    <TravkingContext.Provider
      value={{
        userProfile,
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        signInDemo,
        signOutDemo,
        updateUserProfile,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewedIds,
        recordDestinationView,
        savedTrips,
        saveTripPlan,
        deleteTripPlan,
        bookings,
        addBooking,
        plannerDraft,
        updatePlannerDraft,
        startPlannerForDestination,
        loadSavedTripIntoPlanner,
        activeBookingIntent,
        openBookingCheckout,
        closeBookingCheckout,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </TravkingContext.Provider>
  );
};

export function useTravking(): TravkingContextValue {
  const ctx = useContext(TravkingContext);
  if (!ctx) {
    throw new Error('useTravking must be used inside TravkingProvider');
  }
  return ctx;
}
