import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Calendar,
  Compass,
  FileCheck2,
  MapPin,
  Printer,
  Trash2,
} from 'lucide-react';
import { DataSourceBadge, PrototypeBanner } from '../components/common/DataSourceNotice';
import { useTravking } from '../context/TravkingContext';
import { DESTINATIONS } from '../data/destinations';
import { formatINR } from '../utils/geoAndFormat';

export const MyTripsAndBookingsPage: React.FC = () => {
  const {
    savedTrips,
    deleteTripPlan,
    loadSavedTripIntoPlanner,
    bookings,
    openBookingCheckout,
  } = useTravking();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'plans' | 'bookings'>('plans');

  return (
    <main className="min-h-screen bg-[#0e0904] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
              Your Saved Plans &amp; Sample History
            </span>
            <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
              My Trips &amp; Bookings
            </h1>
          </div>
          <Link
            to="/trip-planner/step-1"
            className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] text-[#0e0904] px-4 py-2.5 text-xs sm:text-sm font-bold hover:bg-[#f7e6c4] self-start"
          >
            <Compass className="h-4 w-4 text-[#0e0904]" />
            <span>Create New Custom Trip</span>
          </Link>
        </div>

        {/* Switcher */}
        <div className="inline-flex rounded-2xl bg-[#151210] border border-[#a56e36]/35 p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab('plans')}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'plans'
                ? 'bg-[#e7bd64] text-[#0e0904]'
                : 'text-[#a9a29a] hover:text-[#e7bd64]'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>Saved Trip Plans ({savedTrips.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-[#e7bd64] text-[#0e0904]'
                : 'text-[#a9a29a] hover:text-[#e7bd64]'
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Booking History ({bookings.length})</span>
          </button>
        </div>

        {/* Saved Custom Plans */}
        {activeTab === 'plans' && (
          <div className="space-y-4">
            {savedTrips.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#a56e36]/50 bg-[#151210] p-12 text-center space-y-3">
                <Bookmark className="h-10 w-10 text-[#a56e36] mx-auto" />
                <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                  No custom trip plans saved yet
                </h2>
                <p className="text-xs sm:text-sm text-[#a9a29a] max-w-md mx-auto">
                  Use Build Your Own Trip to choose your destination, bus or
                  train, central hotel, and modifiable day-wise schedule.
                </p>
                <Link
                  to="/trip-planner/step-1"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e7bd64] px-5 py-2.5 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4]"
                >
                  Start 4-Step Trip Builder
                </Link>
              </div>
            ) : (
              savedTrips.map((plan) => {
                const dest = DESTINATIONS.find(
                  (d) => d.id === plan.destinationId
                );
                return (
                  <article
                    key={plan.id}
                    className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#282420] border border-[#a56e36]/40 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#e7bd64]">
                          {plan.preferredTransportMode} Trip
                        </span>
                        <DataSourceBadge label="Saved Custom Plan" compact />
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                        {plan.title}
                      </h2>
                      <div className="flex flex-wrap gap-4 text-xs text-[#a9a29a]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#e7bd64]" />
                          {plan.fromCity} → {dest?.name || plan.destinationId}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#e7bd64]" />
                          {plan.startDate} to {plan.endDate}
                        </span>
                        <span>
                          {plan.selectedAttractionIds.length} attractions •{' '}
                          {plan.itinerary.length} scheduled stops
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          loadSavedTripIntoPlanner(plan);
                          navigate('/trip-planner/step-1');
                        }}
                        className="rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
                      >
                        Edit in Planner
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openBookingCheckout({
                            bookingType: 'custom_trip',
                            title: plan.title,
                            subtitle: `${plan.fromCity} → ${
                              dest?.name || plan.destinationId
                            } (${plan.travellers} travellers)`,
                            travelDate: plan.startDate,
                            returnOrCheckoutDate: plan.endDate,
                            travellersCount: plan.travellers,
                            baseFareINR: plan.targetBudgetINR,
                            taxesAndFeesINR: Math.round(
                              plan.targetBudgetINR * 0.08
                            ),
                          })
                        }
                        className="rounded-xl border border-[#e7bd64] px-4 py-2 text-xs font-bold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                      >
                        Book Prototype
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTripPlan(plan.id)}
                        aria-label="Delete plan"
                        className="rounded-xl border border-rose-500/40 p-2 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* Booking History */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#a56e36]/50 bg-[#151210] p-12 text-center space-y-3">
                <FileCheck2 className="h-10 w-10 text-[#a56e36] mx-auto" />
                <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                  No prototype bookings recorded yet
                </h2>
                <p className="text-xs sm:text-sm text-[#a9a29a] max-w-md mx-auto">
                  Explore hotels, buses, trains, or build a custom trip to test
                  our smooth review &amp; payment placeholder checkout.
                </p>
                <div className="flex justify-center gap-3">
                  <Link
                    to="/hotels"
                    className="rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4]"
                  >
                    Browse Hotels
                  </Link>
                  <Link
                    to="/buses"
                    className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-4 py-2 text-xs font-bold text-[#e7bd64] hover:bg-[#282420]"
                  >
                    Browse Buses
                  </Link>
                </div>
              </div>
            ) : (
              bookings.map((bk) => (
                <article
                  key={bk.id}
                  className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-5 sm:p-6 space-y-3 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-[#e7bd64] bg-[#282420] border border-[#a56e36]/40 rounded-lg px-2.5 py-0.5">
                          {bk.referenceCode}
                        </span>
                        <span className="rounded-full bg-[#12261a] border border-[#4ade80]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#4ade80]">
                          {bk.status}
                        </span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
                        {bk.title}
                      </h2>
                      <p className="text-xs text-[#a9a29a]">{bk.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-xl font-extrabold text-[#f5f4f7]">
                        {formatINR(bk.totalAmountINR)}
                      </div>
                      <div className="text-[11px] text-[#a9a29a]">
                        Base {formatINR(bk.baseFareINR)} + Taxes{' '}
                        {formatINR(bk.taxesAndFeesINR)}
                        {bk.discountINR > 0
                          ? ` - ${formatINR(bk.discountINR)}`
                          : ''}
                      </div>
                      <div className="text-[11px] text-[#a9a29a]">
                        {bk.paymentMethodPlaceholder}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#a56e36]/25 text-xs text-[#a9a29a]">
                    <div className="flex flex-wrap gap-4">
                      <span>
                        <strong>Date:</strong> {bk.travelDate}
                        {bk.returnOrCheckoutDate
                          ? ` → ${bk.returnOrCheckoutDate}`
                          : ''}
                      </span>
                      <span>
                        <strong>Contact:</strong> {bk.contactName} (
                        {bk.contactEmail})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#a56e36]/45 px-3 py-1.5 font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        <PrototypeBanner />
      </div>
    </main>
  );
};
