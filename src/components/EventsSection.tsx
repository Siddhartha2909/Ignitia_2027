import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  eventCategories,
  festivalEvents,
  type EventCategory,
  type FestivalEvent,
} from '../data/festivalData';

gsap.registerPlugin(ScrollTrigger);

interface TiltEventCardProps {
  event: FestivalEvent;
  onSelect: (evt: FestivalEvent) => void;
  onRegister: (eventId: string) => void;
  prefersReducedMotion: boolean;
}

const TiltEventCard: React.FC<TiltEventCardProps> = ({
  event,
  onSelect,
  onRegister,
  prefersReducedMotion,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glowX: 50, glowY: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || window.innerWidth < 768 || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, glowX: 50, glowY: 50 });
  };

  const accentBadge =
    event.accent === 'cyan'
      ? 'border-[#00D9FF]/45 text-[#00D9FF] bg-[#00D9FF]/10'
      : event.accent === 'violet'
      ? 'border-[#8B5CF6]/45 text-[#C4B5FD] bg-[#8B5CF6]/10'
      : 'border-[#D6AC55]/45 text-[#F2D28A] bg-[#D6AC55]/10';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.22s ease-out',
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11121A]/90 transition-colors duration-300 hover:border-[#D6AC55]/65 hover:shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_25px_rgba(214,172,85,0.14)]"
    >
      {/* Dynamic cursor-following golden spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(320px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(242,210,138,0.14), transparent 65%)`,
        }}
      />

      {/* Image header with smooth zoom */}
      <div className="relative h-52 w-full overflow-hidden bg-[#08090D]">
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11121A] via-[#11121A]/20 to-transparent" />

        <span
          className={`absolute left-4 top-4 rounded-full border px-3 py-1 font-mono-tech text-[10px] tracking-[0.18em] uppercase backdrop-blur-md ${accentBadge}`}
        >
          {event.category}
        </span>
      </div>

      {/* Card Body */}
      <div className="relative z-10 flex flex-1 flex-col p-6">
        <h3 className="font-heading text-xl font-bold tracking-wide text-[#F5F5F5] group-hover:text-[#F2D28A] transition-colors">
          {event.title}
        </h3>
        <p className="mt-2.5 flex-1 text-sm text-[#F5F5F5]/65 leading-relaxed">
          {event.shortDesc}
        </p>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs text-[#F5F5F5]/60">
          <span className="inline-flex items-center gap-1.5 font-mono-tech">
            <Calendar className="h-3.5 w-3.5 text-[#D6AC55]" />
            {event.date}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(event)}
              className="inline-flex items-center gap-1 font-heading font-medium tracking-wider text-[#F5F5F5]/75 hover:text-[#F2D28A] transition-colors cursor-pointer bg-transparent border-0 px-2 py-1 uppercase"
            >
              <span>Details</span>
            </button>
            <button
              type="button"
              onClick={() => onRegister(event.id)}
              aria-label={`Register for ${event.title}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#D6AC55]/55 bg-[#D6AC55]/15 px-3.5 py-1.5 font-heading text-[11px] font-semibold tracking-wider text-[#F2D28A] hover:bg-gradient-to-r hover:from-[#C89B3C] hover:to-[#F2D28A] hover:text-[#08090D] transition-all cursor-pointer uppercase"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

interface EventsSectionProps {
  prefersReducedMotion: boolean;
  onRegisterForEvent: (eventId: string) => void;
}

export const EventsSection: React.FC<EventsSectionProps> = ({
  prefersReducedMotion,
  onRegisterForEvent,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('All');
  const [activeEvent, setActiveEvent] = useState<FestivalEvent | null>(null);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'All') return festivalEvents;
    return festivalEvents.filter((evt) => evt.category === selectedCategory);
  }, [selectedCategory]);

  const highlightedEvents = useMemo(
    () => festivalEvents.filter((evt) => evt.featured),
    []
  );

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.events-header-anim', {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const scrollRail = (dir: 'left' | 'right') => {
    if (!railRef.current) return;
    const amount = dir === 'left' ? -360 : 360;
    railRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section
      id="events"
      ref={sectionRef}
      className="relative z-10 bg-[#08090D] py-24 sm:py-32 border-t border-white/5"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="events-header-anim inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/30 bg-[#11121A] px-3.5 py-1.5 mb-5">
              <Sparkles className="h-3.5 w-3.5 text-[#F2D28A]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
                02 // ARENAS & COMPETITIONS
              </span>
            </div>
            <h2 className="events-header-anim font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
              Explore the <span className="text-gold-gradient">IGNITIA Lineup</span>
            </h2>
          </div>

          <p className="events-header-anim max-w-md text-sm sm:text-base text-[#F5F5F5]/65 leading-relaxed">
            Discover flagship technical battles, cultural showcases, esports arenas, and
            hands-on labs. Filter by discipline or inspect full event briefs.
          </p>
        </div>

        {/* Horizontal Scrolling Event Spotlight Strip */}
        <div className="mt-12">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D6AC55] uppercase">
              SPOTLIGHT SHOWCASE // SWIPE OR SCROLL
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRail('left')}
                aria-label="Scroll featured events left"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AC55]/35 bg-[#11121A] text-[#F2D28A] hover:border-[#F2D28A] cursor-pointer transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail('right')}
                aria-label="Scroll featured events right"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AC55]/35 bg-[#11121A] text-[#F2D28A] hover:border-[#F2D28A] cursor-pointer transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={railRef}
            className="no-scrollbar flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
          >
            {highlightedEvents.map((evt) => (
              <div
                key={`rail-${evt.id}`}
                onClick={() => setActiveEvent(evt)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveEvent(evt)}
                className="group relative min-w-[290px] sm:min-w-[390px] snap-start overflow-hidden rounded-2xl border border-[#D6AC55]/25 bg-[#11121A] cursor-pointer hover:border-[#F2D28A]/65 transition-all"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={evt.image}
                    alt={evt.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11121A] via-[#11121A]/35 to-transparent" />
                  <span className="absolute right-4 top-4 rounded-full border border-[#F2D28A]/45 bg-[#08090D]/80 px-3 py-1 font-mono-tech text-[10px] tracking-[0.2em] text-[#F2D28A] uppercase">
                    FEATURED
                  </span>
                </div>
                <div className="p-5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                      {evt.category}
                    </p>
                    <h3 className="mt-1 font-heading text-lg font-bold text-[#F5F5F5] group-hover:text-[#F2D28A] transition-colors">
                      {evt.title}
                    </h3>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D6AC55]/40 text-[#F2D28A] group-hover:bg-[#D6AC55] group-hover:text-[#08090D] transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-10 flex flex-wrap gap-2">
          {eventCategories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative rounded-full px-4 py-2 font-heading text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer border ${
                  active
                    ? 'border-[#F2D28A] bg-[#D6AC55]/18 text-[#F2D28A] shadow-[0_0_20px_rgba(214,172,85,0.2)]'
                    : 'border-white/10 bg-[#11121A]/75 text-[#F5F5F5]/70 hover:border-[#D6AC55]/40 hover:text-[#F5F5F5]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Filterable 3D Tilt Event Cards Grid */}
        <motion.div
          layout
          className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredEvents.map((event) => (
              <TiltEventCard
                key={event.id}
                event={event}
                onSelect={setActiveEvent}
                onRegister={onRegisterForEvent}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Interactive Event Details Modal */}
      <AnimatePresence>
        {activeEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveEvent(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl glass-obsidian border border-[#D6AC55]/45 shadow-[0_30px_90px_rgba(0,0,0,0.9)]"
            >
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="Close event details"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08090D]/80 text-[#F5F5F5] hover:border-[#F2D28A] hover:text-[#F2D28A] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative h-56 sm:h-64 w-full overflow-hidden">
                <img
                  src={activeEvent.image}
                  alt={activeEvent.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C12] via-[#0B0C12]/35 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#00D9FF] uppercase">
                    {activeEvent.category}
                  </span>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-gold-gradient">
                    {activeEvent.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-sm sm:text-base text-[#F5F5F5]/80 leading-relaxed">
                  {activeEvent.fullDesc}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#D6AC55] font-mono-tech">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>DATE</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F5F5F5]">{activeEvent.date}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#D6AC55] font-mono-tech">
                      <Clock className="h-3.5 w-3.5" />
                      <span>TIME</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F5F5F5]">{activeEvent.time}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#D6AC55] font-mono-tech">
                      <Users className="h-3.5 w-3.5" />
                      <span>TEAM</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F5F5F5]">{activeEvent.teamSize}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#08090D]/70 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#D6AC55] font-mono-tech">
                      <Trophy className="h-3.5 w-3.5" />
                      <span>PRIZES</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#F5F5F5]">{activeEvent.prizePool}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-[#F5F5F5]/70">
                  <MapPin className="h-4 w-4 text-[#00D9FF]" />
                  <span>Venue: {activeEvent.venue}</span>
                </div>

                <div className="mt-6">
                  <h4 className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D6AC55] uppercase">
                    FORMAT & GUIDELINES
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {activeEvent.rules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#F5F5F5]/75"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2D28A]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setActiveEvent(null)}
                    className="w-full sm:w-auto rounded-full border border-white/15 px-6 py-3 text-xs font-heading font-medium tracking-widest text-[#F5F5F5]/80 hover:border-white/40 uppercase cursor-pointer bg-transparent"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const eventId = activeEvent.id;
                      setActiveEvent(null);
                      onRegisterForEvent(eventId);
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] px-7 py-3 text-xs font-heading font-bold tracking-[0.18em] text-[#08090D] uppercase cursor-pointer shadow-[0_0_25px_rgba(214,172,85,0.35)]"
                  >
                    <span>Register for Event</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
