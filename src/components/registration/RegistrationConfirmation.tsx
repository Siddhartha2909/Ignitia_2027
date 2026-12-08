import React from 'react';
import {
  Calendar,
  CheckCircle2,
  FileCheck2,
  IndianRupee,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { RegistrationConfirmationReceipt } from '../../types/registration';

interface RegistrationConfirmationProps {
  receipt: RegistrationConfirmationReceipt;
  onStartAnother: () => void;
  onClose: () => void;
}

export const RegistrationConfirmation: React.FC<RegistrationConfirmationProps> = ({
  receipt,
  onStartAnother,
  onClose,
}) => {
  return (
    <div className="space-y-6">
      {/* Verified Success Banner */}
      <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-400/45 bg-emerald-500/12 p-4 sm:p-5 text-xs text-emerald-100 shadow-[0_0_35px_rgba(16,185,129,0.14)]">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400 mt-0.5" />
        <div>
          <p className="font-display text-base sm:text-lg font-bold text-emerald-200">
            {receipt.confirmationMessage ||
              'Congratulations! Your IGNITIA registration is confirmed.'}
          </p>
          <p className="mt-1 text-emerald-100/80 leading-relaxed">
            Your payment signature was verified by the IGNITIA backend using Razorpay TEST
            MODE (academic demonstration — no real money was charged).
          </p>
        </div>
      </div>

      {/* Ticket / Receipt Card */}
      <div className="overflow-hidden rounded-3xl border border-[#D6AC55]/45 bg-gradient-to-br from-[#141622] via-[#0B0C12] to-[#08090D] p-6 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="h-5 w-5 text-[#F2D28A]" />
            <div>
              <span className="block font-mono-tech text-[10px] tracking-[0.24em] text-[#D6AC55] uppercase">
                CONFIRMED REGISTRATION PASS • {receipt.registrationCategory}
              </span>
              <h4 className="font-display text-lg sm:text-xl font-bold text-gold-gradient">
                {receipt.itemName}
              </h4>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-400/15 px-3 py-1 font-mono-tech text-[10px] tracking-[0.16em] text-emerald-200 uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            {receipt.paymentStatus} (TEST MODE)
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Registration ID
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono-tech font-semibold text-[#F2D28A]">
              <Sparkles className="h-3.5 w-3.5" />
              {receipt.registrationCode}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Participant & College
            </span>
            <span className="mt-1 block font-semibold text-[#F5F5F5]">
              {receipt.participantName}
            </span>
            <span className="block text-xs text-[#F5F5F5]/65">
              {receipt.participantCollege}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Razorpay Payment ID
            </span>
            <span className="mt-1 block font-mono-tech text-[#00D9FF] break-all">
              {receipt.razorpayPaymentId}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Razorpay Order ID
            </span>
            <span className="mt-1 block font-mono-tech text-[#F5F5F5]/90 break-all">
              {receipt.razorpayOrderId}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Verified On
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-[#F5F5F5]/85">
              <Calendar className="h-3.5 w-3.5 text-[#D6AC55]" />
              {receipt.registrationDate}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5">
            <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
              Amount Verified ({receipt.paymentMethod})
            </span>
            <span className="mt-1 inline-flex items-center font-heading text-base font-bold text-[#F2D28A]">
              <IndianRupee className="h-4 w-4" />
              {receipt.totalPayable.toLocaleString('en-IN')}
            </span>
          </div>

          {receipt.teamName && (
            <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3.5 sm:col-span-2">
              <span className="block font-mono-tech text-[10px] text-[#F5F5F5]/45 uppercase">
                Team Registration
              </span>
              <span className="mt-1 block font-semibold text-[#F5F5F5]">
                {receipt.teamName} — {receipt.totalMembers} Total Members
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
        <button
          type="button"
          onClick={onStartAnother}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#D6AC55]/40 bg-[#08090D] px-6 py-3 text-xs font-heading font-semibold tracking-wider text-[#F2D28A] hover:border-[#F2D28A] uppercase cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>New Registration</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="w-full sm:w-auto rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] px-8 py-3 font-heading text-xs font-bold tracking-[0.2em] text-[#08090D] uppercase cursor-pointer shadow-[0_0_24px_rgba(214,172,85,0.3)]"
        >
          Close Portal
        </button>
      </div>
    </div>
  );
};
