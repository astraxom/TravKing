import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Bus,
  Car,
  CloudSun,
  Compass,
  Mountain,
  Plane,
  Search,
  Sparkles,
  Star,
  TrainFront,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { DESTINATIONS } from '../../data/destinations';
import { useTravking } from '../../context/TravkingContext';
import {
  CitySelectionPayload,
  GoogleCityAutocompleteInput,
} from '../common/GoogleCityAutocompleteInput';
import {
  matchCuratedDestination,
  resolveCitySelectionToDestination,
} from '../../services/googlePlacesApi';
import { fetchLiveWeather, LiveWeatherDay } from '../../services/liveTravelApis';
import { Destination, SearchTab } from '../../types/travel';
import { formatINR, getDefaultDates } from '../../utils/geoAndFormat';

type UnifiedTab = 'trip' | SearchTab;

const TABS: { id: UnifiedTab; label: string; icon: React.ElementType }[] = [
  { id: 'trip', label: 'Build 4-Step Trip', icon: Sparkles },
  { id: 'trains', label: 'Trains (Live)', icon: TrainFront },
  { id: 'buses', label: 'Buses', icon: Bus },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'cabs', label: 'Cabs', icon: Car },
  { id: 'packages', label: 'Packages', icon: Briefcase },
];

export const HeroSearchSection: React.FC = () => {
  const navigate = useNavigate();
  const { plannerDraft, startPlannerForDestination } = useTravking();
  const defaults = getDefaultDates(10, 3);

  const [activeTab, setActiveTab] = useState<UnifiedTab>('trip');
  const [formError, setFormError] = useState('');

  const [fromCity, setFromCity] = useState(plannerDraft.fromCity || 'Bengaluru');
  const [toDestinationId, setToDestinationId] = useState(
    plannerDraft.destinationId || 'mysore'
  );
  const [toCityInput, setToCityInput] = useState(
    plannerDraft.customDestination?.name ||
      DESTINATIONS.find((d) => d.id === (plannerDraft.destinationId || 'mysore'))?.name ||
      'Mysore'
  );
  const [customDestination, setCustomDestination] = useState<Destination | null>(
    plannerDraft.customDestination || null
  );
  const [departDate, setDepartDate] = useState(defaults.startDate);
  const [returnDate, setReturnDate] = useState(defaults.endDate);
  const [travellers, setTravellers] = useState(2);
  const [travelClass, setTravelClass] = useState('Economy');
  const [rooms, setRooms] = useState(1);
  const [cabTripType, setCabTripType] = useState('Outstation One-Way');

  const [heroWeather, setHeroWeather] = useState<LiveWeatherDay | null>(null);

  const activeDest =
    customDestination && customDestination.id === toDestinationId
      ? customDestination
      : DESTINATIONS.find((d) => d.id === toDestinationId) || DESTINATIONS[0];

  const handleSelectHeroDestination = async (sel: CitySelectionPayload) => {
    setToCityInput(sel.cityName);
    const resolved = await resolveCitySelectionToDestination(
      sel.cityName,
      sel.placeId
    );
    setToDestinationId(resolved.id);
    const curated = matchCuratedDestination(resolved.id);
    setCustomDestination(curated ? null : resolved);
  };

  useEffect(() => {
    let cancelled = false;
    fetchLiveWeather(activeDest.coordinates).then((days) => {
      if (!cancelled && days.length > 0) setHeroWeather(days[0]);
    });
    return () => {
      cancelled = true;
    };
  }, [activeDest.coordinates]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    let targetDest = activeDest;
    if (
      toCityInput.trim() &&
      toCityInput.trim().toLowerCase() !== activeDest.name.toLowerCase()
    ) {
      targetDest = await resolveCitySelectionToDestination(toCityInput.trim());
    }

    if (activeTab === 'hotels') {
      if (!departDate || !returnDate || returnDate <= departDate) {
        setFormError('Check-out date must be after check-in date.');
        return;
      }
      navigate(
        `/hotels?dest=${targetDest.id}&checkIn=${departDate}&checkOut=${returnDate}&rooms=${rooms}&guests=${travellers}`
      );
      return;
    }

    if (!fromCity.trim()) {
      setFormError('Please enter where you are travelling from.');
      return;
    }
    if (!toCityInput.trim()) {
      setFormError('Please enter or pick your destination.');
      return;
    }
    if (
      activeTab !== 'cabs' &&
      fromCity.trim().toLowerCase() === targetDest.name.toLowerCase()
    ) {
      setFormError(
        `From city and destination (${targetDest.name}) cannot be the same.`
      );
      return;
    }
    if (!departDate) {
      setFormError('Please select a travel date.');
      return;
    }

    if (activeTab === 'trip') {
      const isCurated = Boolean(matchCuratedDestination(targetDest.id));
      startPlannerForDestination(targetDest.id, {
        fromCity,
        customDestination: isCurated ? null : targetDest,
      });
      navigate('/trip-planner/step-1');
      return;
    }

    const q = `from=${encodeURIComponent(
      fromCity
    )}&to=${encodeURIComponent(targetDest.id)}&toName=${encodeURIComponent(
      targetDest.name
    )}&date=${departDate}&travellers=${travellers}`;

    if (activeTab === 'trains') navigate(`/trains?${q}`);
    else if (activeTab === 'buses') navigate(`/buses?${q}`);
    else if (activeTab === 'flights')
      navigate(
        `/flights?${q}&returnDate=${returnDate}&class=${encodeURIComponent(
          travelClass
        )}`
      );
    else if (activeTab === 'cabs')
      navigate(`/cabs?${q}&tripType=${encodeURIComponent(cabTripType)}`);
    else navigate(`/packages?${q}`);
  };

  return (
    <section className="relative bg-[#7a1c1a]">
      {/* Travking Scenic Travel Photo + CHAVERSE Lacquer-Red & Paper Wash */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/images/hero-travel.jpg"
          alt="Scenic alpine valley and lake travel backdrop"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140b09]/65 via-[#7a1c1a]/60 to-[#f3e3d6]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-14 space-y-8">
        {/* Travking Asymmetric Editorial Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 text-[#f7f2e9] space-y-4">
            <div className="text-xs sm:text-sm font-semibold tracking-wide text-[#e0b860]">
              Travking India · Customizable Budget Trip Studio
            </div>

            <h1 className="font-display hero-text-shadow text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.03em] leading-[1.04]">
              Your Journey,{' '}
              <span className="text-[#e0b860]">Your Rules.</span>
            </h1>

            <p className="hero-text-shadow text-sm sm:text-lg text-[#f7f2e9]/95 font-normal max-w-2xl leading-relaxed">
              Discover destinations, compare travel options, choose your
              favourite places and plan your entire trip in one place.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f2e9]/95 px-3.5 py-1.5 text-xs font-semibold text-[#7a1c1a] shadow-2xs">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#c7483b] text-[#f7f2e9]">
                  <Star className="h-2.5 w-2.5 fill-current" />
                </span>
                <span>4.8 User-Controlled Budgets</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f2e9]/95 border border-[#b8924a]/45 px-3.5 py-1.5 text-xs font-semibold text-[#2a1210] shadow-2xs">
                <Mountain className="h-3.5 w-3.5 text-[#a8823c]" />
                <span>Bus · Live Rail · Central Stays</span>
              </span>
            </div>
          </div>

          {/* Right Compact Cream Route & Weather Snapshot Cards */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="col-span-2 cream-glass rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-[#a8823c]">
                  Featured Route
                </div>
                <div className="font-display text-base font-bold text-[#2a1210] mt-0.5">
                  {fromCity} → {activeDest.name}
                </div>
                <div className="text-xs text-[#6e5a52]">
                  {activeDest.hubStationOrStand}
                </div>
              </div>
              {heroWeather && (
                <div className="stone-panel rounded-xl px-3 py-2 text-center shrink-0">
                  <CloudSun className="h-4 w-4 text-[#7a1c1a] mx-auto" />
                  <div className="font-display text-base font-bold text-[#2a1210] mt-0.5">
                    {heroWeather.maxC}°
                  </div>
                  <div className="text-[10px] font-semibold text-[#a8823c]">
                    Live Temp
                  </div>
                </div>
              )}
            </div>

            <div className="cream-glass rounded-2xl p-3.5">
              <div className="text-[11px] font-semibold text-[#6e5a52] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#c7483b]" />
                <span>Daily Est.</span>
              </div>
              <div className="font-display text-xl font-bold text-[#7a1c1a] mt-1">
                {formatINR(activeDest.startingBudgetPerDayINR)}
              </div>
              <div className="text-[11px] font-medium text-[#6e5a52]">
                Custom per day budget
              </div>
            </div>

            <Link
              to="/trip-planner/step-1"
              className="cream-glass rounded-2xl p-3.5 flex flex-col justify-between hover:bg-[#efe0cf] hover:border-[#7a1c1a] transition-colors"
            >
              <div className="text-[11px] font-semibold text-[#a8823c] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#b8924a]" />
                <span>4 Steps</span>
              </div>
              <div className="font-display text-sm font-bold text-[#7a1c1a] flex items-center justify-between mt-1">
                <span>Build Plan</span>
                <ArrowRight className="h-4 w-4 text-[#7a1c1a]" />
              </div>
            </Link>
          </div>
        </div>

        {/* Clean Warm Cream + Lacquer-Red Rounded Booking Search Panel */}
        <div className="cream-glass rounded-2xl relative z-10">
          <div
            role="tablist"
            aria-label="Search & Plan Mode"
            className="flex overflow-x-auto rounded-t-2xl border-b border-[#b8924a]/30 bg-[#efe0cf]/80 px-3 sm:px-4 pt-2.5 gap-1.5"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFormError('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold whitespace-nowrap rounded-t-[10px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                      : 'text-[#6e5a52] hover:text-[#7a1c1a] hover:bg-[#f7f2e9]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#e0b860]' : 'text-[#a8823c]'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-5 space-y-3 bg-[#f7f2e9] rounded-b-2xl"
          >
            {formError && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              {activeTab !== 'hotels' && (
                <GoogleCityAutocompleteInput
                  id="hero-from-city"
                  label="From City"
                  mode="from"
                  value={fromCity}
                  placeholder="From city (Google Maps)..."
                  labelClassName="block text-xs font-semibold text-[#6e5a52] mb-1.5"
                  inputClassName="stone-panel h-[42px] w-full rounded-xl text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none truncate"
                  onChangeText={setFromCity}
                  onSelectCity={(sel) => setFromCity(sel.cityName)}
                />
              )}

              <GoogleCityAutocompleteInput
                id="hero-dest-city"
                label="Destination"
                mode="destination"
                value={toCityInput}
                placeholder="Any Indian city (Google Maps)..."
                labelClassName="block text-xs font-semibold text-[#6e5a52] mb-1.5"
                inputClassName="stone-panel h-[42px] w-full rounded-xl text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none truncate"
                onChangeText={setToCityInput}
                onSelectCity={handleSelectHeroDestination}
              />

              <div>
                <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                  {activeTab === 'hotels' ? 'Check-in' : 'Start Date'}
                </label>
                <input
                  type="date"
                  value={departDate}
                  onChange={(e) => setDepartDate(e.target.value)}
                  className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                />
              </div>

              {(activeTab === 'trip' ||
                activeTab === 'hotels' ||
                activeTab === 'flights') && (
                <div>
                  <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                    {activeTab === 'hotels' ? 'Check-out' : 'Return Date'}
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                  />
                </div>
              )}

              {activeTab === 'flights' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                    Travel Class
                  </label>
                  <select
                    value={travelClass}
                    onChange={(e) => setTravelClass(e.target.value)}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                  >
                    <option>Economy</option>
                    <option>Premium Economy</option>
                    <option>Business</option>
                  </select>
                </div>
              )}

              {activeTab === 'cabs' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                    Trip Type
                  </label>
                  <select
                    value={cabTripType}
                    onChange={(e) => setCabTripType(e.target.value)}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                  >
                    <option>Outstation One-Way</option>
                    <option>Round-Trip</option>
                    <option>Airport Transfer</option>
                  </select>
                </div>
              )}

              {activeTab === 'hotels' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                    Rooms
                  </label>
                  <select
                    value={rooms}
                    onChange={(e) => setRooms(Number(e.target.value))}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                  >
                    {[1, 2, 3, 4].map((r) => (
                      <option key={r} value={r}>
                        {r} {r === 1 ? 'Room' : 'Rooms'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#6e5a52] mb-1.5">
                  Travellers
                </label>
                <select
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Person' : 'People'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <button
                  type="submit"
                  className="h-[42px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7a1c1a] px-4 text-sm font-semibold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors cursor-pointer"
                >
                  {activeTab === 'trip' ? (
                    <>
                      <Compass className="h-4 w-4 text-[#e0b860]" />
                      <span>Plan Trip</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 text-[#e0b860]" />
                      <span>Search</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
