import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import frameUrls from 'virtual:ignitia-frames';
import { festivalConfig } from '../data/festivalData';
import type { DeviceCapabilities } from '../hooks/useDeviceCapabilities';
import { BrandLogo } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

type LoadStatus = 'idle' | 'loading' | 'loaded' | 'error';
type ScrollPhase = 'start' | 'middle' | 'end';

interface IgnitiaScrollAnimationProps {
  capabilities: DeviceCapabilities;
  onNavigate: (id: string) => void;
  onReady?: () => void;
}

export const IgnitiaScrollAnimation: React.FC<IgnitiaScrollAnimationProps> = ({
  capabilities,
  onNavigate,
  onReady,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const statusRef = useRef<LoadStatus[]>([]);
  const currentFrameRef = useRef<number>(0);
  const readyNotifiedRef = useRef<boolean>(false);

  const [navHeight, setNavHeight] = useState<number>(76);
  const [firstFrameReady, setFirstFrameReady] = useState<boolean>(false);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [phase, setPhase] = useState<ScrollPhase>('start');

  const totalFrames = frameUrls.length;

  // Measure actual Navbar height so animation occupies full available viewport below Navbar
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;

    const updateNavHeight = () => {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) setNavHeight(h);
    };

    updateNavHeight();
    const ro = new ResizeObserver(updateNavHeight);
    ro.observe(header);
    window.addEventListener('resize', updateNavHeight, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateNavHeight);
    };
  }, []);

  // Draw a frame onto the HTML Canvas with contain-style scaling & nearest-loaded fallback
  const drawFrame = useCallback(
    (requestedIdx: number) => {
      const canvas = canvasRef.current;
      const stage = stageRef.current;
      if (!canvas || !stage || totalFrames === 0) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const clampedIdx = Math.max(0, Math.min(totalFrames - 1, requestedIdx));
      currentFrameRef.current = clampedIdx;

      // Find exact frame or nearest already-loaded frame to prevent flicker
      let imgToDraw =
        statusRef.current[clampedIdx] === 'loaded' ? imagesRef.current[clampedIdx] : null;

      if (!imgToDraw) {
        for (let offset = 1; offset < totalFrames; offset++) {
          const prev = clampedIdx - offset;
          if (prev >= 0 && statusRef.current[prev] === 'loaded' && imagesRef.current[prev]) {
            imgToDraw = imagesRef.current[prev];
            break;
          }
          const next = clampedIdx + offset;
          if (
            next < totalFrames &&
            statusRef.current[next] === 'loaded' &&
            imagesRef.current[next]
          ) {
            imgToDraw = imagesRef.current[next];
            break;
          }
        }
      }

      const cssWidth = stage.clientWidth;
      const cssHeight = stage.clientHeight;
      if (cssWidth <= 0 || cssHeight <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, capabilities.isMobile ? 1.5 : 2);
      const targetW = Math.floor(cssWidth * dpr);
      const targetH = Math.floor(cssHeight * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#08090D';
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      if (!imgToDraw || !imgToDraw.naturalWidth || !imgToDraw.naturalHeight) return;

      // Contain-style scaling preserves original 16:9 ratio with zero stretching/cropping
      const scale = Math.min(
        cssWidth / imgToDraw.naturalWidth,
        cssHeight / imgToDraw.naturalHeight
      );
      const drawW = imgToDraw.naturalWidth * scale;
      const drawH = imgToDraw.naturalHeight * scale;
      const drawX = (cssWidth - drawW) / 2;
      const drawY = (cssHeight - drawH) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgToDraw, drawX, drawY, drawW, drawH);

      // Feather frame borders into #08090D when letterboxed/pillarboxed
      if (drawY > 2) {
        const feather = Math.min(36, drawH * 0.14);
        const topGrad = ctx.createLinearGradient(0, drawY, 0, drawY + feather);
        topGrad.addColorStop(0, '#08090D');
        topGrad.addColorStop(1, 'rgba(8, 9, 13, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(drawX, drawY, drawW, feather);

        const botGrad = ctx.createLinearGradient(0, drawY + drawH - feather, 0, drawY + drawH);
        botGrad.addColorStop(0, 'rgba(8, 9, 13, 0)');
        botGrad.addColorStop(1, '#08090D');
        ctx.fillStyle = botGrad;
        ctx.fillRect(drawX, drawY + drawH - feather, drawW, feather);
      }

      if (drawX > 2) {
        const featherX = Math.min(48, drawW * 0.1);
        const leftGrad = ctx.createLinearGradient(drawX, 0, drawX + featherX, 0);
        leftGrad.addColorStop(0, '#08090D');
        leftGrad.addColorStop(1, 'rgba(8, 9, 13, 0)');
        ctx.fillStyle = leftGrad;
        ctx.fillRect(drawX, drawY, featherX, drawH);

        const rightGrad = ctx.createLinearGradient(drawX + drawW - featherX, 0, drawX + drawW, 0);
        rightGrad.addColorStop(0, 'rgba(8, 9, 13, 0)');
        rightGrad.addColorStop(1, '#08090D');
        ctx.fillStyle = rightGrad;
        ctx.fillRect(drawX + drawW - featherX, drawY, featherX, drawH);
      }
    },
    [capabilities.isMobile, totalFrames]
  );

  // Load a single frame safely
  const loadFrameIndex = useCallback(
    (idx: number): Promise<void> => {
      if (idx < 0 || idx >= totalFrames) return Promise.resolve();
      const existingStatus = statusRef.current[idx];
      if (existingStatus === 'loaded' || existingStatus === 'loading') {
        return Promise.resolve();
      }

      statusRef.current[idx] = 'loading';
      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = frameUrls[idx];

        img.onload = () => {
          imagesRef.current[idx] = img;
          statusRef.current[idx] = 'loaded';
          setLoadedCount((c) => c + 1);

          const priorityIdx = capabilities.prefersReducedMotion ? totalFrames - 1 : 0;
          if (idx === priorityIdx) {
            setFirstFrameReady(true);
            if (!readyNotifiedRef.current) {
              readyNotifiedRef.current = true;
              onReady?.();
            }
          }

          if (currentFrameRef.current === idx || (idx === priorityIdx && currentFrameRef.current === 0)) {
            drawFrame(currentFrameRef.current);
          }
          resolve();
        };

        img.onerror = () => {
          statusRef.current[idx] = 'error';
          // Still unblock UI if priority frame fails
          if (idx === 0 && !readyNotifiedRef.current) {
            readyNotifiedRef.current = true;
            setFirstFrameReady(true);
            onReady?.();
          }
          resolve();
        };
      });
    },
    [capabilities.prefersReducedMotion, drawFrame, onReady, totalFrames]
  );

  // Prioritize loading a small window around the active scroll frame
  const prioritizeWindow = useCallback(
    (centerIdx: number) => {
      const start = Math.max(0, centerIdx - 3);
      const end = Math.min(totalFrames - 1, centerIdx + 6);
      for (let i = start; i <= end; i++) {
        if (statusRef.current[i] === 'idle') {
          void loadFrameIndex(i);
        }
      }
    },
    [loadFrameIndex, totalFrames]
  );

  // Progressive frame loading pipeline: priority first frame -> staggered background batches
  useEffect(() => {
    if (totalFrames === 0) {
      setFirstFrameReady(true);
      onReady?.();
      return;
    }

    imagesRef.current = new Array(totalFrames).fill(null);
    statusRef.current = new Array(totalFrames).fill('idle');

    let cancelled = false;
    const priorityIdx = capabilities.prefersReducedMotion ? totalFrames - 1 : 0;
    currentFrameRef.current = priorityIdx;

    const runProgressiveLoad = async () => {
      // 1. Priority load first visible frame immediately
      await loadFrameIndex(priorityIdx);
      if (cancelled) return;
      drawFrame(priorityIdx);

      // If reduced motion is requested, keep sequence lightweight (only load keyframe + ends)
      if (capabilities.prefersReducedMotion) {
        void loadFrameIndex(0);
        return;
      }

      // 2. Progressively load remaining frames in controlled concurrent batches
      const batchSize = capabilities.isMobile ? 3 : 5;
      let cursor = 0;

      const worker = async () => {
        while (!cancelled && cursor < totalFrames) {
          const nextIdx = cursor++;
          if (statusRef.current[nextIdx] === 'idle') {
            await loadFrameIndex(nextIdx);
          }
        }
      };

      await Promise.all(Array.from({ length: batchSize }, () => worker()));
    };

    void runProgressiveLoad();

    return () => {
      cancelled = true;
    };
  }, [
    capabilities.isMobile,
    capabilities.prefersReducedMotion,
    drawFrame,
    loadFrameIndex,
    onReady,
    totalFrames,
  ]);

  // Keep canvas crisp on viewport resize without triggering synchronous ResizeObserver loops
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let rafId = 0;
    let refreshTimer = 0;

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        drawFrame(currentFrameRef.current);
      });
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    });
    ro.observe(stage);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(refreshTimer);
      ro.disconnect();
    };
  }, [drawFrame]);

  // GSAP ScrollTrigger scrub & pin orchestration
  useEffect(() => {
    if (
      !sectionRef.current ||
      totalFrames === 0 ||
      capabilities.prefersReducedMotion
    ) {
      if (capabilities.prefersReducedMotion) {
        setPhase('end');
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = 'scaleX(1)';
        }
      }
      return;
    }

    const playhead = { frame: 0 };
    const scrollDistance = capabilities.isMobile ? 2100 : 3400;

    const syncFromProgress = (p: number) => {
      const targetIdx = Math.max(
        0,
        Math.min(totalFrames - 1, Math.round(p * (totalFrames - 1)))
      );

      if (targetIdx !== currentFrameRef.current) {
        prioritizeWindow(targetIdx);
        drawFrame(targetIdx);
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }

      if (p < 0.08) {
        setPhase((prev) => (prev === 'start' ? prev : 'start'));
      } else if (p >= 0.92) {
        setPhase((prev) => (prev === 'end' ? prev : 'end'));
      } else {
        setPhase((prev) => (prev === 'middle' ? prev : 'middle'));
      }
    };

    const ctx = gsap.context(() => {
      gsap.to(playhead, {
        frame: totalFrames - 1,
        snap: 'frame',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${scrollDistance}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncFromProgress(self.progress),
          onRefresh: (self) => syncFromProgress(self.progress),
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [
    capabilities.isMobile,
    capabilities.prefersReducedMotion,
    drawFrame,
    prioritizeWindow,
    totalFrames,
  ]);

  const loadPercent =
    totalFrames > 0 ? Math.min(100, Math.round((loadedCount / totalFrames) * 100)) : 100;

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="IGNITIA Awakening Sequence"
      className="relative z-10 w-full overflow-hidden bg-[#08090D]"
      style={{
        height: '100dvh',
        paddingTop: `${navHeight}px`,
      }}
    >
      {/* Full-viewport stage below the Navbar */}
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#08090D]"
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Interactive scroll-controlled IGNITIA golden mechanical chakra reveal"
        />

        {/* Subtle borderless edge blend into #08090D */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(8,9,13,0.72)_92%,#08090D_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08090D] via-[#08090D]/55 to-transparent"
        />

        {/* Priority First-Frame Loading Overlay (vanishes immediately once Frame 1 renders) */}
        {!firstFrameReady && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#08090D] px-6 text-center">
            <div className="relative flex items-center justify-center">
              <div className="h-28 w-28 animate-spin rounded-full border border-[#D6AC55]/25 border-t-[#F2D28A]" />
              <div className="absolute">
                <BrandLogo size="md" glow />
              </div>
            </div>
            <p className="mt-6 font-display text-xl tracking-[0.28em] text-gold-gradient">
              {festivalConfig.name}
            </p>
            <p className="mt-2 font-mono-tech text-[11px] tracking-[0.24em] text-[#F5F5F5]/60 uppercase">
              AWAKENING SEQUENCE • {loadPercent}%
            </p>
          </div>
        )}

        {/* Initial Scroll Prompt (bottom edge only — never overlaps logo or chakra) */}
        {firstFrameReady && phase === 'start' && !capabilities.prefersReducedMotion && (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-1.5 text-center transition-opacity duration-300">
            <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.3em] text-[#F2D28A]/85 uppercase">
              Scroll to Awaken
            </span>
            <ArrowDown className="h-4 w-4 text-[#F2D28A] animate-bounce" />
          </div>
        )}

        {/* Completion Transition Cue into About Section */}
        {firstFrameReady && phase === 'end' && (
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/40 bg-[#08090D]/80 px-5 py-2 font-mono-tech text-[10px] sm:text-[11px] tracking-[0.24em] text-[#F2D28A] backdrop-blur-md hover:border-[#F2D28A] hover:bg-[#11121A] transition-all uppercase cursor-pointer"
          >
            <span>Explore IGNITIA</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        )}

        {/* Thin Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#D6AC55] via-[#F2D28A] to-[#00D9FF]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </section>
  );
};
