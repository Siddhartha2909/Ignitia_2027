import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Expand, Image as ImageIcon, X } from 'lucide-react';
import { galleryItems } from '../data/festivalData';

gsap.registerPlugin(ScrollTrigger);

export const GallerySection: React.FC<{ prefersReducedMotion: boolean }> = ({
  prefersReducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.gallery-tile', {
        clipPath: 'inset(16% 0% 16% 0% round 20px)',
        opacity: 0,
        y: 28,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % galleryItems.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
        );
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const currentItem = lightboxIdx !== null ? galleryItems[lightboxIdx] : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative z-10 bg-[#0A0B10] py-24 sm:py-32 border-t border-white/5"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/30 bg-[#11121A] px-3.5 py-1.5 mb-5">
              <ImageIcon className="h-3.5 w-3.5 text-[#F2D28A]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
                05 // VISUAL ARCHIVE & CONCEPTS
              </span>
            </div>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
              Editorial <span className="text-gold-gradient">Gallery</span>
            </h2>
          </div>

          <p className="max-w-md text-xs sm:text-sm text-[#F5F5F5]/60 leading-relaxed">
            Visual stage & arena concepts showcasing the IGNITIA aesthetic. Click any plate
            to open the interactive lightbox.
          </p>
        </div>

        {/* Responsive Masonry-Inspired Editorial Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 auto-rows-[240px] sm:auto-rows-[260px]">
          {galleryItems.map((item, idx) => {
            const spanClass =
              item.aspect === 'wide'
                ? 'lg:col-span-6'
                : item.aspect === 'tall'
                ? 'lg:col-span-3 sm:row-span-2'
                : 'lg:col-span-3';

            return (
              <div
                key={item.id}
                onClick={() => setLightboxIdx(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setLightboxIdx(idx)}
                className={`gallery-tile group relative overflow-hidden rounded-2xl border border-white/10 bg-[#11121A] cursor-pointer hover:border-[#D6AC55]/60 transition-colors ${spanClass}`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090D]/90 via-[#08090D]/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AC55]/35 bg-[#08090D]/75 text-[#F2D28A] opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-md">
                  <Expand className="h-4 w-4" />
                </span>

                <div className="absolute bottom-4 left-5 right-5">
                  <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-heading text-base sm:text-lg font-semibold text-[#F5F5F5] group-hover:text-[#F2D28A] transition-colors">
                    {item.title}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {currentItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#D6AC55]/40 bg-[#0D0E14] shadow-[0_30px_100px_rgba(0,0,0,0.95)]"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#08090D]/80 text-[#F5F5F5] hover:border-[#F2D28A] hover:text-[#F2D28A] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[16/10] w-full bg-[#08090D]">
                <img
                  src={currentItem.image}
                  alt={currentItem.title}
                  className="h-full w-full object-contain"
                />

                {/* Prev / Next Controls */}
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + galleryItems.length) % galleryItems.length
                    )
                  }
                  aria-label="Previous visual"
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6AC55]/40 bg-[#08090D]/80 text-[#F2D28A] hover:bg-[#D6AC55] hover:text-[#08090D] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryItems.length)}
                  aria-label="Next visual"
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6AC55]/40 bg-[#08090D]/80 text-[#F2D28A] hover:bg-[#D6AC55] hover:text-[#08090D] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 px-6 py-5">
                <div>
                  <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#00D9FF] uppercase">
                    {currentItem.category}
                  </span>
                  <h3 className="mt-1 font-heading text-lg font-semibold text-[#F5F5F5]">
                    {currentItem.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#F5F5F5]/60">{currentItem.caption}</p>
                </div>
                <span className="font-mono-tech text-xs text-[#F2D28A]">
                  0{lightboxIdx + 1} / 0{galleryItems.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
