import React, { useState } from 'react';
import { motion } from 'motion/react';
import krishnaHeroAvatar from '../assets/images/krishna_hero_avatar.jpg';
import { MascotPose } from '../types/portfolio';

interface MascotIllustrationProps {
  pose: MascotPose;
  inverted?: boolean;
  avatarUrl?: string;
}

const POSE_META: Record<MascotPose, { code: string; ringHue: string; accentDot: string }> = {
  laptop: { code: '01', ringHue: 'rgba(255, 59, 0, 0.55)', accentDot: '#FF3B00' },
  sketching: { code: '02', ringHue: 'rgba(244, 241, 234, 0.6)', accentDot: '#FACC15' },
  coding: { code: '03', ringHue: 'rgba(255, 59, 0, 0.6)', accentDot: '#FF3B00' },
  cube: { code: '04', ringHue: 'rgba(244, 241, 234, 0.6)', accentDot: '#38BDF8' },
  reading: { code: '05', ringHue: 'rgba(255, 59, 0, 0.52)', accentDot: '#FF3B00' },
  chai: { code: '06', ringHue: 'rgba(250, 204, 21, 0.55)', accentDot: '#FACC15' },
  juggling: { code: '07', ringHue: 'rgba(255, 59, 0, 0.62)', accentDot: '#4ADE80' },
};

export const MascotIllustration: React.FC<MascotIllustrationProps> = ({
  pose,
  inverted = false,
  avatarUrl,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const meta = POSE_META[pose] || POSE_META.laptop;
  const resolvedAvatar = avatarUrl?.trim() || krishnaHeroAvatar;
  React.useEffect(() => {
    setImgFailed(false);
  }, [resolvedAvatar]);

  return (
    <motion.div
      animate={{ y: [0, -5, 0] }}
      transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
      className="relative group select-none"
    >
      {/* Crisp Sculpted Studio Aura Behind Portal (Zero muddy brown) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-5 sm:-inset-7 rounded-full blur-2xl transition-opacity duration-500"
        style={{
          background: inverted
            ? 'radial-gradient(circle, rgba(244,241,234,0.22) 0%, rgba(255,59,0,0.18) 45%, transparent 72%)'
            : 'radial-gradient(circle, rgba(255,59,0,0.28) 0%, rgba(255,59,0,0.08) 48%, transparent 74%)',
        }}
      />

      {/* Outer Hairline Framing Ring */}
      <div
        className="relative w-[198px] h-[198px] sm:w-[254px] sm:h-[254px] md:w-[280px] md:h-[280px] rounded-full p-[6px] sm:p-[7px] transition-all duration-500"
        style={{
          background: inverted
            ? 'linear-gradient(145deg, rgba(244,241,234,0.85) 0%, rgba(255,59,0,0.45) 55%, rgba(20,20,20,0.5) 100%)'
            : `linear-gradient(145deg, ${meta.ringHue} 0%, rgba(244,241,234,0.24) 48%, rgba(6,7,9,0.92) 100%)`,
          boxShadow: inverted
            ? '0 26px 60px -16px rgba(20,20,20,0.65), 0 0 0 1px rgba(244,241,234,0.28)'
            : '0 28px 68px -18px rgba(0,0,0,0.88), 0 0 42px -14px rgba(255,59,0,0.38)',
        }}
      >
        {/* Inner Obsidian Studio Portal */}
        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#060709] border border-[#F4F1EA]/15">
          {!imgFailed ? (
            <img
              src={resolvedAvatar}
              alt="Krishna Kumar Gupta — Stylized 3D studio avatar"
              onError={() => setImgFailed(true)}
              draggable={false}
              className="w-full h-full object-cover object-[50%_18%] scale-[1.03] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#0C0E13] text-[#F4F1EA]">
              <span className="font-editorial italic text-5xl font-semibold text-[#FF3B00]">
                KG
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase mt-2 text-[#F4F1EA]/65">
                Krishna
              </span>
            </div>
          )}

          {/* Subtle Cinematic Rim Vignette so portrait fuses seamlessly into obsidian */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, transparent 56%, rgba(6,7,9,0.5) 88%, rgba(6,7,9,0.82) 100%)',
            }}
          />

          {/* Subtle Vermilion Edge Reflection on Lower-Right Rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
            style={{
              boxShadow: inverted
                ? 'inset -10px -8px 28px rgba(244,241,234,0.2)'
                : 'inset -14px -10px 32px rgba(255,59,0,0.22), inset 8px 8px 22px rgba(244,241,234,0.08)',
            }}
          />
        </div>

        {/* Minimal Precision Index Bead Seated Cleanly on Ring Perimeter */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#060709]/92 border border-[#F4F1EA]/25 backdrop-blur-sm shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: meta.accentDot,
              boxShadow: `0 0 8px ${meta.accentDot}`,
            }}
          />
          <span className="font-mono-tech text-[9px] font-bold tracking-[0.16em] text-[#F4F1EA] tabular-nums">
            {meta.code}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
