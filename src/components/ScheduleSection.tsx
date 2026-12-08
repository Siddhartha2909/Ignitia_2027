import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarClock, Clock, MapPin, Star } from 'lucide-react';
import { scheduleDays } from '../data/festivalData';

export const ScheduleSection: React.FC = () => {
  const [selectedDayId, setSelectedDayId] = useState(scheduleDays[0].id);
  const currentDay =
    scheduleDays.find((d) => d.id === selectedDayId) || scheduleDays[0];

  return (
    <section
      id="schedule"
      className="relative z-10 bg-[#08090D] py-24 sm:py-32 border-t border-white/5"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Heading + Animated Day Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/30 bg-[#11121A] px-3.5 py-1.5 mb-5">
              <CalendarClock className="h-3.5 w-3.5 text-[#F2D28A]" />
              <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#F2D28A] uppercase">
                04 // FESTIVAL TIMELINE
              </span>
            </div>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F5F5F5]">
              Event <span className="text-gold-gradient">Schedule</span>
            </h2>
          </div>

          {/* Day-wise Tabs */}
          <div
            role="tablist"
            aria-label="Festival schedule days"
            className="inline-flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#11121A]/90 p-1.5"
          >
            {scheduleDays.map((day) => {
              const active = day.id === selectedDayId;
              return (
                <button
                  key={day.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedDayId(day.id)}
                  className={`relative rounded-xl px-5 py-2.5 text-left transition-colors cursor-pointer bg-transparent border-0 ${
                    active ? 'text-[#08090D]' : 'text-[#F5F5F5]/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="schedule-day-tab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] shadow-[0_0_24px_rgba(214,172,85,0.35)]"
                    />
                  )}
                  <span className="relative z-10 block font-heading text-xs font-bold tracking-[0.18em]">
                    {day.label}
                  </span>
                  <span
                    className={`relative z-10 block font-mono-tech text-[10px] mt-0.5 ${
                      active ? 'text-[#08090D]/80' : 'text-[#F5F5F5]/45'
                    }`}
                  >
                    {day.datePlaceholder}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Banner */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-[#D6AC55]/25 bg-[#11121A]/65 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F2D28A] shadow-[0_0_12px_#F2D28A]" />
            <span className="font-heading text-base font-semibold text-[#F5F5F5]">
              {currentDay.label} Theme:{' '}
              <span className="text-[#F2D28A]">{currentDay.theme}</span>
            </span>
          </div>
          <span className="font-mono-tech text-xs text-[#00D9FF]">
            {currentDay.items.length} Scheduled Sessions
          </span>
        </div>

        {/* Interactive Timeline List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentDay.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32 }}
            className="relative mt-8 space-y-4 pl-6 sm:pl-10"
          >
            {/* Vertical gold spine */}
            <div
              aria-hidden="true"
              className="absolute left-2 sm:left-3.5 top-3 bottom-3 w-[2px] bg-gradient-to-b from-[#F2D28A] via-[#D6AC55]/45 to-[#8B5CF6]/35"
            />

            {currentDay.items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`group relative rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${
                  item.highlight
                    ? 'border-[#D6AC55]/50 bg-[#11121A] shadow-[0_0_30px_rgba(214,172,85,0.1)]'
                    : 'border-white/10 bg-[#11121A]/70 hover:border-[#D6AC55]/40'
                }`}
              >
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[22px] sm:-left-[32px] top-7 h-3 w-3 rounded-full border-2 ${
                    item.highlight
                      ? 'border-[#F2D28A] bg-[#F2D28A] shadow-[0_0_12px_#F2D28A]'
                      : 'border-[#D6AC55] bg-[#08090D]'
                  }`}
                />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                    <div className="inline-flex items-center gap-2 font-mono-tech text-xs sm:text-sm font-medium text-[#F2D28A] min-w-[110px]">
                      <Clock className="h-4 w-4 text-[#D6AC55]" />
                      <span>{item.time}</span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-heading text-lg font-semibold text-[#F5F5F5] group-hover:text-[#F2D28A] transition-colors">
                          {item.title}
                        </h3>
                        {item.highlight && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#F2D28A]/45 bg-[#D6AC55]/15 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#F2D28A] uppercase">
                            <Star className="h-3 w-3" /> Key Session
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#F5F5F5]/60">
                        <span className="rounded-md border border-white/10 bg-[#08090D] px-2.5 py-0.5 font-mono-tech text-[10px] tracking-wider text-[#00D9FF] uppercase">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#D6AC55]" />
                          {item.venue}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
