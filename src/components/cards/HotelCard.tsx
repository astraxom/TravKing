import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  MapPin,
  Navigation,
  Star,
} from 'lucide-react';
import { Hotel } from '../../types/travel';
import { useTravking } from '../../context/TravkingContext';
import { formatINR } from '../../utils/geoAndFormat';
import { DataSourceBadge } from '../common/DataSourceNotice';

interface HotelCardProps {
  hotel: Hotel;
  avgDistanceKm?: number;
  nearestAttractionLabel?: string;
  connectivityLabel?: string;
  destinationName?: string;
  nights?: number;
  onSelectForTrip?: () => void;
  isSelectedForTrip?: boolean;
  selectButtonLabel?: string;
}

export const HotelCard: React.FC<HotelCardProps> = ({
  hotel,
  avgDistanceKm,
  nearestAttractionLabel,
  connectivityLabel,
  destinationName,
  nights = 2,
  onSelectForTrip,
  isSelectedForTrip = false,
  selectButtonLabel,
}) => {
  const { isWishlisted, toggleWishlist, openBookingCheckout, plannerDraft } =
    useTravking();
  const saved = isWishlisted(hotel.id);

  const handleBookNow = () => {
    const baseFareINR = hotel.pricePerNightINR * nights;
    const taxesAndFeesINR = Math.round(baseFareINR * 0.12);
    openBookingCheckout({
      bookingType: 'hotel',
      title: `${hotel.name} (${nights} Nights)`,
      subtitle: `${hotel.neighbourhood}${
        destinationName ? `, ${destinationName}` : ''
      } • ${hotel.rooms[0]?.name || 'Standard Room'}`,
      travelDate: plannerDraft.startDate,
      returnOrCheckoutDate: plannerDraft.endDate,
      travellersCount: plannerDraft.travellers,
      baseFareINR,
      taxesAndFeesINR,
      metadata: {
        hotelId: hotel.id,
        propertyType: hotel.propertyType,
      },
    });
  };

  return (
    <article
      className={`cream-card group flex flex-col overflow-hidden rounded-2xl transition-all ${
        isSelectedForTrip
          ? 'border-[#7a1c1a] ring-2 ring-[#7a1c1a]/25'
          : 'hover:border-[#7a1c1a]/50 hover:shadow-md'
      }`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#efe0cf]">
        <img
          src={hotel.image}
          alt={hotel.name}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith('/images/hotel-urban.jpg')) {
              e.currentTarget.src = '/images/hotel-urban.jpg';
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {hotel.isOyoTarget && (
            <span className="rounded-full bg-[#c7483b] px-2.5 py-0.5 text-[10.5px] font-bold text-white">
              OYO · Google Maps
            </span>
          )}
          <span className="rounded-full bg-[#140b09]/90 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#f7f2e9]">
            {hotel.propertyType}
          </span>
          {connectivityLabel && (
            <span className="rounded-full bg-[#DCFCE7] border border-[#15803D]/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
              {connectivityLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              kind: 'hotel',
              refId: hotel.id,
              title: hotel.name,
              subtitle: hotel.neighbourhood,
              image: hotel.image,
              priceLabel: `${formatINR(hotel.pricePerNightINR)}/night`,
            })
          }
          aria-label={saved ? 'Remove hotel from wishlist' : 'Save hotel'}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer ${
            saved
              ? 'bg-[#7a1c1a] text-[#e0b860]'
              : 'bg-[#f7f2e9]/90 text-[#2a1210] hover:bg-[#f7f2e9]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3.5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-0.5 text-[#a8823c] mb-1">
                {Array.from({ length: hotel.starRating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
                <span className="text-[11px] font-semibold text-[#6e5a52] ml-1">
                  {hotel.starRating}-Star
                </span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#2a1210] leading-snug">
                {hotel.name}
              </h3>
            </div>
            <div className="shrink-0 text-right">
              <div className="inline-flex items-center gap-0.5 rounded-lg bg-[#efe0cf] border border-[#b8924a]/40 px-2 py-0.5 text-xs font-bold text-[#7a1c1a]">
                <span>{hotel.guestScore.toFixed(1)}</span>
                <span className="text-[10px] font-normal">/5</span>
              </div>
              <div className="text-[11px] text-[#6e5a52] mt-0.5">
                {hotel.reviewCount} reviews
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#6e5a52]">
            <MapPin className="h-3.5 w-3.5 text-[#c7483b] shrink-0" />
            <span className="truncate font-medium">
              {hotel.neighbourhood}
              {destinationName ? `, ${destinationName}` : ''}
            </span>
          </div>

          {typeof avgDistanceKm === 'number' && (
            <div className="stone-panel flex items-start gap-2 rounded-xl px-3 py-2 text-xs text-[#2a1210]">
              <Navigation className="h-3.5 w-3.5 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#7a1c1a]">
                  Avg. {avgDistanceKm} km from selected attractions
                </span>
                {nearestAttractionLabel && (
                  <span className="block text-[11px] text-[#6e5a52]">
                    Closest: {nearestAttractionLabel}
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-[#6e5a52] line-clamp-2">
            {hotel.shortSummary}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {hotel.facilities.slice(0, 4).map((fac) => (
              <span
                key={fac}
                className="rounded-md bg-[#fbf6ee] border border-[#b8924a]/35 px-2 py-0.5 text-[11px] font-medium text-[#6e5a52]"
              >
                {fac}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#b8924a]/25">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-1">
                <span className="font-display text-xl font-bold text-[#2a1210]">
                  {formatINR(hotel.pricePerNightINR)}
                </span>
                <span className="text-xs text-[#6e5a52]">/ night</span>
              </div>
              <div className="mt-0.5 space-y-0.5">
                <DataSourceBadge
                  live={hotel.priceType === 'LIVE' || hotel.dataSource === 'live_api'}
                  label={
                    hotel.priceType === 'LIVE'
                      ? `LIVE${hotel.supplierProvider ? ` · ${hotel.supplierProvider}` : ''}`
                      : hotel.isOyoTarget
                      ? 'ESTIMATED · OYO Google Maps'
                      : hotel.dataSource === 'live_api'
                      ? 'ESTIMATED · Google Maps'
                      : 'ESTIMATED · Sample'
                  }
                  compact
                />
                {hotel.priceRangeLabel && hotel.priceSource !== 'user_synced' && (
                  <div className="text-[10px] text-[#6e5a52]">
                    {hotel.priceRangeLabel}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/hotels/${hotel.id}`}
                className="rounded-xl border border-[#b8924a]/45 bg-[#fbf6ee] px-3 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] transition-colors"
              >
                View Details
              </Link>
              {onSelectForTrip ? (
                <button
                  type="button"
                  onClick={onSelectForTrip}
                  className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelectedForTrip
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#7a1c1a] text-[#f7f2e9] hover:bg-[#5e1412]'
                  }`}
                >
                  {isSelectedForTrip && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>
                    {isSelectedForTrip
                      ? 'Selected ✓'
                      : selectButtonLabel || 'Select Hotel'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleBookNow}
                  className="rounded-xl bg-[#7a1c1a] px-3.5 py-2 text-xs font-semibold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors cursor-pointer"
                >
                  Book Now
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
