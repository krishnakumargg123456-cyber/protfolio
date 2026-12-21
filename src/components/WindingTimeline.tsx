import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Flag,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TimelineMilestone } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface WindingTimelineProps {
  milestones: TimelineMilestone[];
}

export const WindingTimeline: React.FC<WindingTimelineProps> = ({ milestones }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  const safeIdx = milestones.length ? Math.min(activeIdx, milestones.length - 1) : 0;

  // Optional auto-tour through stations
  useEffect(() => {
    if (!autoPlay || milestones.length <= 1) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % milestones.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [autoPlay, milestones.length]);

  // Balanced, taller cartographic SVG canvas that fills the map plate gracefully
  const vbWidth = 760;
  const vbHeight = 360;
  const padX = 72;
  const usableW = vbWidth - padX * 2;
  const centerY = 186;

  const points = useMemo(() => {
    const count = milestones.length;
    if (count === 0) return [];
    return milestones.map((m, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = padX + t * usableW;
      const rawOffset = typeof m.yOffset === 'number' ? m.yOffset : i % 2 === 0 ? 0.5 : -0.5;
      const clampedOffset = Math.max(-0.68, Math.min(0.68, rawOffset));
      const y = centerY + clampedOffset * 108;
      return { x, y, milestone: m, idx: i };
    });
  }, [milestones, usableW]);

  const fullPathD = useMemo(() => {
    return points.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const dx = (pt.x - prev.x) * 0.5;
      return `${acc} C ${prev.x + dx} ${prev.y}, ${pt.x - dx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  }, [points]);

  const progressPathD = useMemo(() => {
    const sub = points.slice(0, safeIdx + 1);
    if (sub.length < 2) return '';
    return sub.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = sub[i - 1];
      const dx = (pt.x - prev.x) * 0.5;
      return `${acc} C ${prev.x + dx} ${prev.y}, ${pt.x - dx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  }, [points, safeIdx]);

  if (!milestones.length) return null;

  const activeMilestone = milestones[safeIdx];
  const progressPct =
    milestones.length > 1 ? Math.round((safeIdx / (milestones.length - 1)) * 100) : 100;

  const handleSelect = (idx: number) => {
    setAutoPlay(false);
    setActiveIdx(idx);
  };

  const handlePrev = () => {
    setAutoPlay(false);
    setActiveIdx((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setAutoPlay(false);
    setActiveIdx((prev) => Math.min(milestones.length - 1, prev + 1));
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

  const activePoint = points[safeIdx];

  return (
    <section
      id="journey"
      className="bg-[#FF3B00] text-[#F4F1EA] pt-10 sm:pt-14 pb-18 sm:pb-22 px-4 sm:px-8 scroll-mt-14"
    >
      <div
        className="max-w-6xl mx-auto outline-none"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label="How interests evolved timeline"
      >
        <Reveal>
          <SectionHeader
            index="02"
            kicker="The Winding Road"
            title="How Interests Evolved"
            accentWord="Over Time"
            subtitle="Inspect the route map or pick any milestone station below"
            theme="vermilion"
          />
        </Reveal>

        {/* Main Editorial Cartographic Spread */}
        <Reveal delay={0.08}>
          <div className="bg-[#F4F1EA] text-[#141414] rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] overflow-hidden paper-grain">
            {/* Top Route Telemetry Strip */}
            <div className="px-5 sm:px-8 py-3.5 bg-[#E8E3D8] border-b border-[#141414]/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-tech font-bold text-[#141414]">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#141414] text-[#FACC15]">
                  <Compass className="w-3.5 h-3.5" />
                </span>
                <span>
                  ROUTE {milestones[0].year} — {milestones[milestones.length - 1].year}
                </span>
                <span aria-hidden="true" className="text-[#141414]/35">
                  ·
                </span>
                <span className="text-[#5C5952] font-normal">
                  {milestones.length} Milestones
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-mono-tech text-[11px] font-bold text-[#FF3B00] tabular-nums mr-1">
                  {progressPct}% complete
                </span>
                <span className="font-mono-tech text-xs text-[#5C5952] tabular-nums mr-1">
                  Station {String(safeIdx + 1).padStart(2, '0')} /{' '}
                  {String(milestones.length).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause journey tour' : 'Auto-play journey tour'}
                  title={autoPlay ? 'Pause tour' : 'Auto-play tour'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-tech font-bold border border-[#141414] transition-colors cursor-pointer ${
                    autoPlay
                      ? 'bg-[#FF3B00] text-[#F4F1EA]'
                      : 'bg-[#FAF8F3] text-[#141414] hover:bg-[#141414] hover:text-[#F4F1EA]'
                  }`}
                >
                  {autoPlay ? (
                    <>
                      <Pause className="w-3 h-3" />
                      <span className="hidden sm:inline">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" />
                      <span className="hidden sm:inline">Tour</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={safeIdx === 0}
                  aria-label="Previous milestone"
                  className="p-1.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={safeIdx === milestones.length - 1}
                  aria-label="Next milestone"
                  className="p-1.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Thin Vermilion Progress Hairline */}
            <div className="h-[3px] w-full bg-[#141414]/10">
              <motion.div
                className="h-full bg-[#FF3B00]"
                initial={false}
                animate={{ width: `${Math.max(8, progressPct)}%` }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            {/* 2-Column Split: Interactive Cartographic Route (Left) + Field Dispatch Card (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: Rich Architectural Winding Route Canvas */}
              <div
                className="lg:col-span-7 relative p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#141414]/15 flex flex-col justify-between overflow-hidden"
                style={{
                  backgroundColor: '#F6F3EC',
                  backgroundImage:
                    'radial-gradient(rgba(20,20,20,0.12) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              >
                {/* Faint Compass Rose Watermark */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 120"
                  className="pointer-events-none select-none absolute -top-4 -right-4 w-36 h-36 opacity-[0.06] text-[#141414]"
                >
                  <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
                  <path d="M60 6 L68 52 L114 60 L68 68 L60 114 L52 68 L6 60 L52 52 Z" fill="currentColor" />
                </svg>

                {/* Top Coordinate Bar */}
                <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-[#5C5952] px-1">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#141414]/75">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B00]" />
                    CHRONOLOGY TRACK · {milestones[0].year} → {milestones[milestones.length - 1].year}
                  </span>
                  <span className="hidden sm:inline tracking-wider uppercase text-[10px]">
                    Click any pin
                  </span>
                </div>

                {/* SVG Route Map */}
                <div className="relative z-10 w-full my-2">
                  <svg
                    viewBox={`0 0 ${vbWidth} ${vbHeight}`}
                    className="w-full h-auto block select-none overflow-visible"
                    role="img"
                    aria-label="Interactive milestone winding route"
                  >
                    {/* Subtle Horizontal Latitudinal Guide Lines */}
                    {[92, centerY, 280].map((gy, idx) => (
                      <line
                        key={gy}
                        x1={26}
                        y1={gy}
                        x2={vbWidth - 26}
                        y2={gy}
                        stroke="rgba(20,20,20,0.07)"
                        strokeWidth="1"
                        strokeDasharray={idx === 1 ? '6 5' : '2 6'}
                      />
                    ))}

                    {/* Subtle Vertical Station Grid Ticks */}
                    {points.map(({ x, milestone }) => (
                      <line
                        key={`grid-${milestone.id}`}
                        x1={x}
                        y1={28}
                        x2={x}
                        y2={vbHeight - 28}
                        stroke="rgba(20,20,20,0.045)"
                        strokeWidth="1"
                      />
                    ))}

                    {/* Soft Ambient Road Shadow */}
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="rgba(20,20,20,0.07)"
                      strokeWidth="26"
                      strokeLinecap="round"
                    />

                    {/* Outer Asphalt Track Ribbon */}
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="#DDD7C9"
                      strokeWidth="16"
                      strokeLinecap="round"
                    />

                    {/* Crisp Dashed Centerline */}
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="#141414"
                      strokeOpacity="0.32"
                      strokeWidth="2.2"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />

                    {/* Active Vermilion Progress Path */}
                    {progressPathD && (
                      <motion.path
                        key={`prog-${safeIdx}-${milestones.length}`}
                        d={progressPathD}
                        fill="none"
                        stroke="#FF3B00"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0.65 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}

                    {/* Milestone Station Nodes */}
                    {points.map(({ x, y, milestone, idx }) => {
                      const isActive = idx === safeIdx;
                      const isVisited = idx <= safeIdx;
                      const isFinal = idx === points.length - 1;
                      const labelAbove = y >= centerY;
                      // Consistent label order: YEAR always on top, Category always below
                      const yearY = labelAbove ? y - 48 : y + 40;
                      const catY = labelAbove ? y - 32 : y + 56;
                      const stemEndY = labelAbove ? y - 24 : y + 24;

                      return (
                        <g
                          key={milestone.id}
                          onClick={() => handleSelect(idx)}
                          className="cursor-pointer group"
                        >
                          {/* Large invisible hit target */}
                          <circle cx={x} cy={y} r="30" fill="transparent" />

                          {/* Stem connector line */}
                          <line
                            x1={x}
                            y1={labelAbove ? y - 14 : y + 14}
                            x2={x}
                            y2={stemEndY}
                            stroke={isActive ? '#FF3B00' : 'rgba(20,20,20,0.3)'}
                            strokeWidth={isActive ? '2' : '1.4'}
                          />

                          {/* Active Pulsing Halo Ring */}
                          {isActive && (
                            <>
                              <motion.circle
                                cx={x}
                                cy={y}
                                r="24"
                                fill="none"
                                stroke="#FF3B00"
                                strokeWidth="1.8"
                                initial={{ scale: 0.72, opacity: 0.85 }}
                                animate={{ scale: 1.28, opacity: 0 }}
                                transition={{ repeat: Infinity, duration: 1.8, ease: 'easeOut' }}
                              />
                              <motion.circle
                                cx={x}
                                cy={y}
                                r="20"
                                fill="#FACC15"
                                fillOpacity="0.48"
                                stroke="#FF3B00"
                                strokeWidth="2.2"
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.2 }}
                              />
                            </>
                          )}

                          {/* Station Disc Node with Station Index Number */}
                          <circle
                            cx={x}
                            cy={y}
                            r={isActive ? 14 : 11}
                            fill={isActive ? '#FF3B00' : isVisited ? '#141414' : '#FAF8F3'}
                            stroke="#141414"
                            strokeWidth={isActive ? '2.8' : '2.2'}
                            className="transition-transform duration-150 group-hover:scale-110"
                          />
                          <text
                            x={x}
                            y={y + 3.8}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="800"
                            fontFamily="'JetBrains Mono', monospace"
                            fill={isActive || isVisited ? '#F4F1EA' : '#141414'}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </text>

                          {/* Consistent Year Label (always on top) */}
                          <text
                            x={x}
                            y={yearY}
                            textAnchor="middle"
                            fill={isActive ? '#FF3B00' : '#141414'}
                            stroke="#F6F3EC"
                            strokeWidth="4"
                            paintOrder="stroke"
                            fontSize={isActive ? '15.5' : '13.5'}
                            fontWeight="800"
                            fontFamily="'JetBrains Mono', monospace"
                          >
                            {milestone.year}
                          </text>

                          {/* Consistent Category Sub-Label (always beneath year) */}
                          <text
                            x={x}
                            y={catY}
                            textAnchor="middle"
                            fill={isActive ? '#141414' : '#5C5952'}
                            stroke="#F6F3EC"
                            strokeWidth="3.5"
                            paintOrder="stroke"
                            fontSize="10.5"
                            fontWeight={isActive ? '700' : '600'}
                          >
                            {isFinal ? `${milestone.category} ★` : milestone.category}
                          </text>
                        </g>
                      );
                    })}

                    {/* Traveling Indicator Glow behind Active Node */}
                    {activePoint && (
                      <motion.circle
                        animate={{ cx: activePoint.x, cy: activePoint.y }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        r="16"
                        fill="none"
                        stroke="#141414"
                        strokeOpacity="0.18"
                        strokeWidth="1"
                        pointerEvents="none"
                      />
                    )}
                  </svg>
                </div>

                {/* Bottom Map Legend Bar */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#5C5952] px-1 pt-3 border-t border-[#141414]/12">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B00] border border-[#141414]" />
                      <span className="font-semibold text-[#141414]">{activeMilestone.category}</span>
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#141414]" />
                      <span>Visited</span>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5">
                    <span>Use</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#E8E3D8] border border-[#141414]/20 text-[10px] font-bold text-[#141414]">
                      ←
                    </kbd>
                    <kbd className="px-1.5 py-0.5 rounded bg-[#E8E3D8] border border-[#141414]/20 text-[10px] font-bold text-[#141414]">
                      →
                    </kbd>
                    <span>to travel</span>
                  </span>
                </div>
              </div>

              {/* RIGHT: Active Milestone Field Dispatch Panel */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-[#FAF8F3]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeMilestone.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 flex flex-col justify-between gap-6"
                  >
                    <div>
                      {/* Crisp Metadata Strip */}
                      <div className="flex items-center justify-between gap-2 pb-3.5 mb-5 border-b border-[#141414]/15">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#141414] text-[#F4F1EA] font-mono-tech text-[11px] font-bold tabular-nums">
                            {String(safeIdx + 1).padStart(2, '0')}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-tech text-xs font-extrabold text-[#FF3B00] tabular-nums">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{activeMilestone.year}</span>
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E8E3D8] text-[#141414] font-mono-tech text-[10px] font-bold uppercase tracking-wider">
                          {safeIdx === milestones.length - 1 && (
                            <Flag className="w-3 h-3 text-[#FF3B00]" />
                          )}
                          <span>{activeMilestone.category}</span>
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-[32px] font-extrabold tracking-tight leading-[1.08] text-[#141414] mb-2.5 text-balance">
                        {activeMilestone.title}
                      </h3>

                      <p className="font-editorial italic text-base sm:text-[17px] text-[#FF3B00] mb-4 leading-snug">
                        {activeMilestone.subtitle}
                      </p>

                      <p className="text-sm sm:text-[15px] text-[#141414]/82 leading-[1.7]">
                        {activeMilestone.description}
                      </p>
                    </div>

                    {/* Refined Tactile Ochre Field Margin Note */}
                    <div className="relative bg-[#FACC15] text-[#141414] p-4 sm:p-5 rounded-xl border-2 border-[#141414] shadow-[4px_4px_0px_#141414] -rotate-[0.8deg]">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2.5 right-6 w-12 h-3.5 bg-[#E8E3D8]/95 border border-[#141414]/25 rotate-3"
                      />
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] text-[#141414]/70">
                          Field Margin Note
                        </span>
                        <span className="font-mono-tech text-[10px] font-bold text-[#141414]/65">
                          #{String(safeIdx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="font-editorial italic text-[15px] font-semibold text-[#141414] leading-snug">
                        “{activeMilestone.handNote}”
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Step Footer with Compact Progress Track */}
                <div className="mt-6 pt-4 border-t border-[#141414]/15 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={safeIdx === 0}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#E8E3D8] text-[#141414] hover:bg-[#141414] hover:text-[#F4F1EA] disabled:opacity-35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Earlier</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {milestones.map((m, i) => (
                      <button
                        key={`dot-${m.id}`}
                        type="button"
                        onClick={() => handleSelect(i)}
                        aria-label={`Jump to ${m.title}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          i === safeIdx
                            ? 'w-6 bg-[#FF3B00]'
                            : i < safeIdx
                              ? 'w-2 bg-[#141414]'
                              : 'w-2 bg-[#141414]/25 hover:bg-[#141414]/50'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={safeIdx === milestones.length - 1}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] disabled:opacity-35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Bottom Uniform Station Index Strip across the Vermilion Band */}
        <Reveal delay={0.14}>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {milestones.map((m, i) => {
              const isActive = i === safeIdx;
              const isVisited = i < safeIdx;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelect(i)}
                  aria-pressed={isActive}
                  className={`flex flex-col justify-between h-full min-h-[104px] text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#F4F1EA] text-[#141414] border-[#141414] shadow-[4px_4px_0px_#141414] -translate-y-1'
                      : 'bg-[#141414] text-[#F4F1EA] border-[#141414] hover:border-[#FACC15] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className={`font-mono-tech text-[11px] font-extrabold tabular-nums ${
                        isActive ? 'text-[#FF3B00]' : 'text-[#FACC15]'
                      }`}
                    >
                      {m.year}
                    </span>
                    <span
                      className={`font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-[#FF3B00] text-[#F4F1EA]'
                          : isVisited
                            ? 'bg-white/15 text-[#F4F1EA]/90'
                            : 'bg-white/8 text-[#F4F1EA]/65'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <div
                      className={`text-[10px] font-mono-tech uppercase tracking-wider truncate mb-0.5 ${
                        isActive ? 'text-[#5C5952]' : 'text-[#F4F1EA]/55'
                      }`}
                    >
                      {m.category}
                    </div>
                    <div className="text-xs font-bold leading-snug line-clamp-2">
                      {m.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
