import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MapPin,
  Navigation,
  Sparkles,
  Star,
} from 'lucide-react';
import { DataSourceBadge, PrototypeBanner } from '../components/common/DataSourceNotice';
import { OyoRedirectPanel } from '../components/common/OyoRedirectPanel';
import { useTravking } from '../context/TravkingContext';
import { travelService } from '../services/travelService';
import { RoomOption } from '../types/travel';
import { formatINR, getDaysBetween } from '../utils/geoAndFormat';

export const HotelDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    plannerDraft,
    updatePlannerDraft,
    isWishlisted,
    toggleWishlist,
    openBookingCheckout,
    showToast,
  } = useTravking();

  const rawHotel = useMemo(
    () =>
      id
        ? travelService.getHotelById(id, plannerDraft.customHotels || [])
        : undefined,
    [id, plannerDraft.customHotels]
  );

  const hotel = useMemo(() => {
    if (!rawHotel) return undefined;
    const override = plannerDraft.hotelPriceOverrides?.[rawHotel.id];
    if (typeof override === 'number' && override > 0) {
      return {
        ...rawHotel,
        pricePerNightINR: override,
        priceSource: 'user_synced' as const,
        priceRangeLabel: 'Synced with OYO Official ✓',
        rooms: rawHotel.rooms.map((r, i) =>
          i === 0 ? { ...r, pricePerNightINR: override } : r
        ),
      };
    }
    return rawHotel;
  }, [rawHotel, plannerDraft.hotelPriceOverrides]);

  const destination = useMemo(
    () =>
      hotel
        ? (plannerDraft.customDestination?.id === hotel.destinationId
            ? plannerDraft.customDestination
            : travelService.getDestinationBySlug(hotel.destinationId))
        : undefined,
    [hotel, plannerDraft.customDestination]
  );

  const proximityScore = useMemo(() => {
    if (!hotel) return null;
    const allScores = travelService.getRecommendedHotels(
      hotel.destinationId,
      plannerDraft.destinationId === hotel.destinationId
        ? plannerDraft.selectedAttractionIds
        : [],
      plannerDraft.customAttractions || [],
      plannerDraft.customHotels || []
    );
    return allScores.find((s) => s.hotel.id === hotel.id) || null;
  }, [
    hotel,
    plannerDraft.destinationId,
    plannerDraft.selectedAttractionIds,
    plannerDraft.customAttractions,
    plannerDraft.customHotels,
  ]);

  if (!hotel) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#2a1210]">
          Hotel Not Found
        </h1>
        <Link
          to="/hotels"
          className="inline-flex items-center gap-2 rounded-xl bg-[#7a1c1a] px-5 py-2.5 text-sm font-semibold text-[#f7f2e9] hover:bg-[#5e1412]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Hotels</span>
        </Link>
      </main>
    );
  }

  const nights = Math.max(
    1,
    getDaysBetween(plannerDraft.startDate, plannerDraft.endDate)
  );
  const saved = isWishlisted(hotel.id);

  const handleBookRoom = (room: RoomOption) => {
    const baseFareINR = room.pricePerNightINR * nights;
    openBookingCheckout({
      bookingType: 'hotel',
      title: `${hotel.name} — ${room.name}`,
      subtitle: `${nights} Nights • ${hotel.neighbourhood}, ${
        destination?.name || ''
      }`,
      travelDate: plannerDraft.startDate,
      returnOrCheckoutDate: plannerDraft.endDate,
      travellersCount: Math.min(room.maxGuests, plannerDraft.travellers),
      baseFareINR,
      taxesAndFeesINR: Math.round(baseFareINR * 0.12),
      metadata: {
        hotelId: hotel.id,
        roomId: room.id,
      },
    });
  };

  const handleUseInTripPlanner = () => {
    updatePlannerDraft({
      destinationId: hotel.destinationId,
      selectedHotelId: hotel.id,
      customItinerary: null,
    });
    showToast(`Added ${hotel.name} to your Trip Planner!`);
    navigate('/trip-planner/step-3');
  };

  return (
    <main className="min-h-screen bg-[#f3e3d6] py-8 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/hotels"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#7a1c1a] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Hotel Search</span>
          </Link>

          <div className="flex items-center gap-2">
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
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                saved
                  ? 'border-[#7a1c1a] bg-[#efe0cf] text-[#7a1c1a]'
                  : 'border-[#b8924a]/40 bg-[#f7f2e9] text-[#2a1210]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
              <span>{saved ? 'Saved' : 'Save Stay'}</span>
            </button>

            <button
              type="button"
              onClick={handleUseInTripPlanner}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7a1c1a] text-[#f7f2e9] px-4 py-2 text-xs font-bold hover:bg-[#5e1412] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#e0b860]" />
              <span>Use in Trip Planner</span>
            </button>
          </div>
        </div>

        {/* Hero Gallery + Summary */}
        <section className="rounded-3xl border border-[#b8924a]/40 bg-[#f7f2e9] overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 p-2 bg-[#efe0cf]">
            <div className="md:col-span-2 aspect-[16/10] overflow-hidden rounded-2xl">
              <img
                src={hotel.image}
                alt={hotel.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
              {hotel.gallery.slice(0, 2).map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="aspect-[16/10] md:aspect-auto md:h-full overflow-hidden rounded-2xl"
                >
                  <img
                    src={imgUrl}
                    alt={`${hotel.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#140b09] px-3 py-1 text-xs font-semibold text-[#e0b860]">
                  {hotel.propertyType}
                </span>
                <div className="flex items-center gap-0.5 text-[#a8823c]">
                  {Array.from({ length: hotel.starRating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <DataSourceBadge label="Sample Property" compact />
              </div>

              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2a1210]">
                  {hotel.name}
                </h1>
                <p className="flex items-center gap-1.5 text-sm text-[#6e5a52] mt-1">
                  <MapPin className="h-4 w-4 text-[#c7483b] shrink-0" />
                  <span>{hotel.address}</span>
                </p>
              </div>

              <p className="text-sm text-[#2a1210]/85 leading-relaxed">
                {hotel.shortSummary}
              </p>

              <div className="rounded-2xl bg-[#efe0cf] border border-[#b8924a]/45 p-4 text-xs sm:text-sm text-[#2a1210]">
                <strong className="text-[#7a1c1a]">Connectivity Highlight:</strong>{' '}
                {hotel.connectivityNote}
              </div>

              <OyoRedirectPanel
                hotel={hotel}
                cityName={destination?.name || hotel.neighbourhood}
                checkInDate={plannerDraft.startDate}
                checkOutDate={plannerDraft.endDate}
                travellers={plannerDraft.travellers}
                compact
                onSyncPrice={(nextPrice) => {
                  updatePlannerDraft({
                    hotelPriceOverrides: {
                      ...(plannerDraft.hotelPriceOverrides || {}),
                      [hotel.id]: nextPrice,
                    },
                  });
                  showToast(
                    `Synced ${hotel.name} rate to ${formatINR(nextPrice)}/night!`
                  );
                }}
              />

              {/* Facilities */}
              <div className="space-y-2">
                <h2 className="font-display text-base font-bold text-[#2a1210]">
                  Available Facilities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {hotel.facilities.map((fac) => (
                    <div
                      key={fac}
                      className="flex items-center gap-2 rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 px-3 py-2 text-xs font-medium text-[#2a1210]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Proximity & Price Box */}
            <aside className="rounded-2xl border border-[#b8924a]/40 bg-[#fbf6ee] p-5 space-y-4 self-start">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#6e5a52] block">
                    Sample Rate From
                  </span>
                  <span className="font-display text-3xl font-extrabold text-[#2a1210]">
                    {formatINR(hotel.pricePerNightINR)}
                  </span>
                  <span className="text-xs text-[#6e5a52]"> / night</span>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-xl bg-[#7a1c1a] text-[#e0b860] px-3 py-1 text-sm font-bold">
                    {hotel.guestScore.toFixed(1)} / 5
                  </span>
                  <span className="block text-xs text-[#6e5a52] mt-1">
                    {hotel.reviewCount} reviews
                  </span>
                </div>
              </div>

              {proximityScore && (
                <div className="rounded-xl bg-[#f7f2e9] border border-[#b8924a]/35 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                    <Navigation className="h-4 w-4" />
                    <span>
                      Avg. {proximityScore.avgDistanceKm} km from attractions
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-[#6e5a52]">
                    {proximityScore.perAttractionDistances.map((d) => (
                      <div
                        key={d.attractionId}
                        className="flex justify-between gap-2"
                      >
                        <span className="truncate">{d.name}</span>
                        <span className="font-semibold text-[#7a1c1a] shrink-0">
                          {d.distanceKm} km
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleBookRoom(hotel.rooms[0])}
                className="w-full rounded-xl bg-[#7a1c1a] py-3 text-sm font-bold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors cursor-pointer"
              >
                Book Standard Stay ({nights} Night{nights > 1 ? 's' : ''})
              </button>
            </aside>
          </div>
        </section>

        {/* Room Choices */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#2a1210]">
            Choose Your Room
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hotel.rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-2xl border border-[#b8924a]/35 bg-[#f7f2e9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-[#2a1210]">
                    {room.name}
                  </h3>
                  <div className="text-xs text-[#6e5a52]">
                    {room.bedType} • Max {room.maxGuests} Guests
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {room.breakfastIncluded && (
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                        Breakfast Included
                      </span>
                    )}
                    {room.cancellable && (
                      <span className="rounded-full bg-[#efe0cf] px-2.5 py-0.5 text-[11px] font-semibold text-[#7a1c1a]">
                        Flexible Sample Policy
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-left sm:text-right space-y-2 shrink-0">
                  <div className="font-display text-xl font-extrabold text-[#2a1210]">
                    {formatINR(room.pricePerNightINR)}
                    <span className="text-xs font-normal text-[#6e5a52]">
                      {' '}
                      / night
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookRoom(room)}
                    className="rounded-xl bg-[#7a1c1a] text-[#f7f2e9] px-5 py-2 text-xs font-bold hover:bg-[#5e1412] cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Guest Reviews */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-[#2a1210]">
            Guest Reviews
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hotel.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[#b8924a]/35 bg-[#f7f2e9] p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-sm font-bold text-[#2a1210]">
                      {rev.guestName}
                    </div>
                    <div className="text-xs text-[#6e5a52]">
                      {rev.travelType} • {rev.date}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#efe0cf] px-2.5 py-1 text-xs font-bold text-[#7a1c1a]">
                    <Star className="h-3.5 w-3.5 fill-current text-[#a8823c]" />
                    {rev.rating}
                  </span>
                </div>
                <p className="text-sm text-[#2a1210]/85">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>

        <PrototypeBanner />
      </div>
    </main>
  );
};
