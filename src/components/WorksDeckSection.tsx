import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  LayoutGrid,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import imgChatbot from '../assets/images/ai_chatbot_cover.png';
import imgCollegeFinder from '../assets/images/college_finder_cover.jpg';
import imgShortify from '../assets/images/project_shortify_studio_1797148595887.jpg';
import imgRakshaNet from '../assets/images/raksanet_cover.png';
import { ProjectItem } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface WorksDeckSectionProps {
  projects: ProjectItem[];
}

const FILTERS = ['All', 'App & Mobile', 'Websites', 'AI & Web Apps'] as const;

const PROJECT_IMAGES: Record<string, string> = {
  p1: '/assets/aistudio/image_b7ac451d.png',
  p2: '/assets/aistudio/image_4f723295.png',
  p3: '/assets/aistudio/image_71a9e645.png',
  p4: '/assets/aistudio/image_4bb717ac.png',
  p5: imgRakshaNet,
  p6: imgCollegeFinder,
  p7: imgChatbot,
  p8: imgShortify,
  p9: '/assets/aistudio/image_74f2e4bb.png',
};

const ProjectFallbackArtwork: React.FC<{ title: string; accent: string; index: number }> = ({
  title,
  accent,
  index,
}) => (
  <div
    className="w-full h-full flex flex-col justify-between p-5 bg-[#E8E3D8] text-[#141414]"
    style={{
      backgroundImage: 'radial-gradient(rgba(20,20,20,0.09) 1px, transparent 1px)',
      backgroundSize: '14px 14px',
    }}
  >
    <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#5C5952]">
      <span>CASE 0{index + 1}</span>
      <span>PREVIEW</span>
    </div>
    <div
      className="rounded-lg p-4 border-2 border-[#141414] text-[#F4F1EA]"
      style={{ backgroundColor: accent || '#141414' }}
    >
      <div className="text-base font-extrabold tracking-tight truncate">{title}</div>
    </div>
  </div>
);

const ProjectVisualMedia: React.FC<{
  project: ProjectItem;
  index: number;
  className?: string;
  showHint?: boolean;
  containInFrame?: boolean;
}> = ({
  project,
  index,
  className = 'aspect-[16/9]',
  showHint = false,
  containInFrame = false,
}) => {
  const [failed, setFailed] = useState(false);
  const src = project.imageUrl?.trim() || PROJECT_IMAGES[project.id];
  useEffect(() => {
    setFailed(false);
  }, [src]);
  const isCenterCrop =
    project.id === 'p1' ||
    project.id === 'p2' ||
    project.id === 'p3' ||
    project.id === 'p4' ||
    project.id === 'p8' ||
    project.id === 'p9';

  return (
    <div
      className={`relative w-full ${className} overflow-hidden ${
        containInFrame ? 'bg-[#0B1222]' : 'bg-[#E8E3D8]'
      } border-b border-[#141414]/15 group/media`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={`${project.title} — ${project.role}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full ${
            containInFrame
              ? 'object-contain'
              : `object-cover ${isCenterCrop ? 'object-center' : 'object-top'}`
          } transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/media:scale-[1.03]`}
        />
      ) : (
        <ProjectFallbackArtwork
          title={project.title}
          accent={project.accentBg || '#141414'}
          index={index}
        />
      )}

      {/* Subtle Bottom Scrim for High-Contrast Inspection Cue */}
      {showHint && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141414]/75 via-[#141414]/25 to-transparent flex items-end justify-between px-4 pb-2.5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-200">
          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F4F1EA]">
            Open Case Study
          </span>
          <ArrowUpRight className="w-4 h-4 text-[#FF3B00]" />
        </div>
      )}
    </div>
  );
};

export const WorksDeckSection: React.FC<WorksDeckSectionProps> = ({ projects }) => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [viewMode, setViewMode] = useState<'deck' | 'grid'>('deck');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = useMemo(() => {
    if (filter === 'All') return projects;
    const filtered = projects.filter((p) => p.category === filter);
    return filtered.length > 0 ? filtered : projects;
  }, [projects, filter]);

  useEffect(() => {
    setActiveIdx(0);
  }, [filter]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      } else if (e.key === 'ArrowRight') {
        const curIdx = visibleProjects.findIndex((p) => p.id === selectedProject.id);
        if (curIdx >= 0) {
          setSelectedProject(visibleProjects[(curIdx + 1) % visibleProjects.length]);
        }
      } else if (e.key === 'ArrowLeft') {
        const curIdx = visibleProjects.findIndex((p) => p.id === selectedProject.id);
        if (curIdx >= 0) {
          setSelectedProject(
            visibleProjects[(curIdx - 1 + visibleProjects.length) % visibleProjects.length],
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedProject, visibleProjects]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (
      prefersReduced ||
      isPaused ||
      selectedProject ||
      viewMode !== 'deck' ||
      visibleProjects.length <= 1
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % visibleProjects.length);
    }, 5400);
    return () => window.clearInterval(timer);
  }, [isPaused, selectedProject, viewMode, visibleProjects.length]);

  const handleStep = (delta: number) => {
    if (!visibleProjects.length) return;
    setActiveIdx((prev) => (prev + delta + visibleProjects.length) % visibleProjects.length);
  };

  const handleDeckKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (viewMode !== 'deck' || selectedProject) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    }
  };

  const getOffset = (idx: number) => {
    const total = visibleProjects.length;
    if (total <= 1) return 0;
    let diff = (idx - activeIdx + total) % total;
    if (diff > total / 2) diff -= total;
    return diff;
  };

  const getDeckTransform = (offset: number) => {
    if (offset === 0) {
      return {
        transform: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)',
        zIndex: 40,
        opacity: 1,
      };
    }
    if (Math.abs(offset) === 1) {
      return {
        transform: `translate3d(${offset * 230}px, 18px, 0px) rotate(${offset * 6}deg) scale(0.86)`,
        zIndex: 25,
        opacity: 0.92,
      };
    }
    if (Math.abs(offset) === 2) {
      return {
        transform: `translate3d(${offset * 205}px, 42px, 0px) rotate(${offset * 8}deg) scale(0.72)`,
        zIndex: 10,
        opacity: 0.52,
      };
    }
    return {
      transform: `translate3d(${offset * 185}px, 64px, 0px) scale(0.6)`,
      zIndex: 1,
      opacity: 0,
    };
  };

  const activeProject = visibleProjects[activeIdx] || visibleProjects[0];
  const modalIdx = selectedProject
    ? visibleProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  return (
    <section
      id="works"
      className="bg-[#F4F1EA] text-[#141414] py-14 sm:py-20 px-4 sm:px-8 paper-grain overflow-hidden scroll-mt-14"
    >
      <div
        className="max-w-6xl mx-auto outline-none"
        tabIndex={0}
        onKeyDown={handleDeckKeyDown}
        aria-label="Featured projects showcase"
      >
        <Reveal>
          <SectionHeader
            index="03"
            kicker="Selected Work"
            title="Featured"
            accentWord="Projects"
            subtitle="Flip through the fanned deck or switch to editorial grid view"
            theme="paper"
          />
        </Reveal>

        {/* Interactive Discipline Filter + View Mode Controls */}
        <Reveal delay={0.05} y={14}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-9">
            <div
              role="tablist"
              aria-label="Filter projects by discipline"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E8E3D8] border border-[#141414]/15"
            >
              {FILTERS.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item)}
                    className={`relative px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active ? 'text-[#F4F1EA]' : 'text-[#5C5952] hover:text-[#141414]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="works-filter-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#141414]"
                      />
                    )}
                    <span className="relative z-10">{item}</span>
                  </button>
                );
              })}
            </div>

            {/* Deck vs Grid View Switcher */}
            <div
              role="tablist"
              aria-label="Project layout view"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E8E3D8] border border-[#141414]/15"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'deck'}
                onClick={() => setViewMode('deck')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'deck'
                    ? 'bg-[#FF3B00] text-[#F4F1EA]'
                    : 'text-[#5C5952] hover:text-[#141414]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Deck</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'grid'
                    ? 'bg-[#FF3B00] text-[#F4F1EA]'
                    : 'text-[#5C5952] hover:text-[#141414]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </Reveal>

        {viewMode === 'deck' ? (
          <>
            {/* 3D Fanned Card-Deck Carousel */}
            <Reveal delay={0.1} className="relative z-10">
              <div
                className="relative h-[520px] sm:h-[575px] md:h-[620px] flex items-center justify-center perspective-1200"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                {visibleProjects.map((project, idx) => {
                  const offset = getOffset(idx);
                  const isCenter = offset === 0;
                  const style = getDeckTransform(offset);

                  return (
                    <div
                      key={project.id}
                      style={style}
                      onClick={() => {
                        if (isCenter) setSelectedProject(project);
                        else setActiveIdx(idx);
                      }}
                      className={`absolute w-[312px] sm:w-[465px] md:w-[520px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer select-none ${
                        isCenter ? 'hover:-translate-y-1.5 group/card' : ''
                      }`}
                    >
                      <div
                        className={`rounded-2xl overflow-hidden border-2 border-[#141414] bg-[#FCFBF8] transition-shadow duration-300 ${
                          isCenter
                            ? 'shadow-[8px_8px_0px_#141414] hover:shadow-[10px_10px_0px_#FF3B00]'
                            : 'shadow-[4px_4px_0px_rgba(20,20,20,0.22)]'
                        }`}
                      >
                        {/* Studio Window Top Bar */}
                        <div className="flex items-center justify-between px-4 py-2 bg-[#E8E3D8] border-b border-[#141414]/15">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FF3B00]" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#141414]/25" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#141414]/25" />
                          </div>
                          <span className="font-mono-tech text-[11px] text-[#5C5952] truncate max-w-[190px]">
                            {project.previewDomain ||
                              `${project.title.toLowerCase().replace(/\s+/g, '')}.app`}
                          </span>
                          <span className="font-mono-tech text-[11px] font-bold text-[#141414] tabular-nums">
                            {project.year}
                          </span>
                        </div>

                        <ProjectVisualMedia project={project} index={idx} showHint={isCenter} />

                        <div className="p-4 sm:p-5 bg-[#FCFBF8]">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="font-mono-tech text-[11px] text-[#FF3B00] font-semibold truncate">
                                {String(idx + 1).padStart(2, '0')} · {project.role}
                              </p>
                              <h3 className="text-lg sm:text-2xl font-extrabold tracking-tight text-[#141414] mt-0.5 text-balance line-clamp-2">
                                {project.title}
                              </h3>
                            </div>
                            <span className="p-2 rounded-lg bg-[#141414] text-[#F4F1EA] group-hover/card:bg-[#FF3B00] transition-colors shrink-0">
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-[#5C5952] leading-relaxed mt-2 line-clamp-2">
                            {project.summary}
                          </p>

                          <div className="mt-3 pt-3 border-t border-[#141414]/12 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                            <span className="font-semibold text-[#141414] truncate max-w-full">
                              {project.impact}
                            </span>
                            <span className="font-mono-tech text-[11px] text-[#5C5952] shrink-0">
                              {project.stack.slice(0, 3).join(' · ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* Deck Controls */}
            <div className="relative z-30 mt-6 flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto px-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous project"
                  className="p-2.5 rounded-lg border border-[#141414]/25 bg-white hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume deck autoplay' : 'Pause deck autoplay'}
                  className="p-2.5 rounded-lg border border-[#141414]/25 bg-white hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next project"
                  className="p-2.5 rounded-lg border border-[#141414]/25 bg-white hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                {visibleProjects.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Show ${p.title}`}
                    onClick={() => setActiveIdx(idx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === activeIdx
                        ? 'w-7 bg-[#FF3B00]'
                        : 'w-2.5 bg-[#141414]/25 hover:bg-[#141414]/50'
                    }`}
                  />
                ))}
              </div>

              {activeProject && (
                <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                  {activeProject.link.startsWith('http') && (
                    <a
                      href={activeProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF3B00] text-[#F4F1EA] hover:bg-[#D93200] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>
                        {activeProject.link.includes('github.com') ? 'Open GitHub' : 'Open Live'}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(activeProject)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Bento Editorial Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleProjects.map((project, idx) => {
              const isLead = idx === 0 && visibleProjects.length > 2;
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.04 }}
                  onClick={() => setSelectedProject(project)}
                  className={`group/card rounded-2xl overflow-hidden border-2 border-[#141414] bg-[#FCFBF8] shadow-[6px_6px_0px_#141414] hover:shadow-[8px_8px_0px_#FF3B00] transition-all cursor-pointer ${
                    isLead ? 'md:col-span-2 grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'
                  }`}
                >
                  <div className={isLead ? 'lg:col-span-7' : ''}>
                    <ProjectVisualMedia
                      project={project}
                      index={idx}
                      className={isLead ? 'aspect-[16/9] lg:h-full' : 'aspect-[16/9]'}
                      showHint
                    />
                  </div>

                  <div
                    className={`p-6 flex flex-col justify-between ${
                      isLead ? 'lg:col-span-5 lg:border-l border-[#141414]/15' : 'flex-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tech text-[#5C5952] mb-2">
                        <span className="text-[#FF3B00] font-semibold">
                          {String(idx + 1).padStart(2, '0')} · {project.role}
                        </span>
                        <span className="tabular-nums">{project.year}</span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#141414] mb-2.5 text-balance">
                        {project.title}
                      </h3>

                      <p className="text-sm text-[#5C5952] leading-relaxed mb-4">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#141414]/12 space-y-2.5">
                      <div className="text-xs font-semibold text-[#141414]">
                        {project.impact}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] text-[#5C5952] truncate">
                          {project.stack.slice(0, 3).join(' · ')}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          {project.link.startsWith('http') && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#141414] hover:text-[#FF3B00] transition-colors whitespace-nowrap"
                            >
                              <span>{project.link.includes('github.com') ? 'GitHub' : 'Live'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF3B00] group-hover/card:translate-x-0.5 transition-transform whitespace-nowrap">
                            <span>Case Study</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Animated Case Study Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#141414]/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#F4F1EA] text-[#141414] rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Showcase Visual Header inside Case Study Modal */}
              <div className="relative">
                <ProjectVisualMedia
                  project={selectedProject}
                  index={Math.max(0, modalIdx)}
                  className="aspect-[16/9.5]"
                  containInFrame={
                    selectedProject.id === 'p1' ||
                    selectedProject.id === 'p2' ||
                    selectedProject.id === 'p3' ||
                    selectedProject.id === 'p4' ||
                    selectedProject.id === 'p9'
                  }
                />
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close case study"
                  className="absolute top-3.5 right-3.5 p-2 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] transition-colors cursor-pointer shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5 pb-4 border-b border-[#141414]/15">
                  <div>
                    <p className="text-xs font-mono-tech text-[#FF3B00] font-semibold">
                      {selectedProject.year} · {selectedProject.role} · {selectedProject.category}
                    </p>
                    <h4 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-balance">
                      {selectedProject.title}
                    </h4>
                  </div>

                  {visibleProjects.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const prev =
                            (modalIdx - 1 + visibleProjects.length) % visibleProjects.length;
                          setSelectedProject(visibleProjects[prev]);
                        }}
                        aria-label="Previous case study"
                        className="p-2 rounded-lg border border-[#141414]/20 bg-white hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (modalIdx + 1) % visibleProjects.length;
                          setSelectedProject(visibleProjects[next]);
                        }}
                        aria-label="Next case study"
                        className="p-2 rounded-lg border border-[#141414]/20 bg-white hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-5">
                  <div>
                    <h5 className="text-xs font-mono-tech uppercase text-[#5C5952] mb-1">
                      01. Overview
                    </h5>
                    <p className="text-sm sm:text-base text-[#141414]/90 leading-relaxed">
                      {selectedProject.summary}
                    </p>
                  </div>

                  {selectedProject.problem && (
                    <div>
                      <h5 className="text-xs font-mono-tech uppercase text-[#5C5952] mb-1">
                        02. The Problem
                      </h5>
                      <p className="text-sm text-[#5C5952] leading-relaxed">
                        {selectedProject.problem}
                      </p>
                    </div>
                  )}

                  {selectedProject.decisions && selectedProject.decisions.length > 0 && (
                    <div>
                      <h5 className="text-xs font-mono-tech uppercase text-[#5C5952] mb-2">
                        03. Key Decisions
                      </h5>
                      <ul className="space-y-2">
                        {selectedProject.decisions.map((d) => (
                          <li
                            key={d}
                            className="flex items-start gap-2.5 text-sm text-[#141414]/85"
                          >
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#FF3B00] shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h5 className="text-xs font-mono-tech uppercase text-[#5C5952] mb-2.5">
                      04. Stack & Responsive Fit
                    </h5>
                    <div className="bg-white p-4 rounded-xl border border-[#141414]/15 space-y-3">
                      <div className="grid grid-cols-3 items-end gap-3">
                        {[
                          { label: 'Desktop', ratio: 'aspect-[16/10]' },
                          { label: 'Tablet', ratio: 'aspect-[4/5]' },
                          { label: 'Mobile', ratio: 'aspect-[9/15]' },
                        ].map((frame) => (
                          <div key={frame.label} className="flex flex-col items-center gap-1.5">
                            <div
                              className={`${frame.ratio} w-full rounded-md border border-[#141414]/20 bg-[#F4F1EA] p-2 flex flex-col gap-1.5`}
                            >
                              <div className="h-1.5 w-1/3 rounded-full bg-[#141414]/25" />
                              <div
                                className="flex-1 rounded-sm"
                                style={{
                                  backgroundColor: selectedProject.accentBg || '#FF3B00',
                                  opacity: 0.85,
                                }}
                              />
                            </div>
                            <span className="font-mono-tech text-[10px] uppercase text-[#5C5952]">
                              {frame.label}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-2 border-t border-[#141414]/10 text-xs font-mono-tech text-[#5C5952]">
                        {selectedProject.stack.join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#E8E3D8] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-mono-tech text-[#5C5952]">
                        Measured Outcome
                      </div>
                      <div className="text-sm font-bold text-[#141414]">
                        {selectedProject.impact}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {selectedProject.link.startsWith('http') && (
                        <a
                          href={selectedProject.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#141414] text-[#F4F1EA] rounded-lg hover:bg-[#141414]/85 transition-colors whitespace-nowrap"
                        >
                          <span>
                            {selectedProject.link.includes('github.com') ? 'GitHub Repo' : 'Visit Live'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <a
                        href="#contact"
                        onClick={() => setSelectedProject(null)}
                        className="px-4 py-2 text-xs font-semibold bg-[#FF3B00] text-[#F4F1EA] rounded-lg hover:bg-[#D93200] transition-colors whitespace-nowrap text-center"
                      >
                        Build Similar
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
