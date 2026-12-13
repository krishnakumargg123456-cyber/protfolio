import React, { useEffect, useState } from 'react';

interface NavbarProps {
  ownerName: string;
  started: boolean;
  onUnlock: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  ownerName,
  started,
  onUnlock,
}) => {
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [started]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        started
          ? 'bg-[#08090C]/90 backdrop-blur-md border-b border-[#F4F1EA]/12'
          : 'bg-[#060709]/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-5 sm:px-8 py-3.5">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-editorial italic text-xl sm:text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
        >
          {ownerName}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-7 text-sm font-medium text-[#F4F1EA]/75 transition-opacity duration-300 ${
            started ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <a
            href="#about"
            onClick={onUnlock}
            className="hover:text-[#F4F1EA] hover:underline underline-offset-4 decoration-[#FF3B00] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            About
          </a>
          <a
            href="#works"
            onClick={onUnlock}
            className="hover:text-[#F4F1EA] hover:underline underline-offset-4 decoration-[#FF3B00] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Work
          </a>
          <a
            href="#android-app"
            onClick={onUnlock}
            className="hover:text-[#F4F1EA] hover:underline underline-offset-4 decoration-[#FF3B00] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Android App
          </a>
          <a
            href="#depot"
            onClick={onUnlock}
            className="hover:text-[#F4F1EA] hover:underline underline-offset-4 decoration-[#FF3B00] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Depot
          </a>
          <a
            href="#contact"
            onClick={onUnlock}
            className="hover:text-[#F4F1EA] hover:underline underline-offset-4 decoration-[#FF3B00] decoration-2 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        {/* Mobile quick Contact anchor */}
        <a
          href="#contact"
          onClick={onUnlock}
          className={`md:hidden text-xs font-semibold text-[#F4F1EA]/85 hover:text-[#FF3B00] transition-all whitespace-nowrap shrink-0 ${
            started ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          Contact
        </a>
      </div>

      {/* Subtle Vermilion Reading Progress Hairline */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          className="h-full bg-[#FF3B00] transition-[width] duration-75"
          style={{ width: `${started ? scrollPct : 0}%` }}
        />
      </div>
    </header>
  );
};
