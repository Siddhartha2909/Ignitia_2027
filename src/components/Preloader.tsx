import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { festivalConfig } from '../data/festivalData';
import { BrandLogo } from './BrandLogo';

interface PreloaderProps {
  onComplete: () => void;
  prefersReducedMotion: boolean;
}

interface Particle {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  radius: number;
  alpha: number;
  delay: number;
}

export const Preloader: React.FC<PreloaderProps> = ({
  onComplete,
  prefersReducedMotion,
}) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishedRef = useRef(false);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    window.setTimeout(onComplete, 550);
  };

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(100);
      const t = window.setTimeout(finishIntro, 350);
      return () => window.clearTimeout(t);
    }

    const start = performance.now();
    const duration = 2200; // concise cinematic intro (~2.2s)
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100 && !finishedRef.current) {
        rafId = requestAnimationFrame(tick);
      } else if (pct >= 100) {
        window.setTimeout(finishIntro, 240);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  // Particle assembly around center logo
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2 - 22;
    const count = window.innerWidth < 768 ? 55 : 110;

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spread = 160 + Math.random() * 240;
      const ringR = 64 + Math.random() * 26;
      return {
        startX: cx + Math.cos(angle) * spread,
        startY: cy + Math.sin(angle) * spread,
        targetX: cx + Math.cos(angle) * ringR,
        targetY: cy + Math.sin(angle) * ringR,
        radius: 1.2 + Math.random() * 2.1,
        alpha: 0.45 + Math.random() * 0.55,
        delay: Math.random() * 0.25,
      };
    });

    const startTime = performance.now();

    const render = (now: number) => {
      const t = Math.min(1, (now - startTime) / 1850);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles.forEach((p, idx) => {
        const localT = Math.max(0, Math.min(1, (t - p.delay) / (1 - p.delay)));
        const eased = 1 - Math.pow(1 - localT, 3);
        const swirl = (1 - eased) * 0.9;
        const dx = p.startX + (p.targetX - p.startX) * eased;
        const dy = p.startY + (p.targetY - p.startY) * eased;

        const rx = cx + (dx - cx) * Math.cos(swirl) - (dy - cy) * Math.sin(swirl);
        const ry = cy + (dx - cx) * Math.sin(swirl) + (dy - cy) * Math.cos(swirl);

        ctx.beginPath();
        ctx.arc(rx, ry, p.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          idx % 12 === 0
            ? `rgba(0, 217, 255, ${p.alpha * (0.4 + eased * 0.6)})`
            : `rgba(242, 210, 138, ${p.alpha * (0.3 + eased * 0.7)})`;
        ctx.fill();
      });

      if (!finishedRef.current) {
        animId = requestAnimationFrame(render);
      }
    };

    animId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#08090D]"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Center Emblem + Energy Ring */}
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <div className="relative flex items-center justify-center">
              {/* Glowing circular energy ring */}
              <motion.div
                initial={{ scale: 0.55, opacity: 0 }}
                animate={{ scale: [0.85, 1.08, 1], opacity: [0, 0.9, 0.65] }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                className="absolute h-36 w-36 sm:h-44 sm:w-44 rounded-full border border-[#D6AC55]/55 shadow-[0_0_50px_rgba(214,172,85,0.35),inset_0_0_28px_rgba(0,217,255,0.16)]"
              />
              <motion.div
                initial={{ rotate: 0, scale: 0.75, opacity: 0 }}
                animate={{ rotate: 180, scale: 1.18, opacity: 0.4 }}
                transition={{ duration: 2.2, ease: 'easeOut' }}
                className="absolute h-44 w-44 sm:h-52 sm:w-52 rounded-full border border-dashed border-[#F2D28A]/35"
              />

              {/* Official IGNITIA Logo smoothly scaling into position */}
              <motion.div
                initial={{ scale: 0.68, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              >
                <BrandLogo size="xl" glow />
              </motion.div>
            </div>

            {/* Title & Tagline */}
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.75 }}
              className="mt-9 font-display text-3xl sm:text-4xl font-bold tracking-[0.28em] text-gold-gradient"
            >
              {festivalConfig.name}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.75 }}
              className="mt-2.5 font-mono-tech text-[11px] sm:text-xs tracking-[0.3em] text-[#F5F5F5]/75 uppercase"
            >
              {festivalConfig.tagline}
            </motion.p>

            {/* Elegant Loading Progress Indicator */}
            <div className="mt-9 w-56 sm:w-64">
              <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.22em] text-[#F2D28A]/80">
                <span>INITIALIZING UNIVERSE</span>
                <span>{progress}%</span>
              </div>
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D6AC55] via-[#F2D28A] to-[#00D9FF] transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Skip Intro */}
          <button
            type="button"
            onClick={finishIntro}
            className="absolute bottom-8 right-6 sm:right-10 z-20 rounded-full border border-[#D6AC55]/35 bg-[#11121A]/80 px-4 py-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#F2D28A] hover:border-[#F2D28A] hover:bg-[#181A26] transition-colors cursor-pointer"
          >
            SKIP INTRO →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
