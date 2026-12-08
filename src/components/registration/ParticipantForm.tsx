import React from 'react';
import { Building2, Mail, Phone, User } from 'lucide-react';
import type { FieldErrors, ParticipantInfo } from '../../types/registration';

interface ParticipantFormProps {
  value: ParticipantInfo;
  onChange: (updated: ParticipantInfo) => void;
  errors: FieldErrors;
  title?: string;
  subtitle?: string;
}

export const ParticipantForm: React.FC<ParticipantFormProps> = ({
  value,
  onChange,
  errors,
  title = 'Participant Information',
  subtitle = 'Required for pass issuance and official communication',
}) => {
  const updateField = (field: keyof ParticipantInfo, next: string) => {
    onChange({ ...value, [field]: next });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0B0C12]/80 p-5 sm:p-6">
      <div className="mb-4">
        <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#D6AC55] uppercase">
          PARTICIPANT DETAILS
        </span>
        <h4 className="mt-1 font-heading text-base sm:text-lg font-semibold text-[#F5F5F5]">
          {title}
        </h4>
        <p className="text-xs text-[#F5F5F5]/55">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
            <User className="h-3 w-3" />
            <span>Full Name *</span>
          </label>
          <input
            type="text"
            value={value.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            placeholder="Alex Mercer"
            aria-invalid={Boolean(errors.fullName)}
            className={`w-full rounded-xl border bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none transition-colors ${
              errors.fullName
                ? 'border-rose-400/70 focus:border-rose-400'
                : 'border-white/15 focus:border-[#F2D28A]'
            }`}
          />
          {errors.fullName && (
            <p className="mt-1 text-[11px] text-rose-400">{errors.fullName}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
            <Mail className="h-3 w-3" />
            <span>Email Address *</span>
          </label>
          <input
            type="email"
            value={value.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="you@college.edu"
            aria-invalid={Boolean(errors.email)}
            className={`w-full rounded-xl border bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none transition-colors ${
              errors.email
                ? 'border-rose-400/70 focus:border-rose-400'
                : 'border-white/15 focus:border-[#F2D28A]'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-[11px] text-rose-400">{errors.email}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
            <Building2 className="h-3 w-3" />
            <span>College / Institution *</span>
          </label>
          <input
            type="text"
            value={value.college}
            onChange={(e) => updateField('college', e.target.value)}
            placeholder="Your Institute Name"
            aria-invalid={Boolean(errors.college)}
            className={`w-full rounded-xl border bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none transition-colors ${
              errors.college
                ? 'border-rose-400/70 focus:border-rose-400'
                : 'border-white/15 focus:border-[#F2D28A]'
            }`}
          />
          {errors.college && (
            <p className="mt-1 text-[11px] text-rose-400">{errors.college}</p>
          )}
        </div>

        <div>
          <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
            <Phone className="h-3 w-3" />
            <span>Phone Number *</span>
          </label>
          <input
            type="tel"
            value={value.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+91 98XXXXXXXX"
            aria-invalid={Boolean(errors.phone)}
            className={`w-full rounded-xl border bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:outline-none transition-colors ${
              errors.phone
                ? 'border-rose-400/70 focus:border-rose-400'
                : 'border-white/15 focus:border-[#F2D28A]'
            }`}
          />
          {errors.phone && (
            <p className="mt-1 text-[11px] text-rose-400">{errors.phone}</p>
          )}
        </div>
      </div>
    </div>
  );
};
