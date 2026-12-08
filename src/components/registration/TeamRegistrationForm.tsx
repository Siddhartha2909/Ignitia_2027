import React from 'react';
import { Shield, UserCheck, Users } from 'lucide-react';
import type {
  FieldErrors,
  ParticipantInfo,
  ParticipationMode,
  TeamMember,
  TeamRegistrationInfo,
} from '../../types/registration';

interface TeamRegistrationFormProps {
  participationMode: ParticipationMode;
  minTeamSize: number;
  maxTeamSize: number;
  participant: ParticipantInfo;
  value: TeamRegistrationInfo;
  onChange: (updated: TeamRegistrationInfo) => void;
  errors: FieldErrors;
}

export const TeamRegistrationForm: React.FC<TeamRegistrationFormProps> = ({
  participationMode,
  minTeamSize,
  maxTeamSize,
  participant,
  value,
  onChange,
  errors,
}) => {
  const isTeamActive =
    participationMode === 'TEAM' ||
    (participationMode === 'BOTH' && value.participationChoice === 'TEAM');

  const handleChoiceChange = (choice: 'INDIVIDUAL' | 'TEAM') => {
    const nextCount = choice === 'INDIVIDUAL' ? 1 : Math.max(2, minTeamSize);
    const nextMembers = resizeMemberList(value.members, nextCount - 1);
    onChange({
      ...value,
      participationChoice: choice,
      memberCount: nextCount,
      members: nextMembers,
    });
  };

  const handleCountChange = (count: number) => {
    const clamped = Math.max(minTeamSize, Math.min(maxTeamSize, count));
    const additionalCount = Math.max(0, clamped - 1);
    onChange({
      ...value,
      memberCount: clamped,
      members: resizeMemberList(value.members, additionalCount),
    });
  };

  const handleMemberField = (
    idx: number,
    field: keyof TeamMember,
    nextVal: string
  ) => {
    const nextMembers = [...value.members];
    const current = nextMembers[idx] ?? { name: '', email: '' };
    nextMembers[idx] = { ...current, [field]: nextVal };
    onChange({ ...value, members: nextMembers });
  };

  const sizeOptions: number[] = [];
  const startSize = participationMode === 'BOTH' ? Math.max(2, minTeamSize) : minTeamSize;
  for (let s = startSize; s <= maxTeamSize; s++) {
    sizeOptions.push(s);
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0B0C12]/80 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
            PARTICIPATION FORMAT
          </span>
          <h4 className="mt-1 font-heading text-base sm:text-lg font-semibold text-[#F5F5F5]">
            {participationMode === 'INDIVIDUAL'
              ? 'Individual Participation'
              : participationMode === 'TEAM'
              ? `Team Registration (${minTeamSize}${
                  maxTeamSize > minTeamSize ? `–${maxTeamSize}` : ''
                } Members)`
              : 'Choose Individual or Duo Participation'}
          </h4>
        </div>

        {participationMode === 'BOTH' && (
          <div className="inline-flex rounded-xl border border-white/15 bg-[#08090D] p-1">
            {(['INDIVIDUAL', 'TEAM'] as const).map((choice) => {
              const active = value.participationChoice === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleChoiceChange(choice)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-heading font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D6AC55]/25 text-[#F2D28A] border border-[#D6AC55]/50'
                      : 'text-[#F5F5F5]/60 hover:text-white border border-transparent'
                  }`}
                >
                  {choice === 'INDIVIDUAL' ? 'Individual' : 'Team / Duo'}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!isTeamActive ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#00D9FF]/25 bg-[#00D9FF]/8 p-4">
          <UserCheck className="h-5 w-5 shrink-0 text-[#00D9FF] mt-0.5" />
          <div>
            <p className="font-heading text-sm font-semibold text-[#F5F5F5]">
              Solo Entry Confirmed
            </p>
            <p className="mt-1 text-xs text-[#F5F5F5]/65 leading-relaxed">
              This entry uses individual participation. Your participant profile above is
              all that is required—no team member fields are needed.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Team Name & Member Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
                <Users className="h-3 w-3" />
                <span>Team Name *</span>
              </label>
              <input
                type="text"
                value={value.teamName}
                onChange={(e) => onChange({ ...value, teamName: e.target.value })}
                placeholder="e.g. Quantum Vanguard"
                aria-invalid={Boolean(errors.teamName)}
                className={`w-full rounded-xl border bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none transition-colors ${
                  errors.teamName
                    ? 'border-rose-400/70 focus:border-rose-400'
                    : 'border-white/15 focus:border-[#F2D28A]'
                }`}
              />
              {errors.teamName && (
                <p className="mt-1 text-[11px] text-rose-400">{errors.teamName}</p>
              )}
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
                Number of Team Members *
              </label>
              <select
                value={value.memberCount}
                onChange={(e) => handleCountChange(Number(e.target.value))}
                disabled={sizeOptions.length <= 1}
                className="w-full rounded-xl border border-white/15 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#F2D28A] focus:outline-none disabled:opacity-75"
              >
                {sizeOptions.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz} Members (Leader + {sz - 1} Teammate{sz - 1 === 1 ? '' : 's'})
                  </option>
                ))}
              </select>
              {errors.memberCount && (
                <p className="mt-1 text-[11px] text-rose-400">{errors.memberCount}</p>
              )}
            </div>
          </div>

          {/* Synced Team Leader Card */}
          <div className="rounded-xl border border-[#D6AC55]/30 bg-[#11121A]/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#F2D28A] uppercase">
                <Shield className="h-3.5 w-3.5" />
                Member 1 // Team Leader (Primary Contact)
              </span>
              <span className="font-mono-tech text-[10px] text-[#00D9FF]">SYNCED</span>
            </div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#F5F5F5]/80">
              <p>
                <span className="text-[#F5F5F5]/45">Name: </span>
                {participant.fullName.trim() || 'Enter Full Name above'}
              </p>
              <p>
                <span className="text-[#F5F5F5]/45">Email: </span>
                {participant.email.trim() || 'Enter Email above'}
              </p>
            </div>
          </div>

          {/* Dynamic Additional Team Member Rows */}
          {Array.from({ length: Math.max(0, value.memberCount - 1) }).map((_, idx) => {
            const member = value.members[idx] ?? { name: '', email: '' };
            const nameErr = errors[`memberName_${idx}`];
            const emailErr = errors[`memberEmail_${idx}`];
            return (
              <div
                key={`member-${idx}`}
                className="rounded-xl border border-white/10 bg-[#08090D]/70 p-4"
              >
                <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#F5F5F5]/60 uppercase mb-3">
                  Team Member {idx + 2}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={member.name}
                      onChange={(e) => handleMemberField(idx, 'name', e.target.value)}
                      placeholder={`Member ${idx + 2} Full Name *`}
                      aria-invalid={Boolean(nameErr)}
                      className={`w-full rounded-xl border bg-[#0B0C12] px-3.5 py-2 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none ${
                        nameErr
                          ? 'border-rose-400/70 focus:border-rose-400'
                          : 'border-white/15 focus:border-[#F2D28A]'
                      }`}
                    />
                    {nameErr && <p className="mt-1 text-[11px] text-rose-400">{nameErr}</p>}
                  </div>
                  <div>
                    <input
                      type="email"
                      value={member.email}
                      onChange={(e) => handleMemberField(idx, 'email', e.target.value)}
                      placeholder={`Member ${idx + 2} Email *`}
                      aria-invalid={Boolean(emailErr)}
                      className={`w-full rounded-xl border bg-[#0B0C12] px-3.5 py-2 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none ${
                        emailErr
                          ? 'border-rose-400/70 focus:border-rose-400'
                          : 'border-white/15 focus:border-[#F2D28A]'
                      }`}
                    />
                    {emailErr && <p className="mt-1 text-[11px] text-rose-400">{emailErr}</p>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

function resizeMemberList(current: TeamMember[], targetLen: number): TeamMember[] {
  const next: TeamMember[] = [];
  for (let i = 0; i < targetLen; i++) {
    next.push(current[i] ?? { name: '', email: '' });
  }
  return next;
}
