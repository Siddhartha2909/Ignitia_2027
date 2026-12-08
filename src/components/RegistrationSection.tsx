import React, { useRef, useState } from 'react';
import { ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { festivalConfig } from '../data/festivalData';
import { BrandLogo } from './BrandLogo';

interface RegistrationSectionProps {
  onOpenRegister: () => void;
  prefersReducedMotion: boolean;
}

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({
  onOpenRegister,
  prefersReducedMotion,
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lx: 50, ly: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || window.innerWidth < 768 || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      lx: px * 100,
      ly: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, lx: 50, ly: 50 });
  };

  const handleClick = () => {
    if (festivalConfig.registrationUrl) {
      window.open(festivalConfig.registrationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    onOpenRegister();
  };

  return (
    <section
      id="register"
      className="relative z-10 overflow-hidden bg-[#08090D] py-28 sm:py-36 border-t border-white/5"
    >
      {/* Subtle radial obsidian-gold horizon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(214,172,85,0.14)_0%,rgba(139,92,246,0.06)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/35 bg-[#11121A] px-4 py-1.5 mb-6">
          <Sparkles className="h-3.5 w-3.5 text-[#F2D28A]" />
          <span className="font-mono-tech text-[11px] tracking-[0.26em] text-[#F2D28A] uppercase">
            07 // CLAIM YOUR ACCESS
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-wide text-[#F5F5F5]">
          Step Inside <span className="text-gold-gradient">IGNITIA</span>
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-[#F5F5F5]/70 leading-relaxed">
          Secure your festival pass, register solo or squad entries, and unlock entry to
          every flagship arena, workshop, and main-stage night.
        </p>

        {/* Centerpiece 3D Midnight-Black Glass REGISTER NOW Button */}
        <div className="mt-12 flex justify-center">
          <button
            ref={btnRef}
            type="button"
            onClick={handleClick}
            onMouseEnter={() => setHovered(true)}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
                hovered ? '-6px' : '0px'
              }) scale(${hovered ? 1.025 : 1})`,
              transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease',
            }}
            className="group relative w-full max-w-xl overflow-hidden rounded-3xl border border-[#D6AC55]/65 bg-gradient-to-br from-[#141620] via-[#090A0F] to-[#11121A] p-7 sm:p-10 text-left shadow-[0_26px_70px_rgba(0,0,0,0.88),0_0_45px_rgba(214,172,85,0.2),inset_0_1px_1px_rgba(242,210,138,0.45)] cursor-pointer"
          >
            {/* Dynamic cursor-responsive golden + holographic reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hovered ? 1 : 0.35,
                background: `radial-gradient(380px circle at ${tilt.lx}% ${tilt.ly}%, rgba(242,210,138,0.22), rgba(0,217,255,0.06) 45%, transparent 72%)`,
              }}
            />

            {/* Traveling golden light sweep on hover */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F2D28A]/28 to-transparent ${
                hovered ? 'animate-shimmer-sweep' : '-translate-x-full'
              }`}
            />

            {/* Metallic golden edge bevel */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[1px] rounded-[23px] border border-white/10"
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-[#D6AC55]/45 bg-[#08090D]/90 p-2.5 shadow-[0_0_28px_rgba(214,172,85,0.28)]">
                  <BrandLogo size="md" glow />
                </div>
                <div>
                  <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#00D9FF] uppercase">
                    OFFICIAL ENTRY PORTAL
                  </span>
                  <div className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-[0.14em] text-gold-gradient">
                    REGISTER NOW
                  </div>
                  <p className="mt-1 text-xs text-[#F5F5F5]/65">
                    {festivalConfig.eventDates} • {festivalConfig.collegeName}
                  </p>
                </div>
              </div>

              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-[#F2D28A]/60 bg-gradient-to-br from-[#F2D28A] to-[#C89B3C] text-[#08090D] shadow-[0_0_24px_rgba(242,210,138,0.4)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                <ArrowUpRight className="h-6 w-6" />
              </div>
            </div>
          </button>
        </div>

        <div className="mt-6 inline-flex items-center gap-2 text-xs text-[#F5F5F5]/50 font-mono-tech">
          <ShieldCheck className="h-4 w-4 text-[#D6AC55]" />
          <span>Instant digital confirmation pass • Team & Solo entries supported</span>
        </div>
      </div>
    </section>
  );
};
