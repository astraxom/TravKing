import React from 'react';
import { Bus, Loader2, TrainFront } from 'lucide-react';
import { CityStationMapping, LiveRoadMetrics } from '../../services/liveTravelApis';
import { TransportRoute } from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';
import {
  extractCoachCode,
  getCoachOptionsForTrain,
} from '../../utils/partnerLinks';
import { IrctcConfirmationPanel } from '../common/IrctcConfirmationPanel';
import { LiveTrainDetailsPanel } from '../common/LiveTrainDetailsPanel';

interface TransportLegPickerProps {
  legBadge: string;
  routeTitle: string;
  mode: 'bus' | 'train';
  routes: TransportRoute[];
  liveTrainsCount: number;
  isLiveRail: boolean;
  railProvider: 'railradar' | 'irctc-dev' | 'loko' | null;
  roadMetrics: LiveRoadMetrics | null;
  loading: boolean;
  selectedRouteId: string | null;
  travelDate: string;
  travellers?: number;
  irctcPortalUrl: string;
  railHubNotice?: CityStationMapping;
  onNotify?: (message: string) => void;
  onChangeMode: (nextMode: 'bus' | 'train') => void;
  onSelectRoute: (routeId: string) => void;
  onSelectClassFare: (routeId: string, travelClass: string, fareINR: number) => void;
}

/**
 * Reusable Step 1 transport mode & schedule selector used independently for
 * Onward Journey and (in Round-Trip mode) Return Journey.
 */
export const TransportLegPicker: React.FC<TransportLegPickerProps> = ({
  legBadge,
  routeTitle,
  mode,
  routes,
  liveTrainsCount,
  isLiveRail,
  railProvider,
  roadMetrics,
  loading,
  selectedRouteId,
  travelDate,
  travellers = 2,
  irctcPortalUrl,
  railHubNotice,
  onNotify,
  onChangeMode,
  onSelectRoute,
  onSelectClassFare,
}) => {
  return (
    <div className="space-y-3 rounded-2xl border border-[#a56e36]/35 bg-[#1d1712]/65 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#e7bd64]">
            {legBadge}
          </span>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#f5f4f7]">
            {routeTitle}
          </h2>
        </div>

        <span className="text-xs font-medium text-[#4ade80]">
          {mode === 'train' && isLiveRail
            ? railProvider === 'railradar'
              ? 'Live RailRadar · IRCTC schedules'
              : railProvider === 'irctc-dev'
              ? 'Live IRCTC API schedules'
              : 'Live Indian Railways schedules'
            : roadMetrics
            ? `${roadMetrics.distanceKm} km highway route`
            : 'Sample schedules'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChangeMode('train')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
            mode === 'train'
              ? 'bg-[#e7bd64] text-[#0e0904]'
              : 'bg-[#151210] border border-[#a56e36]/35 text-[#f5f4f7] hover:bg-[#282420]'
          }`}
        >
          <TrainFront className="h-4 w-4" />
          <span>Trains ({liveTrainsCount > 0 ? liveTrainsCount : '3'})</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('bus')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
            mode === 'bus'
              ? 'bg-[#e7bd64] text-[#0e0904]'
              : 'bg-[#151210] border border-[#a56e36]/35 text-[#f5f4f7] hover:bg-[#282420]'
          }`}
        >
          <Bus className="h-4 w-4" />
          <span>Buses (3)</span>
        </button>
      </div>

      {railHubNotice && !railHubNotice.hasDirectRail && mode === 'train' && (
        <p className="text-xs font-medium text-[#e7bd64]">
          Note: Trains serve nearby {railHubNotice.stationName}. For direct city
          drop, pick Buses.
        </p>
      )}

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#a9a29a]">
          <Loader2 className="h-4 w-4 animate-spin text-[#e7bd64]" />
          <span>Loading routes...</span>
        </div>
      ) : (
        <div className="space-y-3">
          {routes.map((route) => {
            const isSelected = selectedRouteId === route.id;
            const coachOptions =
              route.mode === 'train' ? getCoachOptionsForTrain(route) : [];
            const activeCoachCode =
              route.mode === 'train' ? extractCoachCode(route.travelClass) : '';
            return (
              <div key={route.id} className="space-y-2">
                <div
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors shadow-xs ${
                    isSelected
                      ? 'border-[#e7bd64] bg-[#282420] ring-1 ring-[#e7bd64]/25'
                      : 'border-[#a56e36]/40 bg-[#151210] hover:bg-[#1d1712]'
                  }`}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="font-display text-sm sm:text-base font-bold text-[#f5f4f7]">
                      {route.operatorName}{' '}
                      <span className="text-xs font-normal text-[#a9a29a]">
                        (#{route.serviceCode} · {route.travelClass})
                      </span>
                    </div>
                    <div className="text-xs text-[#a9a29a]">
                      {route.departureTime} → {route.arrivalTime} ·{' '}
                      {route.durationLabel}
                      {route.stopsLabel ? ` · ${route.stopsLabel}` : ''}
                    </div>
                    {route.mode === 'train' && route.dataSource === 'live_api' && (
                      <div className="text-[11px] font-medium text-[#e7bd64]/85">
                        {route.fromCity} → {route.toCity}
                      </div>
                    )}

                    {route.mode === 'train' && coachOptions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a9a29a] mr-0.5">
                          Select Coach:
                        </span>
                        {coachOptions.map((c) => {
                          const isCoachActive = activeCoachCode === c.code;
                          return (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() =>
                                onSelectClassFare(
                                  route.id,
                                  c.label,
                                  c.estimatedFareINR
                                )
                              }
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                                isCoachActive
                                  ? 'bg-[#e7bd64] text-[#0e0904]'
                                  : 'bg-[#1d1712] border border-[#a56e36]/45 text-[#f5f4f7] hover:bg-[#282420]'
                              }`}
                            >
                              {c.code} · {formatINR(c.estimatedFareINR)}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <LiveTrainDetailsPanel
                      route={route}
                      travelDate={travelDate}
                      compact
                      onSelectClassFare={(travelClass, fareINR) =>
                        onSelectClassFare(route.id, travelClass, fareINR)
                      }
                    />
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-display text-base font-bold text-[#f5f4f7]">
                        {formatINR(route.fareINR)}
                      </span>
                      {route.mode === 'train' && (
                        <a
                          href={irctcPortalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="block text-[11px] font-semibold text-[#e7bd64] hover:underline"
                        >
                          IRCTC ↗
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectRoute(route.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#e7bd64] text-[#0e0904]'
                          : 'bg-[#1d1712] text-[#e7bd64] border border-[#a56e36]/45 hover:bg-[#e7bd64] hover:text-[#0e0904]'
                      }`}
                    >
                      {isSelected ? 'Selected ✓' : 'Select'}
                    </button>
                  </div>
                </div>

                {isSelected && route.mode === 'train' && (
                  <IrctcConfirmationPanel
                    route={route}
                    travelDate={travelDate}
                    travellers={travellers}
                    legLabel={legBadge}
                    compact
                    onNotify={onNotify}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
