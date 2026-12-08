import React, { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { festivalConfig } from '../data/festivalData';
import { BrandLogo } from './BrandLogo';
import { MagneticButton } from './MagneticButton';
import type { DeviceCapabilities } from '../hooks/useDeviceCapabilities';

gsap.registerPlugin(ScrollTrigger);

const Hero3DScene = lazy(() =>
  import('./Hero3DScene').then((mod) => ({ default: mod.Hero3DScene }))
);

interface HeroSectionProps {
  capabilities: DeviceCapabilities;
  onOpenRegister: () => void;
  onNavigate: (id: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  capabilities,
  onOpenRegister,
  onNavigate,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);

  useEffect(() => {
    if (!sectionRef.current || capabilities.prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Entrance stagger for hero typography
      gsap.from('.hero-stagger', {
        y: 36,
        opacity: 0,
        duration: 1.05,
        stagger: 0.11,
        ease: 'power3.out',
        delay: 0.15,
      });

      // ScrollTrigger drives 3D camera depth + subtle parallax exit
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (contentRef.current) {
            gsap.set(contentRef.current, {
              y: self.progress * 70,
              opacity: Math.max(0, 1 - self.progress * 1.25),
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [capabilities.prefersReducedMotion]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#08090D]"
    >
      {/* Fullscreen 3D Universe Background */}
      <div className="absolute inset-0 z-0">
        {capabilities.webglSupported ? (
          <Suspense
            fallback={
              <div className="h-full w-full bg-[radial-gradient(circle_at_50%_40%,rgba(214,172,85,0.16),#08090D_65%)]" />
            }
          >
            <Hero3DScene
              isMobile={capabilities.isMobile}
              prefersReducedMotion={capabilities.prefersReducedMotion}
              scrollProgressRef={scrollProgressRef}
            />
          </Suspense>
        ) : (
          /* Graceful non-WebGL atmospheric fallback */
          <div className="relative h-full w-full overflow-hidden bg-[#08090D]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(214,172,85,0.22),rgba(139,92,246,0.08)_40%,transparent_70%)]" />
            <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D6AC55]/25" />
            <div className="absolute left-1/2 top-1/2 h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00D9FF]/15" />
          </div>
        )}
      </div>

      {/* Subtle volumetric vignette overlay so foreground typography always reads cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_45%,rgba(8,9,13,0.15)_0%,rgba(8,9,13,0.58)_62%,#08090D_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#08090D] via-[#08090D]/70 to-transparent"
      />

      {/* Centered Cinematic Hero Content */}
      <div
        ref={contentRef}
        className="relative z-20 mx-auto flex max-w-5xl flex-col items-center px-5 pt-24 pb-20 text-center sm:px-8"
      >
        {/* Official IGNITIA Brand Logo Crest */}
        <div className="hero-stagger mb-5 flex flex-col items-center">
          <div className="relative flex items-center justify-center rounded-full border border-[#D6AC55]/30 bg-[#11121A]/55 p-3.5 backdrop-blur-md shadow-[0_0_45px_rgba(214,172,85,0.24)]">
            <BrandLogo size="lg" glow />
          </div>
        </div>

        {/* Metadata pill */}
        <div className="hero-stagger mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#D6AC55]/30 bg-[#11121A]/75 px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#F2D28A]" />
          <span className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] text-[#F2D28A]">
            {festivalConfig.eventDates} <span className="text-[#00D9FF]/80 px-1">|</span>{' '}
            {festivalConfig.collegeName}
          </span>
        </div>

        {/* Primary Display Title */}
        <h1 className="hero-stagger font-display text-5xl font-bold tracking-[0.18em] text-gold-gradient sm:text-7xl md:text-8xl lg:text-[7rem] leading-none drop-shadow-[0_10px_40px_rgba(214,172,85,0.22)]">
          {festivalConfig.name}
        </h1>

        <p className="hero-stagger font-heading mt-4 text-xs sm:text-sm md:text-base font-medium tracking-[0.38em] text-[#F5F5F5]/90 uppercase">
          {festivalConfig.heroSubtitle}
        </p>

        <p className="hero-stagger mt-5 max-w-xl text-sm sm:text-base text-[#F5F5F5]/72 leading-relaxed">
          {festivalConfig.heroDescription}
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="hero-stagger mt-9 flex flex-col sm:flex-row items-center gap-4">
          <MagneticButton
            variant="3d"
            onClick={onOpenRegister}
            className="px-8 py-4 text-xs sm:text-sm font-heading font-semibold tracking-[0.2em] uppercase"
          >
            <span>REGISTER NOW</span>
            <ArrowUpRight className="h-4 w-4 text-[#F2D28A]" />
          </MagneticButton>

          <MagneticButton
            variant="glass"
            onClick={() => onNavigate('events')}
            className="px-8 py-4 text-xs sm:text-sm font-heading font-medium tracking-[0.2em] uppercase"
          >
            <span>EXPLORE EVENTS</span>
          </MagneticButton>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <button
        type="button"
        onClick={() => onNavigate('about')}
        aria-label="Scroll to About IGNITIA"
        className="group absolute bottom-7 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-2 text-[#F2D28A]/75 hover:text-[#F2D28A] transition-colors cursor-pointer"
      >
        <span className="font-mono-tech text-[10px] tracking-[0.32em] uppercase">
          Enter Universe
        </span>
        <span className="relative flex h-10 w-6 items-start justify-center rounded-full border border-[#D6AC55]/40 p-1.5">
          <span className="h-2 w-1 rounded-full bg-[#F2D28A] animate-bounce" />
        </span>
        <ArrowDown className="h-3.5 w-3.5 opacity-60 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </section>
  );
};
