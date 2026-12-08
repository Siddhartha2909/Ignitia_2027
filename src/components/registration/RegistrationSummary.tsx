import React from 'react';
import { IndianRupee, ReceiptText } from 'lucide-react';
import type { FeeBreakdown, RegistrationFlowType } from '../../types/registration';

interface SummaryDetailLine {
  label: string;
  value: string;
}

interface RegistrationSummaryProps {
  registrationType: RegistrationFlowType;
  itemTitle: string;
  details: SummaryDetailLine[];
  pricing: FeeBreakdown;
}

export const RegistrationSummary: React.FC<RegistrationSummaryProps> = ({
  registrationType,
  itemTitle,
  details,
  pricing,
}) => {
  return (
    <div className="rounded-2xl border border-[#D6AC55]/35 bg-[#11121A]/85 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-4 w-4 text-[#F2D28A]" />
          <h4 className="font-heading text-sm sm:text-base font-semibold tracking-wide text-[#F5F5F5] uppercase">
            {registrationType === 'FESTIVAL_PASS'
              ? 'Festival Pass Summary'
              : 'Event Registration Summary'}
          </h4>
        </div>
        {pricing.isPlaceholderFee && (
          <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono-tech text-[9px] tracking-[0.18em] text-[#00D9FF] uppercase">
            Demo Pricing
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2.5 text-xs sm:text-sm">
        <div className="flex items-start justify-between gap-4">
          <span className="text-[#F5F5F5]/55">
            {registrationType === 'FESTIVAL_PASS' ? 'Pass Type' : 'Selected Event'}
          </span>
          <span className="text-right font-semibold text-[#F2D28A]">{itemTitle}</span>
        </div>

        {details.map((row) => (
          <div key={row.label} className="flex items-start justify-between gap-4">
            <span className="text-[#F5F5F5]/55 shrink-0">{row.label}</span>
            <span className="text-right text-[#F5F5F5]/90">{row.value}</span>
          </div>
        ))}
      </div>

      {/* Pricing Breakdown */}
      <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs sm:text-sm">
        <div className="flex items-center justify-between text-[#F5F5F5]/75">
          <span>Registration Fee</span>
          <span className="inline-flex items-center font-mono-tech">
            <IndianRupee className="h-3.5 w-3.5" />
            {pricing.registrationFee.toLocaleString('en-IN')}
          </span>
        </div>

        {pricing.additionalCharge > 0 && (
          <div className="flex items-center justify-between text-[#F5F5F5]/65">
            <span>{pricing.additionalChargeLabel}</span>
            <span className="inline-flex items-center font-mono-tech">
              <IndianRupee className="h-3.5 w-3.5" />
              {pricing.additionalCharge.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-[#D6AC55]/25 pt-3">
          <span className="font-heading text-sm font-bold tracking-wider text-[#F5F5F5] uppercase">
            Total Payable Amount
          </span>
          <span className="inline-flex items-center font-display text-xl font-bold text-gold-gradient">
            <IndianRupee className="h-4 w-4 text-[#F2D28A]" />
            {pricing.totalPayable.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
    </div>
  );
};
