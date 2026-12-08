import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { MagneticButton } from './MagneticButton';

export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'events', label: 'Events' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'sponsors', label: 'Sponsors' },
  { id: 'contact', label: 'Contact' },
];

interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onOpenRegister: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenRegister,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <nav
        aria-label="Primary Navigation"
        className={`pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 sm:px-6 transition-all duration-500 ${
          scrolled
            ? 'glass-nav border border-[#D6AC55]/25 shadow-[0_14px_40px_rgba(0,0,0,0.65)]'
            : 'bg-transparent border border-transparent'
        }`}
      >
        {/* Left: Official IGNITIA Logo */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          aria-label="IGNITIA Home"
          className="flex items-center bg-transparent border-0 p-0 cursor-pointer"
        >
          <BrandLogo size="sm" showWordmark glow={scrolled} />
        </button>

        {/* Center: Desktop Navigation Links */}
        <ul className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`relative px-3.5 py-2 text-xs font-heading font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer bg-transparent border-0 ${
                    isActive ? 'text-[#F2D28A]' : 'text-[#F5F5F5]/75 hover:text-[#F5F5F5]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full border border-[#D6AC55]/45 bg-[#D6AC55]/12 shadow-[0_0_16px_rgba(214,172,85,0.2)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right: Custom 3D Register Now CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <MagneticButton
              variant="3d"
              onClick={onOpenRegister}
              className="px-5 py-2.5 text-[11px] font-heading font-semibold tracking-[0.18em] uppercase"
            >
              <span>REGISTER NOW</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#F2D28A]" />
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#D6AC55]/35 bg-[#11121A]/85 text-[#F2D28A] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Animated Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto lg:hidden mx-auto mt-2 max-w-7xl rounded-2xl glass-obsidian border border-[#D6AC55]/30 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <ul className="flex flex-col gap-1.5">
              {navLinks.map((link, idx) => {
                const isActive = activeSection === link.id;
                return (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleLinkClick(link.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left font-heading text-sm tracking-[0.16em] uppercase transition-colors cursor-pointer border-0 ${
                        isActive
                          ? 'bg-[#D6AC55]/15 text-[#F2D28A] border border-[#D6AC55]/40'
                          : 'bg-transparent text-[#F5F5F5]/80 hover:bg-white/5'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#F2D28A]" />}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
            <div className="mt-4 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenRegister();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] py-3.5 font-heading text-xs font-bold tracking-[0.2em] text-[#08090D] uppercase cursor-pointer"
              >
                <span>REGISTER NOW</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
