import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, ArrowUpRight } from 'lucide-react';
import { festivalConfig, sponsorTiers } from '../data/festivalData';

gsap.registerPlugin(ScrollTrigger);

export const SponsorsSection: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.sponsor-card', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="sponsors"
      ref={sectionRef}
      className="relative z-10 bg-[#08090D] py-24 sm:py-32 border-t border-white/5"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/30 bg-[#11121A] px-3.5 py-1.5 mb-5">
            <Award className="h-3.5 w-3.5 text-[#F2D28A]" />
            <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
              06 // PARTNERS & SPONSORS
            </span>
          </div>
          <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
            Powered by <span className="text-gold-gradient">Visionary Partners</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#F5F5F5]/65">
            Collaborating with forward-thinking technology leaders, creative studios, and
            industry pioneers.
          </p>
        </div>

        <div className="mt-16 space-y-14">
          {sponsorTiers.map((group) => (
            <div key={group.tier}>
              {/* Golden Divider Header */}
              <div className="mb-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D6AC55]/45 to-[#D6AC55]/15" />
                <div className="text-center">
                  <span className="font-mono-tech text-xs tracking-[0.26em] text-[#F2D28A] uppercase">
                    {group.tier}
                  </span>
                  <p className="text-[11px] text-[#F5F5F5]/50 mt-0.5">{group.subtitle}</p>
                </div>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D6AC55]/45 to-[#D6AC55]/15" />
              </div>

              {/* Proportion-Preserving Logo Grid */}
              <div
                className={`grid gap-5 ${
                  group.sponsors.length === 1
                    ? 'grid-cols-1 max-w-md mx-auto'
                    : group.sponsors.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {group.sponsors.map((sp) => (
                  <div
                    key={sp.id}
                    className="sponsor-card group flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#11121A]/80 p-8 text-center transition-all duration-300 hover:border-[#D6AC55]/55 hover:bg-[#141622] hover:shadow-[0_0_32px_rgba(214,172,85,0.12)]"
                  >
                    {/* Aspect-locked emblem slot */}
                    <div className="flex h-16 w-40 items-center justify-center rounded-xl border border-[#D6AC55]/25 bg-[#08090D]/80 px-4">
                      <span className="font-display text-lg font-bold tracking-[0.25em] text-gold-gradient">
                        {sp.monogram}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-sm font-semibold tracking-wider text-[#F5F5F5] group-hover:text-[#F2D28A] transition-colors">
                      {sp.name}
                    </h3>
                    <span className="mt-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#F5F5F5]/50 uppercase">
                      {sp.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sponsorship Deck CTA */}
        <div className="mt-16 flex justify-center">
          <a
            href={`mailto:${festivalConfig.contact.sponsorEmail}?subject=IGNITIA%20Sponsorship%20Inquiry`}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#D6AC55]/45 bg-[#11121A] px-7 py-3.5 font-heading text-xs font-semibold tracking-[0.2em] text-[#F2D28A] hover:border-[#F2D28A] hover:bg-[#D6AC55]/15 transition-all uppercase"
          >
            <span>Become an IGNITIA Partner</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
