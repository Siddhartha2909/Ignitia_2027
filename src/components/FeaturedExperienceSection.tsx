import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Flame, MapPin, Radio } from 'lucide-react';
import { featuredAttractions } from '../data/festivalData';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedExperienceSectionProps {
  prefersReducedMotion: boolean;
  onOpenRegister: () => void;
}

export const FeaturedExperienceSection: React.FC<FeaturedExperienceSectionProps> = ({
  prefersReducedMotion,
  onOpenRegister,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const visualWrapRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const current = featuredAttractions[activeIdx];

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      if (visualWrapRef.current) {
        gsap.fromTo(
          visualWrapRef.current,
          { clipPath: 'inset(10% 6% 10% 6% round 28px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: visualWrapRef.current,
              start: 'top 85%',
              end: 'top 35%',
              scrub: 0.8,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 overflow-hidden bg-[#0A0B10] py-24 sm:py-32 border-t border-white/5"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/40 bg-[#11121A] px-3.5 py-1.5 mb-5">
              <Flame className="h-3.5 w-3.5 text-[#F2D28A]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
                03 // FEATURED EXPERIENCES
              </span>
            </div>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
              Flagship <span className="text-gold-gradient">Festival Attractions</span>
            </h2>
          </div>

          {/* Interactive Attraction Selector */}
          <div className="flex flex-wrap gap-2">
            {featuredAttractions.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`rounded-full px-4 py-2 font-mono-tech text-[11px] tracking-[0.18em] uppercase transition-all cursor-pointer border ${
                    selected
                      ? 'border-[#F2D28A] bg-[#D6AC55]/20 text-[#F2D28A] shadow-[0_0_20px_rgba(214,172,85,0.22)]'
                      : 'border-white/10 bg-[#11121A] text-[#F5F5F5]/65 hover:border-[#D6AC55]/45'
                  }`}
                >
                  0{idx + 1} // {item.title.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Asymmetrical Cinematic Showcase */}
        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div
            ref={visualWrapRef}
            className="relative lg:col-span-8 overflow-hidden rounded-3xl border border-[#D6AC55]/30 bg-[#11121A] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative aspect-[16/10] w-full overflow-hidden"
              >
                <img
                  src={current.image}
                  alt={current.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#08090D]/90 via-[#08090D]/25 to-transparent" />

                {/* Floating HUD Status */}
                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/40 bg-[#08090D]/75 px-3.5 py-1.5 backdrop-blur-md">
                  <Radio className="h-3.5 w-3.5 text-[#00D9FF] animate-pulse" />
                  <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#F5F5F5] uppercase">
                    {current.day}
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 sm:bottom-8 sm:left-8 sm:max-w-xl">
                  <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A]">
                    {current.tag}
                  </span>
                  <h3 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-wide text-[#F5F5F5]">
                    {current.title}
                  </h3>
                  <p className="mt-1 font-heading text-xs sm:text-sm tracking-[0.22em] text-[#00D9FF] uppercase">
                    {current.subtitle}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Floating Information Panel */}
          <div className="lg:col-span-4 lg:-ml-14 relative z-20">
            <AnimatePresence mode="wait">
              <motion.div
                key={`panel-${current.id}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.4 }}
                className="glass-obsidian border-gold-glow rounded-3xl p-6 sm:p-8"
              >
                <span className="font-mono-tech text-[10px] tracking-[0.26em] text-[#D6AC55] uppercase">
                  EXPERIENCE BRIEF
                </span>
                <p className="mt-4 text-sm sm:text-base text-[#F5F5F5]/80 leading-relaxed">
                  {current.description}
                </p>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tech text-[#F5F5F5]/55">
                      {current.highlightLabel}
                    </span>
                    <span className="font-heading font-semibold text-[#F2D28A]">
                      {current.highlightValue}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-[#F5F5F5]/55">
                      <MapPin className="h-3.5 w-3.5 text-[#00D9FF]" />
                      VENUE
                    </span>
                    <span className="font-heading font-semibold text-[#F5F5F5]">
                      {current.venue}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] py-3.5 font-heading text-xs font-bold tracking-[0.2em] text-[#08090D] uppercase cursor-pointer hover:brightness-110 transition-all"
                >
                  <span>Reserve Festival Pass</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
