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
import { useTravking } from '../context/TravkingContext';
import { DESTINATIONS } from '../data/destinations';
import {
  CUSTOMER_TESTIMONIALS,
  TRAVEL_OFFERS,
  TRIP_CATEGORIES,
  VERIFIED_LOCAL_GUIDES,
} from '../data/transportAndExtras';
import { formatINR } from '../utils/geoAndFormat';

export const HomePage: React.FC = () => {
  const { recentlyViewedIds, showToast } = useTravking();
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

  const handleCopyOffer = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Copied sample code ${code} to clipboard!`);
    window.setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <main className="bg-[#0e0904]">
      {/* Band 1: Energy Fibres Obsidian & Glowing Gold Hero */}
      <HeroSearchSection />

      {/* Band 2: Clean 4-Step Trip Studio Progression */}
      <section className="bg-[#151210] py-10 border-b border-[#a56e36]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#e7bd64]">
                <span className="h-3 w-3 rounded-full border-2 border-[#e7bd64]" />
                <span>How Travking Works · Your Journey, Your Rules</span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7] mt-1">
                Plan your complete trip step by step
              </h2>
            </div>
            <Link
              to="/trip-planner/step-1"
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#f4d898] to-[#c8913f] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0e0904] hover:brightness-105 transition-all self-start shadow-[0_0_18px_rgba(231,189,100,0.2)]"
            >
              <span>Start Step 1: Pick From &amp; To</span>
              <ArrowRight className="h-4 w-4 text-[#0e0904]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/trip-planner/step-1"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#e7bd64] hover:shadow-[0_0_24px_rgba(231,189,100,0.12)] transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#282420] border border-[#a56e36]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#f7e6c4]">
                <span className="h-2 w-2 rounded-full bg-[#e7bd64]" />
                <span>Step 01</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#f5f4f7] group-hover:text-[#e7bd64]">
                From / To &amp; Train or Bus
              </h3>
              <p className="text-xs text-[#f5f4f7]/62 leading-relaxed">
                Pick your route and choose from live Indian Railways trains or
                buses.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-2"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#e7bd64] hover:shadow-[0_0_24px_rgba(231,189,100,0.12)] transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#282420] border border-[#a56e36]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#e7bd64]">
                <span className="h-2 w-2 rounded-full bg-[#c8913f]" />
                <span>Step 02</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#f5f4f7] group-hover:text-[#e7bd64]">
                Pick Attractions (Free / Paid)
              </h3>
              <p className="text-xs text-[#f5f4f7]/62 leading-relaxed">
                Select spots with entry ticket fees shown clearly in brackets.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-3"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#e7bd64] hover:shadow-[0_0_24px_rgba(231,189,100,0.12)] transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#282420] border border-[#e7bd64]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#f7e6c4]">
                <span className="h-2 w-2 rounded-full bg-[#f7e6c4]" />
                <span>Step 03</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#f5f4f7] group-hover:text-[#e7bd64]">
                Central Hotel Suggestions
              </h3>
              <p className="text-xs text-[#f5f4f7]/62 leading-relaxed">
                Hotels ranked closest to your chosen attractions with exact km
                distances.
              </p>
            </Link>

            <Link
              to="/trip-planner/step-4"
              className="stone-panel group rounded-2xl p-5 space-y-2 hover:border-[#e7bd64] hover:shadow-[0_0_24px_rgba(231,189,100,0.12)] transition-all"
            >
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#132619] border border-[#22c55e]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#4ade80]">
                <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
                <span>Step 04</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#f5f4f7] group-hover:text-[#e7bd64]">
                Complete Trip Guide
              </h3>
              <p className="text-xs text-[#f5f4f7]/62 leading-relaxed">
                Simple day-wise schedule, nearby food &amp; local transit tips.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Band 3: Explore Destinations Gallery */}
      <section className="bg-[#0e0904] py-12 lg:py-16 border-b border-[#a56e36]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
          {recentlyViewedDestinations.length > 0 && (
            <div className="cream-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-[#e7bd64]" />
                <span className="text-xs font-bold text-[#f5f4f7]">
                  Recently Viewed
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentlyViewedDestinations.slice(0, 4).map((dest) => (
                  <Link
                    key={dest.id}
                    to={`/destinations/${dest.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1d1712] border border-[#a56e36]/40 px-2.5 py-1 text-xs font-medium text-[#f5f4f7] hover:border-[#e7bd64] hover:text-[#f7e6c4]"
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
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e7bd64]">
                Explore India
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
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
                        ? 'bg-[#e7bd64] text-[#0e0904] font-bold'
                        : 'bg-[#151210] border border-[#a56e36]/40 text-[#f5f4f7]/70 hover:border-[#e7bd64] hover:text-[#f7e6c4]'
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
      <section className="bg-[#151210] py-12 lg:py-16 border-b border-[#a56e36]/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Categories */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e7bd64]">
                  Curated Travel Styles
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f4f7]">
                  Solo, Family &amp; Devotional Trips
                </h2>
              </div>
              <Link
                to="/destinations"
                className="text-xs sm:text-sm font-semibold text-[#e7bd64] hover:text-[#f7e6c4] hover:underline"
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
                    className="group relative overflow-hidden rounded-2xl border border-[#a56e36]/45 bg-[#0e0904] aspect-[16/10] flex flex-col justify-end p-5 text-[#f5f4f7]"
                  >
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e0904]/95 via-[#0e0904]/45 to-transparent" />
                    <div className="relative space-y-1.5">
                      <span className="inline-block rounded-full bg-[#282420]/90 border border-[#e7bd64]/45 px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-[#e7bd64]">
                        {cat.id}
                      </span>
                      <h3 className="font-display text-xl font-bold hero-text-shadow">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-[#f5f4f7]/75 line-clamp-1">
                        {cat.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Offers, Guides, Reviews & Final CTA */}
      <section className="bg-[#0e0904] py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Col 1: Offers */}
            <div className="cream-card rounded-2xl p-5 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#e7bd64] flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-[#e7bd64]" />
                <span>Travel Offers (Sample)</span>
              </div>
              <div className="space-y-2.5">
                {TRAVEL_OFFERS.map((offer) => (
                  <div
                    key={offer.id}
                    className="rounded-xl bg-[#1d1712] border border-[#a56e36]/35 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#f5f4f7] truncate">
                        {offer.title}
                      </div>
                      <div className="text-[11px] font-bold text-[#e7bd64] mt-0.5">
                        {offer.code}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyOffer(offer.code)}
                      className="rounded-lg bg-[#282420] border border-[#a56e36]/45 px-2.5 py-1.5 text-[11px] font-semibold text-[#f7e6c4] hover:border-[#e7bd64] cursor-pointer shrink-0"
                    >
                      {copiedCode === offer.code ? (
                        <Check className="h-3.5 w-3.5 text-[#4ade80]" />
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
              <div className="text-xs font-bold uppercase tracking-wider text-[#e7bd64] flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-[#4ade80]" />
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
                      className="rounded-xl bg-[#1d1712] border border-[#a56e36]/35 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#f5f4f7] flex items-center gap-1">
                          <span className="truncate">{guide.name}</span>
                          <BadgeCheck className="h-3.5 w-3.5 text-[#e7bd64] shrink-0" />
                        </div>
                        <div className="text-[11px] text-[#f5f4f7]/62 flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 text-[#a56e36] shrink-0" />
                          <span>
                            {dest?.name} · {guide.languages.slice(0, 2).join(', ')}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#f7e6c4] shrink-0">
                        {formatINR(guide.dailyRateINR)}/d
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Col 3: Traveller Reviews */}
            <div className="cream-card rounded-2xl p-5 space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#e7bd64] flex items-center gap-1.5">
                <Quote className="h-3.5 w-3.5 text-[#e7bd64]" />
                <span>Traveller Reviews</span>
              </div>
              <div className="space-y-2.5">
                {CUSTOMER_TESTIMONIALS.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl bg-[#1d1712] border border-[#a56e36]/35 p-3 space-y-1.5"
                  >
                    <p className="text-xs text-[#f5f4f7]/90 line-clamp-2 leading-relaxed">
                      “{rev.quote}”
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#f5f4f7]/62">
                      <span className="font-semibold text-[#f5f4f7]">
                        {rev.name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#4ade80] font-semibold">
                        <Star className="h-3 w-3 fill-current" />
                        {rev.rating}.0 · Saved {rev.savedPercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Energy Fibres Obsidian-Gold CTA Card */}
          <div className="relative overflow-hidden rounded-2xl bg-[#151210] p-6 sm:p-8 text-[#f5f4f7] border border-[#e7bd64]/45 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_14px_40px_rgba(0,0,0,0.6)]">
            <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(231,189,100,0.18)_0%,transparent_70%)]" />
            <div className="relative space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e7bd64]">
                <Sparkles className="h-3.5 w-3.5 text-[#f7e6c4]" />
                <span>Your Journey, Your Rules</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#f5f4f7]">
                Ready to plan your custom budget journey?
              </h3>
            </div>
            <div className="relative flex flex-wrap gap-3 shrink-0">
              <Link
                to="/trip-planner/step-1"
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#f4d898] to-[#c8913f] px-5 py-3 text-xs sm:text-sm font-bold text-[#0e0904] hover:brightness-105 transition-all"
              >
                <Compass className="h-4 w-4 text-[#0e0904]" />
                <span>Launch Trip Studio</span>
              </Link>
              <Link
                to="/support"
                className="inline-flex items-center gap-2 rounded-xl border border-[#a56e36]/55 bg-[#282420]/90 px-4 py-3 text-xs sm:text-sm font-semibold text-[#f5f4f7] hover:border-[#e7bd64] hover:text-[#f7e6c4] transition-colors"
              >
                <Users className="h-4 w-4 text-[#e7bd64]" />
                <span>Travel Support</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
