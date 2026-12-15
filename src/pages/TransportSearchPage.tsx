import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Bus,
  Car,
  Check,
  Columns,
  ExternalLink,
  Loader2,
  Plane,
  Search,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import { DataSourceBadge, PrototypeBanner } from '../components/common/DataSourceNotice';
import {
  CitySelectionPayload,
  GoogleCityAutocompleteInput,
} from '../components/common/GoogleCityAutocompleteInput';
import { IrctcConfirmationPanel } from '../components/common/IrctcConfirmationPanel';
import { LiveTrainDetailsPanel } from '../components/common/LiveTrainDetailsPanel';
import { useTravking } from '../context/TravkingContext';
import { DESTINATIONS } from '../data/destinations';
import { HOLIDAY_PACKAGES } from '../data/transportAndExtras';
import {
  matchCuratedDestination,
  resolveCitySelectionToDestination,
} from '../services/googlePlacesApi';
import {
  fetchLiveRoadMetrics,
  fetchLiveTrains,
  LiveRoadMetrics,
  scaleSampleRoutesWithDistance,
} from '../services/liveTravelApis';
import { travelService } from '../services/travelService';
import { Destination, TransportMode, TransportRoute } from '../types/travel';
import {
  formatINR,
  getDefaultDates,
} from '../utils/geoAndFormat';
import {
  extractCoachCode,
  getCoachOptionsForTrain,
} from '../utils/partnerLinks';

interface TransportSearchPageProps {
  mode: TransportMode | 'packages';
}

const MODE_CONFIG = {
  flights: {
    title: 'Compare Flights',
    subtitle: 'Sample domestic flight schedules ready for GDS/airline API integration.',
    icon: Plane,
    transportMode: 'flight' as TransportMode,
  },
  trains: {
    title: 'Live Indian Railways & IRCTC Routes',
    subtitle:
      'Real-time train schedules, fares & seat status via IRCTC API + direct booking handoff.',
    icon: TrainFront,
    transportMode: 'train' as TransportMode,
  },
  buses: {
    title: 'Buses & Volvo Coaches',
    subtitle:
      'Intercity AC Sleepers & express coaches timed with live OSRM highway distance.',
    icon: Bus,
    transportMode: 'bus' as TransportMode,
  },
  cabs: {
    title: 'Outstation & Transfer Cabs',
    subtitle: 'Private door-to-door sedans and family SUVs with verified drivers.',
    icon: Car,
    transportMode: 'cab' as TransportMode,
  },
  packages: {
    title: 'Curated Holiday Packages',
    subtitle:
      'Ready-made multi-day escapes you can book directly or customize in 3 steps.',
    icon: Briefcase,
    transportMode: null,
  },
};

export const TransportSearchPage: React.FC<TransportSearchPageProps> = ({
  mode,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { openBookingCheckout, startPlannerForDestination, showToast } =
    useTravking();

  const defaults = getDefaultDates(10, 3);
  const initialToParam = searchParams.get('to') || 'mysore';
  const initialToNameParam = searchParams.get('toName') || '';
  const initialCurated = DESTINATIONS.find((d) => d.id === initialToParam);

  const [fromCity, setFromCity] = useState(
    searchParams.get('from') || 'Bengaluru'
  );
  const [toDestinationId, setToDestinationId] = useState(
    initialToParam
  );
  const [toCityInput, setToCityInput] = useState(
    initialCurated?.name || initialToNameParam || 'Mysore'
  );
  const [customDestination, setCustomDestination] = useState<Destination | null>(
    null
  );
  const [travelDate, setTravelDate] = useState(
    searchParams.get('date') || defaults.startDate
  );
  const [travellers, setTravellers] = useState(
    Number(searchParams.get('travellers')) || 2
  );
  const [maxFare, setMaxFare] = useState(20000);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [loadingLive, setLoadingLive] = useState(false);
  const [liveTrains, setLiveTrains] = useState<TransportRoute[]>([]);
  const [trainProvider, setTrainProvider] = useState<
    'railradar' | 'irctc-dev' | 'loko' | null
  >(null);
  const [selectedClassOverride, setSelectedClassOverride] = useState<
    Record<string, { travelClass: string; fareINR: number }>
  >({});
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [roadMetrics, setRoadMetrics] = useState<LiveRoadMetrics | null>(null);

  const key =
    mode === 'packages'
      ? 'packages'
      : mode === 'flight'
      ? 'flights'
      : mode === 'train'
      ? 'trains'
      : mode === 'bus'
      ? 'buses'
      : 'cabs';

  const cfg = MODE_CONFIG[key];
  const HeaderIcon = cfg.icon;

  const destination = useMemo(
    () =>
      (customDestination && customDestination.id === toDestinationId
        ? customDestination
        : DESTINATIONS.find((d) => d.id === toDestinationId)) || DESTINATIONS[0],
    [toDestinationId, customDestination]
  );

  useEffect(() => {
    if (
      initialToNameParam &&
      !DESTINATIONS.some((d) => d.id === initialToParam)
    ) {
      resolveCitySelectionToDestination(initialToNameParam).then((dest) => {
        setCustomDestination(dest);
        setToDestinationId(dest.id);
        setToCityInput(dest.name);
      });
    }
  }, [initialToNameParam, initialToParam]);

  const handleSelectToDestination = async (sel: CitySelectionPayload) => {
    setToCityInput(sel.cityName);
    const resolved = await resolveCitySelectionToDestination(
      sel.cityName,
      sel.placeId
    );
    const curated = matchCuratedDestination(resolved.id);
    setCustomDestination(curated ? null : resolved);
    setToDestinationId(resolved.id);
  };

  useEffect(() => {
    if (fromCity.trim().length < 2 || destination.name.trim().length < 2) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (mode === 'train') {
        setLoadingLive(true);
        fetchLiveTrains(fromCity, destination.id, destination.name, travelDate).then(
          (res) => {
            if (cancelled) return;
            setLiveTrains(res.trains);
            setTrainProvider(res.provider || null);
            setSelectedClassOverride({});
            setLoadingLive(false);
          }
        );
      } else if (mode === 'bus' || mode === 'cab') {
        fetchLiveRoadMetrics(fromCity, destination.coordinates).then((res) => {
          if (!cancelled) setRoadMetrics(res);
        });
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mode, fromCity, destination.id, destination.name, destination.coordinates, travelDate]);

  const routes = useMemo(() => {
    if (!cfg.transportMode) return [];
    const base = travelService.searchTransportRoutes({
      mode: cfg.transportMode,
      fromCity,
      destinationId: destination.id,
      destinationName: destination.name,
    });

    if (mode === 'train' && liveTrains.length > 0) {
      return liveTrains
        .map((r) =>
          selectedClassOverride[r.id]
            ? { ...r, ...selectedClassOverride[r.id] }
            : r
        )
        .filter((r) => r.fareINR <= maxFare);
    }

    if (mode === 'train' || mode === 'bus' || mode === 'cab') {
      return scaleSampleRoutesWithDistance(base, roadMetrics)
        .map((r) =>
          mode === 'train' && selectedClassOverride[r.id]
            ? { ...r, ...selectedClassOverride[r.id] }
            : r
        )
        .filter((r) => r.fareINR <= maxFare);
    }

    return base.filter((r) => r.fareINR <= maxFare);
  }, [
    cfg.transportMode,
    mode,
    fromCity,
    destination.id,
    destination.name,
    liveTrains,
    selectedClassOverride,
    roadMetrics,
    maxFare,
  ]);

  const filteredPackages = useMemo(
    () => HOLIDAY_PACKAGES.filter((p) => p.pricePerPersonINR <= maxFare),
    [maxFare]
  );

  const comparedRoutes = useMemo(
    () => routes.filter((r) => compareIds.includes(r.id)),
    [routes, compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
        ? [...prev.slice(1), id]
        : [...prev, id]
    );
  };

  const handleBookRoute = (routeId: string) => {
    const r = routes.find((x) => x.id === routeId);
    if (!r) return;
    const baseFareINR = r.mode === 'cab' ? r.fareINR : r.fareINR * travellers;
    openBookingCheckout({
      bookingType: r.mode,
      title: `${r.operatorName} (${r.fromCity} → ${r.toCity})`,
      subtitle: `${r.serviceCode} • ${r.travelClass} • ${r.departureTime} – ${r.arrivalTime}`,
      travelDate,
      travellersCount: travellers,
      baseFareINR,
      taxesAndFeesINR: Math.round(baseFareINR * 0.05),
      metadata: { routeId: r.id },
    });
  };

  const handleCustomizeInPlanner = (
    destId: string,
    transportMode: 'bus' | 'train'
  ) => {
    startPlannerForDestination(destId, {
      fromCity,
      preferredMode: transportMode,
      customDestination: matchCuratedDestination(destId) ? null : destination,
    });
    showToast('Loaded route into Build Your Own Trip!');
    navigate('/trip-planner');
  };

  return (
    <main className="min-h-screen bg-[#f3e3d6] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a8823c]">
              <HeaderIcon className="h-4 w-4 text-[#7a1c1a]" />
              <span>Travking Booking &amp; Comparison</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#2a1210]">
              {cfg.title}
            </h1>
            <p className="text-sm text-[#6e5a52]">{cfg.subtitle}</p>
          </div>
          <DataSourceBadge
            live={
              (mode === 'train' && liveTrains.length > 0) ||
              ((mode === 'bus' || mode === 'cab') && Boolean(roadMetrics))
            }
            label={
              mode === 'train' && liveTrains.length > 0
                ? trainProvider === 'railradar'
                  ? 'Live RailRadar IRCTC API'
                  : trainProvider === 'irctc-dev'
                  ? 'Live IRCTC API (irctc.dev)'
                  : 'Live Loko Indian Railways API'
                : (mode === 'bus' || mode === 'cab') && roadMetrics
                ? `OSRM Live Distance (${roadMetrics.distanceKm} km)`
                : 'Sample Schedule & Fares'
            }
          />
        </div>

        <div className="cream-card rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
          <GoogleCityAutocompleteInput
            id="transport-from-city"
            label="From City"
            mode="from"
            value={fromCity}
            placeholder="From city (Google Maps)..."
            inputClassName="stone-panel w-full rounded-xl py-2 text-sm font-medium text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
            onChangeText={setFromCity}
            onSelectCity={(sel) => setFromCity(sel.cityName)}
          />

          {mode !== 'packages' && (
            <GoogleCityAutocompleteInput
              id="transport-to-city"
              label="To Destination"
              mode="destination"
              value={toCityInput}
              placeholder="Destination (Google Maps)..."
              inputClassName="stone-panel w-full rounded-xl py-2 text-sm font-medium text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
              onChangeText={setToCityInput}
              onSelectCity={handleSelectToDestination}
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
              Travel Date
            </label>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="stone-panel w-full rounded-xl px-3 py-2 text-sm font-medium text-[#2a1210]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
              Travellers
            </label>
            <select
              value={travellers}
              onChange={(e) => setTravellers(Number(e.target.value))}
              className="stone-panel w-full rounded-xl px-3 py-2 text-sm font-medium text-[#2a1210]"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Traveller' : 'Travellers'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex justify-between text-xs font-semibold text-[#6e5a52] mb-1">
              <span>Max Fare</span>
              <span className="text-[#7a1c1a] font-bold">{formatINR(maxFare)}</span>
            </label>
            <input
              type="range"
              min={500}
              max={20000}
              step={500}
              value={maxFare}
              onChange={(e) => setMaxFare(Number(e.target.value))}
              className="w-full accent-[#7a1c1a] cursor-pointer"
            />
          </div>
        </div>

        {comparedRoutes.length > 0 && (
          <div className="card-elevated rounded-2xl p-4 space-y-3 border-[#b8924a]/45">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#7a1c1a]">
                <Columns className="h-4 w-4 text-[#c7483b]" />
                <span>Side-by-Side Comparison</span>
              </div>
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-xs text-[#6e5a52] hover:text-rose-700 cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#b8924a]/30 text-[#6e5a52]">
                    <th className="py-2 pr-3">Operator / Service</th>
                    <th className="py-2 px-3">Class</th>
                    <th className="py-2 px-3">Timing</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3">Fare</th>
                    <th className="py-2 pl-3">Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {comparedRoutes.map((r) => (
                    <tr key={r.id} className="border-b border-[#b8924a]/20">
                      <td className="py-2 pr-3 font-bold text-[#2a1210]">
                        {r.operatorName}
                      </td>
                      <td className="py-2 px-3">{r.travelClass}</td>
                      <td className="py-2 px-3">
                        {r.departureTime} → {r.arrivalTime}
                      </td>
                      <td className="py-2 px-3">{r.durationLabel}</td>
                      <td className="py-2 px-3 font-bold text-[#7a1c1a]">
                        {formatINR(r.fareINR)}
                      </td>
                      <td className="py-2 pl-3">
                        <button
                          type="button"
                          onClick={() => toggleCompare(r.id)}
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

        {loadingLive ? (
          <div className="card-elevated rounded-2xl p-12 flex items-center justify-center gap-2 text-sm font-semibold text-[#2a1210]">
            <Loader2 className="h-5 w-5 animate-spin text-[#7a1c1a]" />
            <span>Loading live Indian Railways schedules from IRCTC API...</span>
          </div>
        ) : mode === 'packages' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => (
              <article
                key={pkg.id}
                className="card-elevated rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition-shadow"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#efe0cf]">
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-[#140b09]/90 px-3 py-1 text-[11px] font-bold text-[#e0b860]">
                      {pkg.durationDays}D / {pkg.durationNights}N •{' '}
                      {pkg.transportIncluded}
                    </span>
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs font-bold text-[#c7483b]">
                      From {pkg.startingFromCity} → {pkg.destinationName}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#2a1210]">
                      {pkg.title}
                    </h2>
                    <ul className="space-y-1 text-xs text-[#6e5a52]">
                      {pkg.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <Check className="h-3.5 w-3.5 text-[#15803D] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-5 pt-3 border-t border-[#b8924a]/25 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-display text-xl font-extrabold text-[#2a1210]">
                      {formatINR(pkg.pricePerPersonINR)}
                    </span>
                    <span className="text-xs text-[#6e5a52]"> / person</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCustomizeInPlanner(
                          pkg.destinationId,
                          pkg.transportIncluded === 'Bus' ? 'bus' : 'train'
                        )
                      }
                      className="rounded-xl border border-[#b8924a]/45 px-3 py-2 text-xs font-bold text-[#7a1c1a] hover:bg-[#efe0cf] cursor-pointer"
                    >
                      Customize
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openBookingCheckout({
                          bookingType: 'package',
                          title: pkg.title,
                          subtitle: `${pkg.durationDays}D/${pkg.durationNights}N from ${pkg.startingFromCity}`,
                          travelDate,
                          travellersCount: travellers,
                          baseFareINR: pkg.pricePerPersonINR * travellers,
                          taxesAndFeesINR: Math.round(
                            pkg.pricePerPersonINR * travellers * 0.05
                          ),
                        })
                      }
                      className="rounded-xl bg-[#7a1c1a] text-[#f7f2e9] px-4 py-2 text-xs font-bold hover:bg-[#5e1412] cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : routes.length === 0 ? (
          <div className="card-elevated rounded-2xl p-10 text-center space-y-3">
            <Search className="h-8 w-8 text-[#b8924a] mx-auto" />
            <p className="font-display text-lg font-bold text-[#2a1210]">
              No routes under {formatINR(maxFare)}
            </p>
            <button
              type="button"
              onClick={() => setMaxFare(20000)}
              className="rounded-xl bg-[#7a1c1a] px-4 py-2 text-xs font-bold text-[#f7f2e9] cursor-pointer"
            >
              Show All Fares
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {routes.map((r) => {
              const comparing = compareIds.includes(r.id);
              const isSelectedTrain =
                r.mode === 'train' && selectedRouteId === r.id;
              const coachOptions =
                r.mode === 'train' ? getCoachOptionsForTrain(r) : [];
              const activeCoachCode =
                r.mode === 'train' ? extractCoachCode(r.travelClass) : '';
              return (
                <div key={r.id} className="space-y-2.5">
                  <article
                    className={`cream-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 transition-colors ${
                      isSelectedTrain
                        ? 'border-[#7a1c1a] bg-[#efe0cf] ring-2 ring-[#7a1c1a]/20'
                        : 'hover:border-[#7a1c1a]/50'
                    }`}
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="peach-chip rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                          {r.serviceCode}
                        </span>
                        <span className="stone-panel rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-[#2a1210]">
                          {r.travelClass}
                        </span>
                        {r.dataSource === 'live_api' && (
                          <DataSourceBadge
                            live
                            label={
                              r.apiProvider === 'railradar'
                                ? 'Live RailRadar IRCTC'
                                : r.apiProvider === 'irctc-dev'
                                ? 'Live IRCTC API'
                                : 'Live Loko Rail'
                            }
                            compact
                          />
                        )}
                        <span className="text-[11px] text-[#6e5a52]">
                          · {r.seatsNotice}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#2a1210]">
                        {r.operatorName}
                      </h2>

                      <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div>
                          <span className="font-bold text-[#2a1210]">
                            {r.departureTime}
                          </span>
                          <span className="text-xs text-[#6e5a52] block">
                            {r.fromCity}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-[#6e5a52] border-b border-dashed border-[#b8924a]/50 pb-1 px-2">
                          {r.durationLabel} · {r.stopsLabel}
                        </div>
                        <div>
                          <span className="font-bold text-[#2a1210]">
                            {r.arrivalTime}
                          </span>
                          <span className="text-xs text-[#6e5a52] block">
                            {r.toCity}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {r.amenities.map((a) => (
                          <span
                            key={a}
                            className="stone-panel rounded-md px-2 py-0.5 text-[11px] font-medium text-[#6e5a52]"
                          >
                            {a}
                          </span>
                        ))}
                      </div>

                      {r.mode === 'train' && coachOptions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e5a52] mr-1">
                            Select Coach:
                          </span>
                          {coachOptions.map((c) => {
                            const active = activeCoachCode === c.code;
                            return (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => {
                                  setSelectedClassOverride((prev) => ({
                                    ...prev,
                                    [r.id]: {
                                      travelClass: c.label,
                                      fareINR: c.estimatedFareINR,
                                    },
                                  }));
                                  setSelectedRouteId(r.id);
                                }}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                                    : 'bg-[#fbf6ee] border border-[#b8924a]/45 text-[#2a1210] hover:bg-[#efe0cf]'
                                }`}
                              >
                                {c.code} · {formatINR(c.estimatedFareINR)}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <LiveTrainDetailsPanel
                        route={r}
                        travelDate={travelDate}
                        onSelectClassFare={(travelClass, fareINR) => {
                          setSelectedClassOverride((prev) => ({
                            ...prev,
                            [r.id]: { travelClass, fareINR },
                          }));
                          setSelectedRouteId(r.id);
                        }}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[#b8924a]/30 pt-4 lg:pt-0 lg:pl-6 shrink-0">
                      <div className="lg:text-right">
                        <div className="font-display text-2xl font-bold text-[#2a1210]">
                          {formatINR(r.fareINR)}
                        </div>
                        <div className="text-[11px] text-[#6e5a52]">
                          {r.mode === 'cab'
                            ? 'Est. total vehicle'
                            : 'Est. fare / person'}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompare(r.id)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                            comparing
                              ? 'border-[#7a1c1a] bg-[#7a1c1a] text-[#f7f2e9]'
                              : 'border-[#b8924a]/45 bg-[#fbf6ee] text-[#6e5a52] hover:bg-[#efe0cf] hover:text-[#7a1c1a]'
                          }`}
                        >
                          {comparing ? 'Comparing' : 'Compare'}
                        </button>

                        {(r.mode === 'bus' || r.mode === 'train') && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCustomizeInPlanner(
                                destination.id,
                                r.mode as 'bus' | 'train'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-[#b8924a]/45 bg-[#efe0cf] px-3 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#e5d0b8] cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-[#c7483b]" />
                            <span>Plan Trip</span>
                          </button>
                        )}

                        {r.mode === 'train' && (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedRouteId((prev) =>
                                prev === r.id ? null : r.id
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                              isSelectedTrain
                                ? 'border-[#15803D] bg-[#15803D] text-white'
                                : 'border-[#7a1c1a] bg-[#fbf6ee] text-[#7a1c1a] hover:bg-[#efe0cf]'
                            }`}
                          >
                            <span>
                              {isSelectedTrain ? 'Selected ✓' : 'Select Train'}
                            </span>
                          </button>
                        )}

                        {r.mode === 'train' && (
                          <a
                            href="https://www.irctc.co.in/nget/train-search"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-[#7a1c1a] bg-[#fbf6ee] px-3.5 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf]"
                          >
                            <span>IRCTC</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleBookRoute(r.id)}
                          className="rounded-xl bg-[#7a1c1a] px-4 py-2 text-xs font-semibold text-[#f7f2e9] hover:bg-[#5e1412] cursor-pointer"
                        >
                          Reserve Prototype
                        </button>
                      </div>
                    </div>
                  </article>

                  {isSelectedTrain && (
                    <IrctcConfirmationPanel
                      route={r}
                      travelDate={travelDate}
                      travellers={travellers}
                      compact
                      onNotify={showToast}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <PrototypeBanner />
      </div>
    </main>
  );
};
