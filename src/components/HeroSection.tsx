import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { PersonaItem } from '../types/portfolio';
import { DotMatrixWord } from './DotMatrixWord';
import { MotionBackdrop } from './MotionBackdrop';

interface HeroSectionProps {
  ownerName: string;
  tagline: string;
  avatarUrl?: string;
  personas: PersonaItem[];
  started: boolean;
  onStart: () => void;
  onResetToDot: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  ownerName,
  tagline,
  avatarUrl,
  personas,
  started,
  onStart,
  onResetToDot,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [replayNonce, setReplayNonce] = useState(0);

  const activePersona = personas[activeIndex] || personas[0];
  const isInverted = started && activePersona.inverted;

  // Trigger dot-to-complete reveal as soon as user scrolls down or wheels/swipes
  useEffect(() => {
    if (started) return;

    const trigger = () => {
      onStart();
    };

    const onScroll = () => {
      if (window.scrollY > 12) trigger();
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 4) trigger();
    };
    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const currentY = e.touches[0]?.clientY ?? 0;
      if (touchStartY - currentY > 12) trigger();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        trigger();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [started, onStart]);

  const handleSelectPersona = (index: number) => {
    if (!started) onStart();
    setActiveIndex(index);
    setReplayNonce((n) => n + 1);
  };

  const handleResetDot = () => {
    setActiveIndex(0);
    onResetToDot();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative bg-[#060709] text-[#F4F1EA] overflow-hidden"
    >
      <MotionBackdrop variant="hero" vermilionTint={isInverted} />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-4 sm:pt-6 pb-4">
        {/* Editorial Intro Bar (hidden until dot reveals so opening screen stays pure 1 dot) */}
        <motion.div
          initial={false}
          animate={{ opacity: started ? 1 : 0, y: started ? 0 : -10 }}
          transition={{ duration: 0.45 }}
          className={`flex flex-wrap items-center justify-between gap-4 mb-1 ${
            started ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="text-xs sm:text-sm font-medium text-[#F4F1EA]/85">
            {ownerName} <span aria-hidden="true" className="text-[#FF3B00]">·</span> {tagline}
          </p>

          <button
            type="button"
            onClick={handleResetDot}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 backdrop-blur-sm ${
              isInverted
                ? 'border-[#F4F1EA]/45 bg-[#141414]/25 text-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#141414]'
                : 'border-[#F4F1EA]/25 bg-[#060709]/45 text-[#F4F1EA] hover:border-[#FF3B00] hover:text-[#FF3B00]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Dot</span>
          </button>
        </motion.div>

        {/* Single Dot -> Kinetic Reveal + Studio Avatar Orbital Stage */}
        <DotMatrixWord
          persona={activePersona}
          ownerName={ownerName}
          avatarUrl={avatarUrl}
          activeIndex={activeIndex}
          totalPersonas={personas.length}
          replayNonce={replayNonce}
          started={started}
          onTriggerStart={onStart}
        />
      </div>

      {/* Multi-Layered Torn Paper Edge & Persona Strip (animates in smoothly after dot reveal) */}
      <motion.div
        initial={false}
        animate={{ opacity: started ? 1 : 0, y: started ? 0 : 28 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10"
      >
        <div className="relative w-full leading-none pointer-events-none -mb-px">
          <svg
            viewBox="0 0 1440 124"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 md:h-20 block"
          >
            <path
              d="M0,78 L38,54 L88,72 L140,36 L198,64 L256,30 L318,62 L380,22 L444,58 L512,32 L578,66 L642,18 L710,56 L776,32 L842,68 L908,24 L972,58 L1038,16 L1106,56 L1172,28 L1238,62 L1304,34 L1372,64 L1440,32 L1440,124 L0,124 Z"
              fill="rgba(6,7,9,0.55)"
            />
            <path
              d="M0,86 L38,62 L88,80 L140,44 L198,72 L256,38 L318,70 L380,30 L444,66 L512,40 L578,74 L642,26 L710,64 L776,40 L842,76 L908,32 L972,66 L1038,24 L1106,64 L1172,36 L1238,70 L1304,42 L1372,72 L1440,40 L1440,124 L0,124 Z"
              fill="#F4F1EA"
              opacity="0.88"
            />
            <path
              d="M0,92 L38,68 L88,84 L140,50 L198,78 L256,44 L318,76 L380,36 L444,72 L512,46 L578,80 L642,32 L710,70 L776,46 L842,82 L908,38 L972,72 L1038,30 L1106,70 L1172,42 L1238,76 L1304,48 L1372,78 L1440,46 L1440,124 L0,124 Z"
              fill="#FF3B00"
            />
          </svg>
        </div>

        <div className="bg-[#FF3B00] text-[#F4F1EA] pb-8 pt-2 px-5 sm:px-8">
          <div className="max-w-6xl mx-auto flex flex-col items-center gap-2">
            <div
              role="tablist"
              aria-label="Portfolio Personas"
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
            >
              {personas.map((persona, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={persona.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => handleSelectPersona(idx)}
                    className={`relative px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'text-[#F4F1EA]'
                        : 'text-[#F4F1EA]/80 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="hero-persona-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#141414] shadow-sm -z-0"
                      />
                    )}
                    <span className="relative z-10">{persona.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
