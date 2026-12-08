import React from 'react';
import { CreditCard, Landmark, Smartphone } from 'lucide-react';
import type { PaymentMethod } from '../../types/registration';

export const paymentOptions: {
  id: PaymentMethod;
  label: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'UPI',
    label: 'UPI',
    subtitle: 'GPay, PhonePe, Paytm, BHIM',
    icon: Smartphone,
  },
  {
    id: 'CARD',
    label: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay',
    icon: CreditCard,
  },
  {
    id: 'NET_BANKING',
    label: 'Net Banking',
    subtitle: 'All major Indian banks',
    icon: Landmark,
  },
];

interface PaymentMethodSelectorProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  compact?: boolean;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selected,
  onSelect,
  compact = false,
}) => {
  return (
    <div
      className={
        compact
          ? 'grid grid-cols-1 sm:grid-cols-3 gap-3'
          : 'grid grid-cols-1 gap-3'
      }
    >
      {paymentOptions.map((option) => {
        const Icon = option.icon;
        const active = selected === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            aria-pressed={active}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
              active
                ? 'border-[#F2D28A] bg-[#D6AC55]/16 shadow-[0_0_22px_rgba(214,172,85,0.18)]'
                : 'border-white/12 bg-[#08090D]/75 hover:border-[#D6AC55]/45'
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                active
                  ? 'border-[#F2D28A]/60 bg-[#F2D28A]/15 text-[#F2D28A]'
                  : 'border-white/10 bg-[#11121A] text-[#F5F5F5]/60'
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p
                className={`font-heading text-xs sm:text-sm font-semibold ${
                  active ? 'text-[#F2D28A]' : 'text-[#F5F5F5]'
                }`}
              >
                {option.label}
              </p>
              <p className="text-[11px] text-[#F5F5F5]/50 truncate">{option.subtitle}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
