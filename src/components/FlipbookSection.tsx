import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChapterItem } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';
import plateFlow from '../assets/images/chapter_plate_flow_1797147995680.jpg';
import plateSystems from '../assets/images/chapter_plate_systems_1797147994102.jpg';
import plateVibe from '../assets/images/chapter_plate_vibe_1797147995004.jpg';
import plateStudio from '../assets/images/chapter_plate_studio_1797147995583.jpg';

interface FlipbookSectionProps {
  chapters: ChapterItem[];
  ownerName: string;
}

const PLATE_ASSETS: Record<ChapterItem['scene'], string> = {
  childhood: plateFlow,
  desk: plateSystems,
  workshop: plateVibe,
  studio: plateStudio,
  chai: plateStudio,
};

const MARGIN_NOTES: Record<
  ChapterItem['scene'],
  { tag: string; quote: string; stamp: string }
> = {
  childhood: {
    tag: 'FIELD NOTE // 01',
    quote: 'Map the friction first. A clear user flow solves half the visual problem before Figma even opens.',
    stamp: 'FLOW FIRST',
  },
  desk: {
    tag: 'FIELD NOTE // 02',
    quote: 'Grids give rhythm; restrained vermilion and crisp type give hierarchy without shouting.',
    stamp: 'GRID SYSTEM',
  },
  workshop: {
    tag: 'FIELD NOTE // 03',
    quote: 'Static screens lie about timing. Prototypes in real code reveal tactile weight immediately.',
    stamp: 'VIBE CODED',
  },
  studio: {
    tag: 'FIELD NOTE // 04',
    quote: 'Late-night chai, annotated books, and shipping craft built with curiosity.',
    stamp: 'STUDIO LOG',
  },
  chai: {
    tag: 'FIELD NOTE // 04',
    quote: 'Late-night chai, annotated books, and shipping craft built with curiosity.',
    stamp: 'STUDIO LOG',
  },
};

const getShortTabLabel = (chapter: ChapterItem, idx: number): string => {
  const clean = chapter.title.replace(/[&—-]/g, ' ').trim();
  const words = clean.split(/\s+/).slice(0, 2).join(' ');
  const num = String(idx + 1).padStart(2, '0');
  return `${num} · ${words}`;
};

export const FlipbookSection: React.FC<FlipbookSectionProps> = ({
  chapters,
  ownerName,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [direction, setDirection] = useState(1);

  if (!chapters.length) return null;

  const safeIdx = Math.min(pageIdx, chapters.length - 1);
  const current = chapters[safeIdx];
  const plateSrc = PLATE_ASSETS[current.scene] ?? plateStudio;
  const marginNote = MARGIN_NOTES[current.scene] ?? MARGIN_NOTES.studio;
  const firstName = ownerName.split(' ')[0]?.toUpperCase() || 'STUDIO';

  const handleGoTo = (nextIdx: number) => {
    if (nextIdx === safeIdx || nextIdx < 0 || nextIdx >= chapters.length) return;
    setDirection(nextIdx > safeIdx ? 1 : -1);
    setPageIdx(nextIdx);
  };

  const handlePrev = () => {
    if (safeIdx <= 0) return;
    handleGoTo(safeIdx - 1);
  };

  const handleNext = () => {
    if (safeIdx >= chapters.length - 1) return;
    handleGoTo(safeIdx + 1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const leftPageNum = String(safeIdx * 2 + 1).padStart(2, '0');
  const rightPageNum = String(safeIdx * 2 + 2).padStart(2, '0');

  return (
    <section
      id="chapters"
      className="bg-[#F4F1EA] text-[#141414] py-16 sm:py-24 px-4 sm:px-8 paper-grain"
    >
      <div
        className="max-w-6xl mx-auto outline-none"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="Chapters and Field Notes interactive journal"
      >
        <Reveal>
          <SectionHeader
            index="08"
            kicker="Life Beyond Screen"
            title="Chapters &"
            accentWord="Field Notes"
            subtitle="Tabbed design monograph — flip pages or jump by chapter"
            theme="paper"
          />
        </Reveal>

        <Reveal delay={0.1}>
          {/* Die-Cut Chapter Index Tabs */}
          <div className="flex flex-wrap items-end gap-1.5 sm:gap-2 px-3 sm:px-6 relative z-10">
            {chapters.map((ch, idx) => {
              const isActive = idx === safeIdx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleGoTo(idx)}
                  aria-pressed={isActive}
                  className={`group relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-t-xl border-2 border-b-0 border-[#141414] font-mono-tech text-[11px] sm:text-xs font-semibold tracking-tight transition-all cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#FF3B00] text-[#F4F1EA] -translate-y-0.5 shadow-[0_-2px_0_#141414]'
                      : 'bg-[#E8E3D8] text-[#141414]/80 hover:bg-[#FAF8F3] hover:text-[#141414]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? 'bg-[#FACC15]' : 'bg-[#141414]/30 group-hover:bg-[#FF3B00]'
                      }`}
                    />
                    <span>{getShortTabLabel(ch, idx)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Hardcover Field Journal Binding */}
          <div className="relative bg-[#141414] p-2.5 sm:p-4 rounded-2xl rounded-tl-none sm:rounded-tl-xl shadow-[8px_8px_0px_#FF3B00] border-2 border-[#141414] perspective-1200">
            {/* Corner Hardware Rivets */}
            <span className="hidden sm:block pointer-events-none absolute top-2 left-2 w-2 h-2 rounded-full bg-[#2C2C2E] border border-white/15" />
            <span className="hidden sm:block pointer-events-none absolute top-2 right-2 w-2 h-2 rounded-full bg-[#2C2C2E] border border-white/15" />
            <span className="hidden sm:block pointer-events-none absolute bottom-2 left-2 w-2 h-2 rounded-full bg-[#2C2C2E] border border-white/15" />
            <span className="hidden sm:block pointer-events-none absolute bottom-2 right-2 w-2 h-2 rounded-full bg-[#2C2C2E] border border-white/15" />

            {/* Tactile Vertical Vermilion Elastic Strap */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute top-0 bottom-0 right-10 w-3 bg-[#FF3B00] z-30 shadow-[inset_1px_0_0_rgba(255,255,255,0.28),0_0_8px_rgba(0,0,0,0.35)]"
            />

            {/* Bookmark Ribbon Tab Hanging Bottom-Center */}
            <div
              aria-hidden="true"
              className="hidden md:flex pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 z-30 flex-col items-center"
            >
              <div
                className="w-5 h-7 bg-[#FF3B00] border-x border-[#141414] shadow-md"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)' }}
              />
            </div>

            {/* Stacked Paper Edges Deck (Left & Right Folio Thickness) */}
            <div
              className="relative rounded-xl overflow-hidden bg-[#D9D3C7] px-1.5 sm:px-3 py-1"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(20,20,20,0.08) 0px, rgba(20,20,20,0.08) 1px, transparent 1px, transparent 3px)',
              }}
            >
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={current.id}
                  custom={direction}
                  initial={{
                    opacity: 0,
                    x: direction > 0 ? 32 : -32,
                    rotateY: direction > 0 ? 7 : -7,
                  }}
                  animate={{ opacity: 1, x: 0, rotateY: 0 }}
                  exit={{
                    opacity: 0,
                    x: direction > 0 ? -32 : 32,
                    rotateY: direction > 0 ? -7 : 7,
                  }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="relative grid grid-cols-1 md:grid-cols-2 bg-[#FAF8F3] text-[#141414] rounded-lg overflow-hidden border border-[#141414]/20 shadow-[inset_0_0_24px_rgba(20,20,20,0.04)]"
                >
                  {/* Center Stitched Spine Crease */}
                  <div className="hidden md:flex pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-11 bg-gradient-to-r from-transparent via-[#141414]/18 to-transparent z-20 flex-col items-center justify-evenly py-6">
                    {Array.from({ length: 10 }).map((_, stitchIdx) => (
                      <span
                        key={stitchIdx}
                        className="w-0.5 h-3.5 rounded-full bg-[#141414]/25"
                      />
                    ))}
                  </div>

                  {/* LEFT PAGE: Architectural Dot-Grid Field Notes */}
                  <div
                    className="relative p-6 sm:p-9 lg:p-11 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#141414]/15 min-h-[430px] sm:min-h-[490px]"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(20,20,20,0.11) 1px, transparent 1px)',
                      backgroundSize: '16px 16px',
                    }}
                  >
                    {/* Running Log Header */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-6 border-b border-dashed border-[#141414]/20">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#141414]/75 font-semibold">
                          <Bookmark className="w-3.5 h-3.5 text-[#FF3B00]" />
                          <span>FIELD LOG // {current.chapterNumber}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#E8E3D8] border border-[#141414]/15 text-[10px] font-mono-tech uppercase tracking-wider text-[#5C5952]">
                          {current.dateLabel}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-[32px] font-extrabold tracking-tight leading-[1.08] mb-2.5 text-[#141414]">
                        {current.title}
                      </h3>
                      <p className="font-editorial italic text-base sm:text-lg text-[#FF3B00] mb-5 leading-snug">
                        {current.subtitle}
                      </p>

                      {/* Editorial Body with Subtle Left Rule */}
                      <div className="relative pl-4 border-l-2 border-[#FF3B00]/50 mb-7">
                        <p className="text-sm sm:text-[15.5px] text-[#141414]/88 leading-[1.68]">
                          {current.body}
                        </p>
                      </div>

                      {/* Corner-Taped Margin Principle Sticky Card */}
                      <div className="relative max-w-md bg-[#FACC15] text-[#141414] p-4 rounded-lg border-2 border-[#141414] shadow-[4px_4px_0px_#141414] -rotate-1 transition-transform hover:rotate-0">
                        {/* Kraft Masking Tape Top Strip */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#E8E3D8]/90 border border-[#141414]/20 rotate-1 shadow-xs"
                        />
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-mono-tech text-[10px] font-bold tracking-widest uppercase text-[#141414]/75">
                            {marginNote.tag}
                          </span>
                          <span className="font-mono-tech text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#141414] text-[#FACC15]">
                            {marginNote.stamp}
                          </span>
                        </div>
                        <p className="font-editorial italic text-xs sm:text-[13px] leading-relaxed text-[#141414]">
                          “{marginNote.quote}”
                        </p>
                      </div>
                    </div>

                    {/* Left Page Footer + Circular Archive Stamp */}
                    <div className="mt-8 pt-4 border-t border-[#141414]/15 flex items-center justify-between text-[11px] font-mono-tech text-[#5C5952]">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-[#FF3B00]/55 text-[#FF3B00] text-[9px] font-bold tracking-widest uppercase -rotate-2">
                          ARCHIVE · {firstName}
                        </span>
                        <span className="hidden sm:inline">{ownerName}</span>
                      </div>
                      <span className="font-bold text-[#141414]">PG. {leftPageNum}</span>
                    </div>

                    {/* Bottom-Left Interactive Turn-Back Corner */}
                    {safeIdx > 0 && (
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Turn to previous chapter"
                        title="Previous Chapter"
                        className="group absolute bottom-0 left-0 w-10 h-10 overflow-hidden cursor-pointer focus:outline-none"
                      >
                        <span className="block w-full h-full bg-gradient-to-tr from-[#E8E3D8] via-[#FAF8F3] to-transparent border-t border-r border-[#141414]/20 transition-all group-hover:from-[#FF3B00] group-hover:via-[#FF3B00]/70" style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }} />
                      </button>
                    )}
                  </div>

                  {/* RIGHT PAGE: Pinned Risograph Art Plate */}
                  <div className="relative p-6 sm:p-9 lg:p-11 flex flex-col justify-between bg-[#F1ECE1] min-h-[430px] sm:min-h-[490px]">
                    {/* Top Plate Header */}
                    <div className="flex items-center justify-between gap-2 pb-3.5 mb-5 border-b border-dashed border-[#141414]/20">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#5C5952] font-semibold">
                        <Layers className="w-3.5 h-3.5 text-[#FF3B00]" />
                        <span>RISOGRAPH PLATE // 0{safeIdx + 1}</span>
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#5C5952]">
                        EDITION 1/1
                      </span>
                    </div>

                    {/* Pinned Passe-Partout Art Frame */}
                    <div className="flex-1 flex flex-col justify-center py-1">
                      <div className="relative bg-[#FCFBF8] p-3 sm:p-4 pb-4 sm:pb-5 rounded-md border border-[#141414]/25 shadow-[0_14px_28px_-12px_rgba(20,20,20,0.24)] rotate-[0.6deg] transition-transform duration-300 hover:rotate-0">
                        {/* Corner Masking Tapes */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2.5 left-4 w-14 h-4 bg-[#E8E3D8]/90 border border-[#141414]/20 -rotate-12 shadow-xs z-10"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2.5 right-4 w-14 h-4 bg-[#E8E3D8]/90 border border-[#141414]/20 rotate-12 shadow-xs z-10"
                        />

                        {/* Registration Crosshairs + Art Image */}
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#141414]/20 bg-[#E8E3D8]">
                          <img
                            src={plateSrc}
                            alt={current.caption}
                            className="w-full h-full object-cover object-center"
                            loading="eager"
                          />
                          {/* Subtle Crop Marks */}
                          <span className="pointer-events-none absolute top-1.5 left-1.5 text-[10px] font-mono-tech text-[#141414]/45 leading-none">
                            +
                          </span>
                          <span className="pointer-events-none absolute top-1.5 right-1.5 text-[10px] font-mono-tech text-[#141414]/45 leading-none">
                            +
                          </span>
                          <span className="pointer-events-none absolute bottom-1.5 left-1.5 text-[10px] font-mono-tech text-[#141414]/45 leading-none">
                            +
                          </span>
                          <span className="pointer-events-none absolute bottom-1.5 right-1.5 text-[10px] font-mono-tech text-[#141414]/45 leading-none">
                            +
                          </span>
                        </div>

                        {/* Plate Caption & Serial Stamp */}
                        <div className="mt-3.5 flex items-start justify-between gap-3 px-0.5">
                          <p className="font-editorial italic text-xs sm:text-sm text-[#141414]/85 leading-snug">
                            {current.caption}
                          </p>
                          <span className="shrink-0 font-mono-tech text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#141414] text-[#F4F1EA]">
                            FIG.0{safeIdx + 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Page Footer */}
                    <div className="mt-6 pt-4 border-t border-[#141414]/15 flex items-center justify-between text-[11px] font-mono-tech text-[#5C5952]">
                      <span className="inline-flex items-center gap-1">
                        <span>STUDIO MONOGRAPH</span>
                        <ArrowUpRight className="w-3 h-3 text-[#FF3B00]" />
                      </span>
                      <span className="font-bold text-[#141414]">PG. {rightPageNum}</span>
                    </div>

                    {/* Bottom-Right Interactive Folded Dog-Ear Page Curl */}
                    {safeIdx < chapters.length - 1 && (
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Turn to next chapter"
                        title="Next Chapter"
                        className="group absolute bottom-0 right-0 w-11 h-11 overflow-hidden cursor-pointer focus:outline-none"
                      >
                        <span
                          className="block w-full h-full bg-gradient-to-tl from-[#D5CFC2] via-[#FAF8F3] to-transparent border-t border-l border-[#141414]/25 transition-all group-hover:from-[#FF3B00] group-hover:via-[#FF3B00]/80"
                          style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                        />
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>

        {/* Bottom Flipbook Controls & Folio Counter */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 px-1">
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono-tech text-[#5C5952]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#FF3B00]" />
            <span>
              SPREAD {String(safeIdx + 1).padStart(2, '0')} /{' '}
              {String(chapters.length).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center justify-center gap-3 sm:gap-4 mx-auto sm:mx-0">
            <button
              type="button"
              onClick={handlePrev}
              disabled={safeIdx === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] disabled:opacity-35 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[3px_3px_0px_rgba(20,20,20,0.2)]"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev Chapter</span>
            </button>

            <div className="flex items-center gap-2">
              {chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  aria-label={`Go to ${ch.chapterNumber}`}
                  onClick={() => handleGoTo(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIdx
                      ? 'w-7 bg-[#FF3B00]'
                      : 'w-2.5 bg-[#141414]/25 hover:bg-[#141414]/55'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={safeIdx === chapters.length - 1}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] disabled:opacity-35 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[3px_3px_0px_rgba(20,20,20,0.2)]"
            >
              <span>Next Chapter</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="hidden md:inline-block text-[11px] font-mono-tech uppercase tracking-wider text-[#5C5952]">
            Use ← / → or click page corners
          </span>
        </div>
      </div>
    </section>
  );
};
