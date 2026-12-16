import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
} from 'lucide-react';
import { DestinationCard } from '../components/cards/DestinationCard';
import { PrototypeBanner } from '../components/common/DataSourceNotice';
import { useTravking } from '../context/TravkingContext';
import { ATTRACTIONS, DESTINATIONS } from '../data/destinations';
import { TRIP_CATEGORIES } from '../data/transportAndExtras';
import { TripCategoryId } from '../types/travel';

export const TripCategoryPage: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  const { startPlannerForDestination, showToast } = useTravking();

  const catKey: TripCategoryId =
    category === 'solo' || category === 'family' || category === 'devotional'
      ? category
      : 'solo';

  const meta = TRIP_CATEGORIES[catKey];
  const recommendedDestinations = meta.recommendedDestinationIds
    .map((id) => DESTINATIONS.find((d) => d.id === id))
    .filter((d): d is (typeof DESTINATIONS)[number] => Boolean(d));

  const curatedAttractions = ATTRACTIONS.filter((a) =>
    a.recommendedFor.includes(catKey)
  ).slice(0, 6);

  const handleQuickCustomize = (destId: string) => {
    const attrIds = ATTRACTIONS.filter(
      (a) => a.destinationId === destId && a.recommendedFor.includes(catKey)
    )
      .slice(0, 3)
      .map((a) => a.id);

    startPlannerForDestination(destId, {
      preferredMode: catKey === 'family' ? 'train' : 'bus',
      attractionIds: attrIds,
    });
    showToast(`Loaded ${meta.title} template into Build Your Own Trip!`);
    navigate('/trip-planner');
  };

  return (
    <main className="min-h-screen bg-[#0e0904] pb-16">
      {/* Hero Banner */}
      <section className="relative bg-[#0e0904] text-[#f5f4f7] overflow-hidden border-b border-[#a56e36]/25">
        <img
          src={meta.image}
          alt={meta.title}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0904]/85 via-[#0e0904]/50 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#f5f4f7] hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
            <div className="flex gap-2">
              {(['solo', 'family', 'devotional'] as const).map((key) => (
                <Link
                  key={key}
                  to={`/trips/${key}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition-colors ${
                    key === catKey
                      ? 'bg-[#282420] text-[#f7e6c4] border border-[#e7bd64]/55'
                      : 'bg-white/15 text-[#f5f4f7] hover:bg-white/25'
                  }`}
                >
                  {key} Trips
                </Link>
              ))}
            </div>
          </div>

          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-[#f7e6c4]/35 px-3 py-1 text-xs font-bold text-[#f7e6c4] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curated Category • Your Journey, Your Rules</span>
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold">
              {meta.title}
            </h1>
            <p className="text-base sm:text-lg text-[#f7e6c4] font-medium">
              {meta.tagline}
            </p>
            <p className="text-sm sm:text-base text-[#f5f4f7]/90 leading-relaxed">
              {meta.description}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {meta.highlights.map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-5 flex items-start gap-3 shadow-2xs"
            >
              <CheckCircle2 className="h-5 w-5 text-[#4ade80] shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-[#f5f4f7]">{item}</p>
            </div>
          ))}
        </section>

        {/* Top Destinations for this Category */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#f5f4f7]">
                Best Destinations for {meta.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#a9a29a]">
                {meta.samplePlanNote}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedDestinations.map((dest) => (
              <div key={dest.id} className="space-y-2">
                <DestinationCard destination={dest} />
                <button
                  type="button"
                  onClick={() => handleQuickCustomize(dest.id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#282420] border border-[#a56e36]/45 py-2.5 text-xs font-bold text-[#e7bd64] hover:bg-[#e7bd64] hover:text-[#0e0904] transition-colors cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Customize {dest.name} {meta.title.slice(0, -1)}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Curated Experiences */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#f5f4f7]">
            Recommended Spots &amp; Experiences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {curatedAttractions.map((attr) => {
              const dest = DESTINATIONS.find(
                (d) => d.id === attr.destinationId
              );
              return (
                <div
                  key={attr.id}
                  className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-5 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#e7bd64]">
                      {dest?.name} • {attr.category}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#f5f4f7] mt-0.5">
                      {attr.name}
                    </h3>
                    <p className="text-xs text-[#a9a29a] mt-1">
                      {attr.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickCustomize(attr.destinationId)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#e7bd64] hover:underline cursor-pointer self-start"
                  >
                    <span>Include in Custom Plan</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <PrototypeBanner />
      </div>
    </main>
  );
};
