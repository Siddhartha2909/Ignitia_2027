import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Layers, Sparkles } from 'lucide-react';
import { aboutTimeline, festivalConfig, festivalStats } from '../data/festivalData';

gsap.registerPlugin(ScrollTrigger);

export const AboutSection: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Masked editorial heading reveal
      gsap.from('.about-reveal-line', {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-heading-wrap',
          start: 'top 82%',
        },
      });

      // Clip-path editorial visual reveal
      gsap.fromTo(
        '.about-clip-card',
        { clipPath: 'inset(14% 8% 14% 8% round 24px)', scale: 0.96 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          scale: 1,
          duration: 1.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.about-clip-card',
            start: 'top 82%',
          },
        }
      );

      // Animated numeric counters
      document.querySelectorAll<HTMLElement>('.stat-counter').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        const counterObj = { val: 0 };
        gsap.to(counterObj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = Math.round(counterObj.val).toLocaleString();
          },
        });
      });

      // Golden timeline spine draw
      if (timelineLineRef.current) {
        gsap.fromTo(
          timelineLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.about-timeline',
              start: 'top 78%',
              end: 'bottom 70%',
              scrub: 0.7,
            },
          }
        );
      }

      gsap.from('.timeline-milestone', {
        x: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-timeline',
          start: 'top 80%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-10 overflow-hidden bg-[#08090D] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Asymmetric Editorial Row */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Statement */}
          <div className="about-heading-wrap lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/30 bg-[#11121A] px-3.5 py-1.5 mb-6">
              <Compass className="h-3.5 w-3.5 text-[#F2D28A]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
                01 // ABOUT IGNITIA
              </span>
            </div>

            <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06] text-[#F5F5F5]">
              <span className="block overflow-hidden">
                <span className="about-reveal-line block">
                  NOT JUST A FESTIVAL.
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="about-reveal-line block text-gold-gradient">
                  A FUTURISTIC CONVERGENCE.
                </span>
              </span>
            </h2>

            <p className="mt-7 max-w-2xl text-base sm:text-lg text-[#F5F5F5]/72 leading-relaxed">
              {festivalConfig.name} brings together engineers, designers, musicians, dancers,
              gamers, and creators inside a high-contrast digital universe at{' '}
              <span className="text-[#F2D28A] font-medium">{festivalConfig.collegeName}</span>.
              Built on the ethos of <em className="not-italic text-[#F2D28A]">{festivalConfig.tagline}</em>,
              every arena transforms raw ideas into unforgettable live spectacle.
            </p>

            {/* Editorial Vision Pillars */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-obsidian border-gold-subtle rounded-2xl p-5">
                <Sparkles className="h-5 w-5 text-[#F2D28A] mb-3" />
                <h3 className="font-heading text-sm font-semibold tracking-wide text-[#F5F5F5] uppercase">
                  Frontier Innovation
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#F5F5F5]/65 leading-relaxed">
                  Hackathons, combat robotics, spatial design, and applied workshops curated for builders.
                </p>
              </div>
              <div className="glass-obsidian border-gold-subtle rounded-2xl p-5">
                <Layers className="h-5 w-5 text-[#00D9FF] mb-3" />
                <h3 className="font-heading text-sm font-semibold tracking-wide text-[#F5F5F5] uppercase">
                  Cultural Spectacle
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#F5F5F5]/65 leading-relaxed">
                  High-voltage choreography, live sonic battles, avant-garde fashion, and main-stage nights.
                </p>
              </div>
            </div>
          </div>

          {/* Right Photographic / Visual Composition with Floating Golden Accents */}
          <div className="relative lg:col-span-5">
            <div className="about-clip-card relative overflow-hidden rounded-3xl border border-[#D6AC55]/35 bg-[#11121A] shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
              <img
                src="/visuals/plate-featured-stage.svg.png"
                alt="IGNITIA Stage Architecture Concept"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-[#D6AC55]/30 bg-[#08090D]/80 p-4 backdrop-blur-md">
                <p className="font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
                  EXHIBITION CONCEPT
                </p>
                <p className="mt-1 font-heading text-sm font-semibold text-[#F5F5F5]">
                  Architectural Lighting & Multi-Sensory Stages
                </p>
              </div>
            </div>

            {/* Floating golden geometric accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-2xl border border-[#F2D28A]/40 bg-[#11121A]/60 backdrop-blur-md rotate-12 flex items-center justify-center shadow-[0_0_30px_rgba(214,172,85,0.2)]"
            >
              <div className="h-7 w-7 rotate-45 border border-[#00D9FF]/65" />
            </div>
          </div>
        </div>

        {/* Animated Statistics Grid */}
        <div className="mt-20 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {festivalStats.map((stat) => (
            <div
              key={stat.id}
              className="group relative overflow-hidden rounded-2xl border border-[#D6AC55]/25 bg-[#11121A]/85 p-6 transition-all duration-300 hover:border-[#F2D28A]/60 hover:-translate-y-1"
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-[#D6AC55]/10 blur-xl transition-opacity group-hover:opacity-100 opacity-40" />
              <div className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-gold-gradient">
                <span className="stat-counter" data-target={stat.value}>
                  {prefersReducedMotion ? stat.value.toLocaleString() : '0'}
                </span>
                <span>{stat.suffix}</span>
              </div>
              <p className="mt-2 font-heading text-sm sm:text-base font-semibold tracking-wider text-[#F5F5F5] uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-[#F5F5F5]/55">{stat.detail}</p>
            </div>
          ))}
        </div>

        {/* Animated Golden Storytelling Timeline */}
        <div className="about-timeline relative mt-24">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#D6AC55] uppercase">
                FESTIVAL EVOLUTION
              </span>
              <h3 className="mt-2 font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                The Journey of the Flame
              </h3>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-[#F5F5F5]/60">
              Four foundational chapters shaping the IGNITIA digital & physical campus experience.
            </p>
          </div>

          <div className="relative pl-7 sm:pl-10">
            {/* Background track + scroll-animated golden spine */}
            <div className="absolute left-2 sm:left-3 top-2 bottom-2 w-[2px] bg-white/10" />
            <div
              ref={timelineLineRef}
              className="absolute left-2 sm:left-3 top-2 bottom-2 w-[2px] origin-top bg-gradient-to-b from-[#F2D28A] via-[#D6AC55] to-[#8B5CF6]"
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {aboutTimeline.map((item) => (
                <div
                  key={item.phase}
                  className="timeline-milestone relative rounded-2xl border border-white/10 bg-[#11121A]/80 p-6 hover:border-[#D6AC55]/45 transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] sm:-left-[34px] top-7 h-3 w-3 rounded-full border-2 border-[#F2D28A] bg-[#08090D] shadow-[0_0_12px_rgba(242,210,138,0.8)]"
                  />
                  <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D6AC55]">
                    {item.phase}
                  </span>
                  <h4 className="mt-2 font-heading text-lg sm:text-xl font-semibold text-[#F5F5F5]">
                    {item.title}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium tracking-wider text-[#00D9FF]/85 uppercase">
                    {item.subtitle}
                  </p>
                  <p className="mt-3 text-sm text-[#F5F5F5]/68 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
