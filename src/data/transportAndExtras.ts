import {
  CustomerTestimonial,
  HolidayPackage,
  LocalGuide,
  TransportRoute,
  TravelOffer,
  TripCategoryId,
} from '../types/travel';
import { DESTINATIONS } from './destinations';

export const STARTING_CITIES = [
  'Bengaluru',
  'Mumbai',
  'New Delhi',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Kochi',
];

/**
 * Generates realistic Bus, Train, Flight, and Cab sample routes for any
 * starting city -> destination pair so every search & Trip Planner works seamlessly.
 */
export function getRoutesForTrip(
  fromCity: string,
  destinationId: string,
  destinationNameFallback?: string
): TransportRoute[] {
  const dest = DESTINATIONS.find((d) => d.id === destinationId);
  const toCity = dest ? dest.name : destinationNameFallback || destinationId || 'Mysore';
  const origin = fromCity.trim() || 'Bengaluru';

  const cityOffset =
    origin.toLowerCase() === toCity.toLowerCase() ? 0 : (origin.length % 4) + 1;

  const baseBusFare =
    destinationId === 'mysore' || destinationId === 'ooty'
      ? 520 + cityOffset * 140
      : 890 + cityOffset * 190;
  const baseTrainFare =
    destinationId === 'mysore' || destinationId === 'jaipur'
      ? 360 + cityOffset * 110
      : 680 + cityOffset * 150;

  return [
    // BUSES (Core Travking Transport)
    {
      id: `bus-${destinationId}-1`,
      mode: 'bus',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'Travking Express Volvo Multi-Axle',
      serviceCode: 'TK-V94',
      departureTime: '21:30',
      arrivalTime: '06:15',
      durationLabel: `${7 + cityOffset}h 45m`,
      travelClass: 'AC Sleeper (2+1)',
      fareINR: baseBusFare + 450,
      stopsLabel: 'Direct Overnight',
      amenities: ['Reading Light', 'Blanket', 'USB Charging', 'GPS Tracked'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },
    {
      id: `bus-${destinationId}-2`,
      mode: 'bus',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'State Deluxe Airavat / Intercity Express',
      serviceCode: 'ST-208',
      departureTime: '07:15',
      arrivalTime: '14:40',
      durationLabel: `${6 + cityOffset}h 25m`,
      travelClass: 'AC Semi-Sleeper',
      fareINR: baseBusFare,
      stopsLabel: '1 Highway Refreshment Stop',
      amenities: ['Pushback Seat', 'Water Bottle', 'Live Bus Stand Drop'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },
    {
      id: `bus-${destinationId}-3`,
      mode: 'bus',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'Budget Connect Non-AC Seater',
      serviceCode: 'BC-114',
      departureTime: '13:45',
      arrivalTime: '21:00',
      durationLabel: `${6 + cityOffset}h 15m`,
      travelClass: '2+2 Pushback Seater',
      fareINR: Math.max(320, baseBusFare - 240),
      stopsLabel: '2 Express Stops',
      amenities: ['Economical Fare', 'Central Stand Arrival'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },

    // TRAINS (Core Travking Transport)
    {
      id: `train-${destinationId}-1`,
      mode: 'train',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: `${toCity} Shatabdi / Intercity Superfast`,
      serviceCode: '12084 SF',
      departureTime: '06:05',
      arrivalTime: '12:50',
      durationLabel: `${5 + cityOffset}h 45m`,
      travelClass: 'AC Chair Car (CC)',
      fareINR: baseTrainFare + 320,
      stopsLabel: '3 Major Junctions',
      amenities: ['Reserved Seat', 'Onboard Pantry', 'High Punctuality'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },
    {
      id: `train-${destinationId}-2`,
      mode: 'train',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: `${toCity} Overnight Mail Express`,
      serviceCode: '16522 EXP',
      departureTime: '22:10',
      arrivalTime: '06:40',
      durationLabel: `${7 + cityOffset}h 30m`,
      travelClass: '3AC Economy (3E)',
      fareINR: baseTrainFare + 180,
      stopsLabel: '5 Stops',
      amenities: ['Linen Included', 'Night Journey Saver', 'Station Hub Drop'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },
    {
      id: `train-${destinationId}-3`,
      mode: 'train',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'Janata Budget Rail Express',
      serviceCode: '12618 SL',
      departureTime: '16:20',
      arrivalTime: '01:05',
      durationLabel: `${7 + cityOffset}h 45m`,
      travelClass: 'Sleeper Class (SL)',
      fareINR: baseTrainFare,
      stopsLabel: '6 Stops',
      amenities: ['Ultra-Budget Fare', 'Spacious Berth'],
      seatsNotice: 'Sample prototype timetable',
      dataSource: 'sample',
    },

    // FLIGHTS
    {
      id: `flight-${destinationId}-1`,
      mode: 'flight',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'IndiSky Airways',
      serviceCode: 'IS-412',
      departureTime: '08:30',
      arrivalTime: '10:15',
      durationLabel: '1h 45m',
      travelClass: 'Economy Saver',
      fareINR: 3950 + cityOffset * 480,
      stopsLabel: 'Non-stop',
      amenities: ['7kg Cabin Bag', '15kg Check-in', 'Web Check-in Ready'],
      seatsNotice: 'Sample prototype schedule',
      dataSource: 'sample',
    },
    {
      id: `flight-${destinationId}-2`,
      mode: 'flight',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'VayuJet Connect',
      serviceCode: 'VJ-809',
      departureTime: '17:45',
      arrivalTime: '19:40',
      durationLabel: '1h 55m',
      travelClass: 'Flex Economy',
      fareINR: 4680 + cityOffset * 510,
      stopsLabel: 'Non-stop',
      amenities: ['Complimentary Snack', 'Free Seat Choice', '15kg Check-in'],
      seatsNotice: 'Sample prototype schedule',
      dataSource: 'sample',
    },

    // CABS
    {
      id: `cab-${destinationId}-1`,
      mode: 'cab',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'Travking Outstation Sedan (Dzire / Etios)',
      serviceCode: 'CAB-SEDAN',
      departureTime: 'Flexible Pickup',
      arrivalTime: 'Door-to-Door',
      durationLabel: `${5 + cityOffset}h approx.`,
      travelClass: '4-Seater AC Sedan',
      fareINR: 3400 + cityOffset * 650,
      stopsLabel: 'Custom Pit-stops Allowed',
      amenities: ['Doorstep Pickup', 'Verified Chauffeur', 'Luggage Carrier'],
      seatsNotice: 'Sample estimated outstation fare',
      dataSource: 'sample',
    },
    {
      id: `cab-${destinationId}-2`,
      mode: 'cab',
      fromCity: origin,
      toDestinationId: destinationId,
      toCity,
      operatorName: 'Travking Family SUV (Innova Crysta)',
      serviceCode: 'CAB-SUV',
      departureTime: 'Flexible Pickup',
      arrivalTime: 'Door-to-Door',
      durationLabel: `${5 + cityOffset}h approx.`,
      travelClass: '6-Seater AC SUV',
      fareINR: 4900 + cityOffset * 820,
      stopsLabel: 'Custom Pit-stops Allowed',
      amenities: ['Captain Seats', 'Hill-Drive Certified', 'Spacious Boot'],
      seatsNotice: 'Sample estimated outstation fare',
      dataSource: 'sample',
    },
  ];
}

export const HOLIDAY_PACKAGES: HolidayPackage[] = [
  {
    id: 'pkg-mysore-heritage',
    title: 'Royal Mysore & Chamundi 3-Day Budget Escape',
    destinationId: 'mysore',
    destinationName: 'Mysore',
    durationDays: 3,
    durationNights: 2,
    startingFromCity: 'Bengaluru',
    transportIncluded: 'Train',
    pricePerPersonINR: 5499,
    highlights: [
      'Round-trip AC Chair Car train tickets',
      '2 Nights centrally located hotel near Mysore Palace',
      'Curated Devaraja Market & Brindavan twilight plan',
    ],
    category: 'family',
    image: '/images/dest-mysore.jpg',
    dataSource: 'sample',
  },
  {
    id: 'pkg-manali-volvo',
    title: 'Manali Pine Valley & Solang Explorer',
    destinationId: 'manali',
    destinationName: 'Manali',
    durationDays: 4,
    durationNights: 3,
    startingFromCity: 'New Delhi',
    transportIncluded: 'Bus',
    pricePerPersonINR: 7999,
    highlights: [
      'Overnight Volvo AC Sleeper from Delhi',
      '3 Nights timber lodge near Hadimba & Old Manali',
      'Guided Jogini Falls & Solang Valley day plan',
    ],
    category: 'solo',
    image: '/images/dest-manali.jpg',
    dataSource: 'sample',
  },
  {
    id: 'pkg-varanasi-sacred',
    title: 'Kashi & Sarnath Peaceful Devotional Retreat',
    destinationId: 'varanasi',
    destinationName: 'Varanasi',
    durationDays: 3,
    durationNights: 2,
    startingFromCity: 'New Delhi',
    transportIncluded: 'Train',
    pricePerPersonINR: 5890,
    highlights: [
      '3AC Express rail connectivity',
      'Riverfront heritage haveli between Assi & Dashashwamedh',
      'Sunrise boat tour & Sarnath Stupa itinerary',
    ],
    category: 'devotional',
    image: '/images/dest-varanasi.jpg',
    dataSource: 'sample',
  },
  {
    id: 'pkg-kerala-canals',
    title: 'Alleppey Backwaters & Marari Slow Living',
    destinationId: 'kerala',
    destinationName: 'Kerala',
    durationDays: 4,
    durationNights: 3,
    startingFromCity: 'Bengaluru',
    transportIncluded: 'Bus',
    pricePerPersonINR: 8650,
    highlights: [
      'Overnight AC Sleeper bus to Alappuzha hub',
      '3 Nights canal-side cottage with Kerala breakfast',
      'Private wooden shikara cruise & Marari sunset beach',
    ],
    category: 'family',
    image: '/images/dest-kerala.jpg',
    dataSource: 'sample',
  },
  {
    id: 'pkg-jaipur-pink',
    title: 'Jaipur Forts & Heritage Bazaars Weekend',
    destinationId: 'jaipur',
    destinationName: 'Jaipur',
    durationDays: 3,
    durationNights: 2,
    startingFromCity: 'New Delhi',
    transportIncluded: 'Train',
    pricePerPersonINR: 6250,
    highlights: [
      'Morning Shatabdi Express seats',
      'Central haveli 1.2 km from Hawa Mahal & City Palace',
      'Amer Fort & Nahargarh sunset walk template',
    ],
    category: 'solo',
    image: '/images/dest-jaipur.jpg',
    dataSource: 'sample',
  },
  {
    id: 'pkg-kashmir-alpine',
    title: 'Srinagar Dal Lake & Gulmarg Scenic Plan',
    destinationId: 'kashmir',
    destinationName: 'Kashmir',
    durationDays: 5,
    durationNights: 4,
    startingFromCity: 'New Delhi',
    transportIncluded: 'Flight',
    pricePerPersonINR: 15900,
    highlights: [
      '3 Nights Boulevard Road heated hotel + 1 Night Dal Houseboat',
      'Morning shikara tour & Mughal Gardens loop',
      'Gulmarg day excursion with prepaid transport tips',
    ],
    category: 'All-Rounder',
    image: '/images/dest-kashmir.jpg',
    dataSource: 'sample',
  },
];

export const VERIFIED_LOCAL_GUIDES: LocalGuide[] = [
  {
    id: 'guide-1',
    destinationId: 'mysore',
    name: 'Narasimha Rao',
    languages: ['English', 'Kannada', 'Hindi'],
    specialty: 'Wodeyar Palace Architecture & Spice Markets',
    experienceYears: 9,
    rating: 4.9,
    verifiedSince: '2022',
    dailyRateINR: 1200,
    bio: 'Certified heritage storyteller who helps small groups explore Mysore Palace secrets and hidden breakfast spots.',
    dataSource: 'sample',
  },
  {
    id: 'guide-2',
    destinationId: 'jaipur',
    name: 'Gayatri Rathore',
    languages: ['English', 'Hindi', 'French'],
    specialty: 'Rajput Forts, Astronomical Jantar Mantar & Textiles',
    experienceYears: 7,
    rating: 4.8,
    verifiedSince: '2023',
    dailyRateINR: 1400,
    bio: 'Architectural historian leading sunrise Walled City walks without pushy souvenir detours.',
    dataSource: 'sample',
  },
  {
    id: 'guide-3',
    destinationId: 'varanasi',
    name: 'Pt. Shivam Mishra',
    languages: ['Hindi', 'English', 'Sanskrit'],
    specialty: 'Sacred Ghat History, Subah-e-Banaras & Sarnath',
    experienceYears: 12,
    rating: 4.9,
    verifiedSince: '2021',
    dailyRateINR: 1100,
    bio: 'Lifelong Banaras scholar guiding calm devotional visits, sunrise boat rituals, and family-friendly temple access.',
    dataSource: 'sample',
  },
  {
    id: 'guide-4',
    destinationId: 'manali',
    name: 'Tenzin Thakur',
    languages: ['English', 'Hindi', 'Pahadi'],
    specialty: 'Cedar Forest Trails, Village Homestays & Snow Safety',
    experienceYears: 8,
    rating: 4.8,
    verifiedSince: '2022',
    dailyRateINR: 1350,
    bio: 'NIM-certified mountain trek leader specializing in safe solo and family trails around Old Manali and Solang.',
    dataSource: 'sample',
  },
  {
    id: 'guide-5',
    destinationId: 'kerala',
    name: 'Asha Menon',
    languages: ['English', 'Malayalam', 'Tamil'],
    specialty: 'Backwater Ecology, Coir Crafts & Temple Heritage',
    experienceYears: 6,
    rating: 4.8,
    verifiedSince: '2023',
    dailyRateINR: 1250,
    bio: 'Local naturalist curating quiet village canal walks and authentic banana-leaf spice tastings.',
    dataSource: 'sample',
  },
  {
    id: 'guide-6',
    destinationId: 'udaipur',
    name: 'Harshvardhan Solanki',
    languages: ['English', 'Hindi'],
    specialty: 'Mewar Lake Heritage & Sunset Photography Spots',
    experienceYears: 10,
    rating: 4.9,
    verifiedSince: '2021',
    dailyRateINR: 1300,
    bio: 'Helps travellers skip queues around City Palace and find peaceful rooftop views over Lake Pichola.',
    dataSource: 'sample',
  },
];

export const TRAVEL_OFFERS: TravelOffer[] = [
  {
    id: 'offer-myrules',
    code: 'MYRULES15',
    title: '15% Off Custom 3-Step Trip Plans',
    description:
      'Combine Bus/Train + Centrally Located Hotel inside Build Your Own Trip (Sample Promo).',
    discountPercent: 15,
    minSpendINR: 3000,
    applicableOn: ['TripPlan', 'All'],
    validTill: '2027-03-31',
    dataSource: 'sample',
  },
  {
    id: 'offer-railbus',
    code: 'RAILBUS400',
    title: 'Flat ₹400 Off Overnight Bus & Train Routes',
    description:
      'Applicable on AC Sleeper buses and 3AC / Chair Car rail bookings above ₹1,500.',
    flatDiscountINR: 400,
    minSpendINR: 1500,
    applicableOn: ['Buses', 'Trains', 'All'],
    validTill: '2027-02-28',
    dataSource: 'sample',
  },
  {
    id: 'offer-centralstay',
    code: 'CENTRAL12',
    title: '12% Off Hotels Within 2 km of Top Attractions',
    description:
      'Save on centrally located partner stays across Mysore, Jaipur, Varanasi, and Goa.',
    discountPercent: 12,
    minSpendINR: 2500,
    applicableOn: ['Hotels', 'All'],
    validTill: '2027-03-15',
    dataSource: 'sample',
  },
];

export const CUSTOMER_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'test-1',
    name: 'Priyanka Deshmukh',
    city: 'Pune',
    tripRoute: 'Pune → Goa (Bus + Fontainhas Stay)',
    tripType: 'Solo Trip',
    rating: 5,
    quote:
      'Instead of booking a random faraway hotel, Travking matched my stay 600 m from Fontainhas and Old Goa buses. Saved ₹3,200 on cabs alone.',
    savedPercent: 24,
  },
  {
    id: 'test-2',
    name: 'Suresh & Kavita Iyer',
    city: 'Chennai',
    tripRoute: 'Chennai → Mysore (Shatabdi Train + Central Hotel)',
    tripType: 'Family Trip',
    rating: 5,
    quote:
      'The 3-step planner let us move Chamundi Hills to Day 2 morning and keep Day 1 light for our parents. Truly our journey, our rules.',
    savedPercent: 19,
  },
  {
    id: 'test-3',
    name: 'Anirudh Kulkarni',
    city: 'Hyderabad',
    tripRoute: 'Hyderabad → Varanasi (3AC Rail + Ghat Haveli)',
    tripType: 'Devotional Trip',
    rating: 5,
    quote:
      'Having train timings, Assi Ghat distance, satvik breakfast spots, and a day-wise schedule in one clean plan removed every ounce of travel stress.',
    savedPercent: 22,
  },
];

export interface TripCategoryMeta {
  id: TripCategoryId;
  title: string;
  subtitle: string;
  tagline: string;
  image: string;
  description: string;
  highlights: string[];
  recommendedDestinationIds: string[];
  samplePlanNote: string;
}

export const TRIP_CATEGORIES: Record<TripCategoryId, TripCategoryMeta> = {
  solo: {
    id: 'solo',
    title: 'Solo Trips',
    subtitle: 'Independent, Budget-Smart & Safe Central Stays',
    tagline: 'Travel light, walk more, and set your own pace.',
    image: '/images/cat-solo.jpg',
    description:
      'Designed for independent explorers who prefer overnight trains or Volvo buses, well-connected central neighbourhoods, walkable markets, and verified local guides on demand.',
    highlights: [
      'Hotels scored for safe, brightly lit transit hubs & walkable attractions',
      'Affordable single-traveller bus, train & hostel/homestay combinations',
      'Flexible morning-to-evening schedules you can swap anytime',
    ],
    recommendedDestinationIds: ['manali', 'goa', 'bengaluru', 'udaipur', 'varanasi'],
    samplePlanNote:
      'Click any destination below to pre-load a solo-optimized 3-step budget plan.',
  },
  family: {
    id: 'family',
    title: 'Family Trips',
    subtitle: 'Unhurried Days, Comfortable Stays & Zero Commute Stress',
    tagline: 'Central hotels near attractions so nobody gets tired in traffic.',
    image: '/images/cat-family.jpg',
    description:
      'Curated for multi-generational families wanting spacious rooms, reliable breakfast dining nearby, daytime Shatabdi trains or SUVs, and balanced half-day sightseeing.',
    highlights: [
      'Centrally located 3–5 star hotels within 2–3 km of core monuments',
      'Trusted vegetarian & family-friendly dining picks near every stop',
      'Balanced pacing with built-in afternoon rest breaks',
    ],
    recommendedDestinationIds: ['mysore', 'ooty', 'kerala', 'jaipur', 'kashmir'],
    samplePlanNote:
      'Pre-select family favourites and adjust rooms, dates, and meal stops in seconds.',
  },
  devotional: {
    id: 'devotional',
    title: 'Devotional Trips',
    subtitle: 'Peaceful Temple Circuits, Dawn Darshans & River Ghats',
    tagline: 'Thoughtfully timed around morning rituals and evening aartis.',
    image: '/images/cat-devotional.jpg',
    description:
      'Crafted for sacred journeys across Varanasi, Mysore Chamundi Hills, Old Goa shrines, Ambalapuzha, and Jaipur — aligning stay proximity and dawn rail arrivals with temple timings.',
    highlights: [
      'Walkable stays near main ghats and temple corridors',
      'Pure-vegetarian & satvik dining recommendations nearby',
      'Verified cultural guides for stress-free darshan & heritage walks',
    ],
    recommendedDestinationIds: ['varanasi', 'mysore', 'jaipur', 'kerala', 'udaipur'],
    samplePlanNote:
      'Customize dawn rituals, temple visits, and calm rest windows effortlessly.',
  },
};
