import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TimelineMilestone } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface WindingTimelineProps {
  milestones: TimelineMilestone[];
}

export const WindingTimeline: React.FC<WindingTimelineProps> = ({ milestones }) => {
  const [activeIdx, setActiveIdx] = useState(0);

  const safeIdx = milestones.length ? Math.min(activeIdx, milestones.length - 1) : 0;

  // Responsive SVG coordinate system (no clipping or horizontal overflow)
  const vbWidth = 760;
  const vbHeight = 360;
  const padX = 74;
  const usableW = vbWidth - padX * 2;
  const centerY = 184;

  const points = useMemo(() => {
    const count = milestones.length;
    if (count === 0) return [];
    return milestones.map((m, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = padX + t * usableW;
      // Smooth alternating wave clamped safely inside viewBox vertical bounds
      const rawOffset = typeof m.yOffset === 'number' ? m.yOffset : i % 2 === 0 ? 0.45 : -0.45;
      const clampedOffset = Math.max(-0.65, Math.min(0.65, rawOffset));
      const y = centerY + clampedOffset * 92;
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

  const handlePrev = () => setActiveIdx((prev) => Math.max(0, prev - 1));
  const handleNext = () => setActiveIdx((prev) => Math.min(milestones.length - 1, prev + 1));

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
      className="bg-[#FF3B00] text-[#F4F1EA] pt-10 sm:pt-14 pb-18 sm:pb-22 px-4 sm:px-8"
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
            {/* Top Route Telemetry Strip (Clean Unboxed Editorial Bar) */}
            <div className="px-5 sm:px-8 py-3.5 bg-[#E8E3D8] border-b border-[#141414]/15 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono-tech font-bold text-[#141414]">
                <Compass className="w-4 h-4 text-[#FF3B00]" />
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
                <span className="font-mono-tech text-xs text-[#5C5952] tabular-nums mr-1">
                  Station {String(safeIdx + 1).padStart(2, '0')} /{' '}
                  {String(milestones.length).padStart(2, '0')}
                </span>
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

            {/* 2-Column Split: Interactive Winding Map (Left) + Field Dispatch Card (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: Responsive Architectural Winding Route Canvas */}
              <div
                className="lg:col-span-7 relative p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#141414]/15 flex flex-col justify-between"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(20,20,20,0.12) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#5C5952] px-1 mb-1">
                  <span>CHRONOLOGY TRACK</span>
                  <span>CLICK ANY PIN</span>
                </div>

                <div className="relative w-full">
                  <svg
                    viewBox={`0 0 ${vbWidth} ${vbHeight}`}
                    className="w-full h-auto block select-none overflow-visible"
                    role="img"
                    aria-label="Interactive milestone winding route"
                  >
                    {/* Subtle Horizontal Baseline Guide */}
                    <line
                      x1={padX - 24}
                      y1={centerY}
                      x2={vbWidth - padX + 24}
                      y2={centerY}
                      stroke="rgba(20,20,20,0.08)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />

                    {/* Soft Base Road Track */}
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="rgba(20,20,20,0.12)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />

                    {/* Crisp Ink Center Track */}
                    <path
                      d={fullPathD}
                      fill="none"
                      stroke="#141414"
                      strokeOpacity="0.28"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />

                    {/* Active Vermilion Progress Path up to Selected Milestone */}
                    {progressPathD && (
                      <motion.path
                        key={`prog-${safeIdx}-${milestones.length}`}
                        d={progressPathD}
                        fill="none"
                        stroke="#FF3B00"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0.7 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}

                    {/* Milestone Station Nodes */}
                    {points.map(({ x, y, milestone, idx }) => {
                      const isActive = idx === safeIdx;
                      const isVisited = idx <= safeIdx;
                      // Place label opposite of curve direction so labels stay inside viewBox cleanly
                      const labelAbove = y >= centerY;
                      const labelY = labelAbove ? y - 34 : y + 42;
                      const subLabelY = labelAbove ? y - 50 : y + 57;

                      return (
                        <g
                          key={milestone.id}
                          onClick={() => setActiveIdx(idx)}
                          className="cursor-pointer group"
                        >
                          {/* Generous invisible hit area (>= 44px touch target) */}
                          <circle cx={x} cy={y} r="28" fill="transparent" />

                          {/* Stem connector line to label */}
                          <line
                            x1={x}
                            y1={labelAbove ? y - 10 : y + 10}
                            x2={x}
                            y2={labelAbove ? y - 24 : y + 24}
                            stroke={isActive ? '#FF3B00' : 'rgba(20,20,20,0.28)'}
                            strokeWidth="1.5"
                          />

                          {/* Active Halo Ring */}
                          {isActive && (
                            <motion.circle
                              cx={x}
                              cy={y}
                              r="19"
                              fill="#FACC15"
                              fillOpacity="0.4"
                              stroke="#FF3B00"
                              strokeWidth="2"
                              initial={{ scale: 0.75, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.2 }}
                            />
                          )}

                          {/* Pin Circle */}
                          <circle
                            cx={x}
                            cy={y}
                            r={isActive ? 10 : 7.5}
                            fill={isActive ? '#FF3B00' : isVisited ? '#141414' : '#FAF8F3'}
                            stroke={isActive ? '#141414' : '#141414'}
                            strokeWidth={isActive ? '3' : '2.2'}
                            className="transition-transform duration-150 group-hover:scale-110"
                          />

                          {/* Station Year Pillless Tag */}
                          <text
                            x={x}
                            y={labelY}
                            textAnchor="middle"
                            fill={isActive ? '#FF3B00' : '#141414'}
                            fontSize={isActive ? '15' : '13'}
                            fontWeight="800"
                            fontFamily="'JetBrains Mono', monospace"
                          >
                            {milestone.year}
                          </text>

                          {/* Category Short Label */}
                          <text
                            x={x}
                            y={subLabelY}
                            textAnchor="middle"
                            fill="#5C5952"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {milestone.category}
                          </text>
                        </g>
                      );
                    })}

                    {/* Traveling Indicator Dot on Active Station */}
                    {activePoint && (
                      <motion.circle
                        animate={{ cx: activePoint.x, cy: activePoint.y }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        r="3.5"
                        fill="#F4F1EA"
                        pointerEvents="none"
                      />
                    )}
                  </svg>
                </div>

                {/* Map Legend Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#5C5952] px-1 pt-2 border-t border-[#141414]/10">
                  <span>{activeMilestone.category}</span>
                  <span>Use ← / → arrow keys to travel</span>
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
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 flex flex-col justify-between gap-6"
                  >
                    <div>
                      {/* Clean Unboxed Metadata */}
                      <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#141414]/15">
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold text-[#FF3B00] tabular-nums">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{activeMilestone.year}</span>
                        </span>
                        <span className="text-xs font-medium text-[#5C5952]">
                          {activeMilestone.category}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-[1.08] text-[#141414] mb-2">
                        {activeMilestone.title}
                      </h3>

                      <p className="font-editorial italic text-base text-[#FF3B00] mb-4 leading-snug">
                        {activeMilestone.subtitle}
                      </p>

                      <p className="text-sm sm:text-[15px] text-[#141414]/85 leading-[1.68]">
                        {activeMilestone.description}
                      </p>
                    </div>

                    {/* Tactile Handwritten Ochre Margin Note */}
                    <div className="relative bg-[#FACC15] text-[#141414] p-4 rounded-xl border-2 border-[#141414] shadow-[4px_4px_0px_#141414] -rotate-1">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2.5 right-6 w-12 h-3.5 bg-[#E8E3D8]/95 border border-[#141414]/20 rotate-3"
                      />
                      <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#141414]/70 mb-1">
                        Field Margin Note
                      </div>
                      <p className="font-editorial italic text-sm font-semibold text-[#141414]">
                        “{activeMilestone.handNote}”
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Step Footer */}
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

                  <span className="font-mono-tech text-xs text-[#5C5952] tabular-nums">
                    {activeMilestone.year}
                  </span>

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

        {/* Bottom Station Index Strip across the Vermilion Band */}
        <Reveal delay={0.14}>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {milestones.map((m, i) => {
              const isActive = i === safeIdx;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  aria-pressed={isActive}
                  className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#F4F1EA] text-[#141414] border-[#141414] shadow-[4px_4px_0px_#141414] -translate-y-0.5'
                      : 'bg-[#141414] text-[#F4F1EA] border-[#141414] hover:border-[#FACC15]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`font-mono-tech text-xs font-extrabold tabular-nums ${
                        isActive ? 'text-[#FF3B00]' : 'text-[#FACC15]'
                      }`}
                    >
                      {m.year}
                    </span>
                    <span
                      className={`text-[11px] truncate ${
                        isActive ? 'text-[#5C5952]' : 'text-[#F4F1EA]/60'
                      }`}
                    >
                      {m.category}
                    </span>
                  </div>
                  <div className="text-xs font-bold leading-snug line-clamp-2">
                    {m.title}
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
