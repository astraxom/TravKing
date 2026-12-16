import React, { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  ExternalLink,
  MapPin,
  Users,
} from 'lucide-react';
import { Hotel } from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';
import { buildOyoOfficialUrl } from '../../utils/partnerLinks';

interface OyoRedirectPanelProps {
  hotel: Hotel;
  cityName: string;
  checkInDate: string;
  checkOutDate: string;
  travellers: number;
  compact?: boolean;
  onSyncPrice?: (pricePerNightINR: number) => void;
}

/**
 * Shown directly below a selected hotel so the user can redirect straight to
 * OYO Official, verify the live date/coupon price on oyorooms.com, and optionally
 * sync that exact rate into Travking's Live Budget & Final Bills.
 */
export const OyoRedirectPanel: React.FC<OyoRedirectPanelProps> = ({
  hotel,
  cityName,
  checkInDate,
  checkOutDate,
  travellers,
  compact = false,
  onSyncPrice,
}) => {
  const [priceInput, setPriceInput] = useState(String(hotel.pricePerNightINR));

  useEffect(() => {
    setPriceInput(String(hotel.pricePerNightINR));
  }, [hotel.id, hotel.pricePerNightINR]);

  const { url: oyoUrl, isDirectProperty } = buildOyoOfficialUrl(
    hotel,
    cityName,
    checkInDate,
    checkOutDate,
    travellers
  );
  const rooms = Math.max(1, Math.ceil(travellers / 2));

  const handleApplySyncedPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(priceInput));
    if (!Number.isNaN(parsed) && parsed >= 250 && parsed <= 50000) {
      onSyncPrice?.(parsed);
    }
  };

  return (
    <div
      data-testid={`oyo-redirect-panel-${hotel.id}`}
      className={`rounded-2xl border border-[#e7bd64]/45 bg-[#1d1712] shadow-xs ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#282420] border border-[#e7bd64]/60 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#f7e6c4]">
              <Building2 className="h-3 w-3" />
              <span>
                {hotel.isOyoTarget
                  ? 'OYO Target · Selected Stay'
                  : 'Selected Hotel · OYO Official'}
              </span>
            </span>
            {hotel.dataSource === 'live_api' && (
              <span className="rounded-full bg-[#12261a] border border-[#4ade80]/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4ade80]">
                Google Maps Verified
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                hotel.priceType === 'LIVE' || hotel.priceSource === 'user_synced'
                  ? 'bg-[#12261a] text-[#4ade80]'
                  : 'bg-[#282420] text-[#e7bd64]'
              }`}
            >
              {hotel.priceSource === 'user_synced'
                ? `LIVE (Synced): ${formatINR(hotel.pricePerNightINR)}/nt`
                : hotel.priceType === 'LIVE'
                ? `LIVE · ${hotel.supplierProvider || 'Supplier'}: ${formatINR(hotel.pricePerNightINR)}/nt`
                : `ESTIMATED: ${hotel.priceRangeLabel || `${formatINR(hotel.pricePerNightINR)}/nt`}`}
            </span>
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold text-[#f5f4f7]">
            {hotel.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#a9a29a]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#e7bd64]" />
              <span>{hotel.address || `${hotel.neighbourhood}, ${cityName}`}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#e7bd64]" />
              <span>
                {checkInDate} → {checkOutDate}
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#e7bd64]" />
              <span>
                {travellers} Guests · {rooms} Room{rooms > 1 ? 's' : ''}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={oyoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-linear-to-r from-[#f4d898] to-[#c8913f] px-4 py-2.5 text-xs font-bold text-[#0e0904] hover:brightness-105 transition-colors shadow-xs"
          >
            <span>
              {isDirectProperty
                ? 'Open Selected Hotel on OYO Official'
                : 'Redirect to OYO Official'}
            </span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {hotel.googleMapsUri && (
            <a
              href={hotel.googleMapsUri}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-[#a56e36]/45 bg-[#151210] px-3 py-2.5 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420]"
            >
              <span>Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {onSyncPrice && (
        <form
          onSubmit={handleApplySyncedPrice}
          className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#a56e36]/25 text-xs"
        >
          <span className="font-semibold text-[#f5f4f7]">
            Match exact OYO website tariff (₹/night):
          </span>
          <input
            type="number"
            min={250}
            max={50000}
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            aria-label="Exact OYO website price per night in INR"
            className="w-24 rounded-lg border border-[#a56e36]/50 bg-[#151210] px-2.5 py-1 text-xs font-bold text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-[#e7bd64] px-3 py-1 text-xs font-semibold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
          >
            <Check className="h-3 w-3 text-[#0e0904]" />
            <span>Sync Cost to Budget</span>
          </button>
          <span className="text-[11px] text-[#a9a29a]">
            (Because oyorooms.com restricts automated API reads, sync any coupon/date price shown on OYO here.)
          </span>
        </form>
      )}
    </div>
  );
};
