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
      className="bg-[#141414] text-[#F4F1EA] border-y-2 border-[#141414] overflow-hidden py-3 select-none group"
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {[0, 1].map((dupIdx) => (
          <div key={dupIdx} className="flex items-center gap-6 pr-6 shrink-0">
            {MARQUEE_ITEMS.map((item) => (
              <span
                key={`${dupIdx}-${item}`}
                className="inline-flex items-center gap-6 text-xs sm:text-sm font-mono-tech font-bold uppercase tracking-[0.2em] whitespace-nowrap"
              >
                <span>{item}</span>
                <span className="w-2 h-2 rounded-full bg-[#FF3B00] shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
