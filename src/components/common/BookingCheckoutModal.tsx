import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  Printer,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { useTravking } from '../../context/TravkingContext';
import { TRAVEL_OFFERS } from '../../data/transportAndExtras';
import { travelService } from '../../services/travelService';
import { BookingRecord } from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';
import { DataSourceBadge } from './DataSourceNotice';

export const BookingCheckoutModal: React.FC = () => {
  const {
    activeBookingIntent,
    closeBookingCheckout,
    userProfile,
    addBooking,
  } = useTravking();

  const [step, setStep] = useState<'review' | 'payment' | 'confirmed'>('review');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountINR, setDiscountINR] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI Gateway Placeholder' | 'Card Gateway Placeholder' | 'NetBanking Placeholder'
  >('UPI Gateway Placeholder');
  const [acknowledgeSandbox, setAcknowledgeSandbox] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(
    null
  );

  useEffect(() => {
    if (activeBookingIntent) {
      setStep('review');
      setContactName(userProfile.isSignedIn ? userProfile.name : '');
      setContactEmail(userProfile.isSignedIn ? userProfile.email : '');
      setContactPhone(userProfile.isSignedIn ? userProfile.phone : '');
      setPromoCode('');
      setAppliedPromo(null);
      setDiscountINR(0);
      setAcknowledgeSandbox(false);
      setError('');
      setConfirmedRecord(null);
    }
  }, [activeBookingIntent, userProfile]);

  if (!activeBookingIntent) return null;

  const grossSubtotal =
    activeBookingIntent.baseFareINR + activeBookingIntent.taxesAndFeesINR;
  const finalTotal = Math.max(0, grossSubtotal - discountINR);

  const handleApplyPromo = () => {
    setError('');
    const normalized = promoCode.trim().toUpperCase();
    const offer = TRAVEL_OFFERS.find((o) => o.code === normalized);
    if (!offer) {
      setError('Invalid sample promo code. Try MYRULES15, RAILBUS400, or CENTRAL12.');
      return;
    }
    if (grossSubtotal < offer.minSpendINR) {
      setError(
        `Offer ${offer.code} requires minimum booking of ${formatINR(offer.minSpendINR)}.`
      );
      return;
    }
    const calcDiscount = offer.discountPercent
      ? Math.round((activeBookingIntent.baseFareINR * offer.discountPercent) / 100)
      : offer.flatDiscountINR || 0;
    setDiscountINR(Math.min(calcDiscount, activeBookingIntent.baseFareINR));
    setAppliedPromo(offer.code);
  };

  const handleContinueToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (contactName.trim().length < 2) {
      setError('Please enter primary traveller / guest full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setError('Please enter a valid contact email for booking summary.');
      return;
    }
    if (!/^[+\d\s-]{8,15}$/.test(contactPhone.trim())) {
      setError('Please enter a valid 10-digit contact phone number.');
      return;
    }
    setStep('payment');
  };

  const handleConfirmPrototypeBooking = () => {
    setError('');
    if (!acknowledgeSandbox) {
      setError(
        'Please confirm you understand this is a simulated payment integration placeholder.'
      );
      return;
    }
    const record = travelService.createPrototypeBooking({
      bookingType: activeBookingIntent.bookingType,
      title: activeBookingIntent.title,
      subtitle: activeBookingIntent.subtitle,
      travelDate: activeBookingIntent.travelDate,
      returnOrCheckoutDate: activeBookingIntent.returnOrCheckoutDate,
      travellersCount: activeBookingIntent.travellersCount,
      baseFareINR: activeBookingIntent.baseFareINR,
      taxesAndFeesINR: activeBookingIntent.taxesAndFeesINR,
      discountINR,
      totalAmountINR: finalTotal,
      promoCodeUsed: appliedPromo || undefined,
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      paymentMethodPlaceholder: paymentMethod,
      metadata: activeBookingIntent.metadata,
    });
    addBooking(record);
    setConfirmedRecord(record);
    setStep('confirmed');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Travking Booking Review & Checkout"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0904]/80 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#151210] border border-[#a56e36]/45 shadow-2xl overflow-hidden my-auto">
        {/* Top Bar */}
        <div className="bg-[#1b1611] border-b border-[#a56e36]/40 px-6 py-4 text-[#f5f4f7] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold">
                {step === 'review' && 'Review Your Booking'}
                {step === 'payment' && 'Secure Payment Integration Placeholder'}
                {step === 'confirmed' && 'Prototype Booking Saved'}
              </h2>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#f7e6c4]">
                Sample Prototype
              </span>
            </div>
            <p className="text-xs text-[#f5f4f7]/80 mt-0.5">
              {activeBookingIntent.title}
            </p>
          </div>
          <button
            type="button"
            onClick={closeBookingCheckout}
            aria-label="Close booking dialog"
            className="rounded-full p-1.5 text-[#f5f4f7] hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-3 border-b border-[#a56e36]/35 bg-[#0e0904] text-xs font-semibold">
          {[
            { key: 'review', label: '1. Review & Details' },
            { key: 'payment', label: '2. Payment Placeholder' },
            { key: 'confirmed', label: '3. Confirmation' },
          ].map((s, idx) => {
            const active = step === s.key;
            const passed =
              (step === 'payment' && idx === 0) ||
              (step === 'confirmed' && idx < 2);
            return (
              <div
                key={s.key}
                className={`py-2.5 text-center border-b-2 text-[11px] ${
                  active
                    ? 'border-[#e7bd64] text-[#e7bd64] bg-[#151210] font-bold'
                    : passed
                    ? 'border-[#4ade80] text-[#4ade80]'
                    : 'border-transparent text-[#a9a29a]'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>

        <div className="p-5 sm:p-6 max-h-[78vh] overflow-y-auto space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-[#f5f4f7]/90 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'review' && (
            <form onSubmit={handleContinueToPayment} className="space-y-5">
              <div className="rounded-xl border border-[#a56e36]/35 bg-[#1d1712] p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#f5f4f7]">
                      {activeBookingIntent.title}
                    </div>
                    <div className="text-xs text-[#a9a29a] mt-0.5">
                      {activeBookingIntent.subtitle}
                    </div>
                  </div>
                  <DataSourceBadge label="Sample Quote" compact />
                </div>
                <div className="flex flex-wrap gap-4 pt-2 border-t border-[#a56e36]/25 text-xs text-[#a9a29a]">
                  <span>
                    <strong>Date:</strong> {activeBookingIntent.travelDate}
                    {activeBookingIntent.returnOrCheckoutDate
                      ? ` → ${activeBookingIntent.returnOrCheckoutDate}`
                      : ''}
                  </span>
                  <span>
                    <strong>Travellers:</strong>{' '}
                    {activeBookingIntent.travellersCount}
                  </span>
                </div>
              </div>

              {/* Contact Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#f5f4f7] mb-1">
                    Primary Traveller / Guest Name *
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name as on ID"
                    className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#f5f4f7] mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#f5f4f7] mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 98xxx xxxxx"
                    className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm text-[#f5f4f7] focus:border-[#e7bd64] focus:outline-none"
                  />
                </div>
              </div>

              {/* Promo Code */}
              <div className="rounded-xl border border-[#a56e36]/35 bg-[#1d1712] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f5f4f7]">
                    <Tag className="h-3.5 w-3.5 text-[#e7bd64]" />
                    <span>Apply Sample Travel Offer</span>
                  </label>
                  <span className="text-[11px] text-[#a9a29a]">
                    Try: MYRULES15 / RAILBUS400 / CENTRAL12
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 rounded-xl border border-[#a56e36]/45 bg-[#1d1712] text-[#f5f4f7] px-3 py-2 text-sm uppercase focus:border-[#e7bd64] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="rounded-xl bg-[#282420] border border-[#a56e36]/45 text-[#e7bd64] px-4 py-2 text-xs font-semibold hover:bg-[#e7bd64] hover:text-[#0e0904] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-xs font-semibold text-[#4ade80]">
                    Applied {appliedPromo}: saved {formatINR(discountINR)}!
                  </p>
                )}
              </div>

              {/* Fare Breakup */}
              <div className="rounded-xl border border-[#a56e36]/35 bg-[#1d1712] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#a9a29a]">
                  <span>Estimated Base Fare</span>
                  <span>{formatINR(activeBookingIntent.baseFareINR)}</span>
                </div>
                <div className="flex justify-between text-[#a9a29a]">
                  <span>Taxes &amp; Platform Fees (Est.)</span>
                  <span>{formatINR(activeBookingIntent.taxesAndFeesINR)}</span>
                </div>
                {discountINR > 0 && (
                  <div className="flex justify-between text-[#4ade80] font-medium">
                    <span>Promo Discount ({appliedPromo})</span>
                    <span>-{formatINR(discountINR)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#a56e36]/25 font-display text-base font-bold text-[#f5f4f7]">
                  <span>Estimated Total</span>
                  <span className="text-[#e7bd64]">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeBookingCheckout}
                  className="rounded-xl border border-[#a56e36]/45 px-4 py-2.5 text-sm font-semibold text-[#a9a29a] hover:bg-[#282420] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#e7bd64] px-6 py-2.5 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
                >
                  Proceed to Payment Placeholder
                </button>
              </div>
            </form>
          )}

          {step === 'payment' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#a56e36]/45 bg-[#282420] p-4 text-xs sm:text-sm text-[#f5f4f7] space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[#e7bd64]">
                  <ShieldCheck className="h-4 w-4 text-[#e7bd64]" />
                  <span>Integration-Ready Payment Gateway Placeholder</span>
                </div>
                <p>
                  Travking is currently running in prototype mode. No real card,
                  UPI, or bank transaction is executed here — this screen
                  demonstrates the checkout handoff ready for Razorpay / Stripe /
                  UPI API integration.
                </p>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a9a29a]">
                  Select Simulated Payment Method
                </label>
                {(
                  [
                    'UPI Gateway Placeholder',
                    'Card Gateway Placeholder',
                    'NetBanking Placeholder',
                  ] as const
                ).map((method) => (
                  <label
                    key={method}
                    className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      paymentMethod === method
                        ? 'border-[#e7bd64] bg-[#282420]'
                        : 'border-[#a56e36]/35 bg-[#1d1712] hover:bg-[#282420]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payMethod"
                        checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)}
                        className="accent-[#e7bd64]"
                      />
                      <div>
                        <div className="text-sm font-semibold text-[#f5f4f7]">
                          {method}
                        </div>
                        <div className="text-xs text-[#a9a29a]">
                          Sandbox webhook ready • No real charge
                        </div>
                      </div>
                    </div>
                    <CreditCard className="h-4 w-4 text-[#e7bd64]" />
                  </label>
                ))}
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-[#a56e36]/35 bg-[#1d1712] p-3.5 text-xs text-[#f5f4f7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acknowledgeSandbox}
                  onChange={(e) => setAcknowledgeSandbox(e.target.checked)}
                  className="mt-0.5 accent-[#e7bd64]"
                />
                <span>
                  I understand this creates a <strong>Sample Prototype Booking</strong>{' '}
                  in local booking history for {formatINR(finalTotal)} without
                  charging real money or reserving live supplier seats.
                </span>
              </label>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="rounded-xl border border-[#a56e36]/45 px-4 py-2.5 text-sm font-semibold text-[#a9a29a] hover:bg-[#282420] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPrototypeBooking}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] text-[#0e0904] px-6 py-2.5 text-sm font-semibold hover:bg-[#f7e6c4] cursor-pointer"
                >
                  <Lock className="h-4 w-4 text-[#0e0904]" />
                  <span>Save Sample Booking ({formatINR(finalTotal)})</span>
                </button>
              </div>
            </div>
          )}

          {step === 'confirmed' && confirmedRecord && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#12261a] text-[#4ade80]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#f5f4f7]">
                  Prototype Booking Recorded!
                </h3>
                <p className="text-sm text-[#a9a29a] mt-1">
                  Reference Code:{' '}
                  <span className="font-mono font-bold text-[#e7bd64]">
                    {confirmedRecord.referenceCode}
                  </span>
                </p>
                <p className="text-xs text-[#e7bd64] bg-[#282420] border border-[#a56e36]/45 rounded-lg px-3 py-1.5 inline-block mt-2">
                  Sample Prototype Record — Not a live carrier ticket or real payment
                </p>
              </div>

              <div className="rounded-xl border border-[#a56e36]/35 bg-[#1d1712] p-4 text-left text-xs sm:text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#a9a29a]">Item</span>
                  <span className="font-semibold text-[#f5f4f7] text-right">
                    {confirmedRecord.title}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a9a29a]">Traveller</span>
                  <span className="font-semibold text-[#f5f4f7]">
                    {confirmedRecord.contactName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a9a29a]">Travel Date</span>
                  <span className="font-semibold text-[#f5f4f7]">
                    {confirmedRecord.travelDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a9a29a]">Payment Placeholder</span>
                  <span className="font-semibold text-[#f5f4f7]">
                    {confirmedRecord.paymentMethodPlaceholder}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#a56e36]/25">
                  <span className="font-bold text-[#f5f4f7]">Sample Total</span>
                  <span className="font-bold text-[#e7bd64]">
                    {formatINR(confirmedRecord.totalAmountINR)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#a56e36]/45 px-4 py-2.5 text-sm font-semibold text-[#f5f4f7] hover:bg-[#282420] cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Summary</span>
                </button>
                <Link
                  to="/my-trips"
                  onClick={closeBookingCheckout}
                  className="rounded-xl bg-[#e7bd64] px-5 py-2.5 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4]"
                >
                  View in My Trips
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
