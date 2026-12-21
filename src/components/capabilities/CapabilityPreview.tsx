import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Layers,
  Monitor,
  Play,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CapabilitySpec } from './capabilitySpecs';

interface CapabilityPreviewProps {
  itemKey: string;
  spec: CapabilitySpec;
}

export const CapabilityPreview: React.FC<CapabilityPreviewProps> = ({ itemKey, spec }) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showGrid, setShowGrid] = useState(true);
  const [stageIdx, setStageIdx] = useState(0);
  const [patternIdx, setPatternIdx] = useState(0);
  const [motionPreset, setMotionPreset] = useState<'snappy' | 'editorial' | 'spring'>('snappy');
  const [pulseCount, setPulseCount] = useState(0);
  const [compareMode, setCompareMode] = useState<'before' | 'after'>('after');

  // Reset interactive sub-state when switching capabilities outside so the preview feels fresh & accurate
  useEffect(() => {
    setStageIdx(0);
    setPatternIdx(0);
    setCompareMode('after');
    setViewport('desktop');
  }, [itemKey]);

  const motionTransition =
    motionPreset === 'snappy'
      ? { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const }
      : motionPreset === 'editorial'
        ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }
        : { type: 'spring' as const, stiffness: 340, damping: 20 };

  if (spec.previewKind === 'layout' && spec.layoutBlueprint) {
    const bp = spec.layoutBlueprint;
    const cols = viewport === 'desktop' ? 12 : viewport === 'tablet' ? 8 : 4;
    const frameWidth =
      viewport === 'desktop' ? 'w-full' : viewport === 'tablet' ? 'w-[78%] mx-auto' : 'w-[54%] mx-auto';

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
            <Layers className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>{spec.previewTitle}</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowGrid((g) => !g)}
              className={`px-2 py-1 rounded text-[11px] font-mono-tech transition-colors cursor-pointer ${
                showGrid
                  ? 'bg-[#FF3B00]/20 text-[#FACC15] border border-[#FF3B00]/40'
                  : 'bg-[#141414] text-[#F4F1EA]/65 border border-white/10 hover:text-[#F4F1EA]'
              }`}
            >
              {cols}c
            </button>
            <div className="flex items-center gap-0.5 bg-[#141414] p-0.5 rounded-lg border border-white/10">
              {(
                [
                  { id: 'desktop', icon: Monitor, label: 'Desktop preview' },
                  { id: 'tablet', icon: Tablet, label: 'Tablet preview' },
                  { id: 'mobile', icon: Smartphone, label: 'Mobile preview' },
                ] as const
              ).map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  onClick={() => setViewport(id)}
                  className={`p-1.5 rounded transition-colors cursor-pointer ${
                    viewport === id
                      ? 'bg-[#FF3B00] text-[#F4F1EA]'
                      : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-[#141414] border border-white/10 p-2.5">
          <div
            className={`relative ${frameWidth} rounded-md bg-[#F4F1EA] text-[#141414] p-3 overflow-hidden transition-all duration-300`}
          >
            {showGrid && (
              <div
                className="absolute inset-2.5 grid gap-1 pointer-events-none"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: cols }).map((_, i) => (
                  <div key={i} className="bg-[#FF3B00]/10 h-full rounded-[2px]" />
                ))}
              </div>
            )}

            <div className="relative z-10 space-y-2.5">
              {/* Mini Nav */}
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#141414]/12">
                <span className="h-2 w-10 rounded-sm bg-[#141414] shrink-0" />
                {viewport !== 'mobile' && (
                  <div className="flex items-center gap-2 text-[9px] font-mono-tech text-[#5C5952]">
                    {bp.navLabels.map((n) => (
                      <span key={n}>{n}</span>
                    ))}
                  </div>
                )}
                <span className="px-1.5 py-0.5 rounded-[3px] bg-[#FF3B00] text-[#F4F1EA] text-[9px] font-semibold whitespace-nowrap shrink-0">
                  {bp.primaryCta}
                </span>
              </div>

              {/* Mini Hero */}
              <div className="py-1">
                <div className="text-[11px] font-extrabold leading-tight tracking-tight truncate">
                  {bp.heading}
                </div>
                <div className="text-[9px] text-[#5C5952] truncate mt-0.5">{bp.subline}</div>
              </div>

              {/* Mini Sections */}
              <div
                className={`grid gap-1.5 ${
                  viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'
                }`}
              >
                {bp.cards.map((cardLabel, i) => (
                  <div
                    key={cardLabel}
                    className={`rounded px-2 py-1.5 text-[9px] font-mono-tech truncate ${
                      i === 0
                        ? 'bg-[#141414] text-[#F4F1EA]'
                        : 'bg-[#E8E3D8] text-[#141414] border border-[#141414]/15'
                    }`}
                  >
                    {cardLabel}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (spec.previewKind === 'motion') {
    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>{spec.previewTitle}</span>
          </span>
          <button
            type="button"
            onClick={() => setPulseCount((c) => c + 1)}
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
                setPulseCount((c) => c + 1);
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                motionPreset === preset
                  ? 'bg-[#F4F1EA] text-[#141414]'
                  : 'bg-[#141414] text-[#F4F1EA]/75 hover:text-[#F4F1EA] border border-white/10'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="h-20 rounded-lg bg-[#141414] border border-white/10 px-3 flex items-center justify-between overflow-hidden relative">
          <motion.div
            key={`${motionPreset}-${pulseCount}`}
            initial={{ x: 0, scale: 0.92 }}
            animate={{ x: [0, 150, 74], scale: 1 }}
            transition={motionTransition}
            className="w-11 h-11 rounded-lg bg-[#FF3B00] border border-[#F4F1EA] flex items-center justify-center font-mono-tech text-[11px] font-bold text-[#F4F1EA] shadow-md z-10"
          >
            TSX
          </motion.div>
          <span className="font-mono-tech text-[11px] text-[#F4F1EA]/60 z-0 pr-1">
            {motionPreset === 'snappy'
              ? '220ms ease-out'
              : motionPreset === 'editorial'
                ? '550ms cubic'
                : 'spring k=340'}
          </span>
        </div>
      </div>
    );
  }

  if (
    (spec.previewKind === 'app' || spec.previewKind === 'backend' || spec.previewKind === 'ai') &&
    spec.flowStages &&
    spec.flowStages.length > 0
  ) {
    const stages = spec.flowStages;
    const activeStage = stages[Math.min(stageIdx, stages.length - 1)];
    const HeaderIcon =
      spec.previewKind === 'app'
        ? Smartphone
        : spec.previewKind === 'backend'
          ? Database
          : Cpu;

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
            <HeaderIcon className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>{spec.previewTitle}</span>
          </span>
          <span className="font-mono-tech text-[11px] text-[#FACC15] tabular-nums">
            0{stageIdx + 1} / 0{stages.length}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 mb-3">
          {stages.map((stage, idx) => (
            <button
              key={stage.label}
              type="button"
              onClick={() => setStageIdx(idx)}
              className={`py-1.5 px-1 rounded text-[11px] font-semibold text-center transition-colors cursor-pointer truncate ${
                idx === stageIdx
                  ? 'bg-[#FF3B00] text-[#F4F1EA]'
                  : 'bg-[#141414] text-[#F4F1EA]/70 hover:text-[#F4F1EA] border border-white/10'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-[#141414] border border-white/10 p-3 space-y-2">
          <div className="text-xs font-bold text-[#F4F1EA]">{activeStage.title}</div>
          <p className="text-xs text-[#F4F1EA]/80 leading-relaxed">{activeStage.detail}</p>
          <div className="pt-2 border-t border-white/10 font-mono-tech text-[11px] text-[#FACC15] truncate">
            {activeStage.snippet}
          </div>
        </div>
      </div>
    );
  }

  if (spec.previewKind === 'code' && spec.codePatterns && spec.codePatterns.length > 0) {
    const patterns = spec.codePatterns;
    const active = patterns[Math.min(patternIdx, patterns.length - 1)];

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
            <Code2 className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>{spec.previewTitle}</span>
          </span>
          <span className="font-mono-tech text-[11px] text-[#FACC15] tabular-nums">
            {active.complexity}
          </span>
        </div>

        <div className="flex items-center gap-1.5 mb-3">
          {patterns.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setPatternIdx(idx)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                idx === patternIdx
                  ? 'bg-[#FF3B00] text-[#F4F1EA]'
                  : 'bg-[#141414] text-[#F4F1EA]/70 hover:text-[#F4F1EA] border border-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-[#141414] border border-white/10 p-3 space-y-2">
          <p className="text-xs text-[#F4F1EA]/80 leading-snug">{active.summary}</p>
          <pre className="pt-2 border-t border-white/10 font-mono-tech text-[11px] text-[#FACC15] leading-relaxed overflow-x-auto">
            <code>{active.snippet}</code>
          </pre>
        </div>
      </div>
    );
  }

  if (spec.previewKind === 'ship' && spec.shipCompare) {
    const cmp = spec.shipCompare;
    const isAfter = compareMode === 'after';

    return (
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F1EA]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>{spec.previewTitle}</span>
          </span>
          <div className="flex items-center gap-1 bg-[#141414] p-0.5 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setCompareMode('before')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                !isAfter
                  ? 'bg-[#F4F1EA] text-[#141414]'
                  : 'text-[#F4F1EA]/70 hover:text-[#F4F1EA]'
              }`}
            >
              Before
            </button>
            <button
              type="button"
              onClick={() => setCompareMode('after')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                isAfter
                  ? 'bg-[#FF3B00] text-[#F4F1EA]'
                  : 'text-[#F4F1EA]/70 hover:text-[#F4F1EA]'
              }`}
            >
              After
            </button>
          </div>
        </div>

        <div
          className={`rounded-lg p-3.5 transition-all ${
            isAfter
              ? 'bg-[#F4F1EA] text-[#141414] border border-[#FF3B00]'
              : 'bg-[#26272D] text-[#F4F1EA]/85 border border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-extrabold tracking-tight">
              {isAfter ? cmp.afterTitle : cmp.beforeTitle}
            </span>
            <span
              className={`text-[10px] font-mono-tech uppercase ${
                isAfter ? 'text-[#FF3B00] font-bold' : 'text-[#F4F1EA]/60'
              }`}
            >
              {isAfter ? 'Shipped' : 'Legacy'}
            </span>
          </div>
          <ul className="space-y-1.5">
            {(isAfter ? cmp.afterPoints : cmp.beforePoints).map((pt) => (
              <li key={pt} className="flex items-start gap-2 text-xs leading-snug">
                <span
                  className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                    isAfter ? 'bg-[#FF3B00]' : 'bg-[#F4F1EA]/45'
                  }`}
                />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return null;
};
