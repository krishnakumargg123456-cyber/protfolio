import React, { useState } from 'react';
import { ArrowDownRight, Compass, Layers, Sparkles, Terminal } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { AboutProfile } from '../types/portfolio';

const studioPortraitImg = '/assets/aistudio/image_b46f06b4.png';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface AboutSectionProps {
  ownerName: string;
  tagline: string;
  about: AboutProfile;
}

type PortraitMode = 'print' | 'duotone' | 'specs';

const PROCESS_STEPS = [
  {
    id: 'flow',
    label: '01. Flow First',
    icon: Layers,
    summary:
      'Every project begins by mapping the user journey and removing friction before opening a visual canvas.',
    metric: 'Clarity before decoration',
  },
  {
    id: 'system',
    label: '02. Type & Grid',
    icon: Sparkles,
    summary:
      'Disciplined typographic hierarchy, breathing room, and responsive grids guide the eye effortlessly.',
    metric: 'Desktop · Tablet · Mobile',
  },
  {
    id: 'vibe',
    label: '03. Vibe Coded',
    icon: Terminal,
    summary:
      'Interactive AI-assisted prototyping turns static Figma concepts into tactile, responsive web software.',
    metric: 'Design to live build',
  },
];

export const AboutSection: React.FC<AboutSectionProps> = ({
  ownerName,
  tagline,
  about,
}) => {
  const [portraitMode, setPortraitMode] = useState<PortraitMode>('print');
  const [processIdx, setProcessIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // Subtle 3D archival print tilt
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const tiltX = useSpring(rawRx, { stiffness: 220, damping: 24 });
  const tiltY = useSpring(rawRy, { stiffness: 220, damping: 24 });

  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 5);
    rawRy.set(px * 5);
  };

  const handlePortraitLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
  };

  const activeProcess = PROCESS_STEPS[processIdx];
  const isDuotone = portraitMode === 'duotone';
  const isSpecs = portraitMode === 'specs';

  return (
    <section id="about" className="bg-[#FF3B00] pt-12 pb-14 px-4 sm:px-8 scroll-mt-14">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="01"
            kicker="About Me"
            title={ownerName}
            accentWord="— Website & App Creator"
            subtitle={about.greeting}
            theme="vermilion"
          />
        </Reveal>

        <Reveal delay={0.1}>
          {/* Single Unified Editorial Dossier Spread */}
          <div className="bg-[#F4F1EA] text-[#141414] rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] p-6 sm:p-10 paper-grain">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* LEFT COLUMN: Pinned Studio Portrait Plate */}
              <div className="lg:col-span-5 flex flex-col justify-between perspective-1200">
                <div>
                  {/* Plate Header & Lens Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#141414]/15">
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#5C5952]">
                      {about.badgeLabel}
                    </span>

                    <div
                      className="inline-flex items-center gap-0.5 bg-[#E8E3D8] p-1 rounded-lg border border-[#141414]/15"
                      role="tablist"
                      aria-label="Portrait inspection modes"
                    >
                      {(['print', 'duotone', 'specs'] as const).map((mode) => {
                        const active = portraitMode === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setPortraitMode(mode)}
                            className={`relative px-2.5 py-1 text-[11px] font-mono-tech font-semibold capitalize rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              active ? 'text-[#F4F1EA]' : 'text-[#5C5952] hover:text-[#141414]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="portrait-lens-tab"
                                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                                className="absolute inset-0 rounded-md bg-[#141414]"
                              />
                            )}
                            <span className="relative z-10">{mode}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tactile Archival Photograph Frame */}
                  <motion.div
                    onMouseMove={handlePortraitMove}
                    onMouseLeave={handlePortraitLeave}
                    style={{ rotateX: tiltX, rotateY: tiltY }}
                    className="relative bg-[#FCFBF8] p-3 pb-4 rounded-xl border border-[#141414]/20 shadow-[0_16px_32px_-14px_rgba(20,20,20,0.28)] preserve-3d"
                  >
                    {/* Subtle Corner Kraft Masking Tape */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2.5 left-5 w-14 h-4 bg-[#E8E3D8]/95 border border-[#141414]/15 -rotate-6 z-20"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-2.5 right-5 w-14 h-4 bg-[#E8E3D8]/95 border border-[#141414]/15 rotate-6 z-20"
                    />

                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#E8E3D8] border border-[#141414]/15">
                      {!imgFailed ? (
                        <img
                          src={studioPortraitImg}
                          alt={`${ownerName} portrait — Website Creator & App Builder`}
                          referrerPolicy="no-referrer"
                          onError={() => setImgFailed(true)}
                          className={`w-full h-full object-cover object-top transition-all duration-300 ${
                            isDuotone
                              ? 'grayscale contrast-125 brightness-95'
                              : isSpecs
                                ? 'contrast-105 saturate-75'
                                : 'saturate-100'
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E8E3D8] to-[#F4F1EA]">
                          <Compass className="w-8 h-8 text-[#FF3B00] mb-2" />
                          <span className="text-sm font-bold text-[#141414]">{ownerName}</span>
                          <span className="text-xs text-[#5C5952]">{tagline}</span>
                        </div>
                      )}

                      {/* Duotone Print Screen Overlay */}
                      {isDuotone && (
                        <>
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[#FF3B00]/30 mix-blend-multiply"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-25"
                            style={{
                              backgroundImage:
                                'radial-gradient(#141414 1px, transparent 1px)',
                              backgroundSize: '6px 6px',
                            }}
                          />
                        </>
                      )}

                      {/* UI/UX Spec Redline Inspection Overlay */}
                      {isSpecs && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 border-[12px] border-[#FF3B00]/18"
                        >
                          <div
                            className="w-full h-full relative"
                            style={{
                              backgroundImage:
                                'linear-gradient(to right, rgba(255,59,0,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,59,0,0.18) 1px, transparent 1px)',
                              backgroundSize: '25% 25%',
                            }}
                          >
                            <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#141414]/90 text-[#F4F1EA] font-mono-tech text-[10px] tabular-nums">
                              3:4 · SAFE 12px
                            </span>
                            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#FF3B00] text-[#F4F1EA] font-mono-tech text-[10px]">
                              FOCAL SUBJECT
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Measured Scrim Caption at Image Foot */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141414]/75 via-[#141414]/25 to-transparent flex items-end justify-between px-3.5 pb-2.5 text-[#F4F1EA]">
                        <span className="font-mono-tech text-[10px] tracking-wider uppercase opacity-90">
                          {isDuotone
                            ? 'RISO DUOTONE PROOF'
                            : isSpecs
                              ? 'FRAME AUDIT · 100%'
                              : 'STUDIO DESK · 35MM'}
                        </span>
                        <span className="font-editorial italic text-xs opacity-90">
                          {about.location}
                        </span>
                      </div>
                    </div>

                    {/* Archival Contact Sheet Caption */}
                    <div className="mt-3 px-1 flex items-center justify-between gap-2 text-xs text-[#5C5952]">
                      <span className="font-editorial italic">
                        Building websites, apps & intelligent products
                      </span>
                      <span className="font-mono-tech text-[11px] font-semibold text-[#141414] tabular-nums">
                        #01
                      </span>
                    </div>
                  </motion.div>
                </div>

                {/* Unboxed Portrait Footer Bar */}
                <div className="mt-5 pt-4 border-t border-[#141414]/15 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-extrabold tracking-tight text-[#141414]">
                      {ownerName}
                    </div>
                    <div className="text-xs font-medium text-[#5C5952]">
                      {tagline}
                    </div>
                  </div>
                  <a
                    href="#works"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Selected Works</span>
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* RIGHT COLUMN: Editorial Narrative, Process Switcher & Credentials */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-7">
                <div>
                  <p className="font-editorial italic text-lg sm:text-xl text-[#FF3B00] mb-1.5">
                    {about.greeting}
                  </p>
                  <h3 className="text-3xl sm:text-[42px] font-extrabold tracking-tight leading-[1.04] text-[#141414] mb-5 text-balance">
                    {about.headline}
                  </h3>

                  <div className="space-y-4 text-sm sm:text-[15.5px] text-[#141414]/85 leading-[1.7] max-w-2xl">
                    <p>{about.bioParagraphs[0]}</p>
                    <p>{about.bioParagraphs[1]}</p>
                  </div>
                </div>

                {/* Interactive Design Philosophy Switcher (clean hairline rules, zero nested box bloat) */}
                <div className="border-y border-[#141414]/15 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#5C5952]">
                      Working Method
                    </span>
                    <div
                      className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#E8E3D8] border border-[#141414]/12"
                      role="tablist"
                      aria-label="Working method principles"
                    >
                      {PROCESS_STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const active = idx === processIdx;
                        return (
                          <button
                            key={step.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setProcessIdx(idx)}
                            className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              active ? 'text-[#F4F1EA]' : 'text-[#5C5952] hover:text-[#141414]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="about-method-tab"
                                transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                className="absolute inset-0 rounded-md bg-[#141414]"
                              />
                            )}
                            <Icon className="relative z-10 w-3.5 h-3.5 text-[#FF3B00]" />
                            <span className="relative z-10">{step.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProcess.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
                    >
                      <p className="text-sm text-[#141414]/88 leading-relaxed max-w-xl">
                        {activeProcess.summary}
                      </p>
                      <span className="font-mono-tech text-xs font-bold text-[#FF3B00] shrink-0">
                        {activeProcess.metric}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Unboxed 3-Column Credentials Strip + Direct Studio Links */}
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-[#141414]/15">
                    <div className="sm:pr-5">
                      <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#5C5952] mb-1">
                        Focus
                      </div>
                      <div className="text-sm font-semibold text-[#141414] leading-snug">
                        {about.education}
                      </div>
                    </div>
                    <div className="sm:px-5">
                      <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#5C5952] mb-1">
                        Disciplines
                      </div>
                      <div className="text-sm font-semibold text-[#141414] leading-snug">
                        {about.disciplines}
                      </div>
                    </div>
                    <div className="sm:pl-5">
                      <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#5C5952] mb-1">
                        Location
                      </div>
                      <div className="text-sm font-semibold text-[#141414] leading-snug">
                        {about.location}
                      </div>
                    </div>
                  </div>

                  {/* Quick Portfolio Navigation Jumps */}
                  <div className="pt-4 border-t border-[#141414]/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4 font-semibold">
                      <a
                        href="#android-app"
                        className="text-[#141414] hover:text-[#FF3B00] transition-colors underline underline-offset-4 decoration-[#141414]/25 hover:decoration-[#FF3B00] whitespace-nowrap"
                      >
                        Android APK
                      </a>
                      <a
                        href="#depot"
                        className="text-[#141414] hover:text-[#FF3B00] transition-colors underline underline-offset-4 decoration-[#141414]/25 hover:decoration-[#FF3B00] whitespace-nowrap"
                      >
                        3D Depot
                      </a>
                      <a
                        href="#records"
                        className="text-[#141414] hover:text-[#FF3B00] transition-colors underline underline-offset-4 decoration-[#141414]/25 hover:decoration-[#FF3B00] whitespace-nowrap"
                      >
                        Studio Wall
                      </a>
                      <a
                        href="#library"
                        className="text-[#141414] hover:text-[#FF3B00] transition-colors underline underline-offset-4 decoration-[#141414]/25 hover:decoration-[#FF3B00] whitespace-nowrap"
                      >
                        Reading Shelf
                      </a>
                      <a
                        href="/assets/aistudio/Krishna_Kumar_Gupta_Resume_Template_c1bf2988.pdf"
                        download="Krishna_Kumar_Gupta_Resume.pdf"
                        className="text-[#FF3B00] hover:text-[#141414] transition-colors underline underline-offset-4 decoration-[#FF3B00]/45 hover:decoration-[#141414] whitespace-nowrap"
                      >
                        Resume ↓
                      </a>
                    </div>
                    <a
                      href="#contact"
                      className="font-mono-tech font-bold text-[#FF3B00] hover:text-[#141414] transition-colors whitespace-nowrap"
                    >
                      Get in touch →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
