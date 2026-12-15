import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Printer,
  Receipt,
  ShieldCheck,
  Tag,
  Ticket,
} from 'lucide-react';
import { useTravking } from '../../context/TravkingContext';
import { TRAVEL_OFFERS } from '../../data/transportAndExtras';
import { travelService } from '../../services/travelService';
import {
  Attraction,
  BookingRecord,
  Destination,
  Hotel,
  ItineraryItem,
  LocalTransportOption,
  TransportRoute,
} from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';
import {
  buildIrctcConfirmationHandoff,
  buildOyoOfficialUrl,
} from '../../utils/partnerLinks';
import { TripBudgetBreakdown } from './LiveTripBudgetBar';

interface FinalTicketAndBillsSectionProps {
  fromCity: string;
  destination: Destination;
  startDate: string;
  endDate: string;
  transport: TransportRoute | null;
  returnTransport: TransportRoute | null;
  returnMode: 'bus' | 'train';
  hotel: Hotel | null;
  selectedAttractions: Attraction[];
  activeItinerary: ItineraryItem[];
  localTransport: LocalTransportOption | null;
  breakdown: TripBudgetBreakdown;
  irctcPortalUrl: string;
  onToggleReturnTransport: (includeReturn: boolean) => void;
  onChangeReturnMode: (nextMode: 'bus' | 'train') => void;
  onJumpToTransportStep: () => void;
  onOpenFullModalCheckout: () => void;
}

type ConfirmScope = 'ticket_only' | 'ticket_and_hotel' | 'full_trip';

/**
 * Step 4 Final Section providing:
 * 1. Direct Ticket / Trip Confirmation with One-Way vs Round-Trip option & E-Pass confirmation.
 * 2. Complete All Bills section (Current Trip 4-part itemized invoice + All Confirmed Bills ledger).
 */
export const FinalTicketAndBillsSection: React.FC<
  FinalTicketAndBillsSectionProps
> = ({
  fromCity,
  destination,
  startDate,
  endDate,
  transport,
  returnTransport,
  returnMode,
  hotel,
  selectedAttractions,
  activeItinerary,
  localTransport,
  breakdown,
  irctcPortalUrl,
  onToggleReturnTransport,
  onChangeReturnMode,
  onJumpToTransportStep,
  onOpenFullModalCheckout,
}) => {
  const { userProfile, bookings, addBooking } = useTravking();

  const [confirmScope, setConfirmScope] = useState<ConfirmScope>('ticket_only');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    | 'UPI Gateway Placeholder'
    | 'Card Gateway Placeholder'
    | 'NetBanking Placeholder'
  >('UPI Gateway Placeholder');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountINR, setDiscountINR] = useState(0);
  const [acknowledgeSample, setAcknowledgeSample] = useState(true);
  const [formError, setFormError] = useState('');
  const [confirmedTicket, setConfirmedTicket] = useState<BookingRecord | null>(
    null
  );

  useEffect(() => {
    if (userProfile.isSignedIn) {
      setContactName((prev) => prev || userProfile.name);
      setContactEmail((prev) => prev || userProfile.email);
      setContactPhone((prev) => prev || userProfile.phone);
    }
  }, [userProfile]);

  const paidCustomStops = activeItinerary.filter(
    (item) => item.itemType === 'custom' && item.estimatedCostINR > 0
  );
  const activeAttractionsForBill = activeItinerary.filter(
    (item) => item.itemType === 'attraction'
  );

  const selectedScopeNumbers = (() => {
    const returnText =
      breakdown.includeReturnTransport && returnTransport
        ? ` + Return (${returnTransport.mode.toUpperCase()}): ${returnTransport.operatorName}`
        : '';
    if (confirmScope === 'ticket_only') {
      return {
        baseFareINR: breakdown.transportBaseINR,
        taxesINR: breakdown.transportTaxesINR,
        bookingType: (transport?.mode || 'train') as BookingRecord['bookingType'],
        title: transport
          ? `${transport.operatorName} Ticket (${fromCity} → ${destination.name})`
          : `Transport Ticket (${fromCity} → ${destination.name})`,
        subtitle: `Onward (${transport?.mode.toUpperCase() || 'TRANSIT'} #${
          transport?.serviceCode || 'N/A'
        }) ${transport?.departureTime || ''} → ${
          transport?.arrivalTime || ''
        }${returnText} · ${
          breakdown.includeReturnTransport ? 'Round-Trip' : 'One-Way'
        }`,
      };
    }
    if (confirmScope === 'ticket_and_hotel') {
      return {
        baseFareINR: breakdown.transportBaseINR + breakdown.hotelBaseINR,
        taxesINR: breakdown.transportTaxesINR + breakdown.hotelTaxesINR,
        bookingType: 'custom_trip' as const,
        title: `Ticket + Stay: ${fromCity} → ${destination.name}`,
        subtitle: `${transport?.operatorName || 'Train/Bus'}${returnText} + ${
          hotel?.name || 'Central Hotel'
        } (${breakdown.nights}N)`,
      };
    }
    return {
      baseFareINR: breakdown.baseSubtotalINR,
      taxesINR: breakdown.totalTaxesAndFeesINR,
      bookingType: 'custom_trip' as const,
      title: `Complete Trip Bill: ${fromCity} → ${destination.name}`,
      subtitle: `${transport?.operatorName || 'Transport'}${returnText} + ${
        hotel?.name || 'Hotel'
      } + ${selectedAttractions.length} Attractions + Local & Meals`,
    };
  })();

  const scopeGross =
    selectedScopeNumbers.baseFareINR + selectedScopeNumbers.taxesINR;
  const scopeFinalPayable = Math.max(0, scopeGross - discountINR);

  const handleApplyPromo = () => {
    setFormError('');
    const code = promoCode.trim().toUpperCase();
    const offer = TRAVEL_OFFERS.find((o) => o.code === code);
    if (!offer) {
      setFormError(
        'Try sample promo codes MYRULES15, RAILBUS400, or CENTRAL12.'
      );
      return;
    }
    if (scopeGross < offer.minSpendINR) {
      setFormError(
        `Offer ${offer.code} requires minimum bill of ${formatINR(
          offer.minSpendINR
        )}.`
      );
      return;
    }
    const calc = offer.discountPercent
      ? Math.round((selectedScopeNumbers.baseFareINR * offer.discountPercent) / 100)
      : offer.flatDiscountINR || 0;
    setDiscountINR(Math.min(calc, selectedScopeNumbers.baseFareINR));
    setAppliedPromo(offer.code);
  };

  const handleConfirmTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (contactName.trim().length < 2) {
      setFormError('Please enter passenger / traveller full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setFormError('Please enter a valid email address for the ticket receipt.');
      return;
    }
    if (!/^[+\d\s-]{8,15}$/.test(contactPhone.trim())) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (!acknowledgeSample) {
      setFormError(
        'Please confirm prototype reservation acknowledgement before issuing the bill.'
      );
      return;
    }

    const record = travelService.createPrototypeBooking({
      bookingType: selectedScopeNumbers.bookingType,
      title: selectedScopeNumbers.title,
      subtitle: selectedScopeNumbers.subtitle,
      travelDate: startDate,
      returnOrCheckoutDate: endDate,
      travellersCount: breakdown.travellers,
      baseFareINR: selectedScopeNumbers.baseFareINR,
      taxesAndFeesINR: selectedScopeNumbers.taxesINR,
      discountINR,
      totalAmountINR: scopeFinalPayable,
      promoCodeUsed: appliedPromo || undefined,
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      paymentMethodPlaceholder: paymentMethod,
      metadata: {
        scope: confirmScope,
        destination: destination.name,
        serviceCode: transport?.serviceCode || '',
      },
    });

    addBooking(record);
    setConfirmedTicket(record);
  };

  const totalConfirmedBillsINR = bookings.reduce(
    (sum, b) => sum + b.totalAmountINR,
    0
  );

  return (
    <div className="space-y-6 pt-2">
      {/* =================================================================
          1. CONFIRM YOUR TICKET PANEL (FINAL SECTION)
         ================================================================= */}
      <section
        id="confirm-ticket-panel"
        className="cream-card rounded-2xl p-5 sm:p-6 space-y-5 border-[#7a1c1a]/30"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#b8924a]/30 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7a1c1a]">
              <Ticket className="h-4 w-4 text-[#c7483b]" />
              <span>Final Step · Confirm Your Ticket</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2a1210] mt-0.5">
              Confirm {transport?.mode === 'bus' ? 'Bus' : 'Train'} Ticket &amp;
              Lock Your Trip
            </h2>
            <p className="text-xs text-[#6e5a52] mt-0.5">
              Issue a Travking prototype ticket confirmation &amp; itemized bill
              below, or book live Indian Railways tickets directly via IRCTC.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(transport?.mode === 'train' ||
              (breakdown.includeReturnTransport &&
                returnTransport?.mode === 'train')) && (() => {
              const trainLeg =
                transport?.mode === 'train' ? transport : returnTransport!;
              const handoffDate =
                transport?.mode === 'train' ? startDate : endDate;
              const handoff = buildIrctcConfirmationHandoff({
                route: trainLeg,
                travelDate: handoffDate,
                travellers: breakdown.travellers,
              });
              return (
                <a
                  href={handoff.irctcUrl || irctcPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => {
                    try {
                      void navigator.clipboard?.writeText(
                        handoff.clipboardSummary
                      );
                    } catch {
                      // ignore
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#7a1c1a] bg-[#fbf6ee] px-3.5 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf]"
                >
                  <span>
                    Make Confirmation on IRCTC ({handoff.coachCode} ·{' '}
                    {handoff.journeyDateIrctc})
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              );
            })()}
            {hotel && (
              <a
                href={
                  buildOyoOfficialUrl(
                    hotel,
                    destination.name,
                    startDate,
                    endDate,
                    breakdown.travellers
                  ).url
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#c7483b] bg-[#fbf6ee] px-3.5 py-2 text-xs font-semibold text-[#c7483b] hover:bg-[#efe0cf]"
              >
                <span>Open Hotel on OYO Official</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onOpenFullModalCheckout}
              className="rounded-xl border border-[#b8924a]/45 bg-[#f3e3d6] px-3.5 py-2 text-xs font-semibold text-[#2a1210] hover:bg-[#efe0cf] cursor-pointer"
            >
              Open Checkout Modal
            </button>
          </div>
        </div>

        {/* One-Way vs Round-Trip & Scope Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6e5a52]">
              Ticket Journey Type
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleReturnTransport(true);
                  setDiscountINR(0);
                  setAppliedPromo(null);
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  breakdown.includeReturnTransport
                    ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                    : 'bg-[#f7f2e9] border border-[#b8924a]/40 text-[#2a1210]'
                }`}
              >
                Round-Trip (
                {formatINR(
                  (transport?.fareINR || 0) +
                    (returnTransport?.fareINR || transport?.fareINR || 0)
                )}
                /person)
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleReturnTransport(false);
                  setDiscountINR(0);
                  setAppliedPromo(null);
                }}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  !breakdown.includeReturnTransport
                    ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                    : 'bg-[#f7f2e9] border border-[#b8924a]/40 text-[#2a1210]'
                }`}
              >
                One-Way ({formatINR(transport?.fareINR || 0)}/person)
              </button>
            </div>
            <p className="text-[11px] text-[#6e5a52]">
              Onward ({transport?.mode.toUpperCase()}):{' '}
              <strong className="text-[#2a1210]">
                {transport?.operatorName} (#{transport?.serviceCode})
              </strong>{' '}
              · {transport?.departureTime} → {transport?.arrivalTime}
            </p>
            {breakdown.includeReturnTransport && (
              <div className="pt-2 border-t border-[#b8924a]/25 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#7a1c1a]">
                    Return Mode ({destination.name} → {fromCity}):
                  </span>
                  <div className="inline-flex gap-1">
                    {(['train', 'bus'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          onChangeReturnMode(m);
                          setDiscountINR(0);
                          setAppliedPromo(null);
                        }}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                          returnMode === m
                            ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                            : 'bg-[#f7f2e9] border border-[#b8924a]/40 text-[#2a1210]'
                        }`}
                      >
                        {m === 'train' ? 'Return Train' : 'Return Bus'}
                      </button>
                    ))}
                  </div>
                </div>
                {returnTransport && (
                  <p className="text-[11px] text-[#6e5a52]">
                    Return ({returnTransport.mode.toUpperCase()}):{' '}
                    <strong className="text-[#2a1210]">
                      {returnTransport.operatorName} (#{returnTransport.serviceCode})
                    </strong>{' '}
                    · {returnTransport.departureTime} →{' '}
                    {returnTransport.arrivalTime}{' '}
                    <button
                      type="button"
                      onClick={onJumpToTransportStep}
                      className="text-[#c7483b] font-semibold hover:underline cursor-pointer ml-1"
                    >
                      Change route →
                    </button>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#6e5a52]">
              What Do You Want To Confirm?
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'ticket_only', label: 'Ticket Only' },
                  { id: 'ticket_and_hotel', label: 'Ticket + Hotel' },
                  { id: 'full_trip', label: 'Full Trip Bill' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setConfirmScope(opt.id);
                    setDiscountINR(0);
                    setAppliedPromo(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-[11px] font-semibold cursor-pointer transition-colors ${
                    confirmScope === opt.id
                      ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                      : 'bg-[#f7f2e9] border border-[#b8924a]/40 text-[#2a1210] hover:bg-[#efe0cf]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#6e5a52]">
              Payable for selection:{' '}
              <strong className="text-[#7a1c1a] font-display text-sm">
                {formatINR(scopeFinalPayable)}
              </strong>{' '}
              (incl. taxes {formatINR(selectedScopeNumbers.taxesINR)})
            </div>
          </div>
        </div>

        {/* Confirmed Ticket E-Pass Success Card */}
        {confirmedTicket && (
          <div
            data-testid="confirmed-ticket-card"
            className="rounded-2xl border border-[#15803D]/35 bg-[#DCFCE7]/55 p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>
                  Ticket Confirmed ({confirmedTicket.status}) · Added to All
                  Bills Below
                </span>
              </div>
              <span className="font-mono text-xs font-bold bg-[#fbf6ee] border border-[#15803D]/30 text-[#15803D] rounded-lg px-2.5 py-1">
                REF: {confirmedTicket.referenceCode}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#2a1210]">
              <div>
                <span className="text-[#6e5a52] block">Ticket / Plan</span>
                <strong>{confirmedTicket.title}</strong>
              </div>
              <div>
                <span className="text-[#6e5a52] block">Passenger</span>
                <strong>
                  {confirmedTicket.contactName} ({confirmedTicket.travellersCount}{' '}
                  Travellers)
                </strong>
              </div>
              <div>
                <span className="text-[#6e5a52] block">Total Billed</span>
                <strong className="font-display text-base text-[#7a1c1a]">
                  {formatINR(confirmedTicket.totalAmountINR)}
                </strong>
              </div>
            </div>
          </div>
        )}

        {/* Inline Ticket Confirmation Form */}
        <form onSubmit={handleConfirmTicketSubmit} className="space-y-4">
          {formError && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="confirm-passenger-name"
                className="block text-xs font-semibold text-[#6e5a52] mb-1"
              >
                Passenger Full Name *
              </label>
              <input
                id="confirm-passenger-name"
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="stone-panel w-full rounded-xl px-3 py-2 text-xs sm:text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-passenger-email"
                className="block text-xs font-semibold text-[#6e5a52] mb-1"
              >
                Ticket Email *
              </label>
              <input
                id="confirm-passenger-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="stone-panel w-full rounded-xl px-3 py-2 text-xs sm:text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-passenger-phone"
                className="block text-xs font-semibold text-[#6e5a52] mb-1"
              >
                Mobile Number *
              </label>
              <input
                id="confirm-passenger-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="stone-panel w-full rounded-xl px-3 py-2 text-xs sm:text-sm text-[#2a1210] focus:border-[#7a1c1a] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
                Payment Mode Placeholder
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    'UPI Gateway Placeholder',
                    'Card Gateway Placeholder',
                    'NetBanking Placeholder',
                  ] as const
                ).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                      paymentMethod === m
                        ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                        : 'bg-[#fbf6ee] border border-[#b8924a]/40 text-[#2a1210]'
                    }`}
                  >
                    <CreditCard className="h-3 w-3" />
                    <span>{m.replace(' Placeholder', '')}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6e5a52] mb-1">
                Apply Promo Code (MYRULES15 / RAILBUS400 / CENTRAL12)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter code..."
                  className="stone-panel flex-1 rounded-xl px-3 py-2 text-xs uppercase text-[#2a1210]"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#b8924a]/45 bg-[#efe0cf] px-3.5 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#e5d0b8] cursor-pointer"
                >
                  <Tag className="h-3.5 w-3.5" />
                  <span>Apply</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <label className="flex items-start gap-2 text-[11.5px] text-[#6e5a52] cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledgeSample}
                onChange={(e) => setAcknowledgeSample(e.target.checked)}
                className="mt-0.5 accent-[#7a1c1a]"
              />
              <span>
                Sample prototype confirmation (generates a receipt bill locally
                for <strong className="text-[#2a1210]">{formatINR(scopeFinalPayable)}</strong>{' '}
                without charging live payment).
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7a1c1a] px-6 py-3 text-xs sm:text-sm font-bold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors cursor-pointer shrink-0"
            >
              <ShieldCheck className="h-4 w-4 text-[#e0b860]" />
              <span>Confirm My Ticket ({formatINR(scopeFinalPayable)})</span>
            </button>
          </div>
        </form>
      </section>

      {/* =================================================================
          2. FINAL SECTION WHERE ALL BILLS SHOW
         ================================================================= */}
      <section
        id="all-bills-section"
        className="cream-card rounded-2xl p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#b8924a]/35 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#a8823c]">
              <Receipt className="h-4 w-4 text-[#7a1c1a]" />
              <span>Complete Billing &amp; Expense Statement</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2a1210] mt-0.5">
              All Trip Bills &amp; Confirmed Receipts
            </h2>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#b8924a]/45 bg-[#fbf6ee] px-4 py-2 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] cursor-pointer self-start sm:self-auto"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print All Bills</span>
          </button>
        </div>

        {/* PART A: 4-PART ITEMIZED CURRENT TRIP BILL */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bill 1: Transport */}
          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2">
            <div className="flex items-center justify-between border-b border-[#b8924a]/25 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a]">
                Bill 1 · Transport Ticket
              </span>
              <span className="font-display text-sm font-bold text-[#2a1210]">
                {formatINR(breakdown.transportBaseINR + breakdown.transportTaxesINR)}
              </span>
            </div>
            <div className="text-xs text-[#6e5a52] space-y-1">
              <div className="flex justify-between gap-2">
                <span>
                  Onward ({transport?.mode.toUpperCase() || 'TRANSIT'}):{' '}
                  {transport?.operatorName || 'Train / Bus'} (#
                  {transport?.serviceCode || 'N/A'})
                </span>
                <span className="font-semibold text-[#2a1210] shrink-0">
                  {formatINR(breakdown.onwardTransportBaseINR)}
                </span>
              </div>
              {breakdown.includeReturnTransport && (
                <div className="flex justify-between gap-2">
                  <span>
                    Return (
                    {returnTransport?.mode.toUpperCase() || returnMode.toUpperCase()}
                    ): {returnTransport?.operatorName || 'Return Service'} (#
                    {returnTransport?.serviceCode || 'N/A'})
                  </span>
                  <span className="font-semibold text-[#2a1210] shrink-0">
                    {formatINR(breakdown.returnTransportBaseINR)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span>
                  {breakdown.travellers} travellers ·{' '}
                  {breakdown.includeReturnTransport ? 'Round-Trip' : 'One-Way'}
                </span>
                <span>Est. fee 5%: {formatINR(breakdown.transportTaxesINR)}</span>
              </div>
            </div>
          </div>

          {/* Bill 2: Central Hotel */}
          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2">
            <div className="flex items-center justify-between border-b border-[#b8924a]/25 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a]">
                Bill 2 · Hotel &amp; Stay
              </span>
              <span className="font-display text-sm font-bold text-[#2a1210]">
                {formatINR(breakdown.hotelBaseINR + breakdown.hotelTaxesINR)}
              </span>
            </div>
            <div className="text-xs text-[#6e5a52] space-y-1">
              <div className="flex justify-between gap-2">
                <span>{hotel?.name || 'Central Hotel'}</span>
                <span className="font-semibold text-[#2a1210]">
                  {formatINR(breakdown.hotelBaseINR)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>
                  {breakdown.nights} night(s) × {breakdown.roomsNeeded} room(s)
                </span>
                <span>Est. GST 12%: {formatINR(breakdown.hotelTaxesINR)}</span>
              </div>
            </div>
          </div>

          {/* Bill 3: Attractions Entry Tickets */}
          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2">
            <div className="flex items-center justify-between border-b border-[#b8924a]/25 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a]">
                Bill 3 · Attractions ({activeAttractionsForBill.length})
              </span>
              <span className="font-display text-sm font-bold text-[#2a1210]">
                {formatINR(breakdown.attractionEntryINR)}
              </span>
            </div>
            <ul className="text-xs text-[#6e5a52] space-y-1 max-h-32 overflow-y-auto pr-1">
              {activeAttractionsForBill.map((attr) => (
                <li key={attr.id} className="flex justify-between gap-2">
                  <span className="truncate">{attr.title}</span>
                  <span
                    className={
                      attr.estimatedCostINR === 0
                        ? 'text-[#15803D] font-semibold shrink-0'
                        : 'text-[#2a1210] font-semibold shrink-0'
                    }
                  >
                    {attr.estimatedCostINR === 0
                      ? 'Free (₹0)'
                      : formatINR(attr.estimatedCostINR * breakdown.travellers)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bill 4: Local Transit, Meals & Custom Itinerary Stops */}
          <div className="rounded-xl bg-[#fbf6ee] border border-[#b8924a]/35 p-4 space-y-2">
            <div className="flex items-center justify-between border-b border-[#b8924a]/25 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7a1c1a]">
                Bill 4 · Local Transit, Meals &amp; Custom Stops
              </span>
              <span className="font-display text-sm font-bold text-[#2a1210]">
                {formatINR(
                  breakdown.localTransitINR +
                    breakdown.mealsINR +
                    breakdown.customStopsINR
                )}
              </span>
            </div>
            <div className="text-xs text-[#6e5a52] space-y-1">
              <div className="flex justify-between gap-2">
                <span>
                  Local Transit ({localTransport?.mode || 'Auto/Cab'} ·{' '}
                  {breakdown.totalDays}D)
                </span>
                <span className="font-semibold text-[#2a1210]">
                  {formatINR(breakdown.localTransitINR)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>
                  Meals Allowance ({breakdown.totalDays}D ×{' '}
                  {breakdown.travellers} travellers)
                </span>
                <span className="font-semibold text-[#2a1210]">
                  {formatINR(breakdown.mealsINR)}
                </span>
              </div>
              {paidCustomStops.map((stop) => (
                <div key={stop.id} className="flex justify-between gap-2">
                  <span className="truncate">Custom: {stop.title}</span>
                  <span className="font-semibold text-[#7a1c1a] shrink-0">
                    {formatINR(stop.estimatedCostINR * breakdown.travellers)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Consolidated Total Bar */}
        <div className="rounded-2xl bg-[#efe0cf] border border-[#b8924a]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#6e5a52] space-y-0.5">
            <div>
              Base Subtotal:{' '}
              <strong className="text-[#2a1210]">
                {formatINR(breakdown.baseSubtotalINR)}
              </strong>{' '}
              · Est. Taxes &amp; Fees:{' '}
              <strong className="text-[#2a1210]">
                {formatINR(breakdown.totalTaxesAndFeesINR)}
              </strong>
              {discountINR > 0 && (
                <>
                  {' '}
                  · Promo ({appliedPromo}):{' '}
                  <strong className="text-[#15803D]">
                    -{formatINR(discountINR)}
                  </strong>
                </>
              )}
            </div>
            <div className="text-[11px]">
              Per Traveller Split: {formatINR(breakdown.perPersonINR)} / person
            </div>
          </div>

          <div className="sm:text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7a1c1a] block">
              Total Estimated Trip Bill
            </span>
            <span className="font-display text-2xl font-extrabold text-[#2a1210]">
              {formatINR(
                Math.max(0, breakdown.grandTotalINR - (confirmScope === 'full_trip' ? discountINR : 0))
              )}
            </span>
          </div>
        </div>

        {/* PART B: ALL CONFIRMED TICKET & BOOKING BILLS LEDGER */}
        <div className="space-y-3 pt-2 border-t border-[#b8924a]/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#7a1c1a]" />
              <h3 className="font-display text-base sm:text-lg font-bold text-[#2a1210]">
                All Confirmed Bills &amp; Receipts ({bookings.length})
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {bookings.length > 0 && (
                <span className="font-semibold text-[#7a1c1a]">
                  Total Billed: {formatINR(totalConfirmedBillsINR)}
                </span>
              )}
              <Link
                to="/my-trips"
                className="font-semibold text-[#c7483b] hover:underline"
              >
                Open My Trips History →
              </Link>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#b8924a]/50 bg-[#fbf6ee] p-6 text-center text-xs text-[#6e5a52]">
              No confirmed ticket or hotel bills yet. Use{' '}
              <strong className="text-[#7a1c1a]">Confirm My Ticket</strong>{' '}
              above to generate your itemized receipt here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-xl border border-[#b8924a]/35 bg-[#fbf6ee] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#7a1c1a] bg-[#efe0cf] border border-[#b8924a]/40 rounded-md px-2 py-0.5">
                        {bk.referenceCode}
                      </span>
                      <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
                        {bk.status}
                      </span>
                      <span className="text-[11px] uppercase font-bold text-[#a8823c]">
                        {bk.bookingType.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="font-display text-sm font-bold text-[#2a1210]">
                      {bk.title}
                    </div>
                    <div className="text-xs text-[#6e5a52]">{bk.subtitle}</div>
                    <div className="text-[11px] text-[#6e5a52]">
                      Base {formatINR(bk.baseFareINR)} + Taxes{' '}
                      {formatINR(bk.taxesAndFeesINR)}
                      {bk.discountINR > 0
                        ? ` - Discount ${formatINR(bk.discountINR)} (${bk.promoCodeUsed})`
                        : ''}{' '}
                      · {bk.contactName} ({bk.travelDate})
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="font-display text-lg font-extrabold text-[#2a1210]">
                      {formatINR(bk.totalAmountINR)}
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#b8924a]/45 px-2.5 py-1 text-[11px] font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] cursor-pointer"
                    >
                      <Printer className="h-3 w-3" />
                      <span>Print Bill</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
