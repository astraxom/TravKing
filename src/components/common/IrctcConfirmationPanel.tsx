import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  TrainFront,
} from 'lucide-react';
import { TransportRoute } from '../../types/travel';
import { formatINR } from '../../utils/geoAndFormat';
import { buildIrctcConfirmationHandoff } from '../../utils/partnerLinks';

interface IrctcConfirmationPanelProps {
  route: TransportRoute;
  travelDate: string;
  travellers: number;
  legLabel?: string;
  compact?: boolean;
  onNotify?: (message: string) => void;
}

/**
 * Shown directly below a selected train & coach class option so the user can
 * click "Make Confirmation" to open IRCTC Official with full train, coach
 * class, and journey date details ready.
 */
export const IrctcConfirmationPanel: React.FC<IrctcConfirmationPanelProps> = ({
  route,
  travelDate,
  travellers,
  legLabel,
  compact = false,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

  if (route.mode !== 'train') return null;

  const handoff = buildIrctcConfirmationHandoff({
    route,
    travelDate,
    travellers,
  });

  const handleCopyDetails = () => {
    try {
      void navigator.clipboard?.writeText(handoff.clipboardSummary);
    } catch {
      // Ignore clipboard denials cleanly; handoff link still opens.
    }
    setCopied(true);
    onNotify?.(
      `Copied #${handoff.trainNumber} · ${handoff.coachCode} · ${handoff.journeyDateIrctc} for IRCTC`
    );
    window.setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div
      data-testid={`irctc-confirmation-panel-${route.id}`}
      className={`rounded-2xl border border-[#7a1c1a]/40 bg-[#fbf6ee] shadow-xs ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#7a1c1a] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#e0b860]">
              <ShieldCheck className="h-3 w-3" />
              <span>
                {legLabel ? `${legLabel} · ` : ''}Selected Train &amp; Coach
              </span>
            </span>
            <span className="rounded-full bg-[#efe0cf] border border-[#b8924a]/45 px-2.5 py-0.5 text-[10.5px] font-bold text-[#7a1c1a]">
              Coach: {handoff.coachCode}
            </span>
            <span className="rounded-full bg-[#DCFCE7] border border-[#15803D]/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
              Date: {handoff.journeyDateIrctc}
            </span>
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold text-[#2a1210] flex flex-wrap items-center gap-1.5">
            <TrainFront className="h-4 w-4 text-[#7a1c1a]" />
            <span>
              #{handoff.trainNumber} · {handoff.trainName}
            </span>
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6e5a52]">
            <span>
              <strong className="text-[#2a1210]">{handoff.fromStation}</strong> ({route.departureTime}) →{' '}
              <strong className="text-[#2a1210]">{handoff.toStation}</strong> ({route.arrivalTime})
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#c7483b]" />
              <span>
                {handoff.journeyDateIso} · Class: <strong>{handoff.coachLabel}</strong>
              </span>
            </span>
            <span className="font-semibold text-[#7a1c1a]">
              {formatINR(route.fareINR)} / traveller ({travellers} pax)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyDetails}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#b8924a]/45 bg-[#f7f2e9] px-3 py-2.5 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#15803D]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Details Copied' : 'Copy Details'}</span>
          </button>

          <a
            href={handoff.irctcUrl}
            target="_blank"
            rel="noreferrer"
            onClick={handleCopyDetails}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7a1c1a] px-4 py-2.5 text-xs font-bold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors shadow-xs"
          >
            <span>Make Confirmation</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#e0b860]" />
          </a>
        </div>
      </div>

      <p className="text-[11px] text-[#6e5a52]">
        Clicking <strong className="text-[#2a1210]">Make Confirmation</strong> copies{' '}
        <span className="font-semibold text-[#7a1c1a]">
          #{handoff.trainNumber} · {handoff.fromStation} → {handoff.toStation} · Coach{' '}
          {handoff.coachCode} · {handoff.journeyDateIrctc}
        </span>{' '}
        and redirects to IRCTC Official Train Search (IRCTC&apos;s Angular SPA disables URL prefill for security, so your selected details are ready to paste).
      </p>
    </div>
  );
};
