import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MapPin } from 'lucide-react';
import { Destination } from '../../types/travel';
import { useTravking } from '../../context/TravkingContext';
import { formatINR } from '../../utils/geoAndFormat';

interface DestinationCardProps {
  destination: Destination;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
}) => {
  const { isWishlisted, toggleWishlist } = useTravking();
  const saved = isWishlisted(destination.id);

  return (
    <article className="cream-card group flex flex-col overflow-hidden rounded-2xl transition-all hover:border-[#7a1c1a]/50 hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#efe0cf]">
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.state}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140b09]/80 via-[#140b09]/20 to-transparent" />
        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              kind: 'destination',
              refId: destination.id,
              title: destination.name,
              subtitle: destination.state,
              image: destination.image,
              priceLabel: `From ${formatINR(destination.startingBudgetPerDayINR)}/day`,
            })
          }
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer ${
            saved
              ? 'bg-[#7a1c1a] text-[#e0b860]'
              : 'bg-[#f7f2e9]/90 text-[#2a1210] hover:bg-[#f7f2e9]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-[#f7f2e9]">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#e0b860]">
              <MapPin className="h-3 w-3 text-[#e0b860]" />
              <span>{destination.state}</span>
            </div>
            <h3 className="font-display text-lg font-bold leading-tight hero-text-shadow">
              {destination.name}
            </h3>
          </div>
          <span className="rounded-full bg-[#f7f2e9]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#7a1c1a]">
            {formatINR(destination.startingBudgetPerDayINR)}/day
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div>
          <p className="text-xs font-semibold text-[#7a1c1a] mb-1">
            {destination.tagline}
          </p>
          <p className="text-xs sm:text-sm text-[#6e5a52] line-clamp-2 leading-relaxed">
            {destination.shortDescription}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-[#b8924a]/25">
          <div className="flex flex-wrap gap-1">
            {destination.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#fbf6ee] border border-[#b8924a]/35 px-2.5 py-0.5 text-[10.5px] font-medium text-[#6e5a52]"
              >
                {tag}
              </span>
            ))}
          </div>
          <Link
            to={`/destinations/${destination.slug}`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#7a1c1a] px-3 py-1.5 text-xs font-semibold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors shrink-0"
          >
            <span>Explore</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#e0b860]" />
          </Link>
        </div>
      </div>
    </article>
  );
};
