import React from 'react';

const MARQUEE_ITEMS = [
  'KAMPUS STUDENT APP',
  'ÉLÉGANCE RESTAURANT',
  'KALAKRITI MARKETPLACE',
  'MEDISLOT HEALTHCARE',
  'WEBSITE CREATOR',
  'FLUTTER · NEXT.JS · FASTAPI',
  'RAKSHANET AI',
];

export const KineticMarquee: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="relative bg-[#141414] text-[#F4F1EA] border-y-2 border-[#141414] overflow-hidden py-3.5 select-none group"
    >
      {/* Subtle Left & Right Edge Fade Masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 bg-gradient-to-r from-[#141414] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 bg-gradient-to-l from-[#141414] to-transparent z-10" />

      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {[0, 1].map((dupIdx) => (
          <div key={dupIdx} className="flex items-center gap-7 pr-7 shrink-0">
            {MARQUEE_ITEMS.map((item, idx) => (
              <span
                key={`${dupIdx}-${item}`}
                className="inline-flex items-center gap-7 text-xs sm:text-sm font-mono-tech font-bold uppercase tracking-[0.22em] whitespace-nowrap"
              >
                <span
                  className={
                    idx % 2 === 1
                      ? 'text-[#F4F1EA]/90 font-editorial italic tracking-[0.06em] normal-case text-sm sm:text-base font-semibold'
                      : 'text-[#F4F1EA]'
                  }
                >
                  {item}
                </span>
                <span className="w-2 h-2 rotate-45 bg-[#FF3B00] shrink-0 shadow-[0_0_8px_rgba(255,59,0,0.6)]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
