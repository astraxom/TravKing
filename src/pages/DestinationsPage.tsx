import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { DestinationCard } from '../components/cards/DestinationCard';
import { PrototypeBanner } from '../components/common/DataSourceNotice';
import { DESTINATIONS } from '../data/destinations';
import { TripCategoryId } from '../types/travel';

export const DestinationsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');
  const [category, setCategory] = useState<'all' | TripCategoryId>('all');
  const [maxDailyBudget, setMaxDailyBudget] = useState(4000);

  const filtered = useMemo(() => {
    return DESTINATIONS.filter((dest) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        dest.name.toLowerCase().includes(q) ||
        dest.state.toLowerCase().includes(q) ||
        dest.tags.some((t) => t.toLowerCase().includes(q));
      const matchesRegion = region === 'All' || dest.region === region;
      const matchesCategory =
        category === 'all' || dest.tripCategories.includes(category);
      const matchesBudget = dest.startingBudgetPerDayINR <= maxDailyBudget;
      return matchesQuery && matchesRegion && matchesCategory && matchesBudget;
    });
  }, [query, region, category, maxDailyBudget]);

  return (
    <main className="min-h-screen bg-[#f3e3d6] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
            Discover India with Travking
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2a1210]">
            Explore Destinations
          </h1>
          <p className="text-sm sm:text-base text-[#6e5a52] max-w-2xl">
            Browse curated cities, hill stations, beaches, and spiritual hubs —
            open any destination to view attractions, central stays, and bus or
            train connections.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="cream-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
              Search Destination
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-[#a8823c] absolute left-3 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mysore, Beaches, Hills..."
                className="stone-panel w-full rounded-xl pl-9 pr-3 py-2 text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
              Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
            >
              <option value="All">All Regions</option>
              <option value="South India">South India</option>
              <option value="North India">North India</option>
              <option value="West India">West India</option>
              <option value="Himalayas">Himalayas</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
              Trip Style
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as 'all' | TripCategoryId)
              }
              className="stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
            >
              <option value="all">All Trip Styles</option>
              <option value="solo">Solo Trips</option>
              <option value="family">Family Trips</option>
              <option value="devotional">Devotional Trips</option>
            </select>
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-[#6e5a52] mb-1">
              <span className="inline-flex items-center gap-1">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#7a1c1a]" />
                Max Daily
              </span>
              <span className="text-[#7a1c1a] font-bold">
                ₹{maxDailyBudget}/day
              </span>
            </label>
            <input
              type="range"
              min={1700}
              max={4000}
              step={100}
              value={maxDailyBudget}
              onChange={(e) => setMaxDailyBudget(Number(e.target.value))}
              className="w-full accent-[#7a1c1a] cursor-pointer"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="cream-card rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#2a1210]">
              No destinations match your filters
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegion('All');
                setCategory('all');
                setMaxDailyBudget(4000);
              }}
              className="rounded-xl bg-[#7a1c1a] px-4 py-2 text-xs font-semibold text-[#f7f2e9] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}

        <PrototypeBanner />
      </div>
    </main>
  );
};
