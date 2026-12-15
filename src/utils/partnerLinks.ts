import { Hotel, TransportRoute } from '../types/travel';

export interface CoachOption {
  code: string;
  label: string;
  estimatedFareINR: number;
}

const COACH_LABEL_MAP: Record<string, { label: string; multiplier: number }> = {
  SL: { label: 'Sleeper Class (SL)', multiplier: 0.42 },
  '2S': { label: 'Second Sitting (2S)', multiplier: 0.28 },
  '3E': { label: 'AC 3 Economy (3E)', multiplier: 0.88 },
  '3A': { label: 'AC 3 Tier (3A)', multiplier: 1.0 },
  '2A': { label: 'AC 2 Tier (2A)', multiplier: 1.44 },
  '1A': { label: 'First AC (1A)', multiplier: 2.38 },
  CC: { label: 'AC Chair Car (CC)', multiplier: 0.86 },
  EC: { label: 'Exec. Chair Car (EC)', multiplier: 1.68 },
};

/**
 * Normalizes a route's travel class label into a standard Indian Railways coach code.
 */
export function extractCoachCode(travelClassLabel?: string): string {
  const raw = (travelClassLabel || '').trim();
  if (!raw) return '3A';

  const parenOrToken = raw.match(/\b(1A|2A|3A|3E|SL|CC|EC|2S)\b/i);
  if (parenOrToken) {
    return parenOrToken[1].toUpperCase();
  }

  const upper = raw.toUpperCase();
  if (upper.includes('EXEC') || upper.includes('EC')) return 'EC';
  if (upper.includes('CHAIR CAR') || upper.includes('CC')) return 'CC';
  if (upper.includes('FIRST AC') || upper.includes('1AC')) return '1A';
  if (upper.includes('2AC') || upper.includes('2 TIER')) return '2A';
  if (upper.includes('3E') || upper.includes('ECONOMY')) return '3E';
  if (upper.includes('3AC') || upper.includes('3 TIER')) return '3A';
  if (upper.includes('SECOND SITTING') || upper.includes('2S')) return '2S';
  if (upper.includes('SLEEPER')) return 'SL';
  return '3A';
}

/**
 * Returns full display label (e.g., "AC 3 Tier (3A)") for an IRCTC coach code.
 */
export function formatCoachClassLabel(code: string): string {
  const normalized = code.trim().toUpperCase();
  return COACH_LABEL_MAP[normalized]?.label || normalized;
}

/**
 * Derives selectable Indian Railways coach classes & scaled fares for any train route.
 */
export function getCoachOptionsForTrain(route: TransportRoute): CoachOption[] {
  const currentCode = extractCoachCode(route.travelClass);
  const currentMult = COACH_LABEL_MAP[currentCode]?.multiplier || 1.0;
  const baseline3AFare = Math.max(240, Math.round(route.fareINR / currentMult));

  let codes: string[];
  if (Array.isArray(route.availableClasses) && route.availableClasses.length > 0) {
    codes = route.availableClasses
      .map((c) => extractCoachCode(c))
      .filter((c, i, arr) => COACH_LABEL_MAP[c] && arr.indexOf(c) === i);
  } else {
    const combined = `${route.operatorName} ${route.travelClass}`.toUpperCase();
    if (
      combined.includes('VANDE') ||
      combined.includes('SHATABDI') ||
      combined.includes('CHAIR') ||
      currentCode === 'CC' ||
      currentCode === 'EC'
    ) {
      codes = ['2S', 'CC', 'EC'];
    } else if (combined.includes('RAJDHANI') || combined.includes('DURONTO')) {
      codes = ['3A', '2A', '1A'];
    } else {
      codes = ['SL', '3E', '3A', '2A', '1A'];
    }
  }

  if (!codes.includes(currentCode) && COACH_LABEL_MAP[currentCode]) {
    codes = [...codes, currentCode];
  }

  return codes.map((code) => {
    const meta = COACH_LABEL_MAP[code] || { label: code, multiplier: 1 };
    const fare =
      code === currentCode
        ? route.fareINR
        : Math.max(120, Math.round((baseline3AFare * meta.multiplier) / 10) * 10);
    return {
      code,
      label: meta.label,
      estimatedFareINR: fare,
    };
  });
}

/**
 * Detects whether a Google Maps hotel listing belongs to the OYO network.
 */
export function isOyoBrandName(name: string, websiteUri?: string): boolean {
  const n = (name || '').toLowerCase();
  const w = (websiteUri || '').toLowerCase();
  if (w.includes('oyorooms.com')) return true;
  return /\boyo\b|oyo\s*rooms|oyorooms|townhouse\s*oak|oyo\s*townhouse|collection\s*o|capital\s*o|spot\s*on|flagship\b.*\boyo|silverkey|palette\s*by\s*oyo/i.test(
    n
  );
}

/**
 * Builds the best official OYO Rooms URL for the selected hotel.
 * Uses the property's direct oyorooms.com websiteUri returned by Google Maps when present,
 * otherwise opens OYO's official search page targeting that exact selected hotel & dates.
 */
export function buildOyoOfficialUrl(
  hotel: Pick<Hotel, 'name' | 'neighbourhood' | 'address' | 'websiteUri' | 'oyoOfficialUrl'>,
  cityName: string,
  checkInDate?: string,
  checkOutDate?: string,
  guests = 2
): { url: string; isDirectProperty: boolean } {
  const safeGuests = Math.max(1, guests);
  const rooms = Math.max(1, Math.ceil(safeGuests / 2));
  const rawWebsite = hotel.oyoOfficialUrl || hotel.websiteUri || '';

  if (rawWebsite && /oyorooms\.com/i.test(rawWebsite)) {
    try {
      const parsed = new URL(rawWebsite);
      if (checkInDate) parsed.searchParams.set('checkin', checkInDate);
      if (checkOutDate) parsed.searchParams.set('checkout', checkOutDate);
      parsed.searchParams.set('guests', String(safeGuests));
      parsed.searchParams.set('rooms', String(rooms));
      return {
        url: parsed.toString(),
        isDirectProperty: !parsed.pathname.startsWith('/search'),
      };
    } catch {
      return { url: rawWebsite, isDirectProperty: true };
    }
  }

  const locationQuery = cityName
    ? `${hotel.name}, ${cityName}, India`
    : `${hotel.name}, India`;

  const params = new URLSearchParams({
    location: locationQuery,
    guests: String(safeGuests),
    rooms: String(rooms),
  });
  if (checkInDate) params.set('checkin', checkInDate);
  if (checkOutDate) params.set('checkout', checkOutDate);

  return {
    url: `https://www.oyorooms.com/search?${params.toString()}`,
    isDirectProperty: false,
  };
}

/**
 * Formats YYYY-MM-DD into DD/MM/YYYY as used by IRCTC NGeT date picker.
 */
export function formatIrctcDisplayDate(yyyyMmDd: string): string {
  const clean = (yyyyMmDd || '').trim();
  const parts = clean.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return clean;
}

export interface IrctcConfirmationHandoff {
  irctcUrl: string;
  trainNumber: string;
  trainName: string;
  fromStation: string;
  toStation: string;
  coachCode: string;
  coachLabel: string;
  journeyDateIso: string;
  journeyDateIrctc: string;
  clipboardSummary: string;
}

/**
 * Builds the official IRCTC handoff details & clipboard payload for the selected
 * train, coach class, and journey date.
 */
export function buildIrctcConfirmationHandoff(input: {
  route: TransportRoute;
  travelDate: string;
  travellers: number;
}): IrctcConfirmationHandoff {
  const coachCode = extractCoachCode(input.route.travelClass);
  const coachLabel = formatCoachClassLabel(coachCode);
  const fromStation = input.route.stationCodes?.from
    ? `${input.route.fromCity}`
    : input.route.fromCity;
  const toStation = input.route.stationCodes?.to
    ? `${input.route.toCity}`
    : input.route.toCity;
  const journeyDateIrctc = formatIrctcDisplayDate(input.travelDate);

  const clipboardSummary = [
    `Train: #${input.route.serviceCode} ${input.route.operatorName}`,
    `Route: ${fromStation} -> ${toStation}`,
    `Coach Class: ${coachLabel}`,
    `Journey Date: ${journeyDateIrctc}`,
    `Travellers: ${input.travellers}`,
  ].join(' | ');

  return {
    irctcUrl: 'https://www.irctc.co.in/nget/train-search',
    trainNumber: input.route.serviceCode,
    trainName: input.route.operatorName,
    fromStation,
    toStation,
    coachCode,
    coachLabel,
    journeyDateIso: input.travelDate,
    journeyDateIrctc,
    clipboardSummary,
  };
}
