import React, { useEffect, useState } from 'react';
import { Loader2, MapPin, Navigation } from 'lucide-react';
import { DESTINATIONS } from '../../data/destinations';
import { STARTING_CITIES } from '../../data/transportAndExtras';
import {
  GoogleCitySuggestion,
  matchCuratedDestination,
  searchIndianCitiesGooglePlaces,
} from '../../services/googlePlacesApi';

export interface CitySelectionPayload {
  cityName: string;
  fullLabel: string;
  placeId?: string;
  matchedDestinationId?: string;
}

interface GoogleCityAutocompleteInputProps {
  id?: string;
  label: string;
  mode: 'from' | 'destination';
  value: string;
  placeholder?: string;
  inputClassName?: string;
  labelClassName?: string;
  onChangeText?: (nextValue: string) => void;
  onSelectCity: (selection: CitySelectionPayload) => void;
}

/**
 * Google Places (New) powered city autocomplete for selecting From & Destination cities.
 * Combines curated Travking hubs with live Google Maps Places predictions across India.
 */
export const GoogleCityAutocompleteInput: React.FC<
  GoogleCityAutocompleteInputProps
> = ({
  id,
  label,
  mode,
  value,
  placeholder,
  inputClassName = 'stone-panel w-full rounded-xl px-3 py-2 text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none',
  labelClassName = 'block text-xs font-semibold text-[#6e5a52] mb-1',
  onChangeText,
  onSelectCity,
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<GoogleCitySuggestion[]>([]);

  useEffect(() => {
    const q = value.trim();
    if (!open || q.length < 2) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      searchIndianCitiesGooglePlaces(q).then((res) => {
        if (cancelled) return;

        if (mode === 'destination') {
          const qLower = q.toLowerCase();
          const matchingCurated: GoogleCitySuggestion[] = DESTINATIONS.filter(
            (d) =>
              d.name.toLowerCase().includes(qLower) ||
              d.state.toLowerCase().includes(qLower)
          ).map((d) => ({
            primaryName: d.name,
            fullText: `${d.name}, ${d.state} (Curated Hub)`,
            source: 'curated',
            matchedDestinationId: d.id,
          }));

          const merged = [...matchingCurated];
          res.forEach((item) => {
            const dup = merged.some(
              (m) =>
                m.primaryName.toLowerCase() === item.primaryName.toLowerCase() ||
                (m.matchedDestinationId &&
                  m.matchedDestinationId === item.matchedDestinationId)
            );
            if (!dup) merged.push(item);
          });
          setSuggestions(merged.slice(0, 7));
        } else {
          setSuggestions(res.slice(0, 6));
        }
        setLoading(false);
      });
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, open, mode]);

  const fallbackDefaults: GoogleCitySuggestion[] =
    mode === 'destination'
      ? DESTINATIONS.map((d) => ({
          primaryName: d.name,
          fullText: `${d.name}, ${d.state}`,
          source: 'curated' as const,
          matchedDestinationId: d.id,
        }))
      : STARTING_CITIES.map((city) => ({
          primaryName: city,
          fullText: `${city}, India`,
          source: 'curated' as const,
          matchedDestinationId: matchCuratedDestination(city)?.id,
        }));

  const itemsToShow =
    suggestions.length > 0 && value.trim().length >= 2
      ? suggestions
      : fallbackDefaults;

  return (
    <div className="relative">
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="relative">
        {mode === 'destination' ? (
          <MapPin className="h-3.5 w-3.5 text-[#7a1c1a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        ) : (
          <Navigation className="h-3.5 w-3.5 text-[#a8823c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 180)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
            } else if (e.key === 'Enter' && open && itemsToShow.length > 0) {
              const first = itemsToShow[0];
              if (
                value.trim().length >= 2 &&
                suggestions.length > 0 &&
                first.primaryName.toLowerCase() !== value.trim().toLowerCase()
              ) {
                e.preventDefault();
                onSelectCity({
                  cityName: first.primaryName,
                  fullLabel: first.fullText,
                  placeId: first.placeId,
                  matchedDestinationId: first.matchedDestinationId,
                });
                setOpen(false);
              }
            }
          }}
          onChange={(e) => {
            onChangeText?.(e.target.value);
            setOpen(true);
          }}
          placeholder={
            placeholder ||
            (mode === 'destination'
              ? 'Search destination (Google Maps)...'
              : 'Search starting city...')
          }
          className={`${inputClassName} pl-8 pr-7`}
        />
        {loading && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7a1c1a] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
      </div>

      {open && itemsToShow.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 rounded-xl border border-[#b8924a]/45 bg-[#fbf6ee] shadow-lg max-h-56 overflow-y-auto">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#b8924a]/20 bg-[#f3e3d6]/70 text-[10px] font-semibold text-[#6e5a52]">
            <span>
              {suggestions.length > 0 && value.trim().length >= 2
                ? 'Google Maps Places Suggestions'
                : mode === 'destination'
                ? 'Popular Hubs · Or type any Indian city'
                : 'Major Cities · Or type any city'}
            </span>
            <span className="text-[#15803D]">Google Maps</span>
          </div>
          {itemsToShow.map((item, idx) => (
            <button
              key={`${item.placeId || item.primaryName}-${idx}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectCity({
                  cityName: item.primaryName,
                  fullLabel: item.fullText,
                  placeId: item.placeId,
                  matchedDestinationId: item.matchedDestinationId,
                });
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs text-[#2a1210] hover:bg-[#efe0cf] hover:text-[#7a1c1a] flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate font-medium">{item.fullText}</span>
              <span className="shrink-0 text-[10px] font-semibold text-[#a8823c]">
                {item.source === 'google_places'
                  ? 'Google'
                  : item.source === 'curated'
                  ? 'Hub'
                  : 'OSM'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
