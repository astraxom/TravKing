import React from 'react';
import {
  Building2,
  Compass,
  Ticket,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatINR } from '../../utils/geoAndFormat';

export interface TripBudgetBreakdown {
  travellers: number;
  nights: number;
  roomsNeeded: number;
  totalDays: number;
  includeReturnTransport: boolean;
  onwardTransportBaseINR: number;
  returnTransportBaseINR: number;
  transportBaseINR: number;
  transportTaxesINR: number;
  hotelBaseINR: number;
  hotelTaxesINR: number;
  attractionEntryINR: number;
  localTransitINR: number;
  mealsINR: number;
  breakfastINR?: number;
  lunchDinnerINR?: number;
  dailyBreakfastPerPaxINR?: number;
  dailyLunchPerPaxINR?: number;
  dailyDinnerPerPaxINR?: number;
  dailyLunchPlusDinnerPerPaxINR?: number;
  mealIntelSource?: 'google_reviews' | 'city_baseline';
  customStopsINR: number;
  baseSubtotalINR: number;
  totalTaxesAndFeesINR: number;
  grandTotalINR: number;
  perPersonINR: number;
}

interface LiveTripBudgetBarProps {
  activeStep: 1 | 2 | 3 | 4;
  breakdown: TripBudgetBreakdown;
  selectedAttractionsCount: number;
  customStopsCount: number;
  transportLabel?: string;
  returnTransportLabel?: string;
  hotelLabel?: string;
  onJumpToStep: (step: 1 | 2 | 3 | 4) => void;
}

/**
 * Persistent running budget ledger displayed across Steps 1–4 so travellers
 * see their trip total accumulate live as they pick transport, attractions,
 * hotels, and custom stops.
 */
export const LiveTripBudgetBar: React.FC<LiveTripBudgetBarProps> = ({
  activeStep,
  breakdown,
  selectedAttractionsCount,
  customStopsCount,
  transportLabel,
  returnTransportLabel,
  hotelLabel,
  onJumpToStep,
}) => {
  const tiles: {
    step: 1 | 2 | 3 | 4;
    label: string;
    detail: string;
    amount: number;
    icon: React.ElementType;
  }[] = [
    {
      step: 1,
      label: '1. Transport',
      detail: breakdown.includeReturnTransport
        ? `${transportLabel || 'Train/Bus'} + ${returnTransportLabel || 'Return'}`
        : `${transportLabel || 'Train/Bus'} (One-Way)`,
      amount: breakdown.transportBaseINR + breakdown.transportTaxesINR,
      icon: Ticket,
    },
    {
      step: 2,
      label: '2. Attractions',
      detail: `${selectedAttractionsCount} places selected`,
      amount: breakdown.attractionEntryINR,
      icon: Compass,
    },
    {
      step: 3,
      label: '3. Central Stay',
      detail: `${hotelLabel ? `${hotelLabel} · ` : ''}${breakdown.nights}N × ${
        breakdown.roomsNeeded
      }R`,
      amount: breakdown.hotelBaseINR + breakdown.hotelTaxesINR,
      icon: Building2,
    },
    {
      step: 4,
      label: '4. Transit, Meals & Stops',
      detail: `${breakdown.totalDays}D Bus/Auto & Meals${
        breakdown.dailyLunchPlusDinnerPerPaxINR
          ? ` (L+D ≤₹500)`
          : ''
      }${customStopsCount > 0 ? ` + ${customStopsCount} custom` : ''}`,
      amount:
        breakdown.localTransitINR +
        breakdown.mealsINR +
        breakdown.customStopsINR,
      icon: TrendingUp,
    },
  ];

  return (
    <section
      aria-label="Live Running Trip Budget"
      className="rounded-2xl border border-[#a56e36]/45 bg-[#151210] p-4 sm:p-5 shadow-xs space-y-3.5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#282420] border border-[#e7bd64]/50 text-[#f7e6c4] shrink-0">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e7bd64]">
                Live Running Trip Budget · Step {activeStep} of 4
              </span>
              <span className="peach-chip rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold">
                Your Journey, Your Rules
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
              <span
                data-testid="running-budget-total"
                className="font-display text-xl sm:text-2xl font-extrabold text-[#f5f4f7]"
              >
                {formatINR(breakdown.grandTotalINR)}
              </span>
              <span className="text-xs text-[#a9a29a]">
                ({formatINR(breakdown.perPersonINR)} / person · incl. est. taxes{' '}
                {formatINR(breakdown.totalTaxesAndFeesINR)})
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-[#282420]/80 border border-[#a56e36]/35 px-3 py-1.5 text-xs font-semibold text-[#e7bd64] self-start md:self-auto">
          {breakdown.travellers}{' '}
          {breakdown.travellers === 1 ? 'Traveller' : 'Travellers'} ·{' '}
          {breakdown.nights}N / {breakdown.totalDays}D
        </div>
      </div>

      {/* Progressive Step-by-Step Accumulator Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          const isCurrent = activeStep === tile.step;
          return (
            <button
              key={tile.step}
              type="button"
              onClick={() => onJumpToStep(tile.step)}
              className={`text-left rounded-xl border p-2.5 transition-all cursor-pointer ${
                isCurrent
                  ? 'border-[#e7bd64] bg-[#282420] ring-1 ring-[#e7bd64]/25'
                  : 'border-[#a56e36]/30 bg-[#1d1712] hover:border-[#e7bd64]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-[#a9a29a]">
                <span className="inline-flex items-center gap-1 truncate">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isCurrent ? 'text-[#e7bd64]' : 'text-[#e7bd64]'
                    }`}
                  />
                  <span>{tile.label}</span>
                </span>
                {isCurrent && (
                  <span className="rounded-full bg-[#282420] border border-[#e7bd64]/50 px-1.5 py-0.5 text-[9px] font-bold text-[#f7e6c4] shrink-0">
                    Active
                  </span>
                )}
              </div>
              <div className="font-display text-sm sm:text-base font-bold text-[#f5f4f7] mt-1">
                {tile.step === 1 ? '' : '+ '}
                {formatINR(tile.amount)}
              </div>
              <div className="text-[10.5px] text-[#a9a29a] truncate">
                {tile.detail}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
