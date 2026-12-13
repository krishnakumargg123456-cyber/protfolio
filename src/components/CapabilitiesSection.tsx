import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Layers, Play, SlidersHorizontal, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { CapabilityGroup } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface CapabilitiesSectionProps {
  capabilities: CapabilityGroup;
}

type DisciplineKey = keyof CapabilityGroup;

interface DisciplineMeta {
  key: DisciplineKey;
  index: string;
  label: string;
  summary: string;
  deliverable: string;
  stackLabel: string;
}

const DISCIPLINES: DisciplineMeta[] = [
  {
    key: 'design',
    index: '01',
    label: 'Website Creator',
    summary:
      'Crafting modern, responsive websites—from personal portfolios and high-converting landing pages to full multi-page business sites and redesigns.',
    deliverable: 'Portfolios, Landing Pages & Business Sites',
    stackLabel: 'Next.js · React · Figma · SEO',
  },
  {
    key: 'development',
    index: '02',
    label: 'App & Full-Stack',
    summary:
      'Building cross-platform Flutter mobile apps like KAMPUS alongside scalable web backends with React, Next.js, FastAPI, SQL & C++/Java.',
    deliverable: 'Flutter Mobile Apps & Full-Stack Web Apps',
    stackLabel: 'Flutter · Dart · React · FastAPI · SQL',
  },
  {
    key: 'aiWorkflows',
    index: '03',
    label: 'AI & ML Builds',
    summary:
      'Developing intelligent applications like RakshaNet AI and conversational chatbots combining Python ML workflows with responsive UI.',
    deliverable: 'AI-Powered Apps & Rapid Prototypes',
    stackLabel: 'Python · Scikit-Learn · Vibe Coding',
  },
  {
    key: 'craft',
    index: '04',
    label: 'CS Core & Craft',
    summary:
      'Grounded in Data Structures & Algorithms, Clean Architecture, SEO-aware markup, fast loading, and maintainable code on GitHub & Vercel.',
    deliverable: 'Fast, Clean & Scalable Production Code',
    stackLabel: 'DSA · LeetCode · Clean Arch · Vercel',
  },
];

const CAPABILITY_NOTES: Record<string, string> = {
  'Portfolio Websites':
    'Personal sites tailored to showcase your projects, story, and credentials cleanly to recruiters or clients.',
  'Landing Pages':
    'Focused, high-converting single pages engineered for product launches, student platforms, or campaigns.',
  'Business Websites':
    'Professional multi-page sites built with responsive grids, clear copy hierarchy, and fast navigation.',
  'Website Redesigns':
    'Transforming outdated websites into crisp, accessible, modern digital experiences across desktop and mobile.',
  'Modern UI/UX & Figma':
    'Intuitive visual systems, clean typography, and user-tested flows before writing a single line of production code.',
  'React & Next.js':
    'Type-safe React and Next.js web architecture with fast routing, clean state management, and smooth motion.',
  'Flutter & Dart (Mobile App)':
    'Cross-platform mobile app development—used to build the KAMPUS Student Super App with modular features.',
  'HTML5 · CSS3 · Tailwind':
    'Pixel-accurate responsive styling across phones, tablets, and studio displays using semantic web standards.',
  'Node.js · FastAPI · SQL':
    'REST APIs, authentication flows, PostgreSQL/SQL schemas, and real-time backends powering full-stack apps.',
  'PostgreSQL · SQLAlchemy · Alembic':
    'Relational database modeling, ORM schemas, and versioned database migrations powering KALAKRITI & production APIs.',
  'C · C++ · Java · Python':
    'Core programming languages powering competitive DSA practice, academic CS projects, and backend ML scripts.',
  'AI-Powered Web & App Builds':
    'Turning raw AI capabilities into practical user-facing products like RakshaNet AI and AI Chatbot.',
  'Machine Learning (Python)':
    'Risk modeling, predictive data pipelines, and Simplilearn-certified ML foundations in Python.',
  'NumPy · Pandas · Scikit-Learn':
    'Cleaning datasets, running exploratory analysis, and training structured predictive workflows.',
  'Vibe Coding & Rapid Prototypes':
    'Iterating ideas directly into live interactive software in the browser without slowing down for static handoffs.',
  'Zustand · JWT · Razorpay':
    'Scalable frontend state stores, secure JWT user authentication, and live Razorpay payment integration.',
  'DSA & LeetCode Problem Solving':
    'Sharpening algorithmic thinking and time/space complexity discipline continuously on LeetCode.',
  'Clean Architecture & Riverpod':
    'Keeping growing apps like KAMPUS modular, testable, and easy to scale feature by feature.',
  'SEO Aware & Fast Performance':
    'Structured metadata, lean assets, and responsive performance optimizations out of the box.',
  'Git · GitHub · Vercel':
    'Version-controlled workflows, clean commit history, and reliable production deployments.',
};

const PROMPT_STAGES = [
  { label: 'Intent', detail: 'Define core user problem, hierarchy, and constraints.' },
  { label: 'Structure', detail: 'Lay out 12-column grid, type scale, and key actions.' },
  { label: 'Polish', detail: 'Apply editorial ink, warm paper tokens, and contrast checks.' },
  { label: 'Shipped UI', detail: 'Interactive component verified across desktop & mobile.' },
];

export const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({
  capabilities,
}) => {
  const [filterKey, setFilterKey] = useState<'all' | DisciplineKey>('all');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineKey>('design');
  const [selectedItem, setSelectedItem] = useState<string>(
    capabilities.design[0] || 'UI/UX Architecture',
  );

  // Interactive sandbox states inside the right-hand Studio Workbench
  const [gridCols, setGridCols] = useState<4 | 8 | 12>(12);
  const [motionPreset, setMotionPreset] = useState<'snappy' | 'editorial' | 'spring'>('snappy');
  const [motionPulseCount, setMotionPulseCount] = useState(0);
  const [promptStageIdx, setPromptStageIdx] = useState(2);
  const [craftMode, setCraftMode] = useState<'draft' | 'refined'>('refined');

  const visibleDisciplines = useMemo(() => {
    if (filterKey === 'all') return DISCIPLINES;
    return DISCIPLINES.filter((d) => d.key === filterKey);
  }, [filterKey]);

  const currentDisciplineMeta =
    DISCIPLINES.find((d) => d.key === activeDiscipline) || DISCIPLINES[0];

  const handleSelectFilter = (next: 'all' | DisciplineKey) => {
    setFilterKey(next);
    if (next !== 'all') {
      setActiveDiscipline(next);
      const list = capabilities[next];
      if (list.length > 0) {
        setSelectedItem(list[0]);
      }
    }
  };

  const handleSelectCapability = (discipline: DisciplineKey, item: string) => {
    setActiveDiscipline(discipline);
    setSelectedItem(item);
  };

  const selectedDescription =
    CAPABILITY_NOTES[selectedItem] || currentDisciplineMeta.summary;

  const motionTransition =
    motionPreset === 'snappy'
      ? { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }
      : motionPreset === 'editorial'
        ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }
        : { type: 'spring' as const, stiffness: 340, damping: 20 };

  return (
    <section
      id="capabilities"
      className="bg-[#F4F1EA] text-[#141414] pb-18 sm:pb-24 pt-6 px-4 sm:px-8 paper-grain"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="04"
            kicker="Capabilities"
            title="Tools &"
            accentWord="Craft"
            subtitle="Select any discipline or skill below to inspect the craft & interactive studio workflow"
            theme="paper"
          />
        </Reveal>

        {/* Interactive Discipline Filter Controls */}
        <Reveal delay={0.05}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#141414]/15 pb-4">
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#E8E3D8] border border-[#141414]/15"
              role="tablist"
              aria-label="Filter capabilities by discipline"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filterKey === 'all'}
                onClick={() => handleSelectFilter('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filterKey === 'all'
                    ? 'bg-[#141414] text-[#F4F1EA]'
                    : 'text-[#141414]/75 hover:text-[#141414]'
                }`}
              >
                All Disciplines
              </button>
              {DISCIPLINES.map((disc) => (
                <button
                  key={disc.key}
                  type="button"
                  role="tab"
                  aria-selected={filterKey === disc.key}
                  onClick={() => handleSelectFilter(disc.key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    filterKey === disc.key
                      ? 'bg-[#FF3B00] text-[#F4F1EA]'
                      : 'text-[#141414]/75 hover:text-[#141414]'
                  }`}
                >
                  {disc.index}. {disc.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#5C5952]">
              <span>Active:</span>
              <span className="font-semibold text-[#141414]">{selectedItem}</span>
            </div>
          </div>
        </Reveal>

        {/* 2-Column Studio Workbench Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN: Architectural Capability Drafting Sheet */}
          <div className="lg:col-span-7 space-y-6">
            {visibleDisciplines.map((disc, rowIdx) => {
              const items = capabilities[disc.key];
              const isRowActive = activeDiscipline === disc.key;

              return (
                <Reveal key={disc.key} delay={0.05 * rowIdx}>
                  <div
                    className={`pb-6 border-b border-[#141414]/15 transition-opacity ${
                      filterKey === 'all' && !isRowActive ? 'opacity-90 hover:opacity-100' : 'opacity-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDiscipline(disc.key);
                          if (items.length > 0 && !items.includes(selectedItem)) {
                            setSelectedItem(items[0]);
                          }
                        }}
                        className="inline-flex items-baseline gap-3 text-left group cursor-pointer"
                      >
                        <span
                          className={`font-mono-tech text-2xl sm:text-3xl font-extrabold tabular-nums transition-colors ${
                            isRowActive ? 'text-[#FF3B00]' : 'text-[#141414]/40 group-hover:text-[#FF3B00]'
                          }`}
                        >
                          {disc.index}
                        </span>
                        <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]">
                          {disc.label}
                        </span>
                      </button>

                      <span className="text-xs font-mono-tech text-[#5C5952] tabular-nums">
                        {items.length} capabilities
                      </span>
                    </div>

                    <p className="text-sm text-[#5C5952] leading-relaxed mb-4 max-w-2xl">
                      {disc.summary}
                    </p>

                    {/* Clean Clickable Capability Matrix Items */}
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => {
                        const isSelected = selectedItem === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handleSelectCapability(disc.key, item)}
                            aria-pressed={isSelected}
                            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                              isSelected
                                ? 'bg-[#141414] text-[#F4F1EA] border-[#141414] shadow-[3px_3px_0px_#FF3B00]'
                                : 'bg-[#FAF8F3] text-[#141414] border-[#141414]/20 hover:border-[#FF3B00] hover:text-[#FF3B00]'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Live Studio Spec & Interactive Craft Workbench */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Reveal delay={0.12}>
              <div className="rounded-2xl bg-[#141414] text-[#F4F1EA] border-2 border-[#141414] shadow-[8px_8px_0px_#FF3B00] p-6 sm:p-7">
                {/* Workbench Header */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/12">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#F4F1EA]/65 mb-1">
                      <span className="font-mono-tech text-[#FF3B00] font-bold">
                        {currentDisciplineMeta.index}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentDisciplineMeta.label}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F1EA]">
                      {selectedItem}
                    </h3>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#FF3B00] shrink-0 mt-1" />
                </div>

                {/* Selected Capability Brief */}
                <p className="mt-4 text-sm text-[#F4F1EA]/85 leading-relaxed">
                  {selectedDescription}
                </p>

                {/* Unboxed Spec Metadata */}
                <div className="mt-4 pt-3.5 border-t border-white/10 space-y-1.5 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[#F4F1EA]/55">Output</span>
                    <span className="font-semibold text-[#F4F1EA] text-right">
                      {currentDisciplineMeta.deliverable}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[#F4F1EA]/55">Primary Tools</span>
                    <span className="font-mono-tech text-[#FACC15] text-right">
                      {currentDisciplineMeta.stackLabel}
                    </span>
                  </div>
                </div>

                {/* Interactive Live Craft Sandbox (adapts per selected discipline) */}
                <div className="mt-6 rounded-xl bg-[#1C1D22] border border-white/12 p-4">
                  {/* Sandbox 01: Design Grid Density Preview */}
                  {activeDiscipline === 'design' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
                          <Layers className="w-3.5 h-3.5 text-[#FF3B00]" />
                          <span>Layout Grid Test</span>
                        </span>
                        <div className="flex items-center gap-1 bg-[#141414] p-0.5 rounded-lg border border-white/10">
                          {([4, 8, 12] as const).map((cols) => (
                            <button
                              key={cols}
                              type="button"
                              onClick={() => setGridCols(cols)}
                              className={`px-2 py-1 rounded text-[11px] font-mono-tech transition-colors cursor-pointer ${
                                gridCols === cols
                                  ? 'bg-[#FF3B00] text-[#F4F1EA]'
                                  : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                              }`}
                            >
                              {cols}c
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="relative h-28 rounded-lg bg-[#F4F1EA] p-2.5 overflow-hidden">
                        {/* Column Overlay */}
                        <div
                          className="absolute inset-2.5 grid gap-1 pointer-events-none"
                          style={{
                            gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                          }}
                        >
                          {Array.from({ length: gridCols }).map((_, i) => (
                            <div key={i} className="bg-[#FF3B00]/12 h-full rounded-[2px]" />
                          ))}
                        </div>

                        {/* Sample Interface Blocks aligned to grid */}
                        <div className="relative z-10 h-full flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <span className="h-2.5 w-16 rounded-sm bg-[#141414]" />
                            <span className="h-2.5 w-8 rounded-sm bg-[#FF3B00]" />
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="col-span-2 h-11 rounded bg-[#141414]/90 p-1.5 flex flex-col justify-end">
                              <span className="h-1.5 w-12 bg-[#FACC15] rounded-sm" />
                            </div>
                            <div className="h-11 rounded bg-[#E8E3D8] border border-[#141414]/20" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sandbox 02: Development Motion Curve Tester */}
                  {activeDiscipline === 'development' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF3B00]" />
                          <span>Motion Curve Lab</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setMotionPulseCount((c) => c + 1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF3B00] text-[#F4F1EA] text-[11px] font-semibold hover:bg-[#D93200] transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Replay</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 mb-3">
                        {(['snappy', 'editorial', 'spring'] as const).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              setMotionPreset(preset);
                              setMotionPulseCount((c) => c + 1);
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                              motionPreset === preset
                                ? 'bg-[#F4F1EA] text-[#141414]'
                                : 'bg-[#141414] text-[#F4F1EA]/70 hover:text-[#F4F1EA]'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>

                      <div className="h-20 rounded-lg bg-[#141414] border border-white/10 px-3 flex items-center overflow-hidden">
                        <motion.div
                          key={`${motionPreset}-${motionPulseCount}`}
                          initial={{ x: 0, scale: 0.92 }}
                          animate={{ x: [0, 170, 86], scale: 1 }}
                          transition={motionTransition}
                          className="w-12 h-12 rounded-lg bg-[#FF3B00] border border-[#F4F1EA] flex items-center justify-center font-mono-tech text-xs font-bold text-[#F4F1EA] shadow-md"
                        >
                          UI
                        </motion.div>
                      </div>
                    </div>
                  )}

                  {/* Sandbox 03: AI & Vibe Coding Pipeline Stepper */}
                  {activeDiscipline === 'aiWorkflows' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
                          <Sparkles className="w-3.5 h-3.5 text-[#FF3B00]" />
                          <span>Vibe Coding Loop</span>
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#FACC15] tabular-nums">
                          Step 0{promptStageIdx + 1} / 04
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1 mb-3">
                        {PROMPT_STAGES.map((stage, idx) => (
                          <button
                            key={stage.label}
                            type="button"
                            onClick={() => setPromptStageIdx(idx)}
                            className={`py-1.5 px-1 rounded text-[11px] font-semibold text-center transition-colors cursor-pointer truncate ${
                              idx === promptStageIdx
                                ? 'bg-[#FF3B00] text-[#F4F1EA]'
                                : 'bg-[#141414] text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                            }`}
                          >
                            {stage.label}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-lg bg-[#141414] border border-white/10 p-3 min-h-[66px] flex items-center">
                        <p className="text-xs text-[#F4F1EA]/85 leading-relaxed">
                          {PROMPT_STAGES[promptStageIdx].detail}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Sandbox 04: Craft Compare Toggle (Draft vs Refined) */}
                  {activeDiscipline === 'craft' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold text-[#F4F1EA]">
                          Tactile Detail Inspection
                        </span>
                        <div className="flex items-center gap-1 bg-[#141414] p-0.5 rounded-lg border border-white/10">
                          <button
                            type="button"
                            onClick={() => setCraftMode('draft')}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              craftMode === 'draft'
                                ? 'bg-[#F4F1EA] text-[#141414]'
                                : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                            }`}
                          >
                            Raw
                          </button>
                          <button
                            type="button"
                            onClick={() => setCraftMode('refined')}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                              craftMode === 'refined'
                                ? 'bg-[#FF3B00] text-[#F4F1EA]'
                                : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                            }`}
                          >
                            Crafted
                          </button>
                        </div>
                      </div>

                      <div
                        className={`rounded-lg p-3.5 transition-all ${
                          craftMode === 'refined'
                            ? 'bg-[#F4F1EA] text-[#141414] border-2 border-[#FF3B00] shadow-[4px_4px_0px_#FACC15]'
                            : 'bg-[#26272D] text-[#F4F1EA]/70 border border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs ${
                              craftMode === 'refined' ? 'font-extrabold tracking-tight' : 'font-normal'
                            }`}
                          >
                            Checkout Action Card
                          </span>
                          <span
                            className={`text-[11px] font-mono-tech ${
                              craftMode === 'refined' ? 'text-[#FF3B00] font-bold' : 'text-white/40'
                            }`}
                          >
                            {craftMode === 'refined' ? '8pt Rhythm' : 'Unstyled'}
                          </span>
                        </div>
                        <p className="text-xs opacity-80 leading-snug">
                          {craftMode === 'refined'
                            ? 'Balanced type contrast, deliberate shadow offset, and clear focal action.'
                            : 'Flat contrast, generic spacing, and weak visual separation.'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
