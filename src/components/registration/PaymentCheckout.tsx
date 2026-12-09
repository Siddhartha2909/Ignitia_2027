import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  IndianRupee,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type {
  BackendRegistration,
  PaymentMethod,
  PaymentStatus,
  RegistrationConfirmationReceipt,
  RegistrationSubmissionPayload,
} from '../../types/registration';
import {
  ApiError,
  createDemoRegistration,
  createRazorpayOrder,
  recordRazorpayFailure,
  verifyRazorpayPayment,
} from '../../utils/api';
import { loadRazorpayScript } from '../../utils/razorpay';
import { PaymentMethodSelector, paymentOptions } from './PaymentMethodSelector';

interface PaymentCheckoutProps {
  payload: RegistrationSubmissionPayload;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onBack: () => void;
  onPaymentConfirmed: (receipt: RegistrationConfirmationReceipt) => void;
  onSessionExpired: (message?: string) => void;
}

const RAZORPAY_METHOD_MAP: Record<PaymentMethod, 'upi' | 'card' | 'netbanking'> = {
  UPI: 'upi',
  CARD: 'card',
  NET_BANKING: 'netbanking',
};

export const PaymentCheckout: React.FC<PaymentCheckoutProps> = ({
  payload,
  onPaymentMethodChange,
  onBack,
  onPaymentConfirmed,
  onSessionExpired,
}) => {
  const [processingStep, setProcessingStep] = useState<string | null>(null);
  const [registrationRecord, setRegistrationRecord] =
    useState<BackendRegistration | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('PENDING');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const checkoutCompletedRef = useRef(false);

  const selectedMethodMeta =
    paymentOptions.find((m) => m.id === payload.paymentMethod) ?? paymentOptions[0];

  const isBusy = Boolean(processingStep);

  const handlePayWithRazorpay = async () => {
    if (isBusy) return;
    setErrorMessage(null);
    checkoutCompletedRef.current = false;

    try {
      let activeRegistration = registrationRecord;

      if (!activeRegistration) {
        setProcessingStep('Creating demo registration record...');
        activeRegistration = await createDemoRegistration(payload);
        setRegistrationRecord(activeRegistration);
        setPaymentStatus(activeRegistration.paymentStatus);
      }

      setProcessingStep('Creating Razorpay TEST MODE order...');
      const orderData = await createRazorpayOrder(activeRegistration.id);
      setRegistrationRecord(orderData.registration);
      setPaymentStatus('PENDING');

      setProcessingStep('Loading Razorpay Checkout...');
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load Razorpay Checkout SDK. Check your internet connection and try again.'
        );
      }

      setProcessingStep(null);

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'IGNITIA 2027',
        description: `${payload.itemName} (Academic Demo - Test Mode)`,
        order_id: orderData.order.id,
        prefill: {
          name: payload.participant.fullName,
          email: payload.participant.email,
          contact: payload.participant.phone,
          method: RAZORPAY_METHOD_MAP[payload.paymentMethod],
        },
        notes: {
          registrationCode: orderData.registration.registrationCode,
          category: payload.registrationCategory,
          mode: 'TEST_MODE',
        },
        theme: {
          color: '#D6AC55',
        },
        modal: {
          ondismiss: async () => {
            if (checkoutCompletedRef.current) return;
            setProcessingStep('Recording cancelled payment...');
            try {
              const failureRes = await recordRazorpayFailure({
                registrationId: orderData.registration.id,
                razorpay_order_id: orderData.order.id,
                code: 'USER_CANCELLED',
                description:
                  'Payment checkout was closed before completion. You can retry payment anytime.',
              });
              setRegistrationRecord(failureRes.registration);
              setPaymentStatus('FAILED');
              setErrorMessage(failureRes.message);
            } catch {
              setPaymentStatus('FAILED');
              setErrorMessage(
                'Payment checkout was cancelled before completion. Please retry.'
              );
            } finally {
              setProcessingStep(null);
            }
          },
        },
        handler: async (response) => {
          checkoutCompletedRef.current = true;
          setErrorMessage(null);
          setProcessingStep('Verifying payment signature with server...');

          try {
            const verified = await verifyRazorpayPayment({
              registrationId: orderData.registration.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setRegistrationRecord(verified.registration);
            setPaymentStatus('SUCCESS');

            onPaymentConfirmed({
              registrationType: verified.registration.registrationType,
              registrationCategory: verified.registration.registrationCategory,
              participantName: verified.registration.participant.fullName,
              participantEmail: verified.registration.participant.email,
              participantCollege: verified.registration.participant.college,
              itemName: verified.registration.itemName,
              registrationCode: verified.registration.registrationCode,
              paymentStatus: verified.status,
              confirmationMessage: verified.message,
              razorpayOrderId: verified.payment.orderId,
              razorpayPaymentId: verified.payment.paymentId,
              registrationDate: new Date(
                verified.payment.verifiedAt
              ).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              }),
              paymentMethod: payload.paymentMethod,
              totalPayable: verified.payment.amount,
              teamName: verified.registration.team?.teamName,
              totalMembers: verified.registration.team?.totalMembers,
            });
          } catch (err) {
            setPaymentStatus('FAILED');
            if (err instanceof ApiError) {
              if (err.status === 401) {
                onSessionExpired(
                  'Your login session expired or browser cookies were blocked. Please sign in again.'
                );
                return;
              }
              setErrorMessage(err.message);
            } else {
              setErrorMessage(
                'Server-side payment verification failed. Please retry or contact support.'
              );
            }
          } finally {
            setProcessingStep(null);
          }
        },
      });

      razorpay.on('payment.failed', async (failedEvent) => {
        checkoutCompletedRef.current = true;
        const description =
          failedEvent?.error?.description ||
          failedEvent?.error?.reason ||
          'Payment failed in Razorpay Test Mode.';
        setProcessingStep('Recording failed payment attempt...');
        try {
          const failureRes = await recordRazorpayFailure({
            registrationId: orderData.registration.id,
            razorpay_order_id:
              failedEvent?.error?.metadata?.order_id || orderData.order.id,
            code: failedEvent?.error?.code || 'PAYMENT_FAILED',
            description,
          });
          setRegistrationRecord(failureRes.registration);
        } catch {
          // Keep user-facing failure state even if logging fails
        } finally {
          setPaymentStatus('FAILED');
          setErrorMessage(description);
          setProcessingStep(null);
        }
      });

      razorpay.open();
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          onSessionExpired(
            'Your login session expired or browser cookies were blocked. Please sign in again.'
          );
          return;
        }
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Unable to initialize Razorpay checkout. Please try again.');
      }
      setProcessingStep(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isBusy}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#08090D]/80 px-4 py-2 text-xs font-heading font-medium tracking-wider text-[#F5F5F5]/80 hover:border-[#D6AC55]/50 hover:text-[#F2D28A] transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Details</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {paymentStatus === 'PENDING' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-amber-200 uppercase">
              <Clock className="h-3.5 w-3.5" />
              Status: PENDING
            </span>
          )}
          {paymentStatus === 'FAILED' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/45 bg-rose-500/15 px-3 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-rose-200 uppercase">
              <XCircle className="h-3.5 w-3.5" />
              Status: FAILED
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-3 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#00D9FF] uppercase">
            <Info className="h-3.5 w-3.5" />
            Razorpay TEST MODE
          </span>
        </div>
      </div>

      {/* Status / Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-400/45 bg-rose-500/12 p-4 text-xs text-rose-100"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <p className="font-heading text-sm font-semibold text-rose-200">
              Payment Status: {paymentStatus}
            </p>
            <p className="mt-1 text-rose-100/85 leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {registrationRecord && paymentStatus === 'PENDING' && !errorMessage && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-3.5 text-xs text-amber-100">
          <Clock className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
          <span>
            Registration <strong>{registrationRecord.registrationCode}</strong> created
            with <strong>PENDING</strong> status. Complete payment verification in
            Razorpay Test Mode to confirm your spot.
          </span>
        </div>
      )}

      {/* Two-Column Desktop / Single-Column Mobile Checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Registration & Billing Summary */}
        <div className="lg:col-span-6 rounded-2xl border border-[#D6AC55]/35 bg-[#0B0C12]/90 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#D6AC55] uppercase">
              ORDER & BILLING SUMMARY
            </span>
            <h4 className="mt-1 font-display text-xl font-bold text-gold-gradient">
              {payload.registrationType === 'FESTIVAL_PASS'
                ? 'Full Festival Pass'
                : 'Single Event Entry'}
            </h4>

            <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">Category</span>
                <span className="font-mono-tech text-xs text-[#00D9FF]">
                  {payload.registrationCategory}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">
                  {payload.registrationType === 'FESTIVAL_PASS'
                    ? 'Pass Selected'
                    : 'Event Selected'}
                </span>
                <span className="text-right font-semibold text-[#F2D28A]">
                  {payload.itemName}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">Participant Name</span>
                <span className="text-right text-[#F5F5F5]">
                  {payload.participant.fullName}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">College</span>
                <span className="text-right text-[#F5F5F5]/90">
                  {payload.participant.college}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">Email Address</span>
                <span className="text-right text-[#F5F5F5]/85 break-all">
                  {payload.participant.email}
                </span>
              </div>

              {payload.team && (
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[#F5F5F5]/55">Team</span>
                  <span className="text-right text-[#F5F5F5]">
                    {payload.team.teamName} ({payload.team.totalMembers} Members)
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <span className="text-[#F5F5F5]/55">Preferred Method</span>
                <span className="text-right font-medium text-[#F2D28A]">
                  {selectedMethodMeta.label}
                </span>
              </div>
            </div>
          </div>

          {/* Fee Breakdown */}
          <div className="mt-6 space-y-2 border-t border-white/10 pt-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-[#F5F5F5]/75">
              <span>Registration Fee</span>
              <span className="inline-flex items-center font-mono-tech">
                <IndianRupee className="h-3.5 w-3.5" />
                {payload.pricing.registrationFee.toLocaleString('en-IN')}
              </span>
            </div>

            {payload.pricing.additionalCharge > 0 && (
              <div className="flex items-center justify-between text-[#F5F5F5]/65">
                <span>{payload.pricing.additionalChargeLabel}</span>
                <span className="inline-flex items-center font-mono-tech">
                  <IndianRupee className="h-3.5 w-3.5" />
                  {payload.pricing.additionalCharge.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-[#D6AC55]/30 pt-3">
              <span className="font-heading text-sm font-bold tracking-wider text-[#F5F5F5] uppercase">
                Total Payable
              </span>
              <span className="inline-flex items-center font-display text-2xl font-bold text-gold-gradient">
                <IndianRupee className="h-4 w-4 text-[#F2D28A]" />
                {payload.pricing.totalPayable.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Razorpay Test Mode Checkout */}
        <div className="lg:col-span-6 rounded-2xl border border-white/12 bg-[#11121A]/90 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
              CHECKOUT INTERFACE
            </span>
            <h4 className="mt-1 font-heading text-lg font-semibold text-[#F5F5F5]">
              Razorpay Test Mode Gateway
            </h4>
            <p className="mt-1 text-xs text-[#F5F5F5]/60">
              Order amount is calculated and verified strictly on the server. Card numbers
              and CVV are never collected or stored by IGNITIA.
            </p>

            <div className="mt-4">
              <PaymentMethodSelector
                selected={payload.paymentMethod}
                onSelect={onPaymentMethodChange}
              />
            </div>

            <div className="mt-4 rounded-xl border border-[#D6AC55]/25 bg-[#08090D]/80 p-4 text-xs text-[#F5F5F5]/70 leading-relaxed">
              <div className="flex items-center gap-2 font-heading font-semibold text-[#F2D28A] mb-1">
                <Lock className="h-3.5 w-3.5" />
                <span>HMAC SHA256 Server-Verified Checkout</span>
              </div>
              <p>
                Clicking below creates a Razorpay TEST MODE order and opens the official
                Razorpay Checkout modal. Your registration updates to{' '}
                <strong className="text-[#F2D28A]">SUCCESS</strong> only after server-side
                signature verification.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-[11px] text-amber-200/90">
              <strong>Academic Test Mode:</strong> Uses Razorpay TEST credentials only.
              No real money transactions occur.
            </div>

            <button
              type="button"
              onClick={handlePayWithRazorpay}
              disabled={isBusy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] py-4 font-heading text-xs sm:text-sm font-bold tracking-[0.18em] text-[#08090D] uppercase shadow-[0_0_32px_rgba(214,172,85,0.35)] hover:brightness-110 transition-all cursor-pointer disabled:opacity-75"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{processingStep}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {paymentStatus === 'FAILED'
                      ? `Retry Payment • ₹${payload.pricing.totalPayable.toLocaleString('en-IN')}`
                      : `Pay ₹${payload.pricing.totalPayable.toLocaleString('en-IN')} (Razorpay Test)`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
