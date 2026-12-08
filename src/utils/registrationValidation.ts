import type {
  FieldErrors,
  ParticipantInfo,
  ParticipationMode,
  TeamRegistrationInfo,
} from '../types/registration';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function validateParticipant(info: ParticipantInfo): FieldErrors {
  const errors: FieldErrors = {};

  if (!info.fullName.trim() || info.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!info.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(info.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!info.college.trim() || info.college.trim().length < 2) {
    errors.college = 'Please enter your college or institution name.';
  }

  const digits = normalizePhoneDigits(info.phone);
  if (!info.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a valid 10 to 15 digit phone number.';
  }

  return errors;
}

export function validateTeamRegistration(
  team: TeamRegistrationInfo,
  mode: ParticipationMode,
  minSize: number,
  maxSize: number
): FieldErrors {
  const errors: FieldErrors = {};

  const requiresTeam =
    mode === 'TEAM' || (mode === 'BOTH' && team.participationChoice === 'TEAM');

  if (!requiresTeam) {
    return errors;
  }

  if (!team.teamName.trim() || team.teamName.trim().length < 2) {
    errors.teamName = 'Please provide a team name (at least 2 characters).';
  }

  if (
    !Number.isInteger(team.memberCount) ||
    team.memberCount < minSize ||
    team.memberCount > maxSize
  ) {
    errors.memberCount = `Team size must be between ${minSize} and ${maxSize} members.`;
  }

  const additionalExpected = Math.max(0, team.memberCount - 1);
  for (let i = 0; i < additionalExpected; i++) {
    const member = team.members[i] ?? { name: '', email: '' };
    if (!member.name.trim() || member.name.trim().length < 2) {
      errors[`memberName_${i}`] = `Member ${i + 2} full name is required.`;
    }
    if (!member.email.trim()) {
      errors[`memberEmail_${i}`] = `Member ${i + 2} email is required.`;
    } else if (!EMAIL_REGEX.test(member.email.trim())) {
      errors[`memberEmail_${i}`] = `Enter a valid email for Member ${i + 2}.`;
    }
  }

  return errors;
}
