import React from 'react';
import { Database, Info, Radio } from 'lucide-react';

interface DataSourceBadgeProps {
  label?: string;
  compact?: boolean;
  live?: boolean;
}

export const DataSourceBadge: React.FC<DataSourceBadgeProps> = ({
  label,
  compact = false,
  live = false,
}) => {
  const displayLabel = label || (live ? 'Live Free API' : 'Sample Data');
  return (
    <span
      title={
        live
          ? 'Fetched live from free open travel APIs'
          : 'Prototype sample data — structured for live partner booking APIs'
      }
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${
        live
          ? 'border-[#4ade80]/30 bg-[#12261a] text-[#4ade80]'
          : 'border-[#a56e36]/45 bg-[#282420] text-[#e7bd64]'
      } ${compact ? 'px-2.5 py-0.5 text-[10.5px]' : 'px-3 py-1 text-[11px]'}`}
    >
      {live ? (
        <Radio className="h-3 w-3 text-[#4ade80]" />
      ) : (
        <Database className="h-3 w-3 text-[#e7bd64]" />
      )}
      <span>{displayLabel}</span>
    </span>
  );
};

interface PrototypeBannerProps {
  message?: string;
}

export const PrototypeBanner: React.FC<PrototypeBannerProps> = ({
  message = 'Connected Live APIs: RailRadar IRCTC API (live trains, stations & coach data), IRCTC Fares & Availability fallback, Google Maps Places (City Search, Attractions & Hotels), OpenStreetMap (Photon), Road Distance (OSRM) & Weather (Open-Meteo).',
}) => {
  return (
    <div className="cream-card flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#a9a29a]">
      <Info className="h-4 w-4 shrink-0 text-[#e7bd64] mt-0.5" />
      <p>{message}</p>
    </div>
  );
};
