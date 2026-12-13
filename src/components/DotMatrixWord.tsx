import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { PersonaItem } from '../types/portfolio';
import { MascotIllustration } from './MascotIllustration';

interface DotMatrixWordProps {
  persona: PersonaItem;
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

export const DotMatrixWord: React.FC<DotMatrixWordProps> = ({
  persona,
  replayNonce,
  started,
  onTriggerStart,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [settled, setSettled] = useState(false);
  const prefersReduced = useReducedMotion();

  // Subtle magnetic pull for initial single dot & subtle parallax for settled mascot
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 160, damping: 18 });
  const smoothY = useSpring(rawY, { stiffness: 160, damping: 18 });

  const lineTop = persona.displayLines[0];
  const lineBottom = persona.displayLines[1];
  const orbitWord = (
    persona.id === 'portfolio' ? 'PORTFOLIO' : persona.label
  ).toUpperCase();
  const isCompactWord = orbitWord.length <= 10;
  const orbitOffsets = ['16.67%', '50%', '83.33%'];
  const separatorAngles = [0, 120, 240];

  useEffect(() => {
    if (!started) {
      setSettled(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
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

    const width = 980;
    const height = 360;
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
    offCtx.font = '800 132px "Bricolage Grotesque", sans-serif';
    offCtx.fillText(lineTop, width / 2, 108);
    offCtx.fillText(lineBottom, width / 2, 248);

    const imgData = offCtx.getImageData(0, 0, width, height).data;
    const particles: Particle[] = [];
    const gap = 11;

    for (let y = 0; y < height; y += gap) {
      for (let x = 0; x < width; x += gap) {
        const idx = (y * width + x) * 4;
        if (imgData[idx + 3] > 140) {
          const angle = Math.random() * Math.PI * 2;
          const burst = 5 + Math.random() * 24;
          particles.push({
            x: width / 2 + Math.cos(angle) * burst,
            y: height / 2 + Math.sin(angle) * burst,
            tx: x,
            ty: y,
            vx: 0,
            vy: 0,
            r: 3.1 + Math.random() * 2.1,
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

      // Expanding shockwave ring during first 18 frames
      if (frame < 18) {
        const ringRadius = frame * 18;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = persona.inverted
          ? `rgba(244, 241, 234, ${Math.max(0, 0.55 - frame * 0.03)})`
          : `rgba(255, 59, 0, ${Math.max(0, 0.55 - frame * 0.03)})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (frame < 9) {
        const radius = 12 + Math.sin(frame * 0.55) * 4;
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
        p.vx = p.vx * 0.72 + dx * 0.145;
        p.vy = p.vy * 0.72 + dy * 0.145;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) {
          remaining++;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }

      if (frame < 50 && remaining > 6) {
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
    rawX.set(nx * (started ? 14 : 26));
    rawY.set(ny * (started ? 10 : 26));
  };

  const handleStageMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const fillColor = persona.inverted ? '#F4F1EA' : '#FF3B00';
  const strokeColor = persona.inverted ? '#141414' : '#F4F1EA';
  const noteColorClass = 'text-[#F4F1EA]/90';

  // Initial Stage: ONLY 1 Single Dot centered on the cosmic motion canvas with concentric ripples
  if (!started) {
    return (
      <div
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative w-full max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[76vh] sm:min-h-[80vh] select-none"
      >
        <motion.div style={{ x: smoothX, y: smoothY }} className="relative flex items-center justify-center">
          {/* Concentric outward ripple waves */}
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 2.9], opacity: [0.55, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: 'easeOut' }}
            className="pointer-events-none absolute w-10 h-10 rounded-full border border-[#FF3B00]"
          />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 2.9], opacity: [0.4, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, delay: 1.3, ease: 'easeOut' }}
            className="pointer-events-none absolute w-10 h-10 rounded-full border border-[#F4F1EA]/65"
          />

          <motion.button
            type="button"
            onClick={onTriggerStart}
            aria-label="Start portfolio dot reveal"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [1, 1.15, 1], opacity: 1 }}
            whileHover={{ scale: 1.25 }}
            whileTap={{ scale: 0.9 }}
            transition={{
              scale: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
              opacity: { duration: 0.5 },
            }}
            className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FF3B00]"
          >
            <span className="absolute -inset-7 rounded-full bg-[#FF3B00]/22 group-hover:bg-[#FF3B00]/36 blur-sm transition-colors" />
            <span className="relative block w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FF3B00] shadow-[0_0_38px_rgba(255,59,0,0.75)] ring-4 ring-[#F4F1EA]/90" />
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
      className="relative w-full max-w-6xl mx-auto flex flex-col items-center justify-center pt-2 pb-4 min-h-[370px] sm:min-h-[450px]"
    >
      {/* Handwritten Editorial Side Annotations */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: settled ? 1 : 0, y: settled ? 0 : -8 }}
        transition={{ duration: 0.35 }}
        className="w-full flex items-center justify-between px-2 sm:px-8 mb-1 relative z-20"
      >
        <div className="flex items-center gap-2">
          <span className={`font-editorial italic text-sm sm:text-base ${noteColorClass}`}>
            {persona.noteLeft}
          </span>
          <svg width="26" height="16" viewBox="0 0 26 16" className="hidden sm:block opacity-60">
            <path
              d="M2 6 Q14 2 22 12 M16 12 L23 13 L21 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex items-center gap-2">
          <svg width="26" height="16" viewBox="0 0 26 16" className="hidden sm:block opacity-60">
            <path
              d="M24 6 Q12 2 4 12 M10 12 L3 13 L5 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className={`font-editorial italic text-sm sm:text-base ${noteColorClass}`}>
            {persona.noteRight}
          </span>
        </div>
      </motion.div>

      {/* Dot-to-Complete Particle Burst Canvas */}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 m-auto w-full max-w-[980px] h-[360px] transition-opacity duration-300 ${
          settled ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Settled Composition: Giant Architectural Backdrop + Clean 360° Rotating Halo + Parallax Mascot */}
      <motion.div
        initial={false}
        animate={{
          opacity: settled ? 1 : 0,
          scale: settled ? 1 : 0.94,
        }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full min-h-[350px] sm:min-h-[440px] md:min-h-[490px] flex items-center justify-center"
      >
        {/* Layer 1: Wide Giant Architectural Display Backdrop for Poster Scale */}
        <svg
          viewBox="0 0 1000 340"
          className="pointer-events-none select-none w-full max-w-5xl h-auto opacity-85"
          aria-hidden="true"
        >
          <text
            x="500"
            y="124"
            textAnchor="middle"
            fontSize="148"
            fontWeight="800"
            letterSpacing="8"
            fill={fillColor}
            fillOpacity="0.09"
            stroke={strokeColor}
            strokeOpacity="0.22"
            strokeWidth="2"
          >
            {lineTop}
          </text>
          <text
            x="500"
            y="268"
            textAnchor="middle"
            fontSize="148"
            fontWeight="800"
            letterSpacing="8"
            fill={fillColor}
            fillOpacity="0.09"
            stroke={strokeColor}
            strokeOpacity="0.22"
            strokeWidth="2"
          >
            {lineBottom}
          </text>
        </svg>

        {/* Layer 2: Clean Spacious Rotating Circular Typography Halo Around Avatar */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 m-auto w-[335px] h-[335px] sm:w-[440px] sm:h-[440px] md:w-[495px] md:h-[495px] flex items-center justify-center"
        >
          {/* Outer Rotating Crisp Typography Ring */}
          <motion.svg
            viewBox="0 0 520 520"
            animate={prefersReduced ? undefined : { rotate: 360 }}
            transition={
              prefersReduced
                ? undefined
                : { repeat: Infinity, duration: 28, ease: 'linear' }
            }
            className="absolute inset-0 w-full h-full overflow-visible"
          >
            <defs>
              <path
                id={`orbit-outer-${persona.id}`}
                d="M 260, 44 A 216,216 0 1,1 259.9,44 Z"
              />
            </defs>

            <circle
              cx="260"
              cy="260"
              r="205"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.14"
              strokeWidth="1.2"
            />

            <text
              fontSize={isCompactWord ? 36 : 28}
              fontWeight="800"
              letterSpacing={isCompactWord ? 5 : 2.8}
              fill={fillColor}
            >
              {orbitOffsets.map((offset) => (
                <textPath
                  key={`fg-${offset}`}
                  href={`#orbit-outer-${persona.id}`}
                  startOffset={offset}
                  textAnchor="middle"
                >
                  {orbitWord}
                </textPath>
              ))}
            </text>

            {/* Clean Minimalist Dot Dividers Between Words */}
            {separatorAngles.map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const cx = 260 + Math.cos(rad) * 227;
              const cy = 260 + Math.sin(rad) * 227;
              return (
                <circle
                  key={`sep-${deg}`}
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill={persona.inverted ? '#141414' : '#F4F1EA'}
                />
              );
            })}
          </motion.svg>

          {/* Inner Minimalist Guide Orbit with Single Orbiting Signature Dot */}
          <motion.svg
            viewBox="0 0 520 520"
            animate={prefersReduced ? undefined : { rotate: -360 }}
            transition={
              prefersReduced
                ? undefined
                : { repeat: Infinity, duration: 18, ease: 'linear' }
            }
            className="absolute inset-0 w-full h-full overflow-visible"
          >
            <circle
              cx="260"
              cy="260"
              r="182"
              fill="none"
              stroke={fillColor}
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeDasharray="3 9"
            />
            <circle
              cx="260"
              cy="78"
              r="6"
              fill={persona.inverted ? '#141414' : '#FF3B00'}
              stroke="#F4F1EA"
              strokeWidth="2"
            />
          </motion.svg>
        </div>

        {/* Subtle luminous studio aura behind mascot for crisp separation */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto w-56 h-56 sm:w-72 sm:h-72 rounded-full opacity-90"
          style={{
            background: persona.inverted
              ? 'radial-gradient(circle, rgba(20,20,20,0.22) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(244,241,234,0.16) 0%, rgba(255,59,0,0.14) 42%, transparent 72%)',
          }}
        />

        {/* Centered Mascot Foreground with cursor parallax + gentle float */}
        <motion.div
          style={{ x: smoothX, y: smoothY }}
          initial={false}
          animate={{
            opacity: settled ? 1 : 0,
            scale: settled ? 1 : 0.9,
          }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none"
        >
          <MascotIllustration pose={persona.pose} inverted={persona.inverted} />
        </motion.div>
      </motion.div>
    </div>
  );
};
