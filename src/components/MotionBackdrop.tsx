import React, { useEffect, useRef } from 'react';

interface MotionBackdropProps {
  variant?: 'hero' | 'lounge' | 'footer';
  vermilionTint?: boolean;
}

const VIDEO_SRC = '/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4';

export const MotionBackdrop: React.FC<MotionBackdropProps> = ({
  variant = 'hero',
  vermilionTint = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      video.pause();
      return;
    }

    video.play().catch(() => {
      // Ignore autoplay restrictions if browser blocks muted playback
    });
  }, []);

  const videoOpacityClass =
    variant === 'hero'
      ? 'opacity-90'
      : variant === 'lounge'
        ? 'opacity-75'
        : 'opacity-60';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#060709]"
    >
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`h-full w-full object-cover scale-[1.02] transition-opacity duration-700 ${videoOpacityClass}`}
      />

      {/* Balanced dark atmospheric scrim so foreground typography & cards stay crisp */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          variant === 'hero'
            ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(6,7,9,0.18)_0%,rgba(6,7,9,0.52)_68%,rgba(6,7,9,0.82)_100%)]'
            : variant === 'lounge'
              ? 'bg-gradient-to-b from-[#060709]/70 via-[#060709]/45 to-[#060709]/75'
              : 'bg-gradient-to-b from-[#060709]/80 via-[#060709]/65 to-[#060709]/90'
        }`}
      />

      {/* Subtle warm vermilion & editorial grain bridge tying cosmic video to print zine */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 82%, rgba(255, 59, 0, 0.16), transparent 45%), radial-gradient(circle at 84% 16%, rgba(244, 241, 234, 0.08), transparent 40%)',
        }}
      />

      {/* Optional vermilion inversion wash (lets light streaks shimmer underneath) */}
      <div
        className={`absolute inset-0 bg-[#FF3B00]/82 mix-blend-multiply transition-opacity duration-500 ${
          vermilionTint ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`absolute inset-0 bg-[#FF3B00]/45 transition-opacity duration-500 ${
          vermilionTint ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
