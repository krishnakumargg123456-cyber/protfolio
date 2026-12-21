import React, { useEffect, useState } from 'react';
import { Lock, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  ownerName: string;
  started: boolean;
  isStudioAuthed: boolean;
  unreadCount?: number;
  onUnlock: () => void;
  onOpenStudio: () => void;
}

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Work' },
  { id: 'android-app', label: 'Android App' },
  { id: 'depot', label: 'Depot' },
  { id: 'contact', label: 'Contact' },
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  ownerName,
  started,
  isStudioAuthed,
  unreadCount = 0,
  onUnlock,
  onOpenStudio,
}) => {
  const [scrollPct, setScrollPct] = useState(0);
  const [activeId, setActiveId] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (y / total) * 100)));

      if (!started) {
        setActiveId('');
        return;
      }

      const probeY = y + 180;
      let matched = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probeY) {
          matched = link.id;
        }
      }
      setActiveId(matched);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [started]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        started && scrolled
          ? 'bg-[#08090C]/94 backdrop-blur-lg border-b border-[#F4F1EA]/15 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : started
            ? 'bg-[#08090C]/85 backdrop-blur-md border-b border-[#F4F1EA]/10'
            : 'bg-[#060709]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-5 sm:px-8 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2 font-editorial italic text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#FF3B00] shadow-[0_0_10px_#FF3B00] shrink-0"
          />
          <span>{ownerName}</span>
        </a>

        {/* Zone 2: 5 concise single-line text navigation links with Scroll-Spy */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-7 text-sm font-medium transition-opacity duration-300 ${
            started ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={onUnlock}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#F4F1EA]' : 'text-[#F4F1EA]/70 hover:text-[#F4F1EA]'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#FF3B00]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Mobile Contact + Discreet Owner Studio Icon */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            onClick={onUnlock}
            className={`md:hidden text-xs font-semibold text-[#F4F1EA]/85 hover:text-[#FF3B00] transition-all whitespace-nowrap shrink-0 ${
              started ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            Contact
          </a>

          <button
            type="button"
            onClick={onOpenStudio}
            title={isStudioAuthed ? 'Open Owner Studio CMS' : 'Owner Login'}
            aria-label={isStudioAuthed ? 'Open Owner Studio CMS' : 'Owner Login'}
            className={`relative inline-flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-lg border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isStudioAuthed
                ? 'bg-[#FF3B00] border-[#FF3B00] text-[#F4F1EA] hover:bg-[#D93200]'
                : 'bg-[#F4F1EA]/6 border-[#F4F1EA]/18 text-[#F4F1EA]/70 hover:text-[#F4F1EA] hover:border-[#FF3B00]/65 hover:bg-[#FF3B00]/12'
            }`}
          >
            {isStudioAuthed ? (
              <>
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px] font-mono-tech font-bold">
                  Studio
                </span>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#141414] text-[#FACC15] text-[10px] font-mono-tech font-bold leading-none">
                    {unreadCount}
                  </span>
                )}
              </>
            ) : (
              <Lock className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Subtle Vermilion Reading Progress Hairline */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#FF3B00] via-[#FACC15] to-[#FF3B00] transition-[width] duration-75"
          style={{ width: `${started ? scrollPct : 0}%` }}
        />
      </div>
    </header>
  );
};
