import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Mail, MapPin, Phone, Send, Users } from 'lucide-react';
import { festivalConfig } from '../data/festivalData';
import { BrandLogo } from './BrandLogo';
import { navLinks } from './Navbar';

interface FooterSectionProps {
  onNavigate: (id: string) => void;
  prefersReducedMotion: boolean;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  onNavigate,
  prefersReducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [messageSent, setMessageSent] = useState(false);
  const [queryEmail, setQueryEmail] = useState('');
  const [queryMsg, setQueryMsg] = useState('');

  // Subtle animated golden particle background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();

    const count = window.innerWidth < 768 ? 22 : 44;
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.3,
      r: 0.9 + Math.random() * 1.5,
      a: 0.25 + Math.random() * 0.45,
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < 0) d.y = canvas.height;
        if (d.x < 0) d.x = canvas.width;
        if (d.x > canvas.width) d.x = 0;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242, 210, 138, ${d.a})`;
        ctx.fill();
      });
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion]);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessageSent(true);
    setQueryEmail('');
    setQueryMsg('');
    window.setTimeout(() => setMessageSent(false), 4000);
  };

  return (
    <footer
      id="contact"
      className="relative z-10 overflow-hidden bg-[#06070B] pt-20 pb-10 border-t border-[#D6AC55]/25"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <BrandLogo size="lg" showWordmark glow />
            <p className="mt-5 max-w-sm text-sm text-[#F5F5F5]/68 leading-relaxed">
              {festivalConfig.heroDescription} Join us for an unforgettable convergence of
              innovation, culture, and artistry.
            </p>
            <p className="mt-3 font-mono-tech text-[11px] tracking-[0.22em] text-[#D6AC55] uppercase">
              {festivalConfig.tagline}
            </p>

            {/* Social Media Links */}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {festivalConfig.socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  onClick={(e) => {
                    if (soc.href.startsWith('#')) {
                      e.preventDefault();
                      onNavigate(soc.href.slice(1));
                    }
                  }}
                  className="rounded-full border border-white/15 bg-[#11121A] px-3.5 py-1.5 font-mono-tech text-[11px] text-[#F5F5F5]/75 hover:border-[#F2D28A] hover:text-[#F2D28A] transition-colors"
                >
                  {soc.label}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation + Organizing Committee */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <h3 className="font-mono-tech text-[11px] tracking-[0.24em] text-[#D6AC55] uppercase">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="text-sm text-[#F5F5F5]/70 hover:text-[#F2D28A] transition-colors cursor-pointer bg-transparent border-0 p-0"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono-tech text-[11px] tracking-[0.24em] text-[#D6AC55] uppercase inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Committee
              </h3>
              <ul className="mt-4 space-y-3">
                {festivalConfig.committee.map((member) => (
                  <li key={member.role}>
                    <p className="text-[11px] font-mono-tech text-[#F5F5F5]/45 uppercase">
                      {member.role}
                    </p>
                    <p className="text-xs sm:text-sm text-[#F5F5F5]/85">{member.name}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contact & Direct Message */}
          <div className="lg:col-span-4">
            <h3 className="font-mono-tech text-[11px] tracking-[0.24em] text-[#D6AC55] uppercase">
              Contact & Desk
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#F5F5F5]/72">
              <a
                href={`mailto:${festivalConfig.contact.email}`}
                className="flex items-center gap-2.5 hover:text-[#F2D28A] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#D6AC55]" />
                <span>{festivalConfig.contact.email}</span>
              </a>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D6AC55]" />
                <span>{festivalConfig.contact.phone}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#00D9FF] mt-0.5" />
                <span>{festivalConfig.contact.address}</span>
              </p>
            </div>

            <form onSubmit={handleInquirySubmit} className="mt-5 space-y-2.5">
              <input
                type="email"
                required
                value={queryEmail}
                onChange={(e) => setQueryEmail(e.target.value)}
                placeholder="Your email for quick inquiry"
                className="w-full rounded-xl border border-white/15 bg-[#11121A]/90 px-3.5 py-2 text-xs text-[#F5F5F5] placeholder:text-white/30 focus:border-[#F2D28A] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={queryMsg}
                  onChange={(e) => setQueryMsg(e.target.value)}
                  placeholder="Ask about events, passes, or sponsors..."
                  className="flex-1 rounded-xl border border-white/15 bg-[#11121A]/90 px-3.5 py-2 text-xs text-[#F5F5F5] placeholder:text-white/30 focus:border-[#F2D28A] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send inquiry"
                  className="flex h-9 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C89B3C] to-[#F2D28A] text-[#08090D] cursor-pointer hover:brightness-110"
                >
                  {messageSent ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
              {messageSent && (
                <p className="font-mono-tech text-[10px] text-[#00D9FF]">
                  Inquiry noted — our organizing desk will reach out shortly.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright Bar + Back to Top */}
        <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-7">
          <p className="text-xs text-[#F5F5F5]/50 text-center sm:text-left">
            © {new Date().getFullYear()} {festivalConfig.name} • {festivalConfig.collegeName}. All
            rights reserved.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="group inline-flex items-center gap-2 rounded-full border border-[#D6AC55]/40 bg-[#11121A] px-5 py-2 font-mono-tech text-[11px] tracking-[0.2em] text-[#F2D28A] hover:border-[#F2D28A] hover:bg-[#D6AC55]/15 transition-all uppercase cursor-pointer"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
