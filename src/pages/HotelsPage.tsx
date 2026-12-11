import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building2,
  Check,
  Columns,
  Filter,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { HotelCard } from '../components/cards/HotelCard';
import { PrototypeBanner } from '../components/common/DataSourceNotice';
import { useTravking } from '../context/TravkingContext';
import { DESTINATIONS } from '../data/destinations';
import { travelService } from '../services/travelService';
import { HotelFacility, PropertyType } from '../types/travel';
import { formatINR, getDaysBetween } from '../utils/geoAndFormat';

const ALL_FACILITIES: HotelFacility[] = [
  'Free Wi-Fi',
  'Breakfast Included',
  'Swimming Pool',
  'Parking',
  'Air Conditioning',
  'Spa & Wellness',
  'In-house Restaurant',
  'Station / Airport Shuttle',
];

const PROPERTY_TYPES: PropertyType[] = [
  'Hotel',
  'Resort',
  'Heritage Stay',
  'Homestay',
  'Boutique Hostel',
];

export const HotelsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { plannerDraft } = useTravking();

  const initialDest = searchParams.get('dest') || 'All';
  const checkIn = searchParams.get('checkIn') || plannerDraft.startDate;
  const checkOut = searchParams.get('checkOut') || plannerDraft.endDate;
  const nights = Math.max(1, getDaysBetween(checkIn, checkOut));

  const [destinationId, setDestinationId] = useState(initialDest);
  const [maxPrice, setMaxPrice] = useState(8500);
  const [minStars, setMinStars] = useState<number>(0);
  const [minGuestScore, setMinGuestScore] = useState<number>(0);
  const [selectedFacilities, setSelectedFacilities] = useState<HotelFacility[]>(
    []
  );
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<
    PropertyType[]
  >([]);
  const [sortBy, setSortBy] = useState<'proximity' | 'price_asc' | 'rating'>(
    'proximity'
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const toggleFacility = (fac: HotelFacility) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((x) => x !== fac) : [...prev, fac]
    );
  };

  const togglePropertyType = (pt: PropertyType) => {
    setSelectedPropertyTypes((prev) =>
      prev.includes(pt) ? prev.filter((x) => x !== pt) : [...prev, pt]
    );
  };

  const toggleCompare = (hotelId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(hotelId)) return prev.filter((x) => x !== hotelId);
      if (prev.length >= 3) return [...prev.slice(1), hotelId];
      return [...prev, hotelId];
    });
  };

  const scoredHotels = useMemo(() => {
    const destIds =
      destinationId === 'All'
        ? DESTINATIONS.map((d) => d.id)
        : [destinationId];

    const allScored = destIds.flatMap((dId) => {
      const activeAttrIds =
        dId === plannerDraft.destinationId
          ? plannerDraft.selectedAttractionIds
          : [];
      return travelService.getRecommendedHotels(dId, activeAttrIds);
    });

    const filtered = allScored.filter(({ hotel }) => {
      if (hotel.pricePerNightINR > maxPrice) return false;
      if (minStars > 0 && hotel.starRating < minStars) return false;
      if (minGuestScore > 0 && hotel.guestScore < minGuestScore) return false;
      if (
        selectedPropertyTypes.length > 0 &&
        !selectedPropertyTypes.includes(hotel.propertyType)
      ) {
        return false;
      }
      if (
        selectedFacilities.length > 0 &&
        !selectedFacilities.every((f) => hotel.facilities.includes(f))
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'price_asc') {
        return a.hotel.pricePerNightINR - b.hotel.pricePerNightINR;
      }
      if (sortBy === 'rating') {
        return b.hotel.guestScore - a.hotel.guestScore;
      }
      return a.avgDistanceKm - b.avgDistanceKm;
    });
  }, [
    destinationId,
    maxPrice,
    minStars,
    minGuestScore,
    selectedPropertyTypes,
    selectedFacilities,
    sortBy,
    plannerDraft.destinationId,
    plannerDraft.selectedAttractionIds,
  ]);

  const comparedHotels = useMemo(
    () =>
      scoredHotels.filter((item) => compareIds.includes(item.hotel.id)),
    [scoredHotels, compareIds]
  );

  const resetFilters = () => {
    setDestinationId('All');
    setMaxPrice(8500);
    setMinStars(0);
    setMinGuestScore(0);
    setSelectedFacilities([]);
    setSelectedPropertyTypes([]);
  };

  return (
    <main className="min-h-screen bg-[#f3e3d6] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
              <Building2 className="h-4 w-4 text-[#7a1c1a]" />
              <span>Centrally Located Stays · Proximity Scored</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#2a1210]">
              Explore Hotels &amp; Stays
            </h1>
            <p className="text-sm text-[#6e5a52]">
              Filter by budget, star rating, location, facilities, and property
              type — compare stays side by side.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#6e5a52]">
              Sort by:
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'proximity' | 'price_asc' | 'rating'
                )
              }
              className="stone-panel rounded-xl px-3 py-2 text-xs font-semibold text-[#2a1210]"
            >
              <option value="proximity">Closest to Attractions</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="rating">Guest Review Score</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Filter Sidebar */}
          <aside className="md:col-span-4 lg:col-span-3 rounded-2xl bg-[#f7f2e9] border border-[#b8924a]/40 p-5 space-y-5 md:sticky md:top-24 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#b8924a]/30">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#7a1c1a]">
                <Filter className="h-4 w-4 text-[#c7483b]" />
                <span>Filters</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#c7483b] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                Location / City
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="stone-panel w-full rounded-xl px-3 py-2 text-xs font-semibold text-[#2a1210]"
              >
                <option value="All">All 10 Destinations</option>
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.state})
                  </option>
                ))}
              </select>
            </div>

            {/* Budget Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[#6e5a52] mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#7a1c1a]" />
                  Max / night
                </span>
                <span className="text-[#7a1c1a] font-bold">{formatINR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={1400}
                max={8500}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#7a1c1a] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#6e5a52]">
                <span>₹1,400</span>
                <span>₹8,500+</span>
              </div>
            </div>

            {/* Hotel Rating */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#6e5a52]">
                Hotel Star Rating
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setMinStars(star)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                      minStars === star
                        ? 'border-[#7a1c1a] bg-[#7a1c1a] text-[#f7f2e9]'
                        : 'border-[#b8924a]/35 bg-[#fbf6ee] text-[#6e5a52] hover:border-[#7a1c1a]'
                    }`}
                  >
                    {star === 0 ? 'Any' : `${star}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            {/* Guest Score */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#6e5a52]">
                Guest Review Score
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 4.3, 4.6, 4.8].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setMinGuestScore(score)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border cursor-pointer ${
                      minGuestScore === score
                        ? 'border-[#7a1c1a] bg-[#7a1c1a] text-[#f7f2e9]'
                        : 'border-[#b8924a]/35 bg-[#fbf6ee] text-[#6e5a52] hover:border-[#7a1c1a]'
                    }`}
                  >
                    {score === 0 ? 'All' : `${score}+`}
                  </button>
                ))}
              </div>
            </div>

            {/* Property Type */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#6e5a52]">
                Property Type
              </div>
              <div className="space-y-1.5">
                {PROPERTY_TYPES.map((pt) => (
                  <label
                    key={pt}
                    className="flex items-center gap-2 text-xs text-[#2a1210] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPropertyTypes.includes(pt)}
                      onChange={() => togglePropertyType(pt)}
                      className="accent-[#7a1c1a]"
                    />
                    <span>{pt}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Facilities */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#6e5a52]">
                Facilities
              </div>
              <div className="space-y-1.5">
                {ALL_FACILITIES.map((fac) => (
                  <label
                    key={fac}
                    className="flex items-center gap-2 text-xs text-[#2a1210] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFacilities.includes(fac)}
                      onChange={() => toggleFacility(fac)}
                      className="accent-[#7a1c1a]"
                    />
                    <span>{fac}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Hotel Grid */}
          <div className="md:col-span-8 lg:col-span-9 space-y-6">
            {/* Compare Drawer */}
            {comparedHotels.length > 0 && (
              <div className="rounded-2xl border border-[#b8924a]/45 bg-[#f7f2e9] p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#7a1c1a]">
                    <Columns className="h-4 w-4 text-[#c7483b]" />
                    <span>
                      Comparing {comparedHotels.length} Stays (Max 3)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="text-xs text-[#6e5a52] hover:text-rose-700 cursor-pointer"
                  >
                    Clear Compare
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#b8924a]/30 text-[#6e5a52]">
                        <th className="py-2 pr-3">Property</th>
                        <th className="py-2 px-3">Rate / Night</th>
                        <th className="py-2 px-3">Avg Attraction Dist.</th>
                        <th className="py-2 px-3">Score</th>
                        <th className="py-2 pl-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparedHotels.map((c) => (
                        <tr key={c.hotel.id} className="border-b border-[#b8924a]/20">
                          <td className="py-2 pr-3 font-bold text-[#2a1210]">
                            {c.hotel.name}
                          </td>
                          <td className="py-2 px-3 font-semibold">
                            {formatINR(c.hotel.pricePerNightINR)}
                          </td>
                          <td className="py-2 px-3 text-[#15803D] font-semibold">
                            {c.avgDistanceKm} km
                          </td>
                          <td className="py-2 px-3">{c.hotel.guestScore}/5</td>
                          <td className="py-2 pl-3">
                            <button
                              type="button"
                              onClick={() => toggleCompare(c.hotel.id)}
                              className="text-[#6e5a52] hover:text-rose-700 cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-[#6e5a52]">
              <span>
                Showing <strong>{scoredHotels.length}</strong> properties (
                {nights} night{nights > 1 ? 's' : ''} window)
              </span>
              <span>Click “Compare” on cards to compare side-by-side</span>
            </div>

            {scoredHotels.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#b8924a]/45 bg-[#f7f2e9] p-12 text-center space-y-3">
                <h2 className="font-display text-lg font-bold text-[#2a1210]">
                  No hotels match your current filter selection
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl bg-[#7a1c1a] px-5 py-2.5 text-xs font-semibold text-[#f7f2e9] cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scoredHotels.map((item) => {
                  const dest = DESTINATIONS.find(
                    (d) => d.id === item.hotel.destinationId
                  );
                  const isComparing = compareIds.includes(item.hotel.id);
                  return (
                    <div key={item.hotel.id} className="space-y-1.5">
                      <HotelCard
                        hotel={item.hotel}
                        avgDistanceKm={item.avgDistanceKm}
                        nearestAttractionLabel={
                          item.nearestAttraction
                            ? `${item.nearestAttraction.name} (${item.nearestAttraction.distanceKm} km)`
                            : undefined
                        }
                        connectivityLabel={item.connectivityRating}
                        destinationName={dest?.name}
                        nights={nights}
                      />
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.hotel.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          isComparing
                            ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                            : 'bg-[#f7f2e9] border border-[#b8924a]/40 text-[#6e5a52] hover:border-[#7a1c1a] hover:text-[#7a1c1a]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        <span>
                          {isComparing ? 'Added to Compare' : 'Compare Stay'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <PrototypeBanner />
          </div>
        </div>
      </div>
    </main>
  );
};
