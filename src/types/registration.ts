export type RegistrationFlowType = 'FESTIVAL_PASS' | 'SINGLE_EVENT';

export type ParticipationMode = 'INDIVIDUAL' | 'TEAM' | 'BOTH';

export type PaymentMethod = 'UPI' | 'CARD' | 'NET_BANKING';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  role: string;
}

export interface ParticipantInfo {
  fullName: string;
  email: string;
  college: string;
  phone: string;
}

export interface TeamMember {
  name: string;
  email: string;
}

export interface TeamRegistrationInfo {
  participationChoice: 'INDIVIDUAL' | 'TEAM';
  teamName: string;
  memberCount: number;
  members: TeamMember[];
}

export interface FeeBreakdown {
  registrationFee: number;
  additionalCharge: number;
  additionalChargeLabel: string;
  totalPayable: number;
  currency: 'INR';
  isPlaceholderFee: boolean;
}

export interface FestivalPassConfig {
  id: string;
  name: string;
  passTypeLabel: string;
  accessPrivileges: string;
  description: string;
  dates: string;
  venue: string;
  registrationDeadline: string;
  benefits: string[];
  includedActivities: string[];
  pricing: FeeBreakdown;
}

export interface RegistrationSubmissionPayload {
  registrationType: RegistrationFlowType;
  itemId: string;
  itemName: string;
  registrationCategory: string;
  participant: ParticipantInfo;
  team?: {
    teamName: string;
    leaderName: string;
    leaderEmail: string;
    totalMembers: number;
    additionalMembers: TeamMember[];
  };
  pricing: FeeBreakdown;
  paymentMethod: PaymentMethod;
  submittedAt: string;
}

export interface BackendRegistration {
  id: string;
  registrationCode: string;
  registrationType: RegistrationFlowType;
  itemId: string;
  itemName: string;
  registrationCategory: string;
  participant: ParticipantInfo;
  team?: {
    teamName: string;
    totalMembers: number;
    additionalMembers?: TeamMember[];
  };
  currency: 'INR';
  registrationFee: number;
  additionalCharge: number;
  amount: number;
  amountPaise: number;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  verifiedAt?: string;
  failureReason?: string;
  isDemo: boolean;
  createdAt: string;
}

export interface RegistrationConfirmationReceipt {
  registrationType: RegistrationFlowType;
  registrationCategory: string;
  participantName: string;
  participantEmail: string;
  participantCollege: string;
  itemName: string;
  registrationCode: string;
  paymentStatus: PaymentStatus;
  confirmationMessage: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  registrationDate: string;
  paymentMethod: PaymentMethod;
  totalPayable: number;
  teamName?: string;
  totalMembers?: number;
}

export type FieldErrors = Record<string, string>;
