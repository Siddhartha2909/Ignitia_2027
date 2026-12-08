import React from 'react';
import {
  Calendar,
  Clock,
  GraduationCap,
  IndianRupee,
  MapPin,
  Timer,
  Users,
} from 'lucide-react';
import type { FestivalEvent } from '../../data/festivalData';

interface EventInformationCardProps {
  event: FestivalEvent;
}

export const EventInformationCard: React.FC<EventInformationCardProps> = ({ event }) => {
  const modeLabel =
    event.participationMode === 'INDIVIDUAL'
      ? 'Individual Entry'
      : event.participationMode === 'TEAM'
      ? 'Team Participation'
      : 'Individual or Duo';

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D6AC55]/40 bg-gradient-to-br from-[#12141E] via-[#0B0C12] to-[#08090D] shadow-[0_14px_45px_rgba(0,0,0,0.65)]">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Visual Preview Plate */}
        <div className="relative md:col-span-4 min-h-[150px] bg-[#08090D]">
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#0B0C12] via-[#0B0C12]/30 to-transparent" />
          <span className="absolute left-3.5 top-3.5 rounded-full border border-[#00D9FF]/45 bg-[#08090D]/80 px-3 py-1 font-mono-tech text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase backdrop-blur-md">
            {event.category}
          </span>
        </div>

        {/* Complete Event Specification */}
        <div className="md:col-span-8 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#D6AC55] uppercase">
                SELECTED EVENT BRIEF
              </span>
              <h4 className="mt-1 font-display text-xl sm:text-2xl font-bold text-gold-gradient">
                {event.title}
              </h4>
            </div>
            <div className="rounded-xl border border-[#D6AC55]/40 bg-[#D6AC55]/12 px-3.5 py-2 text-right">
              <span className="block font-mono-tech text-[9px] tracking-[0.2em] text-[#F2D28A]/80 uppercase">
                ENTRY FEE (DEMO)
              </span>
              <span className="inline-flex items-center gap-0.5 font-heading text-base font-bold text-[#F2D28A]">
                <IndianRupee className="h-3.5 w-3.5" />
                {event.pricing.registrationFee}
              </span>
            </div>
          </div>

          <p className="mt-2.5 text-xs sm:text-sm text-[#F5F5F5]/75 leading-relaxed">
            {event.fullDesc}
          </p>

          {/* Structured Metadata Grid */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D6AC55]" />
              <span className="text-[#F5F5F5]/50">Date:</span>
              <span className="font-medium text-[#F5F5F5]">{event.date}</span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#D6AC55]" />
              <span className="text-[#F5F5F5]/50">Time:</span>
              <span className="font-medium text-[#F5F5F5]">{event.time}</span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
              <span className="text-[#F5F5F5]/50">Venue:</span>
              <span className="font-medium text-[#F5F5F5]">{event.venue}</span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2">
              <Users className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
              <span className="text-[#F5F5F5]/50">Format:</span>
              <span className="font-medium text-[#F5F5F5]">
                {modeLabel}
                {event.maxTeamSize > 1 ? ` (Max ${event.maxTeamSize})` : ''}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2 sm:col-span-2">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#8B5CF6]" />
              <span className="text-[#F5F5F5]/50">Eligibility:</span>
              <span className="font-medium text-[#F5F5F5]/90">{event.eligibility}</span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-[#08090D]/65 px-3 py-2 sm:col-span-2">
              <Timer className="h-3.5 w-3.5 shrink-0 text-[#F2D28A]" />
              <span className="text-[#F5F5F5]/50">Deadline:</span>
              <span className="font-medium text-[#F2D28A]">
                {event.registrationDeadline}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
