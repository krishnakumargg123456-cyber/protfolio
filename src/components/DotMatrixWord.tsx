import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { PersonaItem } from '../types/portfolio';
import { MascotIllustration } from './MascotIllustration';

interface DotMatrixWordProps {
  persona: PersonaItem;
  ownerName: string;
  avatarUrl?: string;
  activeIndex: number;
  totalPersonas: number;
  replayNonce: number;
  started: boolean;
  onTriggerStart: () => void;
}

interface Particle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  r: number;
}

const COMPASS_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

export const DotMatrixWord: React.FC<DotMatrixWordProps> = ({
  persona,
  ownerName,
  avatarUrl,
  activeIndex,
  totalPersonas,
  replayNonce,
  started,
  onTriggerStart,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [settled, setSettled] = useState(false);
  const prefersReduced = useReducedMotion();

  // Subtle magnetic pull for dot & smooth depth parallax for avatar portal
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 150, damping: 20 });
  const smoothY = useSpring(rawY, { stiffness: 150, damping: 20 });

  const lineTop = persona.displayLines[0];
  const lineBottom = persona.displayLines[1];
  const heroWatermarkWord = (
    persona.id === 'portfolio' ? 'PORTFOLIO' : persona.displayLines.join('')
  ).toUpperCase();

  // Mathematically balanced orbital text (repeated twice cleanly at 0% & 50%)
  const orbitSegment =
    persona.id === 'portfolio'
      ? 'PORTFOLIO  ·  KRISHNA GUPTA  ·  WEB & APP CREATOR  ·'
      : `${persona.label.toUpperCase()}  ·  KRISHNA GUPTA  ·  GLA UNIVERSITY  ·`;

  useEffect(() => {
    if (!started) {
      setSettled(false);
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setSettled(true);
      return;
    }

    setSettled(false);
    const canvas = canvasRef.current;
    if (!canvas) {
      setSettled(true);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setSettled(true);
      return;
    }

    const width = 900;
    const height = 340;
    canvas.width = width;
    canvas.height = height;

    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const offCtx = off.getContext('2d');
    if (!offCtx) {
      setSettled(true);
      return;
    }

    offCtx.clearRect(0, 0, width, height);
    offCtx.fillStyle = '#000';
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    offCtx.font = '800 124px "Bricolage Grotesque", sans-serif';
    offCtx.fillText(lineTop, width / 2, 108);
    offCtx.fillText(lineBottom, width / 2, 236);

    const imgData = offCtx.getImageData(0, 0, width, height).data;
    const particles: Particle[] = [];
    const gap = 12;

    for (let y = 0; y < height; y += gap) {
      for (let x = 0; x < width; x += gap) {
        const idx = (y * width + x) * 4;
        if (imgData[idx + 3] > 140) {
          const angle = Math.random() * Math.PI * 2;
          const burst = 6 + Math.random() * 24;
          particles.push({
            x: width / 2 + Math.cos(angle) * burst,
            y: height / 2 + Math.sin(angle) * burst,
            tx: x,
            ty: y,
            vx: 0,
            vy: 0,
            r: 2.8 + Math.random() * 1.8,
          });
        }
      }
    }

    let frame = 0;
    let rafId = 0;
    const dotColor = persona.inverted ? '#F4F1EA' : '#FF3B00';

    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      if (frame < 16) {
        const ringRadius = frame * 18;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = persona.inverted
          ? `rgba(244, 241, 234, ${Math.max(0, 0.5 - frame * 0.032)})`
          : `rgba(255, 59, 0, ${Math.max(0, 0.5 - frame * 0.032)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      if (frame < 8) {
        const radius = 11 + Math.sin(frame * 0.6) * 3.5;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
        rafId = requestAnimationFrame(tick);
        return;
      }

      let remaining = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        p.vx = p.vx * 0.72 + dx * 0.16;
        p.vy = p.vy * 0.72 + dy * 0.16;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(dx) > 1.8 || Math.abs(dy) > 1.8) {
          remaining++;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }

      if (frame < 42 && remaining > 8) {
        rafId = requestAnimationFrame(tick);
      } else {
        setSettled(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [started, lineTop, lineBottom, persona.inverted, replayNonce]);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * (started ? 12 : 24));
    rawY.set(ny * (started ? 10 : 24));
  };

  const handleStageMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const accentHex = persona.inverted ? '#F4F1EA' : '#FF3B00';
  const indexLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(totalPersonas).padStart(2, '0');

  // Opening Screen: Signature Single Glowing Dot
  if (!started) {
    return (
      <div
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative w-full max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[76vh] sm:min-h-[80vh] select-none"
      >
        <motion.div
          style={{ x: smoothX, y: smoothY }}
          className="relative flex items-center justify-center"
        >
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 3.1], opacity: [0.55, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeOut' }}
            className="pointer-events-none absolute w-10 h-10 rounded-full border border-[#FF3B00]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 3.1], opacity: [0.35, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, delay: 1.3, ease: 'easeOut' }}
            className="pointer-events-none absolute w-10 h-10 rounded-full border border-[#F4F1EA]/65"
          />

          <motion.button
            type="button"
            onClick={onTriggerStart}
            aria-label="Start portfolio dot reveal"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [1, 1.12, 1], opacity: 1 }}
            whileHover={{ scale: 1.24 }}
            whileTap={{ scale: 0.92 }}
            transition={{
              scale: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
              opacity: { duration: 0.5 },
            }}
            className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FF3B00]"
          >
            <span className="absolute -inset-7 rounded-full bg-[#FF3B00]/22 group-hover:bg-[#FF3B00]/38 blur-md transition-colors" />
            <span className="relative block w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FF3B00] shadow-[0_0_40px_rgba(255,59,0,0.82)] ring-4 ring-[#F4F1EA]/92" />
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-12 flex flex-col items-center gap-2 text-center"
        >
          <p className="font-editorial italic text-sm sm:text-base text-[#F4F1EA]/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            Scroll down, press Space, or tap the dot
          </p>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            className="text-[#FF3B00]"
          >
            <ArrowDown className="w-4 h-4" />
          </motion.span>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      className="relative w-full max-w-7xl mx-auto flex flex-col items-center justify-center pt-1 pb-2"
    >
      {/* Dot-to-Complete Particle Burst Canvas */}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-x-0 top-10 mx-auto w-full max-w-[900px] h-[340px] z-30 transition-opacity duration-300 ${
          settled ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Settled Architectural Centerpiece Stage */}
      <motion.div
        initial={false}
        animate={{
          opacity: settled ? 1 : 0,
          scale: settled ? 1 : 0.96,
        }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full flex flex-col items-center"
      >
        {/* Main Orbital Stage Row: Symmetrical Left Wing · Central Portal · Right Wing */}
        <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 items-center justify-items-center gap-6 lg:gap-4 min-h-[370px] sm:min-h-[440px] md:min-h-[470px]">
          {/* Whisper-Quiet Single Horizontal Watermark Word (Edge-Masked, Zero Collision) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center overflow-hidden"
            style={{
              maskImage:
                'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, black 18%, black 82%, transparent 100%)',
            }}
          >
            <span
              className="font-extrabold uppercase tracking-[0.06em] whitespace-nowrap leading-none text-[clamp(5.4rem,16.5vw,14.5rem)] transition-colors duration-500"
              style={{
                color: persona.inverted
                  ? 'rgba(244, 241, 234, 0.065)'
                  : 'rgba(244, 241, 234, 0.042)',
                WebkitTextStroke: persona.inverted
                  ? '1px rgba(244, 241, 234, 0.22)'
                  : '1px rgba(244, 241, 234, 0.14)',
              }}
            >
              {heroWatermarkWord}
            </span>
          </div>

          {/* LEFT EDITORIAL WING (Desktop Only — Outside Halo, Zero Overlap) */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: settled ? 1 : 0, x: settled ? 0 : -16 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="hidden lg:flex lg:col-span-3 flex-col items-start text-left gap-2 relative z-20 justify-self-start pl-2"
          >
            <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase text-[#F4F1EA]/70">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: accentHex }}
              />
              <span>
                FIG. {indexLabel} / {totalLabel}
              </span>
            </div>
            <div className="w-12 h-px bg-[#F4F1EA]/25" />
            <p className="font-editorial italic text-xl text-[#F4F1EA] leading-snug">
              {persona.noteLeft}
            </p>
            <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#F4F1EA]/50">
              Mathura · India
            </span>
          </motion.div>

          {/* CENTERPIECE: Precision Orbital Compass Halo + Bespoke 3D Avatar Portal */}
          <div className="lg:col-span-6 relative flex items-center justify-center w-[340px] h-[340px] sm:w-[430px] sm:h-[430px] md:w-[468px] md:h-[468px]">
            {/* Outer Precision Drafting Ring + Seamless Monospace Rotating Label */}
            <svg
              viewBox="0 0 560 560"
              className="pointer-events-none select-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {/* Outer Hairline Track */}
              <circle
                cx="280"
                cy="280"
                r="268"
                fill="none"
                stroke="#F4F1EA"
                strokeOpacity="0.1"
                strokeWidth="1"
              />

              {/* Precision Degree Compass Ticks */}
              {COMPASS_TICKS.map((deg) => {
                const isMajor = deg % 90 === 0;
                const rInner = isMajor ? 259 : 264;
                const rOuter = 268;
                const rad = ((deg - 90) * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={280 + Math.cos(rad) * rInner}
                    y1={280 + Math.sin(rad) * rInner}
                    x2={280 + Math.cos(rad) * rOuter}
                    y2={280 + Math.sin(rad) * rOuter}
                    stroke={isMajor ? accentHex : '#F4F1EA'}
                    strokeOpacity={isMajor ? 0.95 : 0.25}
                    strokeWidth={isMajor ? 2 : 1}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Fine Inner Framing Ring */}
              <circle
                cx="280"
                cy="280"
                r="224"
                fill="none"
                stroke="#F4F1EA"
                strokeOpacity="0.12"
                strokeWidth="1"
              />
            </svg>

            {/* Slowly Rotating Monospace Orbital Typography (Mathematically Even Spacing) */}
            <motion.svg
              viewBox="0 0 560 560"
              animate={prefersReduced ? undefined : { rotate: 360 }}
              transition={
                prefersReduced
                  ? undefined
                  : { repeat: Infinity, duration: 42, ease: 'linear' }
              }
              className="pointer-events-none select-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <path
                  id={`hero-orbit-text-${persona.id}`}
                  d="M 280, 36 A 244,244 0 1,1 279.9,36 Z"
                />
              </defs>
              <text
                fontSize="12.5"
                fontWeight="600"
                letterSpacing="4.6"
                fontFamily="'JetBrains Mono', ui-monospace, monospace"
                fill={persona.inverted ? '#F4F1EA' : 'rgba(244, 241, 234, 0.78)'}
              >
                <textPath
                  href={`#hero-orbit-text-${persona.id}`}
                  startOffset="0%"
                  textLength="742"
                  lengthAdjust="spacing"
                >
                  {orbitSegment}
                </textPath>
                <textPath
                  href={`#hero-orbit-text-${persona.id}`}
                  startOffset="50%"
                  textLength="742"
                  lengthAdjust="spacing"
                >
                  {orbitSegment}
                </textPath>
              </text>
            </motion.svg>

            {/* Counter-Rotating Dashed Precision Track with Luminous Vermilion Sweeping Arc & Beacons */}
            <motion.svg
              viewBox="0 0 560 560"
              animate={prefersReduced ? undefined : { rotate: -360 }}
              transition={
                prefersReduced
                  ? undefined
                  : { repeat: Infinity, duration: 24, ease: 'linear' }
              }
              className="pointer-events-none select-none absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <circle
                cx="280"
                cy="280"
                r="204"
                fill="none"
                stroke={accentHex}
                strokeOpacity="0.22"
                strokeWidth="1.2"
                strokeDasharray="3 10"
              />
              {/* 85° Accent Arc Highlight */}
              <path
                d="M 280 76 A 204 204 0 0 1 482 252"
                fill="none"
                stroke={accentHex}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeOpacity="0.92"
              />
              {/* Primary Orbital Vermilion Bead */}
              <circle
                cx="280"
                cy="76"
                r="5.5"
                fill={accentHex}
                stroke="#060709"
                strokeWidth="2"
              />
              {/* Secondary Opposite Ivory Bead */}
              <circle
                cx="280"
                cy="484"
                r="4"
                fill="#F4F1EA"
                stroke="#060709"
                strokeWidth="1.5"
              />
            </motion.svg>

            {/* Bespoke 3D Avatar Portal with Smooth Cursor Parallax */}
            <motion.div
              style={{ x: smoothX, y: smoothY }}
              className="relative z-10"
            >
              <MascotIllustration
                pose={persona.pose}
                inverted={persona.inverted}
                avatarUrl={avatarUrl}
              />
            </motion.div>
          </div>

          {/* RIGHT EDITORIAL WING (Desktop Only — Outside Halo, Zero Overlap) */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: settled ? 1 : 0, x: settled ? 0 : 16 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="hidden lg:flex lg:col-span-3 flex-col items-end text-right gap-2 relative z-20 justify-self-end pr-2"
          >
            <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.2em] uppercase text-[#F4F1EA]/70">
              <span>{persona.label}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ADE80]" />
            </div>
            <div className="w-12 h-px bg-[#F4F1EA]/25" />
            <p className="font-editorial italic text-xl text-[#F4F1EA] leading-snug">
              {persona.noteRight}
            </p>
            <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#FF3B00]">
              Open to build · 2026
            </span>
          </motion.div>
        </div>

        {/* Crisp Centered Identity Lockup Directly Beneath the Portal */}
        <div className="relative z-20 -mt-1 sm:mt-1 flex flex-col items-center text-center px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={persona.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-1"
            >
              <h1
                className={`text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.02] text-[#F4F1EA] text-balance ${
                  persona.inverted ? 'drop-shadow-[0_2px_10px_rgba(20,20,20,0.35)]' : ''
                }`}
              >
                {(() => {
                  const parts = ownerName.trim().split(/\s+/);
                  if (parts.length <= 1) return ownerName;
                  const last = parts.pop();
                  return (
                    <>
                      {parts.join(' ')}{' '}
                      <span
                        className="font-editorial italic font-semibold transition-colors duration-300"
                        style={{ color: persona.inverted ? '#141414' : '#FF3B00' }}
                      >
                        {last}
                      </span>
                    </>
                  );
                })()}
              </h1>
              <p className="lg:hidden font-editorial italic text-sm text-[#F4F1EA]/85 mt-0.5">
                {persona.noteLeft} <span className="text-[#FF3B00]">·</span> {persona.noteRight}
              </p>

              {/* Crisp Primary Action Strip */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href="#works"
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(255,59,0,0.75)] ${
                    persona.inverted
                      ? 'bg-[#141414] text-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#141414]'
                      : 'bg-[#FF3B00] text-[#F4F1EA] hover:bg-[#D93200]'
                  }`}
                >
                  <span>Explore Work</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </a>

                <a
                  href="/assets/aistudio/Krishna_Kumar_Gupta_Resume_Template_c1bf2988.pdf"
                  download="Krishna_Kumar_Gupta_Resume.pdf"
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold backdrop-blur-sm transition-all whitespace-nowrap shrink-0 ${
                    persona.inverted
                      ? 'bg-[#141414]/25 border-[#F4F1EA]/45 text-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#141414]'
                      : 'bg-[#F4F1EA]/8 border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#FF3B00] hover:bg-[#FF3B00]/15'
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Resume PDF</span>
                </a>

                <a
                  href="#contact"
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold backdrop-blur-sm transition-all whitespace-nowrap shrink-0 ${
                    persona.inverted
                      ? 'bg-transparent border-[#141414]/55 text-[#141414] hover:bg-[#141414] hover:text-[#F4F1EA]'
                      : 'bg-transparent border-[#F4F1EA]/18 text-[#F4F1EA]/85 hover:text-[#F4F1EA] hover:border-[#F4F1EA]/45'
                  }`}
                >
                  <span>Let’s Talk</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
