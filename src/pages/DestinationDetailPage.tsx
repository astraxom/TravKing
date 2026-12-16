import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Bus,
  Calendar,
  Check,
  Clock,
  Compass,
  Heart,
  MapPin,
  Sparkles,
  TrainFront,
  Utensils,
} from 'lucide-react';
import { HotelCard } from '../components/cards/HotelCard';
import { DataSourceBadge, PrototypeBanner } from '../components/common/DataSourceNotice';
import { useTravking } from '../context/TravkingContext';
import { travelService } from '../services/travelService';
import { formatINR } from '../utils/geoAndFormat';

export const DestinationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    recordDestinationView,
    startPlannerForDestination,
    isWishlisted,
    toggleWishlist,
    plannerDraft,
  } = useTravking();

  const destination = useMemo(
    () => (slug ? travelService.getDestinationBySlug(slug) : undefined),
    [slug]
  );

  const attractions = useMemo(
    () =>
      destination
        ? travelService.getAttractionsByDestination(destination.id)
        : [],
    [destination]
  );

  const [pickedAttractions, setPickedAttractions] = useState<string[]>([]);

  useEffect(() => {
    if (destination) {
      recordDestinationView(destination.id);
      setPickedAttractions(attractions.slice(0, 3).map((a) => a.id));
    }
  }, [destination, attractions, recordDestinationView]);

  const recommendedHotels = useMemo(
    () =>
      destination
        ? travelService.getRecommendedHotels(destination.id, pickedAttractions)
        : [],
    [destination, pickedAttractions]
  );

  const restaurants = useMemo(
    () =>
      destination
        ? travelService.getRecommendedRestaurants(
            destination.id,
            pickedAttractions
          )
        : [],
    [destination, pickedAttractions]
  );

  const localTransports = useMemo(
    () =>
      destination
        ? travelService.getLocalTransportByDestination(destination.id)
        : [],
    [destination]
  );

  const guides = useMemo(
    () =>
      destination ? travelService.getGuidesByDestination(destination.id) : [],
    [destination]
  );

  const busAndTrainRoutes = useMemo(
    () =>
      destination
        ? travelService.getBusAndTrainRoutes(
            plannerDraft.fromCity,
            destination.id
          )
        : [],
    [destination, plannerDraft.fromCity]
  );

  if (!destination) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#f5f4f7]">
          Destination Not Found
        </h1>
        <p className="text-sm text-[#a9a29a]">
          We couldn’t find a destination matching “{slug}”.
        </p>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] px-5 py-2.5 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Browse All Destinations</span>
        </Link>
      </main>
    );
  }

  const saved = isWishlisted(destination.id);

  const toggleAttr = (id: string) => {
    setPickedAttractions((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleLaunchCustomPlan = (mode: 'bus' | 'train') => {
    startPlannerForDestination(destination.id, {
      preferredMode: mode,
      attractionIds:
        pickedAttractions.length > 0
          ? pickedAttractions
          : attractions.slice(0, 2).map((a) => a.id),
    });
    navigate('/trip-planner/step-1');
  };

  return (
    <main className="min-h-screen bg-[#0e0904] pb-16">
      {/* Hero Banner */}
      <section className="relative bg-[#0e0904] text-[#f5f4f7] overflow-hidden border-b border-[#a56e36]/25">
        <img
          src={destination.image}
          alt={destination.name}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0904]/85 via-[#0e0904]/50 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/destinations"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#f5f4f7] hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Destinations</span>
            </Link>
            <button
              type="button"
              onClick={() =>
                toggleWishlist({
                  kind: 'destination',
                  refId: destination.id,
                  title: destination.name,
                  subtitle: destination.state,
                  image: destination.image,
                  priceLabel: `From ${formatINR(destination.startingBudgetPerDayINR)}/day`,
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold backdrop-blur-md cursor-pointer ${
                saved
                  ? 'bg-[#282420] border border-[#e7bd64]/60 text-[#f7e6c4]'
                  : 'bg-white/20 text-[#f5f4f7] hover:bg-white/30'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved to Wishlist' : 'Save Destination'}</span>
            </button>
          </div>

          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f7e6c4]">
              <MapPin className="h-4 w-4" />
              <span>
                {destination.state} • {destination.region}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold">
              {destination.name}
            </h1>
            <p className="text-sm sm:text-lg text-[#f5f4f7]/90 leading-relaxed">
              {destination.overview}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-4xl">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-[#f7e6c4]/25 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#f7e6c4] font-bold">
                Best Season
              </div>
              <div className="text-xs sm:text-sm font-semibold mt-0.5">
                {destination.bestTimeToVisit}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-[#f7e6c4]/25 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#f7e6c4] font-bold">
                Ideal Trip
              </div>
              <div className="text-xs sm:text-sm font-semibold mt-0.5">
                {destination.idealDurationDays} Days Customizable
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-[#f7e6c4]/25 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#f7e6c4] font-bold">
                Est. Budget
              </div>
              <div className="text-xs sm:text-sm font-semibold mt-0.5">
                From {formatINR(destination.startingBudgetPerDayINR)} / day
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-[#f7e6c4]/25 p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#f7e6c4] font-bold">
                Transit Hub
              </div>
              <div className="text-xs font-semibold mt-0.5 line-clamp-2">
                {destination.hubStationOrStand}
              </div>
            </div>
          </div>

          {/* 1-Click Custom Trip Launchers */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleLaunchCustomPlan('train')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] border border-[#f7e6c4]/45 px-5 py-3 text-xs sm:text-sm font-bold text-[#0e0904] shadow-md hover:bg-[#f7e6c4] cursor-pointer"
            >
              <TrainFront className="h-4 w-4 text-[#0e0904]" />
              <span>Build {destination.name} Trip via Train</span>
            </button>
            <button
              type="button"
              onClick={() => handleLaunchCustomPlan('bus')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#151210] px-5 py-3 text-xs sm:text-sm font-bold text-[#e7bd64] shadow-md hover:bg-[#282420] cursor-pointer"
            >
              <Bus className="h-4 w-4 text-[#e7bd64]" />
              <span>Build {destination.name} Trip via Bus</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Attractions Selection */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
                Step 1 Preview • Select Your Spots
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#f5f4f7]">
                Top Tourist Attractions in {destination.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#a9a29a]">
                Toggle attractions below — our hotel and dining recommendations
                immediately recalculate central distances!
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLaunchCustomPlan(plannerDraft.preferredTransportMode)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2.5 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer self-start"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0e0904]" />
              <span>Plan With Selected ({pickedAttractions.length})</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {attractions.map((attr) => {
              const selected = pickedAttractions.includes(attr.id);
              return (
                <button
                  key={attr.id}
                  type="button"
                  onClick={() => toggleAttr(attr.id)}
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between ${
                    selected
                      ? 'border-[#e7bd64] bg-[#282420] ring-2 ring-[#e7bd64]/20 shadow-xs'
                      : 'border-[#a56e36]/35 bg-[#151210] hover:border-[#e7bd64]/60'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#1d1712] border border-[#a56e36]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#e7bd64]">
                        {attr.category}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          selected
                            ? 'bg-[#282420] text-[#f7e6c4] border-[#e7bd64]'
                            : 'border-[#a56e36]/45 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#f5f4f7]">
                      {attr.name}{' '}
                      <span
                        className={`text-xs font-semibold ${
                          attr.entryFeeINR === 0
                            ? 'text-[#4ade80]'
                            : 'text-[#e7bd64]'
                        }`}
                      >
                        {attr.entryFeeINR === 0
                          ? '(Free)'
                          : `(Paid — ${formatINR(attr.entryFeeINR)})`}
                      </span>
                    </h3>
                    <p className="text-xs text-[#a9a29a] line-clamp-3">
                      {attr.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#a56e36]/25 text-[11px] text-[#a9a29a]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[#e7bd64]" />
                      {attr.estimatedHours}h • {attr.bestTimeOfDay}
                    </span>
                    <span className="font-semibold text-[#f5f4f7]">
                      {attr.entryFeeINR === 0 ? 'Free' : formatINR(attr.entryFeeINR)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Centrally Located Hotels */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4ade80]">
                Ranked by Proximity to Your Selected Attractions
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#f5f4f7]">
                Recommended Central Hotels in {destination.name}
              </h2>
            </div>
            <Link
              to={`/hotels?dest=${destination.id}`}
              className="text-xs sm:text-sm font-bold text-[#e7bd64] hover:underline"
            >
              Filter Hotels →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedHotels.map((item) => (
              <HotelCard
                key={item.hotel.id}
                hotel={item.hotel}
                avgDistanceKm={item.avgDistanceKm}
                nearestAttractionLabel={
                  item.nearestAttraction
                    ? `${item.nearestAttraction.name} (${item.nearestAttraction.distanceKm} km)`
                    : undefined
                }
                connectivityLabel={item.connectivityRating}
                destinationName={destination.name}
              />
            ))}
          </div>
        </section>

        {/* Restaurants + Local Transit + Routes */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="h-5 w-5 text-[#e7bd64]" />
                <h2 className="font-display text-xl font-bold text-[#f5f4f7]">
                  Nearby Restaurants
                </h2>
              </div>
              <DataSourceBadge label="Sample Picks" compact />
            </div>
            <div className="space-y-3">
              {restaurants.map((r) => (
                <div
                  key={r.restaurant.id}
                  className="rounded-2xl border border-[#a56e36]/35 bg-[#1d1712] p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#f5f4f7]">
                        {r.restaurant.name}
                      </h3>
                      <p className="text-xs text-[#a9a29a]">
                        {r.restaurant.cuisine} • {r.restaurant.neighbourhood}
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#12261a] border border-[#4ade80]/20 px-2 py-0.5 text-[11px] font-bold text-[#4ade80]">
                      {r.nearestDistanceKm} km to {r.nearestAttractionName}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between text-xs text-[#a9a29a] pt-1">
                    <span>
                      Signature: <strong>{r.restaurant.signatureDish}</strong>
                    </span>
                    <span>Avg {formatINR(r.restaurant.avgCostForTwoINR)} for 2</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="h-5 w-5 text-[#e7bd64]" />
                <h2 className="font-display text-xl font-bold text-[#f5f4f7]">
                  Local Transit &amp; Bus/Train Connections
                </h2>
              </div>
              {localTransports.map((lt) => (
                <div
                  key={lt.id}
                  className="rounded-2xl border border-[#a56e36]/35 bg-[#1d1712] p-4 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#f5f4f7]">
                      {lt.mode}
                    </span>
                    <span className="text-xs font-bold text-[#e7bd64]">
                      ~{formatINR(lt.estimatedDailyCostINR)}/day
                    </span>
                  </div>
                  <p className="text-xs text-[#a9a29a]">{lt.description}</p>
                </div>
              ))}

              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#a9a29a]">
                  Sample Bus &amp; Train Routes from {plannerDraft.fromCity}
                </div>
                {busAndTrainRoutes.slice(0, 4).map((rt) => (
                  <div
                    key={rt.id}
                    className="flex items-center justify-between rounded-xl border border-[#a56e36]/35 bg-[#1d1712] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold uppercase text-[#e7bd64] mr-1.5">
                        [{rt.mode}]
                      </span>
                      <span className="font-semibold text-[#f5f4f7]">
                        {rt.operatorName}
                      </span>
                      <span className="text-[#a9a29a] block">
                        {rt.departureTime} → {rt.arrivalTime} ({rt.durationLabel})
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#f5f4f7]">
                        {formatINR(rt.fareINR)}
                      </div>
                      <Link
                        to={`/${rt.mode === 'bus' ? 'buses' : 'trains'}?from=${encodeURIComponent(
                          plannerDraft.fromCity
                        )}&to=${destination.id}`}
                        className="text-[11px] font-semibold text-[#e7bd64] hover:underline"
                      >
                        Compare →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {guides.length > 0 && (
              <div className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-[#e7bd64]" />
                  <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                    Verified Local Guide in {destination.name}
                  </h2>
                </div>
                {guides.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl bg-[#1d1712] border border-[#a56e36]/35 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="inline-flex items-center gap-1 font-display text-sm font-bold text-[#f5f4f7]">
                        <span>{g.name}</span>
                        <BadgeCheck className="h-4 w-4 text-[#e7bd64]" />
                      </div>
                      <p className="text-xs text-[#a9a29a]">{g.specialty}</p>
                    </div>
                    <span className="text-xs font-bold text-[#e7bd64] shrink-0">
                      {formatINR(g.dailyRateINR)}/day
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <PrototypeBanner />
      </div>
    </main>
  );
};
