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
      className={`rounded-2xl border border-[#e7bd64]/40 bg-[#1d1712] shadow-xs ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#282420] border border-[#e7bd64]/50 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#f7e6c4]">
              <ShieldCheck className="h-3 w-3" />
              <span>
                {legLabel ? `${legLabel} · ` : ''}Selected Train &amp; Coach
              </span>
            </span>
            <span className="rounded-full bg-[#282420] border border-[#a56e36]/45 px-2.5 py-0.5 text-[10.5px] font-bold text-[#e7bd64]">
              Coach: {handoff.coachCode}
            </span>
            <span className="rounded-full bg-[#12261a] border border-[#4ade80]/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4ade80]">
              Date: {handoff.journeyDateIrctc}
            </span>
          </div>

          <h3 className="font-display text-sm sm:text-base font-bold text-[#f5f4f7] flex flex-wrap items-center gap-1.5">
            <TrainFront className="h-4 w-4 text-[#e7bd64]" />
            <span>
              #{handoff.trainNumber} · {handoff.trainName}
            </span>
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#a9a29a]">
            <span>
              <strong className="text-[#f5f4f7]">{handoff.fromStation}</strong> ({route.departureTime}) →{' '}
              <strong className="text-[#f5f4f7]">{handoff.toStation}</strong> ({route.arrivalTime})
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#e7bd64]" />
              <span>
                {handoff.journeyDateIso} · Class: <strong>{handoff.coachLabel}</strong>
              </span>
            </span>
            <span className="font-semibold text-[#e7bd64]">
              {formatINR(route.fareINR)} / traveller ({travellers} pax)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyDetails}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#a56e36]/45 bg-[#151210] px-3 py-2.5 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#4ade80]" />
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2.5 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4] transition-colors shadow-xs"
          >
            <span>Make Confirmation</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#0e0904]" />
          </a>
        </div>
      </div>

      <p className="text-[11px] text-[#a9a29a]">
        Clicking <strong className="text-[#f5f4f7]">Make Confirmation</strong> copies{' '}
        <span className="font-semibold text-[#e7bd64]">
          #{handoff.trainNumber} · {handoff.fromStation} → {handoff.toStation} · Coach{' '}
          {handoff.coachCode} · {handoff.journeyDateIrctc}
        </span>{' '}
        and redirects to IRCTC Official Train Search (IRCTC&apos;s Angular SPA disables URL prefill for security, so your selected details are ready to paste).
      </p>
    </div>
  );
};
