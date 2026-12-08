import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { festivalConfig } from './data/festivalData';
import type { RegistrationFlowType } from './types/registration';
import { useDeviceCapabilities } from './hooks/useDeviceCapabilities';
import { Navbar, navLinks } from './components/Navbar';
import { ScrollLightTrail } from './components/ScrollLightTrail';
import { IgnitiaScrollAnimation } from './components/IgnitiaScrollAnimation';
import { AboutSection } from './components/AboutSection';
import { EventsSection } from './components/EventsSection';
import { FeaturedExperienceSection } from './components/FeaturedExperienceSection';
import { ScheduleSection } from './components/ScheduleSection';
import { GallerySection } from './components/GallerySection';
import { SponsorsSection } from './components/SponsorsSection';
import { RegistrationSection } from './components/RegistrationSection';
import { FooterSection } from './components/FooterSection';
import { RegistrationModal } from './components/RegistrationModal';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const capabilities = useDeviceCapabilities();
  const [activeSection, setActiveSection] = useState('home');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registrationMode, setRegistrationMode] =
    useState<RegistrationFlowType>('FESTIVAL_PASS');
  const [preselectedEventId, setPreselectedEventId] = useState('');
  const lenisRef = useRef<Lenis | null>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    if (capabilities.prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [capabilities.prefersReducedMotion]);

  // Track active navigation section via IntersectionObserver
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Mouse-responsive ambient lighting spotlight (desktop only)
  useEffect(() => {
    if (capabilities.isMobile || capabilities.prefersReducedMotion) return;
    const onMove = (e: MouseEvent) => {
      if (!glowRef.current) return;
      glowRef.current.style.transform = `translate3d(${e.clientX - 220}px, ${
        e.clientY - 220
      }px, 0)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [capabilities.isMobile, capabilities.prefersReducedMotion]);

  const handleNavigate = useCallback((id: string) => {
    if (id === 'home') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleOpenRegister = useCallback((eventId = '') => {
    if (festivalConfig.registrationUrl) {
      window.open(festivalConfig.registrationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (eventId) {
      setRegistrationMode('SINGLE_EVENT');
      setPreselectedEventId(eventId);
    } else {
      setRegistrationMode('FESTIVAL_PASS');
      setPreselectedEventId('');
    }
    setRegisterOpen(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#08090D] text-[#F5F5F5]">
      {/* Subtle mouse-responsive ambient golden aura on desktop */}
      {!capabilities.isMobile && !capabilities.prefersReducedMotion && (
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[2] h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(214,172,85,0.06)_0%,transparent_68%)] transition-transform duration-150 ease-out"
        />
      )}

      {/* Continuous Scroll-Driven Golden Light Trail */}
      <ScrollLightTrail prefersReducedMotion={capabilities.prefersReducedMotion} />

      {/* Floating Glassmorphism Navigation */}
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenRegister={() => handleOpenRegister('')}
      />

      <main>
        <IgnitiaScrollAnimation
          capabilities={capabilities}
          onNavigate={handleNavigate}
          onReady={() => ScrollTrigger.refresh()}
        />

        <AboutSection prefersReducedMotion={capabilities.prefersReducedMotion} />

        <EventsSection
          prefersReducedMotion={capabilities.prefersReducedMotion}
          onRegisterForEvent={(eventId) => handleOpenRegister(eventId)}
        />

        <FeaturedExperienceSection
          prefersReducedMotion={capabilities.prefersReducedMotion}
          onOpenRegister={() => handleOpenRegister('')}
        />

        <ScheduleSection />

        <GallerySection prefersReducedMotion={capabilities.prefersReducedMotion} />

        <SponsorsSection prefersReducedMotion={capabilities.prefersReducedMotion} />

        <RegistrationSection
          onOpenRegister={() => handleOpenRegister('')}
          prefersReducedMotion={capabilities.prefersReducedMotion}
        />
      </main>

      <FooterSection
        onNavigate={handleNavigate}
        prefersReducedMotion={capabilities.prefersReducedMotion}
      />

      <RegistrationModal
        open={registerOpen}
        initialMode={registrationMode}
        initialEventId={preselectedEventId}
        onClose={() => setRegisterOpen(false)}
      />
    </div>
  );
}

export default App;
