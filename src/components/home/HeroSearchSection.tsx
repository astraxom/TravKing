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
    else if (activeTab === 'cabs')
      navigate(`/cabs?${q}&tripType=${encodeURIComponent(cabTripType)}`);
    else navigate(`/packages?${q}`);
  };

  return (
    <section className="relative bg-[#0e0904] overflow-hidden border-b border-[#a56e36]/25">
      {/* Travking Scenic Travel Photo + Energy Fibres Obsidian & Glowing Gold Wash */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="/images/hero-travel.jpg"
          alt="Scenic alpine valley and lake travel backdrop"
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0904]/75 via-[#181008]/72 to-[#0e0904]" />
        <div className="pointer-events-none absolute -top-24 right-[-8%] h-[420px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(231,189,100,0.22)_0%,rgba(165,110,54,0.09)_46%,transparent_72%)] blur-2xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-14 space-y-8">
        {/* Travking Asymmetric Editorial Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 text-[#f5f4f7] space-y-4">
            <div className="inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.22em] text-[#e7bd64]">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border-2 border-[#e7bd64] shadow-[0_0_8px_rgba(231,189,100,0.65)] shrink-0"
              />
              <span>Travking India · Customizable Budget Trip Studio</span>
            </div>

            <h1 className="font-display hero-text-shadow text-4xl sm:text-6xl lg:text-[68px] font-bold tracking-[-0.025em] leading-[1.04]">
              Your Journey,{' '}
              <span className="text-[#f7e6c4]">Your Rules.</span>
            </h1>

            <p className="hero-text-shadow text-sm sm:text-lg text-[#f5f4f7]/65 font-normal max-w-2xl leading-relaxed">
              Discover destinations, compare travel options, choose your
              favourite places and plan your entire trip in one place.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#282420]/85 border border-[#a56e36]/50 px-3.5 py-1.5 text-xs font-semibold text-[#f5f4f7] shadow-2xs">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e7bd64] text-[#0e0904]">
                  <Star className="h-2.5 w-2.5 fill-current" />
                </span>
                <span>4.8 User-Controlled Budgets</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#282420]/85 border border-[#a56e36]/50 px-3.5 py-1.5 text-xs font-semibold text-[#f5f4f7]/90 shadow-2xs">
                <Mountain className="h-3.5 w-3.5 text-[#e7bd64]" />
                <span>Bus · Live Rail · Central Stays</span>
              </span>
            </div>
          </div>

          {/* Right Compact Obsidian-Gold Route & Weather Snapshot Cards */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="col-span-2 cream-glass rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#e7bd64]">
                  Featured Route
                </div>
                <div className="font-display text-base font-bold text-[#f5f4f7] mt-0.5">
                  {fromCity} → {activeDest.name}
                </div>
                <div className="text-xs text-[#f5f4f7]/62">
                  {activeDest.hubStationOrStand}
                </div>
              </div>
              {heroWeather && (
                <div className="stone-panel rounded-xl px-3 py-2 text-center shrink-0">
                  <CloudSun className="h-4 w-4 text-[#e7bd64] mx-auto" />
                  <div className="font-display text-base font-bold text-[#f7e6c4] mt-0.5">
                    {heroWeather.maxC}°
                  </div>
                  <div className="text-[10px] font-semibold text-[#e7bd64]">
                    Live Temp
                  </div>
                </div>
              )}
            </div>

            <div className="cream-glass rounded-2xl p-3.5">
              <div className="text-[11px] font-semibold text-[#f5f4f7]/65 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#e7bd64] shadow-[0_0_6px_rgba(231,189,100,0.8)]" />
                <span>Daily Est.</span>
              </div>
              <div className="font-display text-xl font-bold text-[#f7e6c4] mt-1">
                {formatINR(activeDest.startingBudgetPerDayINR)}
              </div>
              <div className="text-[11px] font-medium text-[#f5f4f7]/60">
                Custom per day budget
              </div>
            </div>

            <Link
              to="/trip-planner/step-1"
              className="cream-glass rounded-2xl p-3.5 flex flex-col justify-between hover:bg-[#282420] hover:border-[#e7bd64] transition-colors"
            >
              <div className="text-[11px] font-semibold text-[#e7bd64] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#c8913f]" />
                <span>4 Steps</span>
              </div>
              <div className="font-display text-sm font-bold text-[#f7e6c4] flex items-center justify-between mt-1">
                <span>Build Plan</span>
                <ArrowRight className="h-4 w-4 text-[#e7bd64]" />
              </div>
            </Link>
          </div>
        </div>

        {/* Energy Fibres Obsidian + Gold Rounded Booking Search Panel */}
        <div className="cream-glass rounded-2xl relative z-10">
          <div
            role="tablist"
            aria-label="Search & Plan Mode"
            className="flex overflow-x-auto rounded-t-2xl border-b border-[#a56e36]/35 bg-[#1b1611] px-3 sm:px-4 pt-2.5 gap-1.5"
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
                      ? 'bg-[#e7bd64] text-[#0e0904] font-bold'
                      : 'text-[#f5f4f7]/65 hover:text-[#f7e6c4] hover:bg-[#282420]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#0e0904]' : 'text-[#e7bd64]'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 sm:p-5 space-y-3 bg-[#151210] rounded-b-2xl"
          >
            {formError && (
              <div className="flex items-center gap-2 rounded-xl bg-[#2a1210] border border-rose-500/40 px-3.5 py-2 text-xs font-medium text-rose-300">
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
                  labelClassName="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5"
                  inputClassName="stone-panel h-[42px] w-full rounded-xl text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none truncate"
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
                labelClassName="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5"
                inputClassName="stone-panel h-[42px] w-full rounded-xl text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none truncate"
                onChangeText={setToCityInput}
                onSelectCity={handleSelectHeroDestination}
              />

              <div>
                <label className="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5">
                  {activeTab === 'hotels' ? 'Check-in' : 'Start Date'}
                </label>
                <input
                  type="date"
                  value={departDate}
                  onChange={(e) => setDepartDate(e.target.value)}
                  className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                />
              </div>

              {(activeTab === 'trip' || activeTab === 'hotels') && (
                <div>
                  <label className="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5">
                    {activeTab === 'hotels' ? 'Check-out' : 'Return Date'}
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  />
                </div>
              )}

              {activeTab === 'cabs' && (
                <div>
                  <label className="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5">
                    Trip Type
                  </label>
                  <select
                    value={cabTripType}
                    onChange={(e) => setCabTripType(e.target.value)}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  >
                    <option>Outstation One-Way</option>
                    <option>Round-Trip</option>
                    <option>Airport Transfer</option>
                  </select>
                </div>
              )}

              {activeTab === 'hotels' && (
                <div>
                  <label className="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5">
                    Rooms
                  </label>
                  <select
                    value={rooms}
                    onChange={(e) => setRooms(Number(e.target.value))}
                    className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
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
                <label className="block text-xs font-semibold text-[#f5f4f7]/65 mb-1.5">
                  Travellers
                </label>
                <select
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="stone-panel h-[42px] w-full rounded-xl px-3 text-sm font-semibold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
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
                  className="h-[42px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#f4d898] to-[#c8913f] px-4 text-sm font-bold text-[#0e0904] hover:brightness-105 transition-all cursor-pointer shadow-[0_0_20px_rgba(231,189,100,0.22)]"
                >
                  {activeTab === 'trip' ? (
                    <>
                      <Compass className="h-4 w-4 text-[#0e0904]" />
                      <span>Plan Trip</span>
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 text-[#0e0904]" />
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
