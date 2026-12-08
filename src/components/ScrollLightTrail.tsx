import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-linked golden light trail + subtle parallax ambient orbs
 * weaving seamlessly across sections so the site feels like one continuous journey.
 */
export const ScrollLightTrail: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const pathRef = useRef<SVGPathElement>(null);
  const orbOneRef = useRef<HTMLDivElement>(null);
  const orbTwoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !pathRef.current) return;

    const path = pathRef.current;
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          yPercent: 45,
          xPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2,
          },
        });
      }

      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          yPercent: -35,
          xPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.4,
          },
        });
      }
    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Parallax atmospheric glow orbs */}
      <div
        ref={orbOneRef}
        className="absolute -left-32 top-[28vh] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(214,172,85,0.08)_0%,transparent_70%)] blur-3xl"
      />
      <div
        ref={orbTwoRef}
        className="absolute -right-32 top-[65vh] h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.07)_0%,rgba(0,217,255,0.04)_45%,transparent_72%)] blur-3xl"
      />

      {/* Continuous golden ribbon SVG */}
      <svg
        className="h-full w-full opacity-35"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="scrollTrailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F2D28A" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#D6AC55" stopOpacity="0.4" />
            <stop offset="78%" stopColor="#00D9FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        <path
          ref={pathRef}
          d="M -60 120 C 320 40, 520 340, 880 260 C 1200 190, 1340 480, 960 590 C 600 695, 220 560, 480 820 C 680 980, 1180 780, 1500 880"
          stroke="url(#scrollTrailGrad)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
