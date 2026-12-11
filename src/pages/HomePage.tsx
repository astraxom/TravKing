import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Compass,
  Copy,
  History,
  MapPin,
  Quote,
  Sparkles,
  Star,
  Tag,
  Users,
} from 'lucide-react';
import { HeroSearchSection } from '../components/home/HeroSearchSection';
import { DestinationCard } from '../components/cards/DestinationCard';
import { HotelCard } from '../components/cards/HotelCard';
import { useTravking } from '../context/TravkingContext';
import { DESTINATIONS } from '../data/destinations';
import {
  CUSTOMER_TESTIMONIALS,
  TRAVEL_OFFERS,
  TRIP_CATEGORIES,
  VERIFIED_LOCAL_GUIDES,
} from '../data/transportAndExtras';
import { travelService } from '../services/travelService';
import { formatINR } from '../utils/geoAndFormat';

export const HomePage: React.FC = () => {
  const { recentlyViewedIds, plannerDraft, showToast } = useTravking();
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const recentlyViewedDestinations = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => DESTINATIONS.find((d) => d.id === id))
        .filter((d): d is (typeof DESTINATIONS)[number] => Boolean(d)),
    [recentlyViewedIds]
  );

  const filteredDestinations = useMemo(() => {
    if (regionFilter === 'All') return DESTINATIONS;
    return DESTINATIONS.filter((d) => d.region === regionFilter);
  }, [regionFilter]);

  const featuredHotelScores = useMemo(() => {
    const destId = plannerDraft.destinationId || 'mysore';
    const topFromActive = travelService.getRecommendedHotels(
      destId,
      plannerDraft.selectedAttractionIds
    );
    const otherHotels = travelService
      .getAllHotels()
      .filter((h) => h.destinationId !== destId)
      .slice(0, 2)
      .map((h) => {
        const scores = travelService.getRecommendedHotels(h.destinationId, []);
        return scores.find((s) => s.hotel.id === h.id)!;
      });
    return [...topFromActive.slice(0, 1), ...otherHotels].slice(0, 3);
  }, [plannerDraft.destinationId, plannerDraft.selectedAttractionIds]);

  const handleCopyOffer = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Copied sample code ${code} to clipboard!`);
    window.setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <main className="bg-[#f3e3d6]">
      {/* Band 1: Travking Lacquer-Red & Cream Scenic Hero */}
      <HeroSearchSection />

      {/* Band 2: Clean 4-Step Trip Studio Progression */}
      <section className="bg-[#f7f2e9] py-10 border-b border-[#b8924a]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
                How Travking Works · Your Journey, Your Rules
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2a1210] mt-0.5">
                Plan your complete trip step by step
              </h2>
            </div>
            <Link
              to="/trip-planner/step-1"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7a1c1a] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors self-start"
            >
              <span>Start Step 1: Pick From &amp; To</span>
              <ArrowRight className="h-4 w-4 text-[#e0b860]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/trip-planner/step-1"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#7a1c1a] hover:shadow-md transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#efe0cf] px-2.5 py-0.5 text-[11px] font-bold text-[#7a1c1a]">
                <span className="h-2 w-2 rounded-full bg-[#7a1c1a]" />
                <span>Step 01</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#2a1210] group-hover:text-[#7a1c1a]">
                From / To &amp; Train or Bus
              </h3>
              <p className="text-xs text-[#6e5a52] leading-relaxed">
                Pick your route and choose from live Indian Railways trains or
                buses.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-2"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#7a1c1a] hover:shadow-md transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fde8e6] px-2.5 py-0.5 text-[11px] font-bold text-[#c7483b]">
                <span className="h-2 w-2 rounded-full bg-[#c7483b]" />
                <span>Step 02</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#2a1210] group-hover:text-[#7a1c1a]">
                Pick Attractions (Free / Paid)
              </h3>
              <p className="text-xs text-[#6e5a52] leading-relaxed">
                Select spots with entry ticket fees shown clearly in brackets.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-3"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#7a1c1a] hover:shadow-md transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f5e7c9] px-2.5 py-0.5 text-[11px] font-bold text-[#8a651d]">
                <span className="h-2 w-2 rounded-full bg-[#b8924a]" />
                <span>Step 03</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#2a1210] group-hover:text-[#7a1c1a]">
                Central Hotel Suggestions
              </h3>
              <p className="text-xs text-[#6e5a52] leading-relaxed">
                Hotels ranked closest to your chosen attractions with exact km
                distances.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-4"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#7a1c1a] hover:shadow-md transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                <span>Step 04</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#2a1210] group-hover:text-[#7a1c1a]">
                Complete Trip Guide
              </h3>
              <p className="text-xs text-[#6e5a52] leading-relaxed">
                Simple day-wise schedule, nearby food &amp; local transit tips.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Band 3: Explore Destinations Gallery */}
      <section className="bg-[#f3e3d6] py-12 lg:py-16 border-b border-[#b8924a]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
          {recentlyViewedDestinations.length > 0 && (
            <div className="cream-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-[#7a1c1a]" />
                <span className="text-xs font-bold text-[#2a1210]">
                  Recently Viewed
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentlyViewedDestinations.slice(0, 4).map((dest) => (
                  <Link
                    key={dest.id}
                    to={`/destinations/${dest.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 px-2.5 py-1 text-xs font-medium text-[#2a1210] hover:border-[#7a1c1a] hover:text-[#7a1c1a]"
                  >
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="h-5 w-5 rounded-md object-cover"
                    />
                    <span>{dest.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
                Explore India
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2a1210]">
                Popular Destinations
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', 'South India', 'North India', 'West India', 'Himalayas'].map(
                (region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      regionFilter === region
                        ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                        : 'bg-[#f7f2e9] border border-[#b8924a]/35 text-[#6e5a52] hover:border-[#7a1c1a] hover:text-[#7a1c1a]'
                    }`}
                  >
                    {region}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Special Trip Categories + Featured Central Stays */}
      <section className="bg-[#f7f2e9] py-12 lg:py-16 border-b border-[#b8924a]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Categories */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
                  Curated Travel Styles
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2a1210]">
                  Solo, Family &amp; Devotional Trips
                </h2>
              </div>
              <Link
                to="/destinations"
                className="text-xs sm:text-sm font-semibold text-[#7a1c1a] hover:underline"
              >
                Browse All Destinations →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(['solo', 'family', 'devotional'] as const).map((catKey) => {
                const cat = TRIP_CATEGORIES[catKey];
                return (
                  <Link
                    key={cat.id}
                    to={`/trips/${cat.id}`}
                    className="group relative overflow-hidden rounded-2xl border border-[#b8924a]/35 bg-[#140b09] aspect-[16/10] flex flex-col justify-end p-5 text-[#f7f2e9]"
                  >
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#140b09]/90 via-[#7a1c1a]/25 to-transparent" />
                    <div className="relative space-y-1.5">
                      <span className="inline-block rounded-full bg-[#f7f2e9]/95 px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-[#7a1c1a]">
                        {cat.id}
                      </span>
                      <h3 className="font-display text-xl font-bold hero-text-shadow">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-[#f7f2e9]/90 line-clamp-1">
                        {cat.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Central Hotels Preview */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                  Proximity-Ranked Stays
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2a1210]">
                  Centrally Located Hotels
                </h2>
              </div>
              <Link
                to="/hotels"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#efe0cf] border border-[#b8924a]/45 px-4 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#e5d0b8]"
              >
                <span>Filter All Stays</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredHotelScores.map((score) => {
                const dest = DESTINATIONS.find(
                  (d) => d.id === score.hotel.destinationId
                );
                return (
                  <HotelCard
                    key={score.hotel.id}
                    hotel={score.hotel}
                    avgDistanceKm={score.avgDistanceKm}
                    nearestAttractionLabel={
                      score.nearestAttraction
                        ? `${score.nearestAttraction.name} (${score.nearestAttraction.distanceKm} km)`
                        : undefined
                    }
                    connectivityLabel={score.connectivityRating}
                    destinationName={dest?.name}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Offers, Guides, Reviews & Final CTA */}
      <section className="bg-[#f3e3d6] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Col 1: Offers */}
            <div className="cream-card rounded-2xl p-5 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a] flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-[#c7483b]" />
                <span>Travel Offers (Sample)</span>
              </div>
              <div className="space-y-2.5">
                {TRAVEL_OFFERS.map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#2a1210] truncate">
                        {offer.title}
                      </div>
                      <div className="text-[11px] font-bold text-[#c7483b] mt-0.5">
                        {offer.code}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyOffer(offer.code)}
                      className="rounded-lg bg-[#f7f2e9] border border-[#b8924a]/45 px-2.5 py-1.5 text-[11px] font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] cursor-pointer shrink-0"
                    >
                      {copiedCode === offer.code ? (
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 2: Verified Local Guides */}
            <div className="cream-card rounded-2xl p-5 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a] flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-[#15803D]" />
                <span>Verified Local Guides</span>
              </div>
              <div className="space-y-2.5">
                {VERIFIED_LOCAL_GUIDES.slice(0, 3).map((guide) => {
                  const dest = DESTINATIONS.find(
                    (d) => d.id === guide.destinationId
                  );
                  return (
                    <div
                      key={guide.id}
                      className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#2a1210] flex items-center gap-1">
                          <span className="truncate">{guide.name}</span>
                          <BadgeCheck className="h-3.5 w-3.5 text-[#c7483b] shrink-0" />
                        </div>
                        <div className="text-[11px] text-[#6e5a52] flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 text-[#a8823c] shrink-0" />
                          <span>
                            {dest?.name} · {guide.languages.slice(0, 2).join(', ')}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#7a1c1a] shrink-0">
                        {formatINR(guide.dailyRateINR)}/d
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Col 3: Traveller Reviews */}
            <div className="cream-card rounded-2xl p-5 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a] flex items-center gap-1.5">
                <Quote className="h-3.5 w-3.5 text-[#c7483b]" />
                <span>Traveller Reviews</span>
              </div>
              <div className="space-y-2.5">
                {CUSTOMER_TESTIMONIALS.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-3 space-y-1.5"
                  >
                    <p className="text-xs text-[#2a1210] line-clamp-2 leading-relaxed">
                      “{rev.quote}”
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#6e5a52]">
                      <span className="font-semibold text-[#2a1210]">
                        {rev.name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#15803D] font-semibold">
                        <Star className="h-3 w-3 fill-current" />
                        {rev.rating}.0 · Saved {rev.savedPercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Crisp Lacquer-Red CTA Banner */}
          <div className="rounded-2xl bg-[#7a1c1a] p-6 sm:p-8 text-[#f7f2e9] border border-[#e0b860]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-md">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e0b860]">
                <Sparkles className="h-3.5 w-3.5 text-[#e0b860]" />
                <span>Your Journey, Your Rules</span>
              </div>
              <h3 className="font-display text-2xl font-bold">
                Ready to plan your custom budget journey?
              </h3>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/trip-planner/step-1"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f7f2e9] px-5 py-3 text-xs sm:text-sm font-bold text-[#7a1c1a] hover:bg-[#e0b860] hover:text-[#140b09] transition-colors"
              >
                <Compass className="h-4 w-4" />
                <span>Launch Trip Studio</span>
              </Link>
              <Link
                to="/support"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e0b860]/45 bg-[#140b09]/25 px-4 py-3 text-xs sm:text-sm font-semibold text-[#f7f2e9] hover:bg-[#140b09]/45 transition-colors"
              >
                <Users className="h-4 w-4 text-[#e0b860]" />
                <span>Travel Support</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
