import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BookmarkCheck,
  Bus,
  Check,
  CloudSun,
  ExternalLink,
  Hotel as HotelIcon,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  Printer,
  Search,
  Star,
  TrainFront,
  Trash2,
  Utensils,
} from 'lucide-react';
import { DESTINATIONS } from '../../data/destinations';
import { useTravking } from '../../context/TravkingContext';
import {
  CitySelectionPayload,
  GoogleCityAutocompleteInput,
} from '../common/GoogleCityAutocompleteInput';
import {
  fetchBudgetDiningAndTransitFromGoogleReviews,
  fetchGoogleDestinationAttractions,
  getGooglePlaceDetails,
  matchCuratedDestination,
  resolveCitySelectionToDestination,
  searchMoreGoogleHotels,
} from '../../services/googlePlacesApi';
import {
  hotelProvider,
  searchHotels,
} from '../../services/hotelSearchService';
import {
  CITY_RAIL_MAP,
  LiveOsmHotel,
  LiveRoadMetrics,
  LiveWeatherDay,
  fetchLiveOsmHotels,
  fetchLiveRoadMetrics,
  fetchLiveTrains,
  fetchLiveWeather,
  scaleSampleRoutesWithDistance,
} from '../../services/liveTravelApis';
import { travelService } from '../../services/travelService';
import {
  Attraction,
  Hotel,
  ItineraryItem,
  LiveHotelOffer,
  LocalTransportOption,
  ReviewBasedBudgetIntel,
  TransportRoute,
} from '../../types/travel';
import { FinalTicketAndBillsSection } from './FinalTicketAndBillsSection';
import { LiveTripBudgetBar, TripBudgetBreakdown } from './LiveTripBudgetBar';
import { TransportLegPicker } from './TransportLegPicker';
import { OyoRedirectPanel } from '../common/OyoRedirectPanel';
import {
  calculateDistanceKm,
  formatINR,
  getDaysBetween,
} from '../../utils/geoAndFormat';
import {
  buildIrctcConfirmationHandoff,
  buildOyoOfficialUrl,
} from '../../utils/partnerLinks';

interface BuildYourOwnTripProps {
  standalonePage?: boolean;
  activeStep?: 1 | 2 | 3 | 4;
}

export const BuildYourOwnTrip: React.FC<BuildYourOwnTripProps> = ({
  activeStep = 1,
}) => {
  const navigate = useNavigate();
  const {
    plannerDraft,
    updatePlannerDraft,
    saveTripPlan,
    openBookingCheckout,
    showToast,
  } = useTravking();

  const step = activeStep;
  const [validationMsg, setValidationMsg] = useState('');

  // Step 1: Route & Live Transport (Google Places From/Destination + IRCTC Onward & Return)
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [liveTrains, setLiveTrains] = useState<TransportRoute[]>([]);
  const [isLiveRail, setIsLiveRail] = useState(false);
  const [railProvider, setRailProvider] = useState<
    'railradar' | 'irctc-dev' | 'loko' | null
  >(null);
  const [liveReturnTrains, setLiveReturnTrains] = useState<TransportRoute[]>([]);
  const [isLiveReturnRail, setIsLiveReturnRail] = useState(false);
  const [returnRailProvider, setReturnRailProvider] = useState<
    'railradar' | 'irctc-dev' | 'loko' | null
  >(null);
  const selectedTrainClassOverride =
    plannerDraft.selectedTrainClassOverrides || {};
  const setTrainClassOverride = (
    routeId: string,
    travelClass: string,
    fareINR: number
  ) => {
    updatePlannerDraft({
      selectedTrainClassOverrides: {
        ...(plannerDraft.selectedTrainClassOverrides || {}),
        [routeId]: { travelClass, fareINR },
      },
    });
  };
  const [roadMetrics, setRoadMetrics] = useState<LiveRoadMetrics | null>(null);
  const [hotelScopeFilter, setHotelScopeFilter] = useState<'all' | 'oyo'>('all');
  const [hotelSearchQuery, setHotelSearchQuery] = useState('');
  const [searchingMoreHotels, setSearchingMoreHotels] = useState(false);
  const [visibleHotelLimit, setVisibleHotelLimit] = useState(12);
  const [liveSupplierOffers, setLiveSupplierOffers] = useState<LiveHotelOffer[]>([]);

  // Step 2: Attraction Price Filter + Category Filter + Google Places Attractions
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [attractionCategoryFilter, setAttractionCategoryFilter] = useState<
    'all' | 'Heritage' | 'Spiritual' | 'Nature' | 'Market' | 'Adventure'
  >('all');
  const [visibleAttractionLimit, setVisibleAttractionLimit] = useState(24);
  const [googleAttractions, setGoogleAttractions] = useState<Attraction[]>([]);
  const [loadingGoogleAttractions, setLoadingGoogleAttractions] = useState(false);
  const [attractionSearchQuery, setAttractionSearchQuery] = useState('');

  // Step 3 & 4: Google Hotels, OSM hotels, Google Reviews Food/Transit Intel, Weather & Custom Stop Input
  const [googleHotels, setGoogleHotels] = useState<Hotel[]>([]);
  const [osmHotels, setOsmHotels] = useState<LiveOsmHotel[]>([]);
  const [budgetIntel, setBudgetIntel] = useState<ReviewBasedBudgetIntel | null>(
    null
  );
  const [weatherDays, setWeatherDays] = useState<LiveWeatherDay[]>([]);
  const [customStopDay, setCustomStopDay] = useState(1);
  const [customStopSlot, setCustomStopSlot] =
    useState<ItineraryItem['slot']>('Afternoon');
  const [customStopTitle, setCustomStopTitle] = useState('');
  const [customStopCost, setCustomStopCost] = useState('');

  const destination = useMemo(() => {
    if (
      plannerDraft.customDestination &&
      plannerDraft.customDestination.id === plannerDraft.destinationId
    ) {
      return plannerDraft.customDestination;
    }
    return (
      travelService.getDestinationBySlug(plannerDraft.destinationId) ||
      DESTINATIONS[0]
    );
  }, [plannerDraft.destinationId, plannerDraft.customDestination]);

  const [destinationInput, setDestinationInput] = useState(destination.name);

  useEffect(() => {
    setDestinationInput(destination.name);
  }, [destination.name]);

  const handleSelectFromCity = async (sel: CitySelectionPayload) => {
    updatePlannerDraft({
      fromCity: sel.cityName,
      fromCoordinates: null,
    });
    if (sel.placeId) {
      const details = await getGooglePlaceDetails(sel.placeId);
      if (details) {
        updatePlannerDraft({
          fromCity: sel.cityName,
          fromCoordinates: details.coordinates,
        });
      }
    }
  };

  const includeReturnTransport = plannerDraft.includeReturnTransport ?? true;
  const returnTransportMode =
    plannerDraft.returnTransportMode ?? plannerDraft.preferredTransportMode;

  useEffect(() => {
    if (plannerDraft.fromCity.trim().length < 2 || destination.name.trim().length < 2) {
      return;
    }
    let cancelled = false;
    setLoadingRoutes(true);

    const timer = window.setTimeout(() => {
      const fromAsDestId =
        matchCuratedDestination(plannerDraft.fromCity)?.id ||
        plannerDraft.fromCity.trim().toLowerCase();

      Promise.all([
        fetchLiveTrains(
          plannerDraft.fromCity,
          destination.id,
          destination.name,
          plannerDraft.startDate
        ),
        fetchLiveTrains(
          destination.name,
          fromAsDestId,
          plannerDraft.fromCity,
          plannerDraft.endDate
        ),
        fetchLiveRoadMetrics(
          plannerDraft.fromCity,
          destination.coordinates,
          plannerDraft.fromCoordinates
        ),
      ]).then(([railRes, returnRailRes, roadRes]) => {
        if (cancelled) return;
        setLiveTrains(railRes.trains);
        setIsLiveRail(railRes.isLive);
        setRailProvider(railRes.provider || null);
        setLiveReturnTrains(returnRailRes.trains);
        setIsLiveReturnRail(returnRailRes.isLive);
        setReturnRailProvider(returnRailRes.provider || null);
        setRoadMetrics(roadRes);
        setLoadingRoutes(false);
      });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    plannerDraft.fromCity,
    plannerDraft.fromCoordinates,
    destination.id,
    destination.name,
    destination.coordinates,
    plannerDraft.startDate,
    plannerDraft.endDate,
  ]);

  useEffect(() => {
    let cancelled = false;
    setLoadingGoogleAttractions(true);
    setVisibleAttractionLimit(24);
    Promise.all([
      fetchLiveWeather(destination.coordinates),
      fetchLiveOsmHotels(destination.coordinates),
      fetchGoogleDestinationAttractions(destination.name, destination.id),
      searchHotels({
        city: destination.name,
        destinationId: destination.id,
        checkIn: plannerDraft.startDate,
        checkOut: plannerDraft.endDate,
        guests: plannerDraft.travellers,
      }),
      fetchBudgetDiningAndTransitFromGoogleReviews(
        destination.name,
        destination.id
      ),
    ]).then(([weather, hotels, gAttrs, hotelSearchResult, reviewIntel]) => {
      if (cancelled) return;
      const gHotels = hotelSearchResult.mergedHotels;
      setWeatherDays(weather);
      setOsmHotels(hotels);
      setGoogleAttractions(gAttrs);
      setGoogleHotels(gHotels);
      setLiveSupplierOffers(hotelSearchResult.liveOffers);
      setBudgetIntel(reviewIntel);
      setVisibleHotelLimit(12);
      setLoadingGoogleAttractions(false);

      const builtInCount = travelService.getAttractionsByDestination(
        destination.id
      ).length;
      if (builtInCount === 0 && gAttrs.length > 0) {
        const defaultGIds = gAttrs.slice(0, 3).map((a) => a.id);
        updatePlannerDraft({
          selectedAttractionIds:
            plannerDraft.selectedAttractionIds.length > 0
              ? plannerDraft.selectedAttractionIds
              : defaultGIds,
          customAttractions: gAttrs,
          ...(gHotels.length > 0 ? { customHotels: gHotels } : {}),
        });
      } else if (gHotels.length > 0) {
        updatePlannerDraft({ customHotels: gHotels });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    destination.id,
    destination.name,
    destination.coordinates,
    plannerDraft.startDate,
    plannerDraft.endDate,
    plannerDraft.travellers,
  ]);

  const availableRoutes = useMemo(() => {
    const sampleModeRoutes = travelService.searchTransportRoutes({
      mode: plannerDraft.preferredTransportMode,
      fromCity: plannerDraft.fromCity,
      destinationId: destination.id,
      destinationName: destination.name,
    });

    if (plannerDraft.preferredTransportMode === 'train') {
      const baseTrains =
        liveTrains.length === 0
          ? scaleSampleRoutesWithDistance(sampleModeRoutes, roadMetrics)
          : liveTrains;
      return baseTrains.map((t) =>
        selectedTrainClassOverride[t.id]
          ? { ...t, ...selectedTrainClassOverride[t.id] }
          : t
      );
    }

    return scaleSampleRoutesWithDistance(sampleModeRoutes, roadMetrics);
  }, [
    plannerDraft.preferredTransportMode,
    plannerDraft.fromCity,
    destination.id,
    destination.name,
    liveTrains,
    selectedTrainClassOverride,
    roadMetrics,
  ]);

  const selectedTransport = useMemo(
    () =>
      availableRoutes.find((r) => r.id === plannerDraft.selectedTransportId) ||
      null,
    [availableRoutes, plannerDraft.selectedTransportId]
  );

  const availableReturnRoutes = useMemo(() => {
    const returnDestId =
      matchCuratedDestination(plannerDraft.fromCity)?.id ||
      plannerDraft.fromCity.trim().toLowerCase();
    const sampleReturnRoutes = travelService
      .searchTransportRoutes({
        mode: returnTransportMode,
        fromCity: destination.name,
        destinationId: returnDestId,
        destinationName: plannerDraft.fromCity,
      })
      .map((r) => ({ ...r, id: `ret-${r.id}` }));

    if (returnTransportMode === 'train') {
      const baseReturnTrains =
        liveReturnTrains.length === 0
          ? scaleSampleRoutesWithDistance(sampleReturnRoutes, roadMetrics)
          : liveReturnTrains;
      return baseReturnTrains.map((t) =>
        selectedTrainClassOverride[t.id]
          ? { ...t, ...selectedTrainClassOverride[t.id] }
          : t
      );
    }

    return scaleSampleRoutesWithDistance(sampleReturnRoutes, roadMetrics);
  }, [
    returnTransportMode,
    plannerDraft.fromCity,
    destination.name,
    liveReturnTrains,
    selectedTrainClassOverride,
    roadMetrics,
  ]);

  const selectedReturnTransport = useMemo(
    () =>
      availableReturnRoutes.find(
        (r) => r.id === plannerDraft.selectedReturnTransportId
      ) || null,
    [availableReturnRoutes, plannerDraft.selectedReturnTransportId]
  );

  useEffect(() => {
    if (
      availableRoutes.length > 0 &&
      !availableRoutes.some((r) => r.id === plannerDraft.selectedTransportId)
    ) {
      updatePlannerDraft({ selectedTransportId: availableRoutes[0].id });
    }
  }, [availableRoutes, plannerDraft.selectedTransportId, updatePlannerDraft]);

  useEffect(() => {
    if (
      includeReturnTransport &&
      availableReturnRoutes.length > 0 &&
      !availableReturnRoutes.some(
        (r) => r.id === plannerDraft.selectedReturnTransportId
      )
    ) {
      updatePlannerDraft({
        selectedReturnTransportId: availableReturnRoutes[0].id,
      });
    }
  }, [
    includeReturnTransport,
    availableReturnRoutes,
    plannerDraft.selectedReturnTransportId,
    updatePlannerDraft,
  ]);

  const attractions = useMemo(() => {
    const builtIn = travelService.getAttractionsByDestination(destination.id);
    const merged: Attraction[] = [...builtIn];
    const savedCustom = plannerDraft.customAttractions || [];
    const seenNames = new Set(builtIn.map((a) => a.name.toLowerCase()));

    [...googleAttractions, ...savedCustom].forEach((ga) => {
      const normalized = ga.name.toLowerCase();
      const dupById = merged.some((m) => m.id === ga.id);
      const dupByName = seenNames.has(normalized);
      if (!dupById && !dupByName && ga.destinationId === destination.id) {
        seenNames.add(normalized);
        merged.push(ga);
      }
    });
    return merged;
  }, [destination.id, googleAttractions, plannerDraft.customAttractions]);

  const visibleAttractions = useMemo(() => {
    return attractions.filter((a) => {
      if (priceFilter === 'free' && a.entryFeeINR !== 0) return false;
      if (priceFilter === 'paid' && a.entryFeeINR <= 0) return false;
      if (attractionCategoryFilter === 'all') return true;
      if (attractionCategoryFilter === 'Nature') {
        return a.category === 'Nature' || a.category === 'Viewpoint' || a.category === 'Beach';
      }
      if (attractionCategoryFilter === 'Market') {
        return a.category === 'Market' || a.category === 'Local Culture';
      }
      return a.category === attractionCategoryFilter;
    });
  }, [attractions, priceFilter, attractionCategoryFilter]);

  const selectedAttractions = useMemo(
    () =>
      attractions.filter((a) =>
        plannerDraft.selectedAttractionIds.includes(a.id)
      ),
    [attractions, plannerDraft.selectedAttractionIds]
  );

  const recommendedHotels = useMemo(() => {
    const overrides = plannerDraft.hotelPriceOverrides || {};
    const combinedCustom: Hotel[] = [];
    const seenIds = new Set<string>();
    [...googleHotels, ...(plannerDraft.customHotels || [])].forEach((h) => {
      if (!seenIds.has(h.id)) {
        seenIds.add(h.id);
        combinedCustom.push(h);
      }
    });

    const raw = travelService.getRecommendedHotels(
      destination.id,
      plannerDraft.selectedAttractionIds,
      attractions,
      combinedCustom
    );

    const applied = raw.map((item) => {
      const override = overrides[item.hotel.id];
      if (typeof override === 'number' && override > 0) {
        return {
          ...item,
          hotel: {
            ...item.hotel,
            pricePerNightINR: override,
            priceType: 'LIVE' as const,
            supplierProvider: 'User Synced (OYO Official)',
            priceSource: 'user_synced' as const,
            priceRangeLabel: 'Synced with OYO Official ✓',
          },
        };
      }
      if (liveSupplierOffers.length > 0 && item.hotel.priceType !== 'LIVE') {
        const lowerName = item.hotel.name.toLowerCase();
        const matched = liveSupplierOffers.find((r) => {
          const rName = r.name.toLowerCase();
          return (
            rName === lowerName ||
            rName.includes(lowerName) ||
            lowerName.includes(rName)
          );
        });
        if (matched) {
          return {
            ...item,
            hotel: {
              ...item.hotel,
              pricePerNightINR: matched.pricePerNightINR,
              priceType: 'LIVE' as const,
              supplierProvider: matched.provider,
              liveBookingUrl: matched.bookingUrl,
              priceSource: 'live_google_hotels' as const,
              priceRangeLabel: `LIVE via ${matched.provider} (${plannerDraft.startDate})`,
            },
          };
        }
      }
      return {
        ...item,
        hotel: {
          ...item.hotel,
          priceType: item.hotel.priceType || ('ESTIMATED' as const),
          estimatedPrice:
            item.hotel.estimatedPrice ?? item.hotel.pricePerNightINR,
        },
      };
    });

    // Prioritize Google Maps OYO targets and Google Maps hotels first while keeping proximity sort within each group
    return [...applied].sort((a, b) => {
      const aOyo = a.hotel.isOyoTarget ? 2 : a.hotel.dataSource === 'live_api' ? 1 : 0;
      const bOyo = b.hotel.isOyoTarget ? 2 : b.hotel.dataSource === 'live_api' ? 1 : 0;
      if (aOyo !== bOyo) return bOyo - aOyo;
      return a.avgDistanceKm - b.avgDistanceKm;
    });
  }, [
    destination.id,
    plannerDraft.selectedAttractionIds,
    plannerDraft.startDate,
    attractions,
    googleHotels,
    plannerDraft.customHotels,
    plannerDraft.hotelPriceOverrides,
    liveSupplierOffers,
  ]);

  const handleSyncHotelPrice = (hotelId: string, pricePerNightINR: number) => {
    updatePlannerDraft({
      hotelPriceOverrides: {
        ...(plannerDraft.hotelPriceOverrides || {}),
        [hotelId]: pricePerNightINR,
      },
    });
    showToast(`Updated hotel tariff to ${formatINR(pricePerNightINR)}/night!`);
  };

  const handleSearchMoreHotels = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelSearchQuery.trim() || searchingMoreHotels) return;
    setSearchingMoreHotels(true);
    const found = await searchMoreGoogleHotels(
      destination.name,
      destination.id,
      hotelSearchQuery.trim()
    );
    if (found.length > 0) {
      const merged = [...found, ...(plannerDraft.customHotels || [])];
      updatePlannerDraft({ customHotels: merged });
      setGoogleHotels((prev) => {
        const seen = new Set(prev.map((h) => h.id));
        return [...prev, ...found.filter((f) => !seen.has(f.id))];
      });
      showToast(`Added ${found.length} more Google Maps hotels near "${hotelSearchQuery.trim()}"!`);
    } else {
      showToast('No additional Google Maps hotels found for that query.');
    }
    setSearchingMoreHotels(false);
  };

  const oyoHotelsCount = useMemo(
    () => recommendedHotels.filter((h) => h.hotel.isOyoTarget).length,
    [recommendedHotels]
  );

  const googleHotelsCount = useMemo(
    () =>
      recommendedHotels.filter((h) => h.hotel.dataSource === 'live_api').length,
    [recommendedHotels]
  );

  const visibleRecommendedHotels = useMemo(() => {
    if (hotelScopeFilter === 'oyo') {
      const onlyOyo = recommendedHotels.filter((h) => h.hotel.isOyoTarget);
      return onlyOyo.length > 0 ? onlyOyo : recommendedHotels;
    }
    return recommendedHotels;
  }, [recommendedHotels, hotelScopeFilter]);

  const selectedHotelScore = useMemo(
    () =>
      recommendedHotels.find(
        (h) => h.hotel.id === plannerDraft.selectedHotelId
      ) ||
      recommendedHotels[0] ||
      null,
    [recommendedHotels, plannerDraft.selectedHotelId]
  );

  const osmHotelsScored = useMemo(() => {
    const refs =
      selectedAttractions.length > 0 ? selectedAttractions : attractions;
    return osmHotels
      .map((oh) => {
        const avg =
          refs.length === 0
            ? 1.5
            : Number(
                (
                  refs.reduce(
                    (s, a) =>
                      s + calculateDistanceKm(oh.coordinates, a.coordinates),
                    0
                  ) / refs.length
                ).toFixed(1)
              );
        return { ...oh, distanceFromCenterKm: avg };
      })
      .sort(
        (a, b) =>
          (a.distanceFromCenterKm || 0) - (b.distanceFromCenterKm || 0)
      );
  }, [osmHotels, selectedAttractions, attractions]);

  const recommendedRestaurants = useMemo(
    () =>
      travelService.getRecommendedRestaurants(
        destination.id,
        plannerDraft.selectedAttractionIds,
        attractions
      ),
    [destination.id, plannerDraft.selectedAttractionIds, attractions]
  );

  const localTransports = useMemo(() => {
    const base = travelService.getLocalTransportByDestination(destination.id);
    if (!budgetIntel) return base;

    const paxCount = Math.max(1, plannerDraft.travellers);
    const busOption: LocalTransportOption = {
      id: `lt-review-bus-${destination.id}`,
      destinationId: destination.id,
      mode: `City Bus & Local Shuttle (~${formatINR(
        budgetIntel.cityBusDailyINR
      )}/pax/day)`,
      description: budgetIntel.localTransitSummary,
      estimatedDailyCostINR: budgetIntel.cityBusDailyINR * paxCount,
      idealFor: 'Lowest-cost daily sightseeing loop by city bus',
      bookingTip: `Google Maps transit reviews: ~${formatINR(
        budgetIntel.cityBusDailyINR
      )} per person per day (${paxCount} pax = ${formatINR(
        budgetIntel.cityBusDailyINR * paxCount
      )}/day).`,
      dataSource: budgetIntel.source === 'google_reviews' ? 'live_api' : 'sample',
    };

    const autoOption: LocalTransportOption = {
      id: `lt-review-auto-${destination.id}`,
      destinationId: destination.id,
      mode: `City Auto-Rickshaw / Shared Auto (~${formatINR(
        budgetIntel.autoDailyINR
      )}/day)`,
      description: budgetIntel.localTransitSummary,
      estimatedDailyCostINR: budgetIntel.autoDailyINR,
      idealFor: 'Quick door-to-door hops between central hotels & sights',
      bookingTip: `Based on Google Maps transit reviews (~${formatINR(
        budgetIntel.autoDailyINR
      )}/day shared auto hops).`,
      dataSource: budgetIntel.source === 'google_reviews' ? 'live_api' : 'sample',
    };

    return [busOption, autoOption, ...base];
  }, [destination.id, budgetIntel, plannerDraft.travellers]);

  const selectedLocalTransport = useMemo(
    () =>
      localTransports.find(
        (l) => l.id === plannerDraft.selectedLocalTransportId
      ) ||
      localTransports[0] ||
      null,
    [localTransports, plannerDraft.selectedLocalTransportId]
  );

  const totalDays = Math.max(
    2,
    getDaysBetween(plannerDraft.startDate, plannerDraft.endDate)
  );
  const nights = Math.max(1, totalDays - 1);

  useEffect(() => {
    if (
      recommendedHotels.length > 0 &&
      !recommendedHotels.some(
        (h) => h.hotel.id === plannerDraft.selectedHotelId
      )
    ) {
      updatePlannerDraft({ selectedHotelId: recommendedHotels[0].hotel.id });
    }
  }, [recommendedHotels, plannerDraft.selectedHotelId, updatePlannerDraft]);

  useEffect(() => {
    if (
      localTransports.length > 0 &&
      !localTransports.some(
        (l) => l.id === plannerDraft.selectedLocalTransportId
      )
    ) {
      updatePlannerDraft({ selectedLocalTransportId: localTransports[0].id });
    }
  }, [
    localTransports,
    plannerDraft.selectedLocalTransportId,
    updatePlannerDraft,
  ]);

  const handleDestinationChange = async (
    cityNameOrId: string,
    placeId?: string
  ) => {
    setValidationMsg('');
    setAttractionSearchQuery('');
    const resolved = await resolveCitySelectionToDestination(
      cityNameOrId,
      placeId
    );
    const curated = matchCuratedDestination(resolved.id);
    const newAttractions = travelService.getAttractionsByDestination(resolved.id);
    const defaultIds = newAttractions.slice(0, 3).map((a) => a.id);
    const newRestaurants = travelService.getRecommendedRestaurants(
      resolved.id,
      defaultIds
    );
    setDestinationInput(resolved.name);
    updatePlannerDraft({
      destinationId: resolved.id,
      customDestination: curated ? null : resolved,
      selectedAttractionIds: defaultIds,
      customAttractions: [],
      customHotels: [],
      selectedHotelId: null,
      selectedRestaurantIds: newRestaurants
        .slice(0, 2)
        .map((r) => r.restaurant.id),
      customItinerary: null,
    });
  };

  const handleSearchGoogleAttractions = async (queryOverride?: string) => {
    const q = (queryOverride ?? attractionSearchQuery).trim();
    if (!q) return;
    setLoadingGoogleAttractions(true);
    const results = await fetchGoogleDestinationAttractions(
      destination.name,
      destination.id,
      q
    );
    if (results.length > 0) {
      setGoogleAttractions((prev) => {
        const merged = [...results];
        prev.forEach((p) => {
          if (!merged.some((m) => m.id === p.id)) merged.push(p);
        });
        return merged;
      });
      showToast(`Found ${results.length} places for "${q}" via Google Maps.`);
    } else {
      showToast(`No extra Google Maps matches found for "${q}".`);
    }
    setLoadingGoogleAttractions(false);
  };

  const toggleAttraction = (attrId: string) => {
    const exists = plannerDraft.selectedAttractionIds.includes(attrId);
    const updated = exists
      ? plannerDraft.selectedAttractionIds.filter((id) => id !== attrId)
      : [...plannerDraft.selectedAttractionIds, attrId];
    const targetObj = attractions.find((a) => a.id === attrId);
    const existingCustom = plannerDraft.customAttractions || [];
    const nextCustom =
      targetObj &&
      targetObj.dataSource === 'live_api' &&
      !existingCustom.some((c) => c.id === targetObj.id)
        ? [...existingCustom, targetObj]
        : existingCustom;

    updatePlannerDraft({
      selectedAttractionIds: updated,
      customAttractions: nextCustom,
      customItinerary: null,
    });
  };

  const selectedRestaurants = useMemo(
    () =>
      recommendedRestaurants
        .map((r) => r.restaurant)
        .filter((r) => plannerDraft.selectedRestaurantIds.includes(r.id)),
    [recommendedRestaurants, plannerDraft.selectedRestaurantIds]
  );

  const generatedItinerary = useMemo(
    () =>
      travelService.generateDayWiseItinerary({
        fromCity: plannerDraft.fromCity,
        destination,
        startDate: plannerDraft.startDate,
        endDate: plannerDraft.endDate,
        transport: selectedTransport,
        returnTransport: selectedReturnTransport,
        includeReturnTransport,
        attractions: selectedAttractions,
        hotel: selectedHotelScore?.hotel || null,
        restaurants: selectedRestaurants,
        localTransport: selectedLocalTransport,
      }),
    [
      plannerDraft.fromCity,
      destination,
      plannerDraft.startDate,
      plannerDraft.endDate,
      selectedTransport,
      selectedReturnTransport,
      includeReturnTransport,
      selectedAttractions,
      selectedHotelScore,
      selectedRestaurants,
      selectedLocalTransport,
    ]
  );

  const activeItinerary = plannerDraft.customItinerary ?? generatedItinerary;

  const setEditableItinerary = (nextItems: ItineraryItem[]) => {
    updatePlannerDraft({ customItinerary: nextItems });
  };

  const handleMoveItemDay = (itemId: string, nextDay: number) => {
    setEditableItinerary(
      activeItinerary.map((item) =>
        item.id === itemId ? { ...item, dayNumber: nextDay } : item
      )
    );
  };

  const handleRemoveItineraryItem = (itemId: string) => {
    setEditableItinerary(activeItinerary.filter((item) => item.id !== itemId));
  };

  const handleAddCustomStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStopTitle.trim()) return;
    const costValue = Math.max(0, Math.round(Number(customStopCost) || 0));
    const newItem: ItineraryItem = {
      id: `custom-${Date.now()}`,
      dayNumber: customStopDay,
      slot: customStopSlot,
      title: customStopTitle.trim(),
      itemType: 'custom',
      durationLabel: 'Flexible',
      estimatedCostINR: costValue,
      notes:
        costValue > 0
          ? `Added by you (${formatINR(costValue)}/person).`
          : 'Added by you.',
    };
    setEditableItinerary([...activeItinerary, newItem]);
    setCustomStopTitle('');
    setCustomStopCost('');
    showToast(
      costValue > 0
        ? `Added to Day ${customStopDay} (+${formatINR(
            costValue * plannerDraft.travellers
          )} to budget).`
        : `Added to Day ${customStopDay}.`
    );
  };

  const validateStep1 = (): boolean => {
    setValidationMsg('');
    if (!plannerDraft.fromCity.trim()) {
      setValidationMsg('Please enter where you are travelling from.');
      return false;
    }
    if (
      plannerDraft.fromCity.trim().toLowerCase() ===
      destination.name.toLowerCase()
    ) {
      setValidationMsg(
        `From city and destination (${destination.name}) must be different.`
      );
      return false;
    }
    if (
      !plannerDraft.startDate ||
      !plannerDraft.endDate ||
      plannerDraft.endDate < plannerDraft.startDate
    ) {
      setValidationMsg('Please choose valid travel dates.');
      return false;
    }
    if (!selectedTransport) {
      setValidationMsg('Please select an Onward Train or Bus to continue.');
      return false;
    }
    if (includeReturnTransport && !selectedReturnTransport) {
      setValidationMsg('Please select a Return Train or Bus to continue.');
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    setValidationMsg('');
    if (plannerDraft.selectedAttractionIds.length === 0) {
      setValidationMsg(
        'Please select at least 1 attraction so we can suggest hotels nearby.'
      );
      return false;
    }
    return true;
  };

  const goToStep = async (targetStep: 1 | 2 | 3 | 4) => {
    if (
      step === 1 &&
      targetStep >= 2 &&
      destinationInput.trim() &&
      destinationInput.trim().toLowerCase() !== destination.name.toLowerCase()
    ) {
      await handleDestinationChange(destinationInput.trim());
    }
    if (targetStep >= 2 && !validateStep1()) return;
    if (targetStep >= 3 && !validateStep2()) return;
    navigate(`/trip-planner/step-${targetStep}`);
  };

  // Unified Running Budget Breakdown across Steps 1–4 & Final Bills
  const onwardTransportBaseINR =
    (selectedTransport?.fareINR || 0) * plannerDraft.travellers;
  const returnTransportBaseINR = includeReturnTransport
    ? (selectedReturnTransport?.fareINR || selectedTransport?.fareINR || 0) *
      plannerDraft.travellers
    : 0;
  const transportCost = onwardTransportBaseINR + returnTransportBaseINR;
  const transportTaxesINR = Math.round(transportCost * 0.05);
  const roomsNeeded = Math.max(1, Math.ceil(plannerDraft.travellers / 2));
  const hotelCost =
    (selectedHotelScore?.hotel.pricePerNightINR || 0) * nights * roomsNeeded;
  const hotelTaxesINR = Math.round(hotelCost * 0.12);

  const attractionFeePerPerson = selectedAttractions.reduce(
    (s, a) => s + a.entryFeeINR,
    0
  );
  const activeAttractionCostINR =
    step === 4
      ? activeItinerary
          .filter((i) => i.itemType === 'attraction')
          .reduce((s, i) => s + i.estimatedCostINR * plannerDraft.travellers, 0)
      : attractionFeePerPerson * plannerDraft.travellers;

  const customStopsItems = activeItinerary.filter((i) => i.itemType === 'custom');
  const customStopsCostINR = customStopsItems.reduce(
    (s, i) => s + i.estimatedCostINR * plannerDraft.travellers,
    0
  );

  const localTransitCost =
    (selectedLocalTransport?.estimatedDailyCostINR || 0) * totalDays;

  const dailyBreakfastPerPaxINR = budgetIntel?.breakfastPerPersonINR ?? 90;
  const dailyLunchPerPaxINR = budgetIntel?.lunchPerPersonINR ?? 210;
  const dailyDinnerPerPaxINR = budgetIntel?.dinnerPerPersonINR ?? 240;
  const dailyLunchPlusDinnerPerPaxINR = Math.min(
    500,
    dailyLunchPerPaxINR + dailyDinnerPerPaxINR
  );

  const breakfastCostINR = Math.round(
    totalDays * dailyBreakfastPerPaxINR * plannerDraft.travellers
  );
  const lunchDinnerCostINR = Math.round(
    totalDays * dailyLunchPlusDinnerPerPaxINR * plannerDraft.travellers
  );
  const mealsCost = breakfastCostINR + lunchDinnerCostINR;

  const baseSubtotalINR =
    transportCost +
    hotelCost +
    activeAttractionCostINR +
    localTransitCost +
    mealsCost +
    customStopsCostINR;
  const totalTaxesAndFeesINR = transportTaxesINR + hotelTaxesINR;
  const totalEstimatedBudget = baseSubtotalINR + totalTaxesAndFeesINR;

  const budgetBreakdown: TripBudgetBreakdown = {
    travellers: plannerDraft.travellers,
    nights,
    roomsNeeded,
    totalDays,
    includeReturnTransport,
    onwardTransportBaseINR,
    returnTransportBaseINR,
    transportBaseINR: transportCost,
    transportTaxesINR,
    hotelBaseINR: hotelCost,
    hotelTaxesINR,
    attractionEntryINR: activeAttractionCostINR,
    localTransitINR: localTransitCost,
    mealsINR: mealsCost,
    breakfastINR: breakfastCostINR,
    lunchDinnerINR: lunchDinnerCostINR,
    dailyBreakfastPerPaxINR,
    dailyLunchPerPaxINR,
    dailyDinnerPerPaxINR,
    dailyLunchPlusDinnerPerPaxINR,
    mealIntelSource: budgetIntel?.source || 'city_baseline',
    customStopsINR: customStopsCostINR,
    baseSubtotalINR,
    totalTaxesAndFeesINR,
    grandTotalINR: totalEstimatedBudget,
    perPersonINR: Math.round(
      totalEstimatedBudget / Math.max(1, plannerDraft.travellers)
    ),
  };

  const irctcPortalUrl = 'https://www.irctc.co.in/nget/train-search';
  const destRailInfo = CITY_RAIL_MAP[destination.id];
  const fromRailInfo = CITY_RAIL_MAP[plannerDraft.fromCity.trim().toLowerCase()];

  const handleSavePlan = () => {
    saveTripPlan({
      title: `${plannerDraft.fromCity} → ${destination.name} (${totalDays}D Plan)`,
      fromCity: plannerDraft.fromCity,
      destinationId: destination.id,
      startDate: plannerDraft.startDate,
      endDate: plannerDraft.endDate,
      travellers: plannerDraft.travellers,
      targetBudgetINR: totalEstimatedBudget,
      preferredTransportMode: plannerDraft.preferredTransportMode,
      selectedTransportId: selectedTransport?.id ?? null,
      selectedAttractionIds: plannerDraft.selectedAttractionIds,
      selectedHotelId: selectedHotelScore?.hotel.id ?? null,
      selectedRestaurantIds: plannerDraft.selectedRestaurantIds,
      selectedLocalTransportId: selectedLocalTransport?.id ?? null,
      selectedGuideId: null,
      itinerary: activeItinerary,
    });
  };

  const handleBookTrip = () => {
    openBookingCheckout({
      bookingType: 'custom_trip',
      title: `Trip: ${plannerDraft.fromCity} → ${destination.name}`,
      subtitle: `${selectedTransport?.operatorName || 'Train/Bus'} + ${
        selectedHotelScore?.hotel.name || 'Hotel'
      } (${nights} Nights)`,
      travelDate: plannerDraft.startDate,
      returnOrCheckoutDate: plannerDraft.endDate,
      travellersCount: plannerDraft.travellers,
      baseFareINR: baseSubtotalINR,
      taxesAndFeesINR: totalTaxesAndFeesINR,
    });
  };

  return (
    <section className="py-8 sm:py-10 bg-[#0e0904]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        {/* Clean Single-Line 4-Page Progress Bar */}
        <nav
          aria-label="Trip planning steps"
          className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm border-b border-[#a56e36]/35 pb-4"
        >
          {[
            { num: 1 as const, label: '1. From/To & Transport' },
            { num: 2 as const, label: '2. Attractions' },
            { num: 3 as const, label: '3. Central Hotels' },
            { num: 4 as const, label: '4. Trip Guide' },
          ].map((s, idx) => {
            const active = step === s.num;
            const passed = step > s.num;
            return (
              <React.Fragment key={s.num}>
                <button
                  type="button"
                  onClick={() => goToStep(s.num)}
                  className={`font-medium cursor-pointer transition-colors ${
                    active
                      ? 'text-[#e7bd64] font-bold underline decoration-[#e7bd64] decoration-2 underline-offset-8'
                      : passed
                      ? 'text-[#4ade80] font-semibold'
                      : 'text-[#a9a29a] hover:text-[#e7bd64]'
                  }`}
                >
                  {s.label}
                </button>
                {idx < 3 && <span className="text-[#e7bd64]">→</span>}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Live Running Trip Budget — Accumulates Across Steps 1–4 */}
        <LiveTripBudgetBar
          activeStep={step}
          breakdown={budgetBreakdown}
          selectedAttractionsCount={selectedAttractions.length}
          customStopsCount={customStopsItems.length}
          transportLabel={selectedTransport?.serviceCode}
          returnTransportLabel={
            selectedReturnTransport
              ? `${selectedReturnTransport.mode === 'bus' ? 'Bus' : 'Train'} ${
                  selectedReturnTransport.serviceCode
                }`
              : undefined
          }
          hotelLabel={selectedHotelScore?.hotel.name}
          onJumpToStep={goToStep}
        />

        {validationMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-[#f5f4f7]/90 border border-rose-500/40 px-4 py-3 text-xs sm:text-sm font-medium text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{validationMsg}</span>
          </div>
        )}

        {/* ============================================================
            STEP 1: FROM / TO + BUS OR TRAIN PICKER
           ============================================================ */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
                Where are you travelling?
              </h1>
              <p className="text-sm text-[#a9a29a] mt-1">
                Enter your starting city and destination to see trains and buses.
              </p>
            </div>

            <div className="cream-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
              <GoogleCityAutocompleteInput
                id="planner-from-city"
                label="From City"
                mode="from"
                value={plannerDraft.fromCity}
                placeholder="From city (Google Maps)..."
                onChangeText={(next) =>
                  updatePlannerDraft({ fromCity: next, fromCoordinates: null })
                }
                onSelectCity={handleSelectFromCity}
              />

              <GoogleCityAutocompleteInput
                id="planner-dest-city"
                label="To Destination"
                mode="destination"
                value={destinationInput}
                placeholder="Any Indian city (Google Maps)..."
                onChangeText={setDestinationInput}
                onSelectCity={(sel) =>
                  handleDestinationChange(sel.cityName, sel.placeId)
                }
              />

              <div>
                <label className="block text-xs font-semibold text-[#a9a29a] mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={plannerDraft.startDate}
                  onChange={(e) =>
                    updatePlannerDraft({
                      startDate: e.target.value,
                      customItinerary: null,
                    })
                  }
                  className="stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#a9a29a] mb-1">
                  Return Date
                </label>
                <input
                  type="date"
                  value={plannerDraft.endDate}
                  onChange={(e) =>
                    updatePlannerDraft({
                      endDate: e.target.value,
                      customItinerary: null,
                    })
                  }
                  className="stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#a9a29a] mb-1">
                  Travellers
                </label>
                <select
                  value={plannerDraft.travellers}
                  onChange={(e) =>
                    updatePlannerDraft({ travellers: Number(e.target.value) })
                  }
                  className="stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Person' : 'People'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Trip Type Switcher: Round-Trip (Separate Onward & Return Modes) vs One-Way */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#a56e36]/35 bg-[#1d1712] px-4 py-3">
              <div>
                <div className="text-xs font-bold text-[#f5f4f7]">
                  Journey Type &amp; Transport Modes
                </div>
                <p className="text-[11px] text-[#a9a29a]">
                  {includeReturnTransport
                    ? 'Round-Trip: choose independent Train or Bus modes for Onward and Return journeys.'
                    : 'One-Way: select transport for your departure journey only.'}
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-[#0e0904] border border-[#a56e36]/35 p-1 gap-1">
                <button
                  type="button"
                  onClick={() =>
                    updatePlannerDraft({
                      includeReturnTransport: true,
                      customItinerary: null,
                    })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    includeReturnTransport
                      ? 'bg-[#e7bd64] text-[#0e0904]'
                      : 'text-[#f5f4f7] hover:bg-[#282420]'
                  }`}
                >
                  Round-Trip
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updatePlannerDraft({
                      includeReturnTransport: false,
                      customItinerary: null,
                    })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    !includeReturnTransport
                      ? 'bg-[#e7bd64] text-[#0e0904]'
                      : 'text-[#f5f4f7] hover:bg-[#282420]'
                  }`}
                >
                  One-Way
                </button>
              </div>
            </div>

            <TransportLegPicker
              legBadge="Leg 1 · Onward Journey"
              routeTitle={`${plannerDraft.fromCity} → ${destination.name}`}
              mode={plannerDraft.preferredTransportMode}
              routes={availableRoutes}
              liveTrainsCount={liveTrains.length}
              isLiveRail={isLiveRail}
              railProvider={railProvider}
              roadMetrics={roadMetrics}
              loading={loadingRoutes}
              selectedRouteId={selectedTransport?.id ?? null}
              travelDate={plannerDraft.startDate}
              travellers={plannerDraft.travellers}
              irctcPortalUrl={irctcPortalUrl}
              railHubNotice={destRailInfo}
              onNotify={showToast}
              onChangeMode={(nextMode) =>
                updatePlannerDraft({
                  preferredTransportMode: nextMode,
                  customItinerary: null,
                })
              }
              onSelectRoute={(routeId) =>
                updatePlannerDraft({
                  selectedTransportId: routeId,
                  customItinerary: null,
                })
              }
              onSelectClassFare={(routeId, travelClass, fareINR) => {
                setTrainClassOverride(routeId, travelClass, fareINR);
                updatePlannerDraft({
                  selectedTransportId: routeId,
                  customItinerary: null,
                });
              }}
            />

            {includeReturnTransport && (
              <TransportLegPicker
                legBadge="Leg 2 · Return Journey (Separate Mode)"
                routeTitle={`${destination.name} → ${plannerDraft.fromCity}`}
                mode={returnTransportMode}
                routes={availableReturnRoutes}
                liveTrainsCount={liveReturnTrains.length}
                isLiveRail={isLiveReturnRail}
                railProvider={returnRailProvider}
                roadMetrics={roadMetrics}
                loading={loadingRoutes}
                selectedRouteId={selectedReturnTransport?.id ?? null}
                travelDate={plannerDraft.endDate}
                travellers={plannerDraft.travellers}
                irctcPortalUrl={irctcPortalUrl}
                railHubNotice={fromRailInfo}
                onNotify={showToast}
                onChangeMode={(nextMode) =>
                  updatePlannerDraft({
                    returnTransportMode: nextMode,
                    customItinerary: null,
                  })
                }
                onSelectRoute={(routeId) =>
                  updatePlannerDraft({
                    selectedReturnTransportId: routeId,
                    customItinerary: null,
                  })
                }
                onSelectClassFare={(routeId, travelClass, fareINR) => {
                  setTrainClassOverride(routeId, travelClass, fareINR);
                  updatePlannerDraft({
                    selectedReturnTransportId: routeId,
                    customItinerary: null,
                  });
                }}
              />
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] px-6 py-3 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4] transition-colors cursor-pointer"
              >
                <span>Next: Choose Tourist Attractions</span>
                <ArrowRight className="h-4 w-4 text-[#0e0904]" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: CHOOSE ATTRACTIONS (FREE / PAID COST IN BRACKETS)
           ============================================================ */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
                  Pick places to visit in {destination.name}
                </h1>
                <p className="text-sm text-[#a9a29a] mt-1">
                  Powered by Travking &amp; Google Maps Places · Ticket cost is shown in brackets next to each place.
                </p>
              </div>

              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'free', label: 'Free' },
                    { id: 'paid', label: 'Paid' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPriceFilter(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      priceFilter === tab.id
                        ? 'bg-[#e7bd64] text-[#0e0904]'
                        : 'bg-[#151210] border border-[#a56e36]/40 text-[#a9a29a] hover:border-[#e7bd64]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Google Maps Live Attraction Search Bar */}
            <div className="cream-card rounded-2xl p-4 space-y-2.5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearchGoogleAttractions();
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1">
                  <MapPin className="h-4 w-4 text-[#e7bd64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={attractionSearchQuery}
                    onChange={(e) => setAttractionSearchQuery(e.target.value)}
                    placeholder={`Search specific attractions in ${destination.name} via Google Maps (e.g., temples, waterfalls, markets)...`}
                    className="stone-panel w-full rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingGoogleAttractions}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] disabled:opacity-60 cursor-pointer shrink-0"
                >
                  {loadingGoogleAttractions ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5 text-[#0e0904]" />
                  )}
                  <span>Find Places</span>
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-[#a9a29a] mr-1">
                  Quick Google Maps Picks:
                </span>
                {[
                  'Temples',
                  'Forts & Palaces',
                  'Waterfalls & Lakes',
                  'Viewpoints',
                  'Museums',
                  'Nature Parks',
                  'Local Markets',
                  'Ghats & Heritage Walks',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setAttractionSearchQuery(tag);
                      handleSearchGoogleAttractions(tag);
                    }}
                    className="rounded-full border border-[#a56e36]/40 bg-[#1d1712] px-2.5 py-0.5 font-medium text-[#f5f4f7] hover:bg-[#282420] hover:text-[#e7bd64] cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
                {googleAttractions.length > 0 && (
                  <span className="ml-auto font-semibold text-[#4ade80]">
                    {googleAttractions.length} Google Maps Places loaded
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#a56e36]/20 text-[11px]">
                <span className="font-semibold text-[#a9a29a] mr-1">
                  Filter Category:
                </span>
                {(
                  [
                    { id: 'all', label: `All (${attractions.length})` },
                    { id: 'Heritage', label: 'Heritage & Museums' },
                    { id: 'Spiritual', label: 'Spiritual & Temples' },
                    { id: 'Nature', label: 'Nature & Viewpoints' },
                    { id: 'Market', label: 'Markets & Culture' },
                    { id: 'Adventure', label: 'Adventure' },
                  ] as const
                ).map((catTab) => (
                  <button
                    key={catTab.id}
                    type="button"
                    onClick={() => {
                      setAttractionCategoryFilter(catTab.id);
                      setVisibleAttractionLimit(24);
                    }}
                    className={`rounded-full px-2.5 py-0.5 font-semibold cursor-pointer transition-colors ${
                      attractionCategoryFilter === catTab.id
                        ? 'bg-[#e7bd64] text-[#0e0904]'
                        : 'bg-[#1d1712] border border-[#a56e36]/35 text-[#a9a29a] hover:text-[#f7e6c4]'
                    }`}
                  >
                    {catTab.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingGoogleAttractions && visibleAttractions.length === 0 ? (
              <div className="cream-card rounded-2xl p-10 flex items-center justify-center gap-2 text-sm font-medium text-[#a9a29a]">
                <Loader2 className="h-4 w-4 animate-spin text-[#e7bd64]" />
                <span>Loading attraction points from Google Maps Places...</span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {visibleAttractions
                    .slice(0, visibleAttractionLimit)
                    .map((attr) => {
                  const checked = plannerDraft.selectedAttractionIds.includes(
                    attr.id
                  );
                  const isFree = attr.entryFeeINR === 0;
                  const costInBrackets = isFree
                    ? attr.dataSource === 'live_api'
                      ? '(Free — est.)'
                      : '(Free)'
                    : attr.dataSource === 'live_api'
                    ? `(Paid — ~${formatINR(attr.entryFeeINR)})`
                    : `(Paid — ${formatINR(attr.entryFeeINR)} / ticket)`;
                  return (
                    <div
                      key={attr.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleAttraction(attr.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleAttraction(attr.id);
                        }
                      }}
                      className={`text-left rounded-2xl border p-4 flex items-start justify-between gap-3 transition-all cursor-pointer ${
                        checked
                          ? 'border-[#e7bd64] bg-[#282420] ring-2 ring-[#e7bd64]/20'
                          : 'border-[#a56e36]/35 bg-[#151210] hover:border-[#e7bd64]/60'
                      }`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="font-display text-sm sm:text-base font-bold text-[#f5f4f7]">
                            {attr.name}{' '}
                            <span
                              className={`text-xs font-semibold ${
                                isFree ? 'text-[#4ade80]' : 'text-[#e7bd64]'
                              }`}
                            >
                              {costInBrackets}
                            </span>
                          </h2>
                        </div>
                        <p className="text-xs text-[#a9a29a] line-clamp-2">
                          {attr.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#f5f4f7]/60 pt-1">
                          <span>
                            {attr.category} · {attr.estimatedHours} hrs ·{' '}
                            {attr.bestTimeOfDay}
                          </span>
                          {attr.dataSource === 'live_api' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#12261a] px-2 py-0.5 text-[10px] font-semibold text-[#4ade80]">
                              <Star className="h-2.5 w-2.5 fill-current" />
                              Google Maps {attr.rating}
                              {attr.userRatingCount
                                ? ` (${attr.userRatingCount.toLocaleString()})`
                                : ''}
                            </span>
                          )}
                          {attr.googleMapsUri && (
                            <a
                              href={attr.googleMapsUri}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 text-[#e7bd64] font-semibold hover:underline"
                            >
                              <span>Map</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      </div>

                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full border shrink-0 mt-0.5 ${
                          checked
                            ? 'bg-[#282420] border-[#e7bd64] text-[#f7e6c4]'
                            : 'border-[#a56e36]/45 bg-[#1d1712] text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  );
                })}
                </div>
                {visibleAttractions.length > visibleAttractionLimit && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleAttractionLimit((prev) => prev + 24)
                      }
                      className="rounded-xl border border-[#a56e36]/50 bg-[#1d1712] px-4 py-2 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                    >
                      Show More Places (
                      {visibleAttractions.length - visibleAttractionLimit} left)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleAttractionLimit(visibleAttractions.length)
                      }
                      className="rounded-xl bg-[#282420] border border-[#e7bd64]/45 px-4 py-2 text-xs font-semibold text-[#f7e6c4] hover:bg-[#e7bd64] hover:text-[#0e0904] cursor-pointer"
                    >
                      Show All ({visibleAttractions.length}) Attractions
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="rounded-xl border border-[#a56e36]/45 bg-[#151210] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
              >
                ← Back to Transport
              </button>

              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-[#a9a29a]">
                  {selectedAttractions.length} selected (
                  {attractionFeePerPerson === 0
                    ? 'Free'
                    : `${formatINR(attractionFeePerPerson)}/person`}
                  )
                </span>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] px-6 py-3 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4] transition-colors cursor-pointer"
                >
                  <span>Next: Suggested Central Hotels</span>
                  <ArrowRight className="h-4 w-4 text-[#0e0904]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: SUGGEST HOTELS WITH BEST CONNECTIVITY TO CHOSEN ATTRACTIONS
           ============================================================ */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
                  Suggested Hotels Near Your Chosen Attractions
                </h1>
                <p className="text-sm text-[#a9a29a] mt-1">
                  Google Maps hotels targeting OYO, ranked by connectivity to:{' '}
                  <strong className="text-[#e7bd64]">
                    {selectedAttractions.map((a) => a.name).join(', ')}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHotelScopeFilter('all')}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    hotelScopeFilter === 'all'
                      ? 'bg-[#e7bd64] text-[#0e0904]'
                      : 'bg-[#151210] border border-[#a56e36]/40 text-[#f5f4f7]'
                  }`}
                >
                  All Hotels ({recommendedHotels.length})
                </button>
                <button
                  type="button"
                  onClick={() => setHotelScopeFilter('oyo')}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    hotelScopeFilter === 'oyo'
                      ? 'bg-[#282420] border border-[#e7bd64]/60 text-[#f7e6c4]'
                      : 'bg-[#151210] border border-[#a56e36]/40 text-[#e7bd64]'
                  }`}
                >
                  OYO Hotels Target ({oyoHotelsCount})
                </button>
                {googleHotelsCount > 0 && (
                  <span className="rounded-xl bg-[#12261a] border border-[#4ade80]/25 px-3 py-1.5 text-[11px] font-semibold text-[#4ade80]">
                    {googleHotelsCount} Google Maps Live
                  </span>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSearchMoreHotels}
              className="flex flex-col sm:flex-row gap-2 rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-3"
            >
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[#e7bd64] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={hotelSearchQuery}
                  onChange={(e) => setHotelSearchQuery(e.target.value)}
                  placeholder={`Search more OYO or real hotels near an area in ${destination.name} (e.g. Railway Station, Gomti Nagar)...`}
                  className="stone-panel w-full rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searchingMoreHotels || !hotelSearchQuery.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] disabled:opacity-50 cursor-pointer"
              >
                {searchingMoreHotels ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                <span>Load More Hotels</span>
              </button>
            </form>

            {!hotelProvider.isConfigured() || liveSupplierOffers.length === 0 ? (
              <div className="rounded-xl border border-[#a56e36]/40 bg-[#1d1712] px-3.5 py-2.5 text-xs text-[#a9a29a]">
                <strong className="text-[#e7bd64]">ESTIMATED Budget Mode:</strong>{' '}
                Showing Google Maps verified properties with Travking estimated budgets (
                <span className="font-semibold text-[#f5f4f7]">oyorooms.com</span>{' '}
                blocks direct price scraping via Akamai, and no approved live hotel supplier API key is configured yet). Add{' '}
                <code className="rounded bg-[#282420] px-1 py-0.5 text-[11px] font-mono text-[#e7bd64]">
                  SERPAPI_API_KEY
                </code>{' '}
                for automatic <strong className="text-[#4ade80]">LIVE</strong> supplier offers or click <strong className="text-[#f5f4f7]">Sync Cost to Budget</strong> after opening OYO.
              </div>
            ) : (
              <div className="rounded-xl border border-[#4ade80]/30 bg-[#12261a]/50 px-3.5 py-2.5 text-xs text-[#4ade80]">
                <strong>LIVE Supplier Offers Connected:</strong> Matched{' '}
                {liveSupplierOffers.length} live check-in ({plannerDraft.startDate}) offers from{' '}
                {liveSupplierOffers[0]?.provider}.
              </div>
            )}

            <div className="space-y-4">
              {visibleRecommendedHotels.slice(0, visibleHotelLimit).map((item, idx) => {
                const isSelected =
                  selectedHotelScore?.hotel.id === item.hotel.id;
                return (
                  <div key={item.hotel.id} className="space-y-2.5">
                    <div
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row gap-4 transition-all ${
                        isSelected
                          ? 'border-[#e7bd64] bg-[#282420] ring-2 ring-[#e7bd64]/20'
                          : 'border-[#a56e36]/35 bg-[#151210] hover:border-[#e7bd64]/60'
                      }`}
                    >
                      <img
                        src={item.hotel.image}
                        alt={item.hotel.name}
                        loading="lazy"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith('/images/hotel-urban.jpg')) {
                            e.currentTarget.src = '/images/hotel-urban.jpg';
                          }
                        }}
                        className="h-44 md:h-auto md:w-56 rounded-xl object-cover shrink-0 bg-[#0e0904]"
                      />

                      <div className="flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {item.hotel.isOyoTarget && (
                                <span className="rounded-full bg-[#282420] border border-[#e7bd64]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#f7e6c4]">
                                  OYO Target · Google Maps
                                </span>
                              )}
                              {!item.hotel.isOyoTarget &&
                                item.hotel.dataSource === 'live_api' && (
                                  <span className="rounded-full bg-[#282420] border border-[#a56e36]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#e7bd64]">
                                    Google Maps Hotel
                                  </span>
                                )}
                              {idx === 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#282420] border border-[#e7bd64]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#f7e6c4]">
                                  <BadgeCheck className="h-3.5 w-3.5" />
                                  Best Connectivity
                                </span>
                              )}
                              <span className="rounded-full bg-[#12261a] border border-[#4ade80]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#4ade80]">
                                {item.connectivityRating} · {item.avgDistanceKm}{' '}
                                km avg
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#f5f4f7]">
                              <Star className="h-3.5 w-3.5 fill-current text-[#e7bd64]" />
                              {item.hotel.guestScore}/5 ({item.hotel.reviewCount})
                            </span>
                          </div>

                          <div>
                            <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                              {item.hotel.name}
                            </h2>
                            <p className="text-xs text-[#a9a29a]">
                              {item.hotel.neighbourhood} ·{' '}
                              {item.hotel.connectivityNote}
                            </p>
                          </div>

                          {/* Exact Distance to Each Chosen Attraction */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {item.perAttractionDistances.map((d) => (
                              <span
                                key={d.attractionId}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#1d1712] border border-[#a56e36]/35 px-2.5 py-1 text-[11px] text-[#f5f4f7]"
                              >
                                <Navigation className="h-3 w-3 text-[#e7bd64]" />
                                <span>{d.name}:</span>
                                <strong className="text-[#e7bd64]">
                                  {d.distanceKm} km
                                </strong>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#a56e36]/25">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-xl font-bold text-[#f5f4f7]">
                                {formatINR(item.hotel.pricePerNightINR)}
                              </span>
                              <span className="text-xs text-[#a9a29a]">
                                / night ({item.hotel.propertyType})
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  item.hotel.priceType === 'LIVE'
                                    ? 'bg-[#12261a] text-[#4ade80] border border-[#4ade80]/30'
                                    : 'bg-[#282420] text-[#e7bd64] border border-[#a56e36]/40'
                                }`}
                              >
                                {item.hotel.priceType === 'LIVE'
                                  ? `LIVE${item.hotel.supplierProvider ? ` · ${item.hotel.supplierProvider}` : ''}`
                                  : 'ESTIMATED'}
                              </span>
                            </div>
                            {item.hotel.priceRangeLabel && (
                              <div className="text-[11px] font-medium text-[#a9a29a] mt-0.5">
                                {item.hotel.priceRangeLabel}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              updatePlannerDraft({
                                selectedHotelId: item.hotel.id,
                                customItinerary: null,
                              });
                              showToast(`Selected ${item.hotel.name}!`);
                            }}
                            className={`rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[#e7bd64] text-[#0e0904]'
                                : 'bg-[#1d1712] text-[#e7bd64] border border-[#a56e36]/45 hover:bg-[#e7bd64] hover:text-[#0e0904]'
                            }`}
                          >
                            {isSelected ? 'Selected ✓' : 'Select Hotel'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <OyoRedirectPanel
                        hotel={item.hotel}
                        cityName={destination.name}
                        checkInDate={plannerDraft.startDate}
                        checkOutDate={plannerDraft.endDate}
                        travellers={plannerDraft.travellers}
                        compact
                        onSyncPrice={(nextPrice) =>
                          handleSyncHotelPrice(item.hotel.id, nextPrice)
                        }
                      />
                    )}
                  </div>
                );
              })}

              {visibleRecommendedHotels.length > visibleHotelLimit && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleHotelLimit((prev) => prev + 12)}
                    className="rounded-xl border border-[#a56e36]/50 bg-[#151210] px-5 py-2.5 text-xs font-bold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                  >
                    Show More Real Hotels ({visibleRecommendedHotels.length - visibleHotelLimit} remaining)
                  </button>
                </div>
              )}
            </div>

            {osmHotelsScored.length > 0 && (
              <div className="cream-card rounded-2xl p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#a9a29a]">
                  More nearby stays on OpenStreetMap around your spots:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {osmHotelsScored.slice(0, 4).map((oh) => (
                    <div
                      key={oh.id}
                      className="rounded-xl bg-[#1d1712] border border-[#a56e36]/35 px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-[#f5f4f7] truncate">
                        {oh.name} ({oh.streetOrArea})
                      </span>
                      <span className="text-[#4ade80] font-semibold shrink-0 ml-2">
                        {oh.distanceFromCenterKm} km avg
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="rounded-xl border border-[#a56e36]/45 bg-[#151210] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
              >
                ← Back to Attractions
              </button>

              <button
                type="button"
                onClick={() => goToStep(4)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] px-6 py-3 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4] transition-colors cursor-pointer"
              >
                <span>Next: View Complete Trip Guide</span>
                <ArrowRight className="h-4 w-4 text-[#0e0904]" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 4: SIMPLE COMPLETE TRIP GUIDE
           ============================================================ */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
                  {plannerDraft.fromCity} → {destination.name} ({totalDays}-Day
                  Trip Guide)
                </h1>
                <p className="text-xs sm:text-sm text-[#a9a29a] mt-1 flex flex-wrap items-center gap-3">
                  <span>
                    {plannerDraft.startDate} to {plannerDraft.endDate} ·{' '}
                    {plannerDraft.travellers} Travellers
                  </span>
                  {weatherDays.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#e7bd64] font-semibold">
                      <CloudSun className="h-4 w-4 text-[#e7bd64]" />
                      {weatherDays[0].minC}°–{weatherDays[0].maxC}°C
                    </span>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSavePlan}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#a56e36]/45 bg-[#151210] px-3.5 py-2 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#a56e36]/45 bg-[#151210] px-3.5 py-2 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('confirm-ticket-panel')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
                >
                  <span>Confirm Ticket &amp; Bills: {formatINR(totalEstimatedBudget)}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#0e0904]" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="cream-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#a9a29a]">
                  <span className="inline-flex items-center gap-1.5 text-[#e7bd64]">
                    {plannerDraft.preferredTransportMode === 'train' ? (
                      <TrainFront className="h-4 w-4 text-[#e7bd64]" />
                    ) : (
                      <Bus className="h-4 w-4 text-[#e7bd64]" />
                    )}
                    YOUR TRANSPORT
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="text-[#e7bd64] hover:underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
                <div className="font-display text-base font-bold text-[#f5f4f7]">
                  Onward ({selectedTransport?.mode.toUpperCase()}):{' '}
                  {selectedTransport?.operatorName}{' '}
                  {selectedTransport?.mode === 'train' && (
                    <span className="text-xs font-semibold text-[#e7bd64]">
                      (#{selectedTransport.serviceCode} · {selectedTransport.travelClass})
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#a9a29a]">
                  {plannerDraft.startDate} · {selectedTransport?.departureTime} →{' '}
                  {selectedTransport?.arrivalTime} (
                  {selectedTransport?.durationLabel}) ·{' '}
                  {formatINR(selectedTransport?.fareINR || 0)}/person
                </div>
                {includeReturnTransport && selectedReturnTransport && (
                  <div className="pt-2 border-t border-[#a56e36]/25 space-y-0.5">
                    <div className="font-display text-sm font-bold text-[#f5f4f7]">
                      Return ({selectedReturnTransport.mode.toUpperCase()}):{' '}
                      {selectedReturnTransport.operatorName}{' '}
                      {selectedReturnTransport.mode === 'train' && (
                        <span className="text-xs font-semibold text-[#e7bd64]">
                          (#{selectedReturnTransport.serviceCode} ·{' '}
                          {selectedReturnTransport.travelClass})
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#a9a29a]">
                      {plannerDraft.endDate} · {selectedReturnTransport.departureTime} →{' '}
                      {selectedReturnTransport.arrivalTime} (
                      {selectedReturnTransport.durationLabel}) ·{' '}
                      {formatINR(selectedReturnTransport.fareINR)}/person
                    </div>
                  </div>
                )}
                {(selectedTransport?.mode === 'train' ||
                  (includeReturnTransport &&
                    selectedReturnTransport?.mode === 'train')) && (() => {
                  const trainForLink =
                    selectedTransport?.mode === 'train'
                      ? selectedTransport
                      : selectedReturnTransport!;
                  const handoffDate =
                    selectedTransport?.mode === 'train'
                      ? plannerDraft.startDate
                      : plannerDraft.endDate;
                  const handoff = buildIrctcConfirmationHandoff({
                    route: trainForLink,
                    travelDate: handoffDate,
                    travellers: plannerDraft.travellers,
                  });
                  return (
                    <a
                      href={handoff.irctcUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => {
                        try {
                          void navigator.clipboard?.writeText(
                            handoff.clipboardSummary
                          );
                        } catch {
                          // ignore
                        }
                        showToast(
                          `Copied #${handoff.trainNumber} · ${handoff.coachCode} · ${handoff.journeyDateIrctc} for IRCTC`
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#e7bd64] px-3 py-1.5 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] mt-1"
                    >
                      <span>
                        Make Confirmation on IRCTC ({handoff.coachCode} ·{' '}
                        {handoff.journeyDateIrctc})
                      </span>
                      <ExternalLink className="h-3 w-3 text-[#0e0904]" />
                    </a>
                  );
                })()}
              </div>

              <div className="cream-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#a9a29a]">
                  <span className="inline-flex items-center gap-1.5 text-[#e7bd64]">
                    <HotelIcon className="h-4 w-4 text-[#e7bd64]" />
                    SELECTED CENTRAL HOTEL
                  </span>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="text-[#e7bd64] hover:underline cursor-pointer"
                  >
                    Change Hotel ({selectedHotelScore?.avgDistanceKm} km avg)
                  </button>
                </div>
                <div className="font-display text-base font-bold text-[#f5f4f7]">
                  {selectedHotelScore?.hotel.name}
                </div>
                <div className="text-xs text-[#a9a29a]">
                  {selectedHotelScore?.hotel.connectivityNote} ·{' '}
                  {formatINR(selectedHotelScore?.hotel.pricePerNightINR || 0)}
                  /night
                </div>
                {selectedHotelScore?.hotel && (
                  <a
                    href={
                      buildOyoOfficialUrl(
                        selectedHotelScore.hotel,
                        destination.name,
                        plannerDraft.startDate,
                        plannerDraft.endDate,
                        plannerDraft.travellers
                      ).url
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-[#f4d898] to-[#c8913f] px-3 py-1.5 text-xs font-bold text-[#0e0904] hover:brightness-105 mt-1"
                  >
                    <span>Redirect to OYO Official</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="cream-card rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                  Your Day-Wise Itinerary
                </h2>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="text-xs font-semibold text-[#e7bd64] hover:underline cursor-pointer"
                >
                  Edit Attractions
                </button>
              </div>

              <div className="space-y-5">
                {Array.from({ length: totalDays }, (_, i) => i + 1).map(
                  (dayNum) => {
                    const dayItems = activeItinerary.filter(
                      (item) => item.dayNumber === dayNum
                    );
                    return (
                      <div key={dayNum} className="space-y-2">
                        <h3 className="font-display text-sm font-bold text-[#e7bd64] border-b border-[#a56e36]/30 pb-1">
                          Day {dayNum}
                        </h3>
                        {dayItems.length === 0 ? (
                          <p className="text-xs text-[#a9a29a] py-1">
                            Free time — add a place below if you like.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {dayItems.map((item) => (
                              <div
                                key={item.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-[#1d1712] border border-[#a56e36]/30 px-3.5 py-2.5"
                              >
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="font-semibold text-[#e7bd64]">
                                      {item.slot}
                                    </span>
                                    <span className="font-semibold text-[#f5f4f7]">
                                      {item.title}
                                    </span>
                                    {item.itemType === 'attraction' && (
                                      <span
                                        className={
                                          item.estimatedCostINR === 0
                                            ? 'font-semibold text-[#4ade80]'
                                            : 'font-semibold text-[#e7bd64]'
                                        }
                                      >
                                        {item.estimatedCostINR === 0
                                          ? '(Free)'
                                          : `(Paid — ${formatINR(
                                              item.estimatedCostINR
                                            )})`}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#a9a29a] mt-0.5">
                                    {item.durationLabel} · {item.notes}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <select
                                    value={item.dayNumber}
                                    onChange={(e) =>
                                      handleMoveItemDay(
                                        item.id,
                                        Number(e.target.value)
                                      )
                                    }
                                    className="rounded-lg bg-[#151210] border border-[#a56e36]/45 px-2 py-1 text-[11px] font-semibold text-[#f5f4f7]"
                                  >
                                    {Array.from(
                                      { length: totalDays },
                                      (_, d) => d + 1
                                    ).map((d) => (
                                      <option key={d} value={d}>
                                        Day {d}
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveItineraryItem(item.id)
                                    }
                                    aria-label={`Remove ${item.title}`}
                                    className="rounded-lg p-1 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>

              <form
                onSubmit={handleAddCustomStop}
                className="flex flex-wrap gap-2 pt-3 border-t border-[#a56e36]/30"
              >
                <select
                  value={customStopDay}
                  onChange={(e) => setCustomStopDay(Number(e.target.value))}
                  className="stone-panel rounded-xl px-2.5 py-2 text-xs font-medium"
                >
                  {Array.from({ length: totalDays }, (_, i) => i + 1).map(
                    (d) => (
                      <option key={d} value={d}>
                        Day {d}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={customStopSlot}
                  onChange={(e) =>
                    setCustomStopSlot(e.target.value as ItineraryItem['slot'])
                  }
                  className="stone-panel rounded-xl px-2.5 py-2 text-xs font-medium"
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
                <input
                  type="text"
                  value={customStopTitle}
                  onChange={(e) => setCustomStopTitle(e.target.value)}
                  placeholder="Add your own place or cafe..."
                  className="stone-panel flex-1 min-w-[180px] rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={customStopCost}
                  onChange={(e) => setCustomStopCost(e.target.value)}
                  placeholder="Cost ₹/person"
                  aria-label="Estimated cost per person in INR"
                  className="stone-panel w-28 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#e7bd64] px-3.5 py-2 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#0e0904]" />
                  <span>Add Stop</span>
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Budget Meals & Nearby Eateries (Google Maps Reviews) */}
              <div className="cream-card rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e7bd64]">
                    <Utensils className="h-4 w-4 text-[#e7bd64]" />
                    <span>
                      Budget Meals &amp; Eateries (1 Pax · Lunch+Dinner ≤₹500)
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      budgetIntel?.source === 'google_reviews'
                        ? 'bg-[#12261a] border border-[#22c55e]/30 text-[#4ade80]'
                        : 'bg-[#282420] border border-[#a56e36]/40 text-[#e7bd64]'
                    }`}
                  >
                    {budgetIntel?.source === 'google_reviews'
                      ? 'Google Maps Reviews'
                      : 'City Baseline'}
                  </span>
                </div>

                {/* Explicit Breakfast / Lunch / Dinner Per-Person Breakdown */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="stone-panel rounded-xl p-2">
                    <div className="text-[10px] text-[#a9a29a] font-semibold">
                      Breakfast / pax
                    </div>
                    <div className="font-display text-sm font-bold text-[#f5f4f7]">
                      {formatINR(dailyBreakfastPerPaxINR)}
                    </div>
                  </div>
                  <div className="stone-panel rounded-xl p-2">
                    <div className="text-[10px] text-[#a9a29a] font-semibold">
                      Lunch / pax
                    </div>
                    <div className="font-display text-sm font-bold text-[#f5f4f7]">
                      {formatINR(dailyLunchPerPaxINR)}
                    </div>
                  </div>
                  <div className="stone-panel rounded-xl p-2">
                    <div className="text-[10px] text-[#a9a29a] font-semibold">
                      Dinner / pax
                    </div>
                    <div className="font-display text-sm font-bold text-[#f5f4f7]">
                      {formatINR(dailyDinnerPerPaxINR)}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#12261a] border border-[#22c55e]/30 px-3 py-2 text-[11px] text-[#4ade80] flex items-center justify-between gap-2">
                  <span>1 Person Lunch + Dinner Daily Total:</span>
                  <strong>
                    {formatINR(dailyLunchPlusDinnerPerPaxINR)} / day (Max ₹500 cap)
                  </strong>
                </div>

                <ul className="space-y-1.5 text-xs text-[#a9a29a]">
                  {budgetIntel && budgetIntel.budgetEateries.length > 0 ? (
                    budgetIntel.budgetEateries.slice(0, 4).map((eat) => (
                      <li
                        key={eat.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          <strong className="text-[#f5f4f7]">{eat.name}</strong>{' '}
                          · {eat.priceLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {eat.rating && (
                            <span className="text-[#4ade80] font-semibold">
                              ★ {eat.rating}
                            </span>
                          )}
                          {eat.googleMapsUri && (
                            <a
                              href={eat.googleMapsUri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#e7bd64] hover:underline"
                            >
                              Map
                            </a>
                          )}
                        </span>
                      </li>
                    ))
                  ) : recommendedRestaurants.length > 0 ? (
                    recommendedRestaurants.slice(0, 3).map((r) => (
                      <li
                        key={r.restaurant.id}
                        className="flex justify-between gap-2"
                      >
                        <span>
                          <strong className="text-[#f5f4f7]">
                            {r.restaurant.name}
                          </strong>{' '}
                          ({r.restaurant.signatureDish})
                        </span>
                        <span className="shrink-0 font-semibold text-[#4ade80]">
                          {r.nearestDistanceKm} km
                        </span>
                      </li>
                    ))
                  ) : (
                    <li>
                      Explore budget thali kitchens around{' '}
                      <strong className="text-[#f5f4f7]">
                        {selectedHotelScore?.hotel.neighbourhood ||
                          destination.name}
                      </strong>
                      .
                    </li>
                  )}
                </ul>
              </div>

              {/* Interactive Local City Bus & Auto Selector */}
              <div className="cream-card rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e7bd64]">
                    <Bus className="h-4 w-4 text-[#e7bd64]" />
                    <span>Local Transit (City Bus &amp; Auto · Click to Switch)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {localTransports.slice(0, 4).map((lt) => {
                    const isPicked = selectedLocalTransport?.id === lt.id;
                    return (
                      <button
                        key={lt.id}
                        type="button"
                        onClick={() =>
                          updatePlannerDraft({
                            selectedLocalTransportId: lt.id,
                            customItinerary: null,
                          })
                        }
                        className={`w-full text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                          isPicked
                            ? 'border-[#e7bd64] bg-[#282420]'
                            : 'border-[#a56e36]/35 bg-[#1d1712] hover:border-[#e7bd64]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#f5f4f7]">
                            {lt.mode}
                          </span>
                          <span className="font-bold text-[#f7e6c4] shrink-0">
                            {formatINR(lt.estimatedDailyCostINR)}/day
                          </span>
                        </div>
                        <p className="text-[11px] text-[#a9a29a] mt-0.5 line-clamp-2">
                          {lt.bookingTip}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 text-[11px] text-[#a9a29a] pt-0.5">
                  <MapPin className="h-3 w-3 text-[#e7bd64]" />
                  <span>Arrival Hub: {destination.hubStationOrStand}</span>
                </div>
              </div>
            </div>

            {/* Real Google Maps Review Snippets Panel */}
            {budgetIntel && budgetIntel.snippets.length > 0 && (
              <div className="cream-card rounded-2xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#e7bd64]">
                    <BadgeCheck className="h-4 w-4 text-[#4ade80]" />
                    <span>
                      Google Maps Reviews Used for {destination.name} City Bus, Auto &amp; Meal Rates
                    </span>
                  </div>
                  <span className="text-[11px] text-[#a9a29a]">
                    {budgetIntel.diningSummary}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {budgetIntel.snippets.slice(0, 4).map((snip, i) => (
                    <div
                      key={`${snip.placeName}-${i}`}
                      className="stone-panel rounded-xl p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#f5f4f7] truncate">
                          {snip.placeName}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span className="rounded-full bg-[#282420] border border-[#a56e36]/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#e7bd64]">
                            {snip.category}
                          </span>
                          {snip.extractedInrAmounts.length > 0 && (
                            <span className="rounded-full bg-[#12261a] px-2 py-0.5 text-[10px] font-semibold text-[#4ade80]">
                              {snip.extractedInrAmounts
                                .slice(0, 2)
                                .map((a) => `₹${a}`)
                                .join(', ')}
                            </span>
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#a9a29a] leading-relaxed">
                        “{snip.text}”
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-[#f5f4f7]/55">
                        <span>
                          {snip.authorName || 'Google Maps Reviewer'}
                          {snip.relativeTime ? ` · ${snip.relativeTime}` : ''}
                        </span>
                        {snip.googleMapsUri && (
                          <a
                            href={snip.googleMapsUri}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#e7bd64] hover:underline"
                          >
                            View on Maps
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <FinalTicketAndBillsSection
              fromCity={plannerDraft.fromCity}
              destination={destination}
              startDate={plannerDraft.startDate}
              endDate={plannerDraft.endDate}
              transport={selectedTransport}
              returnTransport={selectedReturnTransport}
              returnMode={returnTransportMode}
              hotel={selectedHotelScore?.hotel || null}
              selectedAttractions={selectedAttractions}
              activeItinerary={activeItinerary}
              localTransport={selectedLocalTransport}
              breakdown={budgetBreakdown}
              irctcPortalUrl={irctcPortalUrl}
              onToggleReturnTransport={(includeReturn) =>
                updatePlannerDraft({ includeReturnTransport: includeReturn })
              }
              onChangeReturnMode={(nextMode) =>
                updatePlannerDraft({
                  returnTransportMode: nextMode,
                  customItinerary: null,
                })
              }
              onJumpToTransportStep={() => goToStep(1)}
              onOpenFullModalCheckout={handleBookTrip}
            />
          </div>
        )}
      </div>
    </section>
  );
};
