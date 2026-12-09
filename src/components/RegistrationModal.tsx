import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarCheck2,
  Loader2,
  LogOut,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { festivalConfig, festivalEvents } from '../data/festivalData';
import type {
  AuthUser,
  ParticipantInfo,
  PaymentMethod,
  RegistrationConfirmationReceipt,
  RegistrationFlowType,
  RegistrationSubmissionPayload,
  TeamRegistrationInfo,
} from '../types/registration';
import { fetchCurrentUser, logoutAccount } from '../utils/api';
import { BrandLogo } from './BrandLogo';
import { AuthGate } from './registration/AuthGate';
import { FestivalPassRegistration } from './registration/FestivalPassRegistration';
import { EventRegistration } from './registration/EventRegistration';
import { PaymentCheckout } from './registration/PaymentCheckout';
import { RegistrationConfirmation } from './registration/RegistrationConfirmation';

type ModalStep = 'FORM' | 'CHECKOUT' | 'CONFIRMATION';

const emptyParticipant = (): ParticipantInfo => ({
  fullName: '',
  email: '',
  college: '',
  phone: '',
});

const createTeamForEvent = (eventId: string): TeamRegistrationInfo => {
  const evt = festivalEvents.find((e) => e.id === eventId) ?? festivalEvents[0];
  const initialCount = evt.participationMode === 'TEAM' ? evt.minTeamSize : 1;
  return {
    participationChoice: evt.participationMode === 'TEAM' ? 'TEAM' : 'INDIVIDUAL',
    teamName: '',
    memberCount: initialCount,
    members: Array.from({ length: Math.max(0, initialCount - 1) }, () => ({
      name: '',
      email: '',
    })),
  };
};

interface RegistrationModalProps {
  open: boolean;
  initialMode?: RegistrationFlowType;
  initialEventId?: string;
  onClose: () => void;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  open,
  initialMode = 'FESTIVAL_PASS',
  initialEventId = '',
  onClose,
}) => {
  const [flowType, setFlowType] = useState<RegistrationFlowType>(initialMode);
  const [step, setStep] = useState<ModalStep>('FORM');
  const [lockedEventId, setLockedEventId] = useState<string>(initialEventId);
  const [logoError, setLogoError] = useState(false);

  // Module 1 authenticated session state
  const [authChecking, setAuthChecking] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authCheckError, setAuthCheckError] = useState<string | null>(null);

  // Isolated state for Flow A (Full Festival Pass)
  const [festivalParticipant, setFestivalParticipant] =
    useState<ParticipantInfo>(emptyParticipant);
  const [festivalPaymentMethod, setFestivalPaymentMethod] =
    useState<PaymentMethod>('UPI');

  // Isolated state for Flow B (Single Event Entry)
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialEventId || festivalEvents[0].id
  );
  const [eventParticipant, setEventParticipant] =
    useState<ParticipantInfo>(emptyParticipant);
  const [eventTeam, setEventTeam] = useState<TeamRegistrationInfo>(() =>
    createTeamForEvent(initialEventId || festivalEvents[0].id)
  );
  const [eventPaymentMethod, setEventPaymentMethod] =
    useState<PaymentMethod>('UPI');

  // Active checkout / confirmation payloads
  const [checkoutPayload, setCheckoutPayload] =
    useState<RegistrationSubmissionPayload | null>(null);
  const [confirmationReceipt, setConfirmationReceipt] =
    useState<RegistrationConfirmationReceipt | null>(null);

  const prefillFromAuthUser = (user: AuthUser) => {
    setFestivalParticipant((prev) => ({
      fullName: prev.fullName || user.name || '',
      email: prev.email || user.email || '',
      college: prev.college || user.college || '',
      phone: prev.phone || user.phone || '',
    }));
    setEventParticipant((prev) => ({
      fullName: prev.fullName || user.name || '',
      email: prev.email || user.email || '',
      college: prev.college || user.college || '',
      phone: prev.phone || user.phone || '',
    }));
  };

  // Sync entry mode, event ID, and Module 1 auth session when modal opens
  useEffect(() => {
    if (!open) return;

    setStep('FORM');
    setCheckoutPayload(null);
    setConfirmationReceipt(null);
    setAuthCheckError(null);

    if (initialEventId) {
      setFlowType('SINGLE_EVENT');
      setLockedEventId(initialEventId);
      setSelectedEventId(initialEventId);
      setEventTeam(createTeamForEvent(initialEventId));
    } else {
      setFlowType(initialMode);
      setLockedEventId('');
    }

    let cancelled = false;
    setAuthChecking(true);
    fetchCurrentUser()
      .then((user) => {
        if (cancelled) return;
        setAuthUser(user);
        if (user) {
          prefillFromAuthUser(user);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setAuthUser(null);
        setAuthCheckError(
          'Could not verify authentication session with the backend.'
        );
      })
      .finally(() => {
        if (!cancelled) setAuthChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, initialMode, initialEventId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleFlowSwitch = (nextFlow: RegistrationFlowType) => {
    setFlowType(nextFlow);
    setStep('FORM');
    setCheckoutPayload(null);
    setConfirmationReceipt(null);
    if (nextFlow === 'SINGLE_EVENT' && !lockedEventId) {
      setEventTeam(createTeamForEvent(selectedEventId));
    }
  };

  const handleEventSelectionChange = (nextEventId: string) => {
    setSelectedEventId(nextEventId);
    setEventTeam(createTeamForEvent(nextEventId));
  };

  const handleProceedToPayment = (payload: RegistrationSubmissionPayload) => {
    setCheckoutPayload(payload);
    setStep('CHECKOUT');
  };

  const handleCheckoutPaymentMethodChange = (method: PaymentMethod) => {
    if (!checkoutPayload) return;
    setCheckoutPayload({ ...checkoutPayload, paymentMethod: method });
    if (checkoutPayload.registrationType === 'FESTIVAL_PASS') {
      setFestivalPaymentMethod(method);
    } else {
      setEventPaymentMethod(method);
    }
  };

  const handleStartAnother = () => {
    setStep('FORM');
    setCheckoutPayload(null);
    setConfirmationReceipt(null);
  };

  const handleLogout = async () => {
    try {
      await logoutAccount();
    } catch {
      // Ignore logout network error and reset local auth view
    }
    setAuthUser(null);
    setStep('FORM');
    setCheckoutPayload(null);
    setConfirmationReceipt(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/84 p-3 sm:p-6 backdrop-blur-lg"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="IGNITIA Registration Portal"
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl glass-obsidian border border-[#D6AC55]/45 shadow-[0_36px_110px_rgba(0,0,0,0.95)]"
          >
            {/* Pinned Modal Header */}
            <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0B0C12]/95 px-5 py-4 sm:px-8 sm:py-5 backdrop-blur-md">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="relative flex items-center shrink-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(242,210,138,0.28)_0%,transparent_70%)] blur-md"
                  />
                  {!logoError ? (
                    <img
                      src={festivalConfig.logoPath}
                      alt="IGNITIA Official Logo"
                      onError={() => setLogoError(true)}
                      className="relative z-10 h-8 sm:h-11 w-auto max-w-[110px] sm:max-w-[140px] object-contain"
                      draggable={false}
                    />
                  ) : (
                    <BrandLogo size="sm" glow />
                  )}
                </div>

                <div className="min-w-0">
                  <span className="block font-mono-tech text-[9px] sm:text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
                    Registration Portal
                  </span>
                  <h3 className="mt-0.5 font-display text-lg sm:text-3xl font-bold text-gold-gradient truncate">
                    Reserve Your Entry
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close registration modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#08090D]/90 text-[#F5F5F5] hover:border-[#F2D28A] hover:text-[#F2D28A] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-6">
              {authChecking ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#F2D28A]" />
                  <p className="mt-3 font-mono-tech text-xs tracking-wider text-[#F5F5F5]/65 uppercase">
                    Checking authentication session...
                  </p>
                </div>
              ) : !authUser ? (
                <div className="space-y-4">
                  {authCheckError && (
                    <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                      {authCheckError}
                    </div>
                  )}
                  <AuthGate
                    onAuthenticated={(user) => {
                      setAuthUser(user);
                      setAuthCheckError(null);
                      prefillFromAuthUser(user);
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Signed-in Session Strip */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#08090D]/80 px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2 text-[#F5F5F5]/80">
                      <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>
                        Signed in as{' '}
                        <strong className="text-[#F2D28A]">{authUser.email}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono-tech text-[10px] tracking-wider text-[#F5F5F5]/70 hover:border-[#F2D28A] hover:text-[#F2D28A] uppercase transition-colors cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {/* REGISTRATION TYPE SWITCHER */}
                  {step === 'FORM' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleFlowSwitch('FESTIVAL_PASS')}
                        aria-pressed={flowType === 'FESTIVAL_PASS'}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                          flowType === 'FESTIVAL_PASS'
                            ? 'border-[#F2D28A] bg-[#D6AC55]/18 shadow-[0_0_25px_rgba(214,172,85,0.2)]'
                            : 'border-white/12 bg-[#08090D]/70 hover:border-[#D6AC55]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Ticket
                            className={`h-5 w-5 ${
                              flowType === 'FESTIVAL_PASS'
                                ? 'text-[#F2D28A]'
                                : 'text-[#F5F5F5]/55'
                            }`}
                          />
                          <div>
                            <span
                              className={`block font-heading text-xs sm:text-sm font-bold tracking-wider uppercase ${
                                flowType === 'FESTIVAL_PASS'
                                  ? 'text-[#F2D28A]'
                                  : 'text-[#F5F5F5]'
                              }`}
                            >
                              Full Festival Pass
                            </span>
                            <span className="text-[11px] text-[#F5F5F5]/55">
                              All-days ground & cultural access
                            </span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFlowSwitch('SINGLE_EVENT')}
                        aria-pressed={flowType === 'SINGLE_EVENT'}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                          flowType === 'SINGLE_EVENT'
                            ? 'border-[#F2D28A] bg-[#D6AC55]/18 shadow-[0_0_25px_rgba(214,172,85,0.2)]'
                            : 'border-white/12 bg-[#08090D]/70 hover:border-[#D6AC55]/40'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <CalendarCheck2
                            className={`h-5 w-5 ${
                              flowType === 'SINGLE_EVENT'
                                ? 'text-[#00D9FF]'
                                : 'text-[#F5F5F5]/55'
                            }`}
                          />
                          <div>
                            <span
                              className={`block font-heading text-xs sm:text-sm font-bold tracking-wider uppercase ${
                                flowType === 'SINGLE_EVENT'
                                  ? 'text-[#F2D28A]'
                                  : 'text-[#F5F5F5]'
                              }`}
                            >
                              Single Event Entry
                            </span>
                            <span className="text-[11px] text-[#F5F5F5]/55">
                              Competition / workshop specific
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  )}

                  {/* ACTIVE STEP BODY */}
                  <div className={step === 'FORM' ? 'mt-6' : ''}>
                    {step === 'FORM' && flowType === 'FESTIVAL_PASS' && (
                      <FestivalPassRegistration
                        participant={festivalParticipant}
                        onParticipantChange={setFestivalParticipant}
                        paymentMethod={festivalPaymentMethod}
                        onPaymentMethodChange={setFestivalPaymentMethod}
                        onProceedToPayment={handleProceedToPayment}
                      />
                    )}

                    {step === 'FORM' && flowType === 'SINGLE_EVENT' && (
                      <EventRegistration
                        selectedEventId={selectedEventId}
                        onSelectEventId={handleEventSelectionChange}
                        showEventSelector={!lockedEventId}
                        participant={eventParticipant}
                        onParticipantChange={setEventParticipant}
                        team={eventTeam}
                        onTeamChange={setEventTeam}
                        paymentMethod={eventPaymentMethod}
                        onPaymentMethodChange={setEventPaymentMethod}
                        onProceedToPayment={handleProceedToPayment}
                      />
                    )}

                    {step === 'CHECKOUT' && checkoutPayload && (
                      <PaymentCheckout
                        payload={checkoutPayload}
                        onPaymentMethodChange={handleCheckoutPaymentMethodChange}
                        onBack={() => setStep('FORM')}
                        onPaymentConfirmed={(receipt) => {
                          setConfirmationReceipt(receipt);
                          setStep('CONFIRMATION');
                        }}
                        onSessionExpired={(message?: string) => {
                          setAuthUser(null);
                          setAuthCheckError(
                            message ||
                              'Your login session expired. Please sign in again to continue.'
                          );
                        }}
                      />
                    )}

                    {step === 'CONFIRMATION' && confirmationReceipt && (
                      <RegistrationConfirmation
                        receipt={confirmationReceipt}
                        onStartAnother={handleStartAnother}
                        onClose={onClose}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
