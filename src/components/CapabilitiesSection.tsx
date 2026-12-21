import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CapabilityGroup } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';
import { CapabilityPreview } from './capabilities/CapabilityPreview';
import {
  CAPABILITY_SPECS,
  CapabilitySpec,
  DISCIPLINES,
  DisciplineKey,
} from './capabilities/capabilitySpecs';

interface CapabilitiesSectionProps {
  capabilities: CapabilityGroup;
}

export const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({
  capabilities,
}) => {
  const [filterKey, setFilterKey] = useState<'all' | DisciplineKey>('all');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineKey>('design');
  const [selectedItem, setSelectedItem] = useState<string>(
    capabilities.design[0] || 'Portfolio Websites',
  );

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

  const currentSpec: CapabilitySpec = CAPABILITY_SPECS[selectedItem] || {
    description: currentDisciplineMeta.summary,
    deliverable: currentDisciplineMeta.deliverable,
    tools: currentDisciplineMeta.stackLabel,
    highlights: [
      'Clean responsive layouts tuned across mobile and desktop',
      'Modular, maintainable code built for real users',
      'Verified production builds ready to ship live',
    ],
    proof: {
      title: 'Featured Projects',
      label: 'krishna-portfolio-one-tau.vercel.app',
      url: 'https://krishna-portfolio-one-tau.vercel.app/',
    },
    previewKind: 'layout',
    previewTitle: 'Responsive Layout Preview',
    layoutBlueprint: {
      heading: selectedItem,
      subline: currentDisciplineMeta.deliverable,
      navLabels: ['Overview', 'Build', 'Ship'],
      primaryCta: 'Explore',
      cards: ['Design', 'Code', 'Live'],
    },
  };

  const isExternalProof = currentSpec.proof.url.startsWith('http');
  const isGithub = currentSpec.proof.url.includes('github.com');
  const isLeetCode = currentSpec.proof.url.includes('leetcode.com');

  return (
    <section
      id="capabilities"
      className="bg-[#F4F1EA] text-[#141414] pb-18 sm:pb-24 pt-6 px-4 sm:px-8 paper-grain scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="04"
            kicker="Capabilities"
            title="Tools &"
            accentWord="Craft"
            subtitle="Pick any discipline or skill on the left — the entire spec card, preview & live proof update automatically"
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
              <span>Inspecting</span>
              <span aria-hidden="true">·</span>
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
                <Reveal key={disc.key} delay={0.04 * rowIdx}>
                  <div
                    className={`pb-6 border-b border-[#141414]/15 transition-opacity ${
                      filterKey === 'all' && !isRowActive
                        ? 'opacity-88 hover:opacity-100'
                        : 'opacity-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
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
                            isRowActive
                              ? 'text-[#FF3B00]'
                              : 'text-[#141414]/40 group-hover:text-[#FF3B00]'
                          }`}
                        >
                          {disc.index}
                        </span>
                        <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#141414]">
                          {disc.label}
                        </span>
                      </button>

                      <span className="text-xs font-mono-tech text-[#5C5952] tabular-nums">
                        {items.length} skills
                      </span>
                    </div>

                    <p className="text-sm text-[#5C5952] leading-relaxed mb-4 max-w-2xl">
                      {disc.summary}
                    </p>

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

          {/* RIGHT COLUMN: Dynamic Studio Spec Card (updates completely on selection) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Reveal delay={0.1}>
              <div className="rounded-2xl bg-[#141414] text-[#F4F1EA] border-2 border-[#141414] shadow-[7px_7px_0px_#FF3B00] p-6 sm:p-7 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeDiscipline}-${selectedItem}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {/* Header with working proof link */}
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/12">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#F4F1EA]/75 mb-1">
                          <span className="font-mono-tech text-[#FF3B00] font-bold tabular-nums">
                            {currentDisciplineMeta.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{currentDisciplineMeta.label}</span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#F4F1EA] text-balance">
                          {selectedItem}
                        </h3>
                      </div>

                      {isExternalProof && (
                        <a
                          href={currentSpec.proof.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${currentSpec.proof.title}`}
                          title={`Open ${currentSpec.proof.title}`}
                          className="p-2 rounded-lg bg-[#1F2026] text-[#FF3B00] hover:bg-[#FF3B00] hover:text-[#F4F1EA] transition-colors shrink-0 border border-white/10"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {/* Tailored Brief */}
                    <p className="mt-4 text-sm text-[#F4F1EA]/85 leading-relaxed">
                      {currentSpec.description}
                    </p>

                    {/* Tailored Deliverables */}
                    <ul className="mt-4 space-y-2">
                      {currentSpec.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#F4F1EA]/80 leading-snug"
                        >
                          <Check className="w-3.5 h-3.5 text-[#FF3B00] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Unboxed Spec Metadata (unique per capability) */}
                    <div className="mt-4 pt-3.5 border-t border-white/10 space-y-2 text-xs">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[#F4F1EA]/65 shrink-0">Output</span>
                        <span className="font-semibold text-[#F4F1EA] text-right">
                          {currentSpec.deliverable}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[#F4F1EA]/65 shrink-0">Tools</span>
                        <span className="font-mono-tech text-[#FACC15] text-right">
                          {currentSpec.tools}
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Interactive Workbench (adapts to selected capability) */}
                    <div className="mt-5 rounded-xl bg-[#1C1D22] border border-white/12 p-4">
                      <CapabilityPreview itemKey={selectedItem} spec={currentSpec} />
                    </div>

                    {/* Connected Real Project Proof */}
                    {isExternalProof && (
                      <div className="mt-4 pt-4 border-t border-white/12 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-mono-tech text-[#F4F1EA]/65">
                            Live proof
                          </div>
                          <div className="text-xs font-bold text-[#F4F1EA] truncate">
                            {currentSpec.proof.title}
                          </div>
                        </div>
                        <a
                          href={currentSpec.proof.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] text-[#F4F1EA] hover:bg-[#D93200] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>
                            {isGithub ? 'Open GitHub' : isLeetCode ? 'Open LeetCode' : 'View Live'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
