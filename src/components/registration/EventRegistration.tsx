import React, { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { festivalEvents } from '../../data/festivalData';
import type {
  FieldErrors,
  ParticipantInfo,
  PaymentMethod,
  RegistrationSubmissionPayload,
  TeamRegistrationInfo,
} from '../../types/registration';
import {
  validateParticipant,
  validateTeamRegistration,
} from '../../utils/registrationValidation';
import { EventInformationCard } from './EventInformationCard';
import { ParticipantForm } from './ParticipantForm';
import { TeamRegistrationForm } from './TeamRegistrationForm';
import { RegistrationSummary } from './RegistrationSummary';
import { PaymentMethodSelector } from './PaymentMethodSelector';

interface EventRegistrationProps {
  selectedEventId: string;
  onSelectEventId: (eventId: string) => void;
  showEventSelector: boolean;
  participant: ParticipantInfo;
  onParticipantChange: (updated: ParticipantInfo) => void;
  team: TeamRegistrationInfo;
  onTeamChange: (updated: TeamRegistrationInfo) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onProceedToPayment: (payload: RegistrationSubmissionPayload) => void;
}

export const EventRegistration: React.FC<EventRegistrationProps> = ({
  selectedEventId,
  onSelectEventId,
  showEventSelector,
  participant,
  onParticipantChange,
  team,
  onTeamChange,
  paymentMethod,
  onPaymentMethodChange,
  onProceedToPayment,
}) => {
  const [errors, setErrors] = useState<FieldErrors>({});

  const selectedEvent =
    festivalEvents.find((evt) => evt.id === selectedEventId) ?? festivalEvents[0];

  const isTeamParticipation =
    selectedEvent.participationMode === 'TEAM' ||
    (selectedEvent.participationMode === 'BOTH' &&
      team.participationChoice === 'TEAM');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pErrors = validateParticipant(participant);
    const tErrors = validateTeamRegistration(
      team,
      selectedEvent.participationMode,
      selectedEvent.minTeamSize,
      selectedEvent.maxTeamSize
    );
    const merged = { ...pErrors, ...tErrors };
    setErrors(merged);
    if (Object.keys(merged).length > 0) return;

    const additionalCount = Math.max(0, team.memberCount - 1);

    onProceedToPayment({
      registrationType: 'SINGLE_EVENT',
      itemId: selectedEvent.id,
      itemName: `${selectedEvent.title} — ${selectedEvent.category}`,
      registrationCategory: selectedEvent.category,
      participant: {
        fullName: participant.fullName.trim(),
        email: participant.email.trim(),
        college: participant.college.trim(),
        phone: participant.phone.trim(),
      },
      team: isTeamParticipation
        ? {
            teamName: team.teamName.trim(),
            leaderName: participant.fullName.trim(),
            leaderEmail: participant.email.trim(),
            totalMembers: team.memberCount,
            additionalMembers: team.members.slice(0, additionalCount).map((m) => ({
              name: m.name.trim(),
              email: m.email.trim(),
            })),
          }
        : undefined,
      pricing: selectedEvent.pricing,
      paymentMethod,
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Event Selection Picker — shown ONLY when opened via general portal */}
      {showEventSelector && (
        <div className="rounded-2xl border border-[#D6AC55]/35 bg-[#0B0C12]/90 p-5">
          <label className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase mb-2.5">
            <Compass className="h-3.5 w-3.5" />
            <span>Select Competition or Workshop</span>
          </label>
          <select
            value={selectedEvent.id}
            onChange={(e) => {
              setErrors({});
              onSelectEventId(e.target.value);
            }}
            className="w-full rounded-xl border border-white/15 bg-[#08090D] px-4 py-3 text-sm font-medium text-[#F5F5F5] focus:border-[#F2D28A] focus:outline-none"
          >
            {festivalEvents.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title} — {evt.category} ({evt.teamSize})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* SECTION 1: EVENT INFORMATION */}
      <EventInformationCard event={selectedEvent} />

      {/* SECTION 2: PARTICIPANT INFORMATION */}
      <ParticipantForm
        value={participant}
        onChange={(updated) => {
          onParticipantChange(updated);
          if (Object.keys(errors).length > 0) setErrors({});
        }}
        errors={errors}
        title={
          isTeamParticipation
            ? 'Participant & Team Leader Information'
            : 'Participant Information'
        }
        subtitle={
          isTeamParticipation
            ? 'Primary registrant acts as the official Team Leader for this event.'
            : 'Details for your individual competition registration.'
        }
      />

      {/* SECTION 3: DYNAMIC PARTICIPATION TYPE */}
      <TeamRegistrationForm
        participationMode={selectedEvent.participationMode}
        minTeamSize={selectedEvent.minTeamSize}
        maxTeamSize={selectedEvent.maxTeamSize}
        participant={participant}
        value={team}
        onChange={(updated) => {
          onTeamChange(updated);
          if (Object.keys(errors).length > 0) setErrors({});
        }}
        errors={errors}
      />

      {/* SECTION 4: EVENT REGISTRATION SUMMARY */}
      <RegistrationSummary
        registrationType="SINGLE_EVENT"
        itemTitle={`${selectedEvent.title} (${selectedEvent.category})`}
        details={[
          {
            label: isTeamParticipation ? 'Team Leader' : 'Participant',
            value: participant.fullName.trim() || 'Pending participant name',
          },
          {
            label: 'Participation',
            value: isTeamParticipation
              ? `${team.teamName.trim() || 'Team Name Pending'} • ${
                  team.memberCount
                } Members`
              : 'Individual Entry',
          },
          { label: 'Schedule & Venue', value: `${selectedEvent.date} • ${selectedEvent.venue}` },
        ]}
        pricing={selectedEvent.pricing}
      />

      {/* SECTION 5: PAYMENT */}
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
