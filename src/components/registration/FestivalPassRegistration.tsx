import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { festivalPassConfig } from '../../data/festivalData';
import type {
  FieldErrors,
  ParticipantInfo,
  PaymentMethod,
  RegistrationSubmissionPayload,
} from '../../types/registration';
import { validateParticipant } from '../../utils/registrationValidation';
import { ParticipantForm } from './ParticipantForm';
import { RegistrationSummary } from './RegistrationSummary';
import { PaymentMethodSelector } from './PaymentMethodSelector';

interface FestivalPassRegistrationProps {
  participant: ParticipantInfo;
  onParticipantChange: (updated: ParticipantInfo) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onProceedToPayment: (payload: RegistrationSubmissionPayload) => void;
}

export const FestivalPassRegistration: React.FC<FestivalPassRegistrationProps> = ({
  participant,
  onParticipantChange,
  paymentMethod,
  onPaymentMethodChange,
  onProceedToPayment,
}) => {
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateParticipant(participant);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    onProceedToPayment({
      registrationType: 'FESTIVAL_PASS',
      itemId: festivalPassConfig.id,
      itemName: festivalPassConfig.name,
      registrationCategory: 'Full Festival Pass',
      participant: {
        fullName: participant.fullName.trim(),
        email: participant.email.trim(),
        college: participant.college.trim(),
        phone: participant.phone.trim(),
      },
      pricing: festivalPassConfig.pricing,
      paymentMethod,
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* SECTION 1: FESTIVAL INFORMATION */}
      <div className="overflow-hidden rounded-2xl border border-[#D6AC55]/45 bg-gradient-to-br from-[#151724] via-[#0B0C12] to-[#08090D] p-5 sm:p-6 shadow-[0_16px_50px_rgba(0,0,0,0.65)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
              <Ticket className="h-3.5 w-3.5" />
              FLOW A // ALL-ACCESS FESTIVAL ENTRY
            </span>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-gold-gradient">
              {festivalPassConfig.name}
            </h3>
          </div>
          <span className="rounded-full border border-[#D6AC55]/45 bg-[#D6AC55]/15 px-3.5 py-1 font-mono-tech text-[11px] font-semibold text-[#F2D28A]">
            ₹{festivalPassConfig.pricing.registrationFee} Base Pass (Demo)
          </span>
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#F5F5F5]/75 leading-relaxed">
          {festivalPassConfig.description}
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#08090D]/75 px-3.5 py-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-[#D6AC55]" />
            <div>
              <span className="block font-mono-tech text-[9px] text-[#F5F5F5]/45 uppercase">
                Festival Dates
              </span>
              <span className="font-medium text-[#F5F5F5]">{festivalPassConfig.dates}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#08090D]/75 px-3.5 py-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-[#00D9FF]" />
            <div>
              <span className="block font-mono-tech text-[9px] text-[#F5F5F5]/45 uppercase">
                Festival Venue
              </span>
              <span className="font-medium text-[#F5F5F5]">{festivalPassConfig.venue}</span>
            </div>
          </div>
        </div>

        {/* Pass Benefits & Included Activities */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/10 pt-4">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-2">
              PASS BENEFITS
            </p>
            <ul className="space-y-1.5">
              {festivalPassConfig.benefits.map((b, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[#F5F5F5]/75">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#F2D28A] mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase mb-2">
              ACTIVITIES INCLUDED
            </p>
            <ul className="space-y-1.5">
              {festivalPassConfig.includedActivities.map((act, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[#F5F5F5]/75">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#00D9FF] mt-0.5" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* SECTION 2: PARTICIPANT INFORMATION */}
      <ParticipantForm
        value={participant}
        onChange={(updated) => {
          onParticipantChange(updated);
          if (Object.keys(errors).length > 0) setErrors({});
        }}
        errors={errors}
        title="Pass Holder Information"
        subtitle="Your digital pass will be mapped to these attendee credentials."
      />

      {/* SECTION 3: FESTIVAL PASS SUMMARY */}
      <RegistrationSummary
        registrationType="FESTIVAL_PASS"
        itemTitle={festivalPassConfig.passTypeLabel}
        details={[
          { label: 'Access Privileges', value: festivalPassConfig.accessPrivileges },
          {
            label: 'Attendee',
            value: participant.fullName.trim() || 'Pending participant name',
          },
          { label: 'Dates', value: festivalPassConfig.dates },
        ]}
        pricing={festivalPassConfig.pricing}
      />

      {/* SECTION 4: PAYMENT */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0C12]/80 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#D6AC55] uppercase">
              PAYMENT METHOD
            </span>
            <h4 className="mt-1 font-heading text-base font-semibold text-[#F5F5F5]">
              Select Checkout Option
            </h4>
          </div>
          <span className="font-mono-tech text-[10px] text-[#00D9FF]/80">
            Razorpay Test Mode Ready
          </span>
        </div>

        <PaymentMethodSelector
          selected={paymentMethod}
          onSelect={onPaymentMethodChange}
          compact
        />

        <button
          type="submit"
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] py-4 font-heading text-xs sm:text-sm font-bold tracking-[0.2em] text-[#08090D] uppercase shadow-[0_0_32px_rgba(214,172,85,0.34)] hover:brightness-110 transition-all cursor-pointer"
        >
          <span>PROCEED TO PAYMENT</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
};
