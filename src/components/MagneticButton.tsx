import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
  variant?: 'gold' | 'glass' | '3d';
  strength?: number;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  onClick,
  href,
  className = '',
  variant = 'gold',
  strength = 0.28,
  ariaLabel,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * strength, y: dy * strength });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
    setHovered(false);
  };

  const baseStyles =
    variant === 'gold'
      ? 'bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] text-[#08090D] font-semibold shadow-[0_8px_30px_rgba(214,172,85,0.28)]'
      : variant === '3d'
      ? 'bg-[#0B0C12] text-[#F2D28A] border border-[#D6AC55]/60 shadow-[0_10px_26px_rgba(0,0,0,0.65),0_0_22px_rgba(214,172,85,0.22),inset_0_1px_0_rgba(242,210,138,0.4)]'
      : 'glass-obsidian text-[#F5F5F5] border border-[#D6AC55]/35 hover:border-[#F2D28A]/70';

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-full cursor-pointer select-none transition-shadow duration-300 ${baseStyles} ${className}`}
    >
      {/* Traveling light sweep on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent ${
          hovered ? 'animate-shimmer-sweep' : ''
        }`}
      />
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} aria-label={ariaLabel} onClick={onClick} className="inline-block">
        {content}
      </a>
    );
  }

  return (
    <button type="button" aria-label={ariaLabel} onClick={onClick} className="inline-block bg-transparent border-0 p-0">
      {content}
    </button>
  );
};
