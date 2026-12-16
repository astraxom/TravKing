import React, { useState } from 'react';
import { Loader2, Radio } from 'lucide-react';
import {
  fetchLiveTrainDetails,
  LiveTrainDetailsResult,
} from '../../services/liveTravelApis';
import { TransportRoute } from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';

interface LiveTrainDetailsPanelProps {
  route: TransportRoute;
  travelDate: string;
  compact?: boolean;
  onSelectClassFare?: (classCode: string, fareINR: number) => void;
}

/**
 * On-demand live IRCTC class fare & seat availability panel for a single train.
 * Queries /fare and /availability only when requested to respect the 10 req/min quota.
 */
export const LiveTrainDetailsPanel: React.FC<LiveTrainDetailsPanelProps> = ({
  route,
  travelDate,
  compact = false,
  onSelectClassFare,
}) => {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<LiveTrainDetailsResult | null>(null);
  const [pickedClass, setPickedClass] = useState<string>('');

  if (
    route.mode !== 'train' ||
    (route.apiProvider !== 'railradar' && route.apiProvider !== 'irctc-dev') ||
    !route.stationCodes
  ) {
    return null;
  }

  const handleLoadDetails = async () => {
    if (loading || !route.stationCodes) return;
    setLoading(true);
    const res = await fetchLiveTrainDetails(
      route.serviceCode,
      route.stationCodes.from,
      route.stationCodes.to,
      travelDate
    );
    setDetails(res);
    if (res.queriedClass) {
      setPickedClass(res.queriedClass);
    }
    if (res.fares.length > 0 && onSelectClassFare) {
      const matched =
        res.fares.find((f) => f.classCode === res.queriedClass) || res.fares[0];
      onSelectClassFare(`${matched.className} (${matched.classCode})`, matched.totalFare);
    }
    setLoading(false);
  };

  if (!details) {
    return (
      <div className={compact ? 'mt-1.5' : 'mt-2.5'}>
        <button
          type="button"
          onClick={handleLoadDetails}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#4ade80]/35 bg-[#12261a]/70 px-2.5 py-1 text-[11px] font-semibold text-[#4ade80] hover:bg-[#12261a] cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Radio className="h-3 w-3" />
          )}
          <span>
            {loading
              ? 'Checking IRCTC Fares & Seats...'
              : 'Check Live IRCTC Fare & Seats'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2.5 rounded-xl border border-[#a56e36]/35 bg-[#0e0904]/65 p-2.5 space-y-2">
      {details.error && (
        <p className="text-[11px] font-medium text-[#e7bd64]">{details.error}</p>
      )}

      {details.availableClasses && details.availableClasses.length > 0 && (
        <div className="text-[10.5px] text-[#a9a29a]">
          <span className="font-bold uppercase tracking-wider text-[#f5f4f7]">
            RailRadar Classes:
          </span>{' '}
          {details.availableClasses.join(', ')}
          {details.avgSpeedKmph ? ` · Avg ${details.avgSpeedKmph} km/h` : ''}
          {details.coachPosition ? (
            <span className="block truncate text-[10px] text-[#f5f4f7]/60 mt-0.5">
              Rake: {details.coachPosition}
            </span>
          ) : null}
        </div>
      )}

      {details.fares.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a9a29a] mr-1">
            Live Fares:
          </span>
          {details.fares.map((f) => {
            const active = pickedClass === f.classCode;
            return (
              <button
                key={f.classCode}
                type="button"
                onClick={() => {
                  setPickedClass(f.classCode);
                  onSelectClassFare?.(
                    `${f.className} (${f.classCode})`,
                    f.totalFare
                  );
                }}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#e7bd64] text-[#0e0904]'
                    : 'bg-[#1d1712] border border-[#a56e36]/40 text-[#f5f4f7] hover:bg-[#282420]'
                }`}
              >
                {f.classCode}: {formatINR(f.totalFare)}
              </button>
            );
          })}
        </div>
      )}

      {details.availability.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a9a29a] mr-1">
            {details.queriedClass} Seats
            {details.queriedDateNote ? ` (${details.queriedDateNote})` : ''}:
          </span>
          {details.availability.map((a) => (
            <span
              key={a.date}
              className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${
                a.type === 'AVAILABLE'
                  ? 'bg-[#12261a] text-[#4ade80]'
                  : 'bg-[#F8E8CD] text-[#e7bd64]'
              }`}
            >
              {a.date.slice(5)}: {a.status}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
