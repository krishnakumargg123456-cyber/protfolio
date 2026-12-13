import React, { useEffect, useRef, useState } from 'react';

export const DotFollower: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reduced) return;

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringScale = 1;
    let targetScale = 1;
    let isPressed = false;
    let rafId = 0;

    const isInteractive = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return false;
      return Boolean(
        el.closest('a, button, [role="tab"], input, textarea, select, label')
      );
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      targetScale = isInteractive(e.target) ? 1.55 : 1;
      setVisible(true);
    };

    const onDown = () => {
      isPressed = true;
    };

    const onUp = () => {
      isPressed = false;
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      dotX += (mouseX - dotX) * 0.42;
      dotY += (mouseY - dotY) * 0.42;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      const desiredScale = isPressed ? 0.78 : targetScale;
      ringScale += (desiredScale - ringScale) * 0.2;

      if (dotRef.current) {
        const dotSize = isPressed ? 1.3 : 1;
        dotRef.current.style.transform = `translate3d(${dotX - 4}px, ${dotY - 4}px, 0) scale(${dotSize})`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 15}px, ${ringY - 15}px, 0) scale(${ringScale})`;
        ringRef.current.style.opacity = targetScale > 1 ? '0.9' : '0.45';
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 w-[30px] h-[30px] rounded-full border-2 border-[#FF3B00] transition-opacity duration-150"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 w-2 h-2 rounded-full bg-[#FF3B00] ring-1 ring-[#F4F1EA]"
      />
    </>
  );
};
