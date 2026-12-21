import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Lightbulb,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import studioRoomImg from '../assets/images/design_studio_wall_room_1797147637603.jpg';
import stylishAvatarImg from '../assets/images/krishna_hero_avatar.jpg';
import { PlainAlbumArt } from './record-wall/PlainAlbumArt';
import {
  adjustHex,
  buildShelfFromTracks,
  isDarkColor,
  RecordAlbum,
} from './record-wall/recordWallData';
import { TrackItem } from '../types/portfolio';
import { useVinylSynth } from './record-wall/useVinylSynth';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface RecordWallSectionProps {
  tracks: TrackItem[];
  ownerName?: string;
  avatarUrl?: string;
}

type PullPhase = 'idle' | 'unfolding' | 'open' | 'closing';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatClock(date: Date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return {
    time: `${hh}:${mm}`,
    dateStr: `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`,
  };
}

export const RecordWallSection: React.FC<RecordWallSectionProps> = ({
  tracks,
  ownerName = 'Krishna Kumar',
  avatarUrl,
}) => {
  const {
    shelfAlbums: SHELF_ALBUMS,
    illustratedAlbums: ILLUSTRATED_SHELF_ALBUMS,
    featuredYouTubeAlbums: FEATURED_YOUTUBE_ALBUMS,
  } = useMemo(() => buildShelfFromTracks(tracks), [tracks]);
  const resolvedAvatar = avatarUrl?.trim() || stylishAvatarImg;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const coverStripRef = useRef<HTMLDivElement | null>(null);
  const sleeveBtnRef = useRef<HTMLButtonElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const sleeveAnimRef = useRef<Animation | null>(null);
  const timersRef = useRef<number[]>([]);
  const wheelLockRef = useRef<number>(0);

  const [viewport, setViewport] = useState({ vw: 1152, vh: 643 });
  const [clock, setClock] = useState(() => formatClock(new Date()));
  const [soundHintMuted, setSoundHintMuted] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [cubbyHovered, setCubbyHovered] = useState(false);

  // Start on #1 (index 0 = Sochta Hoon Ki Wo Kitne — Nusrat Fateh Ali Khan)
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [pulledAlbum, setPulledAlbum] = useState<RecordAlbum | null>(null);
  const [pullPhase, setPullPhase] = useState<PullPhase>('idle');
  const [vinylOut, setVinylOut] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredShelfIdx, setHoveredShelfIdx] = useState<number | null>(null);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    lastStepX: number;
    moved: boolean;
  }>({ active: false, startX: 0, lastStepX: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);

  const { start: startAudio, stop: stopAudio } = useVinylSynth();

  const prefersReduced = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const addTimer = useCallback((ms: number, fn: () => void) => {
    if (prefersReduced() || ms <= 0) {
      fn();
      return;
    }
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  // Measure framed stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const vw = Math.max(300, el.clientWidth);
      const vh = Math.max(420, el.clientHeight);
      setViewport({ vw, vh });
    };
    measure();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Refresh studio clock every 15s
  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      sleeveAnimRef.current?.cancel();
    };
  }, [clearTimers]);

  // 1600 x 893 uniform cover layout & visible wall/shelf bounds
  const layout = useMemo(() => {
    const { vw, vh } = viewport;
    const scale = Math.max(vw / 1600, vh / 893);
    const offsetX = (vw - 1600 * scale) / 2;
    const offsetY = (vh - 893 * scale) / 2;

    const visLeft = Math.max(0, -offsetX / scale);
    const visRight = Math.min(1600, (vw - offsetX) / scale);

    const rawWallLeft = Math.max(394, visLeft + 8);
    const rawWallRight = Math.min(1234, visRight - 8);
    const wallLeft = rawWallRight - rawWallLeft >= 240 ? rawWallLeft : visLeft + 8;
    const wallRight = rawWallRight - rawWallLeft >= 240 ? rawWallRight : visRight - 8;
    const wallWidth = Math.max(240, wallRight - wallLeft);
    const wallTop = 34;
    const wallHeight = 492;

    // Spines aligned symmetrically to real walnut credenza top (x 466..1121, feet at y = 626)
    const shelfStartX = Math.round(466 + (655 - SHELF_ALBUMS.length * 14.9) / 2);
    const ledgeVisLeft = Math.max(464, visLeft + 6);
    const ledgeVisRight = Math.min(1126, visRight - 6);
    const visibleSpines = SHELF_ALBUMS.filter((album) => {
      const x = shelfStartX + album.shelfIndex * 14.9;
      return x >= ledgeVisLeft - 2 && x + 14.1 <= ledgeVisRight + 2;
    });

    const isCompact = wallWidth < 680;

      return {
      scale,
      offsetX,
      offsetY,
      wallLeft,
      wallTop,
      wallWidth,
      wallHeight,
      shelfStartX,
      visibleSpines,
      isCompact,
    };
  }, [viewport, SHELF_ALBUMS]);

  const sleeveTarget = useMemo(() => {
    const size = 224;
    const left = layout.wallLeft + layout.wallWidth / 2 - 28 - size / 2;
    const top = layout.wallTop + 114;
    return { size, left, top };
  }, [layout.wallLeft, layout.wallWidth, layout.wallTop]);

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    stopAudio();
  }, [stopAudio]);

  const togglePlayback = useCallback(
    (albumOverride?: RecordAlbum | null) => {
      const active = albumOverride ?? pulledAlbum;
      if (!active || pullPhase !== 'open') return;
      setIsPlaying((prev) => {
        const next = !prev;
        if (next) {
          if (!active.youtubeId && !soundHintMuted) {
            startAudio(active.shelfIndex);
          }
        } else {
          stopAudio();
        }
        return next;
      });
    },
    [pulledAlbum, pullPhase, soundHintMuted, startAudio, stopAudio]
  );

  // Sync mute toggle with YouTube iframe when active
  useEffect(() => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win || !pulledAlbum?.youtubeId || !isPlaying) return;
    try {
      win.postMessage(
        JSON.stringify({
          event: 'command',
          func: soundHintMuted ? 'mute' : 'unMute',
          args: [],
        }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage readiness
    }
  }, [soundHintMuted, pulledAlbum?.youtubeId, isPlaying]);

  // Pull a record from its shelf spine
  const pullRecord = useCallback(
    (album: RecordAlbum, autoPlay = false) => {
      clearTimers();
      sleeveAnimRef.current?.cancel();
      stopAudio();

      const illIdx = ILLUSTRATED_SHELF_ALBUMS.findIndex((a) => a.id === album.id);
      if (illIdx !== -1) setFocusedIdx(illIdx);

      setPulledAlbum(album);
      setPullPhase('unfolding');
      setVinylOut(false);
      setDetailsVisible(false);
      setIsPlaying(autoPlay);
      if (autoPlay && !album.youtubeId && !soundHintMuted) {
        startAudio(album.shelfIndex);
      }

      const instant = prefersReduced();

      requestAnimationFrame(() => {
        const btn = sleeveBtnRef.current;
        const spineH = Math.round((album.spineHeight - 101) * 0.85 + 80);
        const originLeft = layout.shelfStartX + album.shelfIndex * 14.9;
        const originTop = 626 - spineH;
        const dx0 = originLeft - sleeveTarget.left;
        const dy0 = originTop - sleeveTarget.top;
        const sx0 = 14.1 / sleeveTarget.size;
        const sy0 = spineH / sleeveTarget.size;

        if (btn && !instant) {
          sleeveAnimRef.current = btn.animate(
            [
              {
                transform: `translate(${dx0}px, ${dy0}px) scale(${sx0}, ${sy0})`,
                filter: 'brightness(0.7)',
                boxShadow: '0 4px 12px rgba(20,20,20,0.2)',
              },
              {
                offset: 0.46,
                transform: `translate(${dx0 * 0.22}px, ${dy0 * 0.14}px) scale(0.26, 0.88)`,
                filter: 'brightness(0.88)',
                boxShadow: '0 18px 34px -10px rgba(20,20,20,0.26)',
              },
              {
                transform: 'translate(0px, 0px) scale(1, 1)',
                filter: 'brightness(1)',
                boxShadow: '10px 14px 28px -8px rgba(20,20,20,0.28)',
              },
            ],
            {
              duration: 820,
              easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
              fill: 'forwards',
            }
          );
        } else if (btn) {
          btn.style.transform = 'translate(0px, 0px) scale(1, 1)';
          btn.style.filter = 'brightness(1)';
        }

        addTimer(instant ? 0 : 820, () => {
          setPullPhase('open');
          setVinylOut(true);
          setDetailsVisible(true);
        });
      });
    },
    [
      addTimer,
      clearTimers,
      layout.shelfStartX,
      sleeveTarget.left,
      sleeveTarget.top,
      sleeveTarget.size,
      soundHintMuted,
      startAudio,
      stopAudio,
      ILLUSTRATED_SHELF_ALBUMS,
    ]
  );

  // Put record back into spine
  const putRecordBack = useCallback(() => {
    if (!pulledAlbum || pullPhase === 'closing') return;
    clearTimers();
    sleeveAnimRef.current?.cancel();
    stopPlayback();

    const album = pulledAlbum;
    setPullPhase('closing');
    setVinylOut(false);
    setDetailsVisible(false);

    const instant = prefersReduced();
    if (instant) {
      setPulledAlbum(null);
      setPullPhase('idle');
      return;
    }

    addTimer(220, () => {
      const btn = sleeveBtnRef.current;
      const spineH = Math.round((album.spineHeight - 101) * 0.85 + 80);
      const originLeft = layout.shelfStartX + album.shelfIndex * 14.9;
      const originTop = 626 - spineH;
      const dx0 = originLeft - sleeveTarget.left;
      const dy0 = originTop - sleeveTarget.top;
      const sx0 = 14.1 / sleeveTarget.size;
      const sy0 = spineH / sleeveTarget.size;

      if (btn) {
        sleeveAnimRef.current = btn.animate(
          [
            {
              transform: 'translate(0px, 0px) scale(1, 1)',
              filter: 'brightness(1)',
              boxShadow: '10px 14px 28px -8px rgba(20,20,20,0.28)',
            },
            {
              offset: 0.45,
              transform: `translate(${dx0 * 0.25}px, ${dy0 * 0.16}px) scale(0.28, 0.85)`,
              filter: 'brightness(0.86)',
            },
            {
              transform: `translate(${dx0}px, ${dy0}px) scale(${sx0}, ${sy0})`,
              filter: 'brightness(0.7)',
              boxShadow: '0 4px 10px rgba(20,20,20,0.18)',
            },
          ],
          {
            duration: 520,
            easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
            fill: 'forwards',
          }
        );
      }

      addTimer(520, () => {
        setPulledAlbum(null);
        setPullPhase('idle');
      });
    });
  }, [
    addTimer,
    clearTimers,
    pulledAlbum,
    pullPhase,
    layout.shelfStartX,
    sleeveTarget.left,
    sleeveTarget.top,
    sleeveTarget.size,
    stopPlayback,
  ]);

  const stepShelfRecord = useCallback(
    (dir: -1 | 1) => {
      const list = layout.visibleSpines;
      if (list.length === 0) return;
      if (!pulledAlbum) {
        setFocusedIdx((prev) =>
          Math.max(0, Math.min(ILLUSTRATED_SHELF_ALBUMS.length - 1, prev + dir))
        );
        return;
      }
      const curIdx = list.findIndex((a) => a.id === pulledAlbum.id);
      const safeIdx = curIdx === -1 ? 0 : curIdx;
      const nextIdx = (safeIdx + dir + list.length) % list.length;
      pullRecord(list[nextIdx]);
    },
    [layout.visibleSpines, pullRecord, pulledAlbum, ILLUSTRATED_SHELF_ALBUMS.length]
  );

  // Clamp focused index if tracks are deleted in Owner Studio
  useEffect(() => {
    setFocusedIdx((prev) =>
      Math.max(0, Math.min(Math.max(0, ILLUSTRATED_SHELF_ALBUMS.length - 1), prev))
    );
  }, [ILLUSTRATED_SHELF_ALBUMS.length]);

  // Scoped keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const stage = stageRef.current;
      const isFocusedInside = stage ? stage.contains(document.activeElement) : false;

      if (e.key === 'Escape' && pulledAlbum) {
        e.preventDefault();
        putRecordBack();
        return;
      }

      if (e.key === ' ' && (pulledAlbum || isFocusedInside)) {
        if (pulledAlbum && pullPhase === 'open') {
          e.preventDefault();
          togglePlayback();
        }
        return;
      }

      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (pulledAlbum || isFocusedInside)) {
        e.preventDefault();
        stepShelfRecord(e.key === 'ArrowRight' ? 1 : -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pulledAlbum, pullPhase, putRecordBack, stepShelfRecord, togglePlayback]);

  // Drag browsing
  const onRowPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pulledAlbum) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastStepX: e.clientX,
      moved: false,
    };
    setIsDragging(true);
  };

  const onRowPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || pulledAlbum) return;
    const dxTotal = e.clientX - st.startX;
    if (Math.abs(dxTotal) > 6) st.moved = true;

    const delta = e.clientX - st.lastStepX;
    const stepThreshold = 129 * layout.scale;
    if (Math.abs(delta) >= stepThreshold) {
      const dir = delta < 0 ? 1 : -1;
      st.lastStepX = e.clientX;
      setFocusedIdx((prev) =>
        Math.max(0, Math.min(ILLUSTRATED_SHELF_ALBUMS.length - 1, prev + dir))
      );
    }
  };

  const onRowPointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  // Native non-passive wheel listener for smooth cover row gestures
  useEffect(() => {
    const strip = coverStripRef.current;
    if (!strip) return;

    const handleWheel = (e: WheelEvent) => {
      if (pulledAlbum) return;
      const magX = Math.abs(e.deltaX);
      const magY = Math.abs(e.deltaY);
      const dominant = magX >= magY ? e.deltaX : e.deltaY;
      if (Math.abs(dominant) < 6) return;

      const dir = dominant > 0 ? 1 : -1;
      const atEdge =
        (dir < 0 && focusedIdx === 0) ||
        (dir > 0 && focusedIdx === ILLUSTRATED_SHELF_ALBUMS.length - 1);

      if (magY > magX && atEdge) return;

      e.preventDefault();
      const now = performance.now();
      if (now - wheelLockRef.current < 260) return;
      wheelLockRef.current = now;

      setFocusedIdx((prev) =>
        Math.max(0, Math.min(ILLUSTRATED_SHELF_ALBUMS.length - 1, prev + dir))
      );
    };

    strip.addEventListener('wheel', handleWheel, { passive: false });
    return () => strip.removeEventListener('wheel', handleWheel);
  }, [focusedIdx, pulledAlbum, ILLUSTRATED_SHELF_ALBUMS.length]);

  const focusedCover = ILLUSTRATED_SHELF_ALBUMS[focusedIdx] || ILLUSTRATED_SHELF_ALBUMS[0];
  const rowTranslateX = layout.wallWidth / 2 - (focusedIdx * 117 + 72);
  const recordIsOut = pulledAlbum !== null;

  // Portfolio Native Design Tokens
  const inkColor = '#141414';
  const paperColor = '#F4F1EA';
  const vermilion = '#FF3B00';
  const softInk = '#5C5952';
  const mainEase = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

  return (
    <section
      id="records"
      aria-label="Studio Record Wall — Curated Vinyl Crate"
      className="bg-[#F4F1EA] text-[#141414] pt-12 pb-14 px-4 sm:px-8 paper-grain scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="06"
            kicker="Studio Listening Room"
            title="Records on the"
            accentWord="Studio Wall"
            subtitle={`Browse the wall or pull any of the ${SHELF_ALBUMS.length} spines from the shelf`}
            theme="paper"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div
            ref={stageRef}
            tabIndex={0}
            className="relative w-full aspect-[1600/893] min-h-[460px] max-h-[760px] overflow-hidden select-none rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] bg-[#F4F1EA] outline-none"
          >
            {/* 1600 x 893 Design Canvas scaled uniformly to cover the portfolio stage */}
            <div
              style={{
                position: 'absolute',
                width: '1600px',
                height: '893px',
                left: `${layout.offsetX}px`,
                top: `${layout.offsetY}px`,
                transform: `scale(${layout.scale})`,
                transformOrigin: 'top left',
              }}
            >
              {/* Real Architectural Design & Listening Studio Room Photograph */}
              <img
                src={studioRoomImg}
                alt="Design and music listening studio with walnut slat acoustic wall, studio monitor, Bauhaus print, floor lamp, and mid-century walnut credenza"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-[filter] duration-500"
                style={{
                  filter: lampOn
                    ? 'brightness(1.01) contrast(1.02) saturate(1.03)'
                    : 'brightness(0.84) contrast(1.06) saturate(0.95)',
                }}
              />

              {/* Subtle warm ambient lamp glow / dim vignette linked to the real right-side dome lamp */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                style={{
                  opacity: lampOn ? 1 : 0,
                  background:
                    'radial-gradient(circle 340px at 90% 48%, rgba(255, 178, 92, 0.24) 0%, rgba(255, 95, 31, 0.08) 45%, transparent 78%)',
                }}
              />

              {/* Interactive Hotspot over the REAL mid-century brass & terracotta dome lamp stand */}
              <button
                type="button"
                aria-label={lampOn ? 'Turn studio floor lamp off' : 'Turn studio floor lamp on'}
                title={lampOn ? 'Lamp: Warm Studio Glow (click to dim)' : 'Lamp: Dimmed (click to turn on)'}
                onClick={() => setLampOn((v) => !v)}
                className="group absolute z-[12] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B00]"
                style={{
                  left: '1388px',
                  top: '315px',
                  width: '146px',
                  height: '520px',
                }}
              >
                <span className="font-mono-tech opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md border border-[#141414] bg-[#F4F1EA] text-[#141414] text-[9px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#141414]">
                  {lampOn ? 'Lamp: On · Click to dim' : 'Lamp: Dim · Click to glow'}
                </span>
              </button>

              {/* Interactive Hotspot over the REAL stacked design books inside the credenza cubby */}
              <button
                type="button"
                aria-label="Open Bookshelf section below"
                onMouseEnter={() => setCubbyHovered(true)}
                onMouseLeave={() => setCubbyHovered(false)}
                onClick={() => {
                  const el = document.getElementById('library');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="absolute z-[12] cursor-pointer rounded-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B00]"
                style={{
                  left: '718px',
                  top: '652px',
                  width: '164px',
                  height: '96px',
                  boxShadow: cubbyHovered
                    ? '0 0 0 2px #FF3B00, inset 0 0 24px rgba(255, 59, 0, 0.18)'
                    : 'none',
                }}
              >
                {cubbyHovered && (
                  <span className="font-mono-tech absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md border border-[#141414] bg-[#141414] text-[#F4F1EA] text-[9px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#FF3B00]">
                    Reading Bookshelf ↓
                  </span>
                )}
              </button>

              {/* Wall Interface Box (x 240-1265, y 62-640) */}
              <div
                style={{
                  position: 'absolute',
                  left: `${layout.wallLeft}px`,
                  top: `${layout.wallTop}px`,
                  width: `${layout.wallWidth}px`,
                  height: `${layout.wallHeight}px`,
                }}
              >
                {/* Studio Wall Header: Krishna Kumar identity + live clock */}
                <header
                  className="absolute z-[16] flex items-center justify-between"
                  style={{
                    left: '28px',
                    right: '28px',
                    top: '22px',
                  }}
                >
                  {/* Left: Stylish Avatar Portrait + Krishna Kumar */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-[36px] h-[36px] rounded-full overflow-hidden shrink-0 border-2 bg-[#141414]"
                      style={{
                        borderColor: inkColor,
                        boxShadow: `2px 2px 0px ${inkColor}`,
                      }}
                    >
                      <img
                        src={resolvedAvatar}
                        alt={ownerName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[50%_18%]"
                      />
                    </div>
                    <div className="leading-tight">
                      <div
                        className="font-bold tracking-tight"
                        style={{
                          fontSize: '15px',
                          color: inkColor,
                          lineHeight: 1.15,
                        }}
                      >
                        {ownerName}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (pulledAlbum) putRecordBack();
                          setFocusedIdx(0);
                        }}
                        className="font-mono-tech cursor-pointer hover:text-[#FF3B00] transition-colors block text-left"
                        style={{
                          fontSize: '10px',
                          color: softInk,
                          marginTop: '1px',
                        }}
                      >
                        ↺ Reset Crate
                      </button>
                    </div>
                  </div>

                  {/* Right: Crate meta, live clock, and audio mute toggle */}
                  <div className="flex items-center" style={{ gap: '28px' }}>
                    {!layout.isCompact && (
                      <div className="flex items-center gap-2.5">
                        <Disc3 className="w-4 h-4 text-[#FF3B00]" strokeWidth={2} />
                        <div className="leading-tight">
                          <div
                            className="font-bold"
                            style={{ fontSize: '12px', color: inkColor }}
                          >
                            {SHELF_ALBUMS.length} Pressings
                          </div>
                          <div
                            className="font-mono-tech"
                            style={{ fontSize: '9.5px', color: softInk }}
                          >
                            Studio Crate · India
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="text-center leading-tight">
                      <div
                        className="font-mono-tech font-bold tabular-nums"
                        style={{ fontSize: '13px', color: inkColor }}
                      >
                        {clock.time}
                      </div>
                      <div style={{ fontSize: '9.5px', color: softInk }}>
                        {clock.dateStr}
                      </div>
                    </div>

                    {!layout.isCompact && (
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          style={{
                            width: '1px',
                            height: '22px',
                            backgroundColor: 'rgba(20, 20, 20, 0.18)',
                          }}
                        />
                        <button
                          type="button"
                          aria-label={lampOn ? 'Dim studio lamp' : 'Turn on studio lamp'}
                          onClick={() => setLampOn((v) => !v)}
                          className="p-1.5 rounded-lg border-2 border-[#141414] transition-colors cursor-pointer"
                          style={{
                            backgroundColor: lampOn ? '#FACC15' : paperColor,
                            color: inkColor,
                            boxShadow: `2px 2px 0px ${inkColor}`,
                          }}
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={soundHintMuted ? 'Unmute vinyl synth' : 'Mute vinyl synth'}
                          onClick={() => {
                            setSoundHintMuted((prev) => {
                              const next = !prev;
                              if (next && isPlaying && !pulledAlbum?.youtubeId) stopAudio();
                              else if (!next && isPlaying && pulledAlbum && !pulledAlbum.youtubeId)
                                startAudio(pulledAlbum.shelfIndex);
                              return next;
                            });
                          }}
                          className="p-1.5 rounded-lg border-2 border-[#141414] bg-[#F4F1EA] hover:bg-[#FF3B00] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                          style={{ boxShadow: `2px 2px 0px ${inkColor}` }}
                        >
                          {soundHintMuted ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </header>

                {/* Centred View Toggle (26px down from wall top) */}
                <div
                  className="font-mono-tech absolute z-[17] left-1/2 -translate-x-1/2 inline-flex overflow-hidden bg-[#F4F1EA]"
                  style={{
                    top: '26px',
                    border: `2px solid ${inkColor}`,
                    borderRadius: '8px',
                    fontSize: '9px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    boxShadow: `3px 3px 0px ${inkColor}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (pulledAlbum) putRecordBack();
                    }}
                    className="px-3.5 py-1 transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: !recordIsOut ? vermilion : 'transparent',
                      color: !recordIsOut ? paperColor : inkColor,
                    }}
                  >
                    Wall
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!pulledAlbum) pullRecord(focusedCover);
                    }}
                    className="px-3.5 py-1 transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: recordIsOut ? vermilion : 'transparent',
                      color: recordIsOut ? paperColor : inkColor,
                    }}
                  >
                    Shelf
                  </button>
                </div>

                {/* Cover Row (118px below wall top, 246px tall, clipped cleanly inside plaster wall) */}
                <div
                  ref={coverStripRef}
                  onPointerDown={onRowPointerDown}
                  onPointerMove={onRowPointerMove}
                  onPointerUp={onRowPointerUp}
                  onPointerCancel={onRowPointerUp}
                  onPointerLeave={onRowPointerUp}
                  className="absolute left-0 right-0 z-[11] overflow-hidden"
                  style={{
                    top: '118px',
                    height: '246px',
                    cursor: recordIsOut ? 'default' : isDragging ? 'grabbing' : 'grab',
                    opacity: recordIsOut ? 0 : 1,
                    transform: recordIsOut ? 'translateY(18px)' : 'translateY(0)',
                    pointerEvents: recordIsOut ? 'none' : 'auto',
                    transition: `opacity ${prefersReduced() ? '0ms' : '0.35s'} ${mainEase}, transform ${
                      prefersReduced() ? '0ms' : '0.45s'
                    } ${mainEase}`,
                  }}
                >
                  {/* Warm Studio Spotlight Halo behind focused album */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2"
                    style={{
                      top: '4px',
                      width: '250px',
                      height: '182px',
                      background:
                        'radial-gradient(circle, rgba(255, 59, 0, 0.14) 0%, rgba(250, 204, 21, 0.08) 45%, transparent 72%)',
                    }}
                  />

                  <div
                    className="flex items-center"
                    style={{
                      paddingTop: '28px',
                      gap: '9px',
                      transform: `translateX(${rowTranslateX}px)`,
                      transition: prefersReduced()
                        ? 'none'
                        : `transform 0.7s ${mainEase}`,
                    }}
                  >
                    {ILLUSTRATED_SHELF_ALBUMS.map((album, idx) => {
                      const isFocused = idx === focusedIdx;
                      return (
                        <button
                          key={album.id}
                          type="button"
                          aria-label={
                            isFocused
                              ? `Pull ${album.title} by ${album.artist} from shelf`
                              : `Focus ${album.title} by ${album.artist}`
                          }
                          onClick={() => {
                            if (dragRef.current.moved) {
                              dragRef.current.moved = false;
                              return;
                            }
                            if (isFocused) pullRecord(album);
                            else setFocusedIdx(idx);
                          }}
                          className="relative shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
                          style={{
                            width: '108px',
                            height: '108px',
                            borderRadius: '4px',
                            marginLeft: isFocused ? '20px' : '0px',
                            marginRight: isFocused ? '20px' : '0px',
                            transform: isFocused ? 'scale(1.28)' : 'scale(1)',
                            border: isFocused
                              ? `2px solid ${inkColor}`
                              : '1.5px solid rgba(20, 20, 20, 0.25)',
                            boxShadow: isFocused
                              ? `5px 5px 0px ${vermilion}, 0 18px 34px -10px rgba(20, 20, 20, 0.35)`
                              : '0 14px 24px -14px rgba(20, 20, 20, 0.42)',
                            transition: prefersReduced()
                              ? 'none'
                              : `transform 0.6s ${mainEase}, margin 0.6s ${mainEase}, box-shadow 0.4s ease`,
                          }}
                        >
                          <img
                            src={album.coverUrl}
                            alt={`${album.title} cover`}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            className="w-full h-full object-cover rounded-[2px]"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Crisp Left/Right Step Buttons inside Cover Row */}
                  {!layout.isCompact && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous cover"
                        disabled={focusedIdx === 0}
                        onClick={() => setFocusedIdx((prev) => Math.max(0, prev - 1))}
                        className="absolute left-3 top-[66px] w-8 h-8 rounded-lg border-2 border-[#141414] bg-[#F4F1EA] text-[#141414] flex items-center justify-center hover:bg-[#FF3B00] hover:text-[#F4F1EA] disabled:opacity-30 transition-colors cursor-pointer"
                        style={{ boxShadow: `2px 2px 0px ${inkColor}` }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next cover"
                        disabled={focusedIdx === ILLUSTRATED_SHELF_ALBUMS.length - 1}
                        onClick={() =>
                          setFocusedIdx((prev) =>
                            Math.min(ILLUSTRATED_SHELF_ALBUMS.length - 1, prev + 1)
                          )
                        }
                        className="absolute right-3 top-[66px] w-8 h-8 rounded-lg border-2 border-[#141414] bg-[#F4F1EA] text-[#141414] flex items-center justify-center hover:bg-[#FF3B00] hover:text-[#F4F1EA] disabled:opacity-30 transition-colors cursor-pointer"
                        style={{ boxShadow: `2px 2px 0px ${inkColor}` }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {/* Centred Editorial Caption Pill under focused cover */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none whitespace-nowrap px-3.5 py-1 rounded-full border border-[#141414]/20 bg-[#F4F1EA]/90"
                    style={{
                      top: '176px',
                      fontSize: '10.5px',
                      color: inkColor,
                      boxShadow: '2px 2px 0px rgba(20,20,20,0.12)',
                    }}
                  >
                    <span className="font-bold">{focusedCover.artist}</span>
                    <span aria-hidden="true" style={{ color: vermilion }}>
                      {' · '}
                    </span>
                    <span className="font-editorial italic font-semibold">
                      {focusedCover.title}
                    </span>
                    <span aria-hidden="true" style={{ color: softInk }}>
                      {' · '}
                    </span>
                    <span className="font-mono-tech" style={{ color: softInk }}>
                      {focusedCover.year}
                    </span>
                  </div>
                </div>

                {/* Hint low on wall above spines */}
                <div
                  className="font-mono-tech pointer-events-none absolute left-1/2 -translate-x-1/2 z-[12] uppercase whitespace-nowrap px-3 py-1 rounded-full border border-[#141414]/15 bg-[#F4F1EA]/85"
                  style={{
                    bottom: '6px',
                    fontSize: '8.5px',
                    letterSpacing: '0.12em',
                    color: inkColor,
                    opacity: recordIsOut ? 0 : 1,
                    transition: prefersReduced() ? 'none' : 'opacity 0.25s ease',
                  }}
                >
                  Click cover or pull any vinyl on the walnut credenza ↓
                </div>

                {/* Bottom-left Title Block (when a record is pulled) */}
                {pulledAlbum && (
                  <div
                    className="absolute z-[15]"
                    style={{
                      left: '28px',
                      bottom: '22px',
                      maxWidth: layout.isCompact ? '58%' : '54%',
                      opacity: detailsVisible ? 1 : 0,
                      transform: detailsVisible ? 'translateY(0)' : 'translateY(14px)',
                      transition: prefersReduced()
                        ? 'none'
                        : `opacity 0.42s ${mainEase}, transform 0.48s ${mainEase}`,
                    }}
                  >
                    <button
                      type="button"
                      onClick={putRecordBack}
                      className="font-mono-tech mb-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#141414] bg-[#F4F1EA] text-[#141414] text-[9px] font-bold uppercase tracking-wider hover:bg-[#FF3B00] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                      style={{ boxShadow: `2px 2px 0px ${inkColor}` }}
                    >
                      ← Back to Shelf
                    </button>
                    <div
                      className="font-mono-tech uppercase font-bold"
                      style={{
                        fontSize: '9.5px',
                        letterSpacing: '0.12em',
                        color: vermilion,
                        marginBottom: '6px',
                      }}
                    >
                      {pulledAlbum.artist}
                    </div>
                    <h3
                      className="uppercase font-extrabold"
                      style={{
                        fontSize: layout.isCompact ? '27px' : '44px',
                        lineHeight: 0.92,
                        letterSpacing: '-0.04em',
                        color: inkColor,
                        textWrap: 'balance',
                      }}
                    >
                      {pulledAlbum.title}
                    </h3>
                    <div
                      className="font-mono-tech uppercase tabular-nums"
                      style={{
                        fontSize: '9px',
                        letterSpacing: '0.08em',
                        color: softInk,
                        marginTop: '8px',
                      }}
                    >
                      {pulledAlbum.grade} · LP · €{pulledAlbum.price} · {pulledAlbum.year}
                    </div>
                  </div>
                )}

                {/* Audio-only hidden YouTube stream (plays music without showing the video) */}
                {pulledAlbum?.youtubeId && isPlaying && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute w-[1px] h-[1px] overflow-hidden opacity-0"
                    style={{ right: 0, bottom: 0 }}
                  >
                    <iframe
                      ref={ytIframeRef}
                      key={pulledAlbum.youtubeId}
                      src={`https://www.youtube.com/embed/${pulledAlbum.youtubeId}?autoplay=1&enablejsapi=1&controls=0&rel=0${
                        soundHintMuted ? '&mute=1' : ''
                      }`}
                      title={`${pulledAlbum.title} — ${pulledAlbum.artist} (Audio)`}
                      allow="autoplay; encrypted-media"
                      referrerPolicy="strict-origin-when-cross-origin"
                      tabIndex={-1}
                      className="w-[1px] h-[1px] border-0"
                    />
                  </div>
                )}

                {/* Bottom-right Warm Paper Tactile Player Card */}
                {pulledAlbum && (
                  <div
                    className="absolute z-[16]"
                    style={{
                      right: '28px',
                      bottom: '22px',
                      width: layout.isCompact ? 'auto' : '240px',
                      backgroundColor: 'rgba(244, 241, 234, 0.9)',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      border: `2px solid ${inkColor}`,
                      borderRadius: '10px',
                      boxShadow: `5px 5px 0px ${inkColor}`,
                      padding: layout.isCompact ? '8px 10px' : '10px 12px',
                      opacity: detailsVisible ? 1 : 0,
                      transform: detailsVisible ? 'translateY(0)' : 'translateY(14px)',
                      transition: prefersReduced()
                        ? 'none'
                        : `opacity 0.42s ${mainEase}, transform 0.48s ${mainEase}`,
                    }}
                  >
                    {!layout.isCompact && (
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="w-[40px] h-[40px] rounded-[4px] overflow-hidden shrink-0 border border-[#141414]">
                          {pulledAlbum.illustrated && pulledAlbum.coverUrl ? (
                            <img
                              src={pulledAlbum.coverUrl}
                              alt={pulledAlbum.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <PlainAlbumArt album={pulledAlbum} compact />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div
                            className="truncate font-bold"
                            style={{ fontSize: '10px', color: inkColor }}
                          >
                            {pulledAlbum.title} · {pulledAlbum.artist}
                          </div>
                          <div
                            className="truncate font-editorial italic"
                            style={{ fontSize: '10.5px', color: softInk }}
                          >
                            {pulledAlbum.firstTrack}
                          </div>
                        </div>

                        {/* 4-bar vermilion equalizer */}
                        <div
                          className="flex items-end gap-[2px] h-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          {[0, 1, 2, 3].map((bar) => (
                            <span
                              key={bar}
                              className="w-[2.5px] rounded-full"
                              style={{
                                backgroundColor: isPlaying ? vermilion : inkColor,
                                height: isPlaying ? '100%' : '28%',
                                transformOrigin: 'bottom',
                                animation: isPlaying
                                  ? `rw-eq ${0.55 + bar * 0.13}s ease-in-out infinite alternate`
                                  : 'none',
                                transition: 'height 0.2s ease, background-color 0.2s ease',
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        aria-label="Previous record"
                        onClick={() => stepShelfRecord(-1)}
                        className="p-1.5 rounded-lg border border-[#141414]/15 hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={isPlaying ? 'Pause record' : 'Play record'}
                        onClick={() => togglePlayback()}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#F4F1EA] transition-colors cursor-pointer"
                        style={{ backgroundColor: isPlaying ? vermilion : inkColor }}
                      >
                        {isPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="Next record"
                        onClick={() => stepShelfRecord(1)}
                        className="p-1.5 rounded-lg border border-[#141414]/15 hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      {pulledAlbum.youtubeUrl && (
                        <a
                          href={pulledAlbum.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${pulledAlbum.title} on YouTube`}
                          title="Open on YouTube"
                          className="p-1.5 rounded-lg border border-[#141414] bg-[#FF3B00] text-[#F4F1EA] hover:bg-[#141414] transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Pulled Record Assembly on Canvas (Sleeve + Vinyl + Tonearm) */}
              {pulledAlbum && (
                <>
                  {/* 204px Vinyl Disc behind sleeve, slides 114px right */}
                  <button
                    type="button"
                    aria-label={isPlaying ? 'Pause record' : 'Play record'}
                    onClick={() => togglePlayback()}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
                    style={{
                      position: 'absolute',
                      zIndex: 12,
                      left: `${sleeveTarget.left + 10}px`,
                      top: `${sleeveTarget.top + 10}px`,
                      width: '204px',
                      height: '204px',
                      borderRadius: '9999px',
                      transform: vinylOut ? 'translateX(114px)' : 'translateX(0px)',
                      opacity: pullPhase === 'unfolding' ? 0 : 1,
                      transition: prefersReduced()
                        ? 'none'
                        : `transform 0.8s ${mainEase}, opacity 0.25s ease`,
                      pointerEvents: pullPhase === 'open' ? 'auto' : 'none',
                    }}
                  >
                    <div
                      className="relative w-full h-full rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, #18181A 0%, #111113 62%, #1E1E22 63%, #0D0D0F 100%)',
                        boxShadow: '0 22px 42px -12px rgba(20, 20, 20, 0.45)',
                        animation:
                          isPlaying && !prefersReduced()
                            ? 'rw-spin 1.8s linear infinite'
                            : 'none',
                      }}
                    >
                      {/* Concentric micro grooves */}
                      <div
                        className="absolute inset-2 rounded-full pointer-events-none opacity-45"
                        style={{
                          backgroundImage:
                            'repeating-radial-gradient(circle at center, rgba(244,241,234,0.14) 0px, rgba(244,241,234,0.14) 1px, transparent 1px, transparent 4px)',
                        }}
                      />
                      {/* Subtle vinyl sheen */}
                      <div
                        className="absolute inset-0 rounded-full pointer-events-none opacity-30"
                        style={{
                          background:
                            'conic-gradient(from 35deg, transparent 0deg, rgba(244,241,234,0.22) 45deg, transparent 90deg, transparent 180deg, rgba(244,241,234,0.18) 225deg, transparent 270deg)',
                        }}
                      />
                      {/* Centre label in a shade of album color + vermilion spindle ring */}
                      <div
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex flex-col items-center justify-center p-2 text-center border-2 border-[#141414]"
                        style={{
                          width: '74px',
                          height: '74px',
                          backgroundColor: isDarkColor(pulledAlbum.spineColor)
                            ? adjustHex(pulledAlbum.spineColor, 20)
                            : adjustHex(pulledAlbum.spineColor, -10),
                          color: isDarkColor(pulledAlbum.spineColor)
                            ? paperColor
                            : inkColor,
                        }}
                      >
                        <span
                          className="uppercase font-extrabold truncate max-w-[58px]"
                          style={{ fontSize: '6px', letterSpacing: '0.06em' }}
                        >
                          {pulledAlbum.title}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full my-1 border border-[#141414]"
                          style={{ backgroundColor: vermilion }}
                        />
                        <span
                          className="font-mono-tech truncate max-w-[58px] opacity-80"
                          style={{ fontSize: '5px' }}
                        >
                          33 RPM
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Tonearm to the right of disc (-8 deg resting, +27 deg playing) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none"
                    style={{
                      position: 'absolute',
                      zIndex: 13,
                      left: `${sleeveTarget.left + 10 + 114 + 204 - 8}px`,
                      top: `${sleeveTarget.top + 22}px`,
                      opacity: vinylOut ? 1 : 0,
                      transition: prefersReduced() ? 'none' : 'opacity 0.35s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '16px',
                        height: '116px',
                        transformOrigin: '8px 8px',
                        transform: isPlaying ? 'rotate(27deg)' : 'rotate(-8deg)',
                        transition: prefersReduced()
                          ? 'none'
                          : `transform 0.9s ${mainEase}`,
                      }}
                    >
                      {/* Round pivot */}
                      <div
                        className="rounded-full flex items-center justify-center"
                        style={{
                          width: '16px',
                          height: '16px',
                          backgroundColor: inkColor,
                          boxShadow: '0 2px 6px rgba(20,20,20,0.32)',
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: paperColor }}
                        />
                      </div>
                      {/* Thin 96px rod */}
                      <div
                        style={{
                          width: '2px',
                          height: '96px',
                          marginLeft: '7px',
                          marginTop: '-2px',
                          backgroundColor: inkColor,
                        }}
                      />
                      {/* Small angled headshell with vermilion stylus dot */}
                      <div
                        className="flex items-end justify-center pb-0.5"
                        style={{
                          width: '7px',
                          height: '13px',
                          marginLeft: '4px',
                          marginTop: '-2px',
                          backgroundColor: inkColor,
                          borderRadius: '1px',
                          transform: 'rotate(18deg)',
                        }}
                      >
                        <span
                          className="w-1 h-1 rounded-full"
                          style={{ backgroundColor: vermilion }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 224 x 224 Sleeve Unfolding from Spine */}
                  <button
                    key={pulledAlbum.id}
                    ref={sleeveBtnRef}
                    type="button"
                    aria-label="Put the record back"
                    onClick={putRecordBack}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B00]"
                    style={{
                      position: 'absolute',
                      zIndex: 14,
                      left: `${sleeveTarget.left}px`,
                      top: `${sleeveTarget.top}px`,
                      width: `${sleeveTarget.size}px`,
                      height: `${sleeveTarget.size}px`,
                      borderRadius: '4px',
                      border: `2px solid ${inkColor}`,
                      overflow: 'hidden',
                      transformOrigin: 'top left',
                      boxShadow: `10px 14px 28px -8px rgba(20, 20, 20, 0.28)`,
                    }}
                  >
                    {pulledAlbum.illustrated && pulledAlbum.coverUrl ? (
                      <img
                        src={pulledAlbum.coverUrl}
                        alt={`${pulledAlbum.title} sleeve`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <PlainAlbumArt album={pulledAlbum} />
                    )}
                  </button>
                </>
              )}

              {/* Soft realistic contact shadow on the real walnut credenza top */}
              <div
                aria-hidden="true"
                className="pointer-events-none"
                style={{
                  position: 'absolute',
                  left: '460px',
                  top: '623px',
                  width: '668px',
                  height: '7px',
                  background: 'rgba(20, 14, 10, 0.45)',
                  filter: 'blur(4px)',
                  borderRadius: '9999px',
                  zIndex: 4,
                }}
              />

              {/* Shelf of spines resting directly on the real walnut credenza (feet at y = 626) */}
              <div className="absolute inset-0 z-[10] pointer-events-none">
                {layout.visibleSpines.map((album) => {
                  const spineH = Math.round((album.spineHeight - 101) * 0.85 + 80);
                  const x = layout.shelfStartX + album.shelfIndex * 14.9;
                  const top = 626 - spineH;
                  const isPulled = pulledAlbum?.id === album.id;
                  const isHovered = hoveredShelfIdx === album.shelfIndex;
                  const textColor = album.lightText ? paperColor : inkColor;
                  const liftY = isPulled ? -28 : isHovered ? -10 : 0;

                  return (
                    <div
                      key={album.id}
                      style={{
                        position: 'absolute',
                        left: `${x}px`,
                        top: `${top}px`,
                        width: '14.1px',
                        height: `${spineH}px`,
                        pointerEvents: 'auto',
                      }}
                    >
                      {/* Tooltip above hovered / focused spine */}
                      {isHovered && !isPulled && (
                        <div
                          role="tooltip"
                          className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1.5 rounded-[5px] z-[30] border border-[#FF3B00]"
                          style={{
                            bottom: 'calc(100% + 14px)',
                            backgroundColor: inkColor,
                            color: paperColor,
                            boxShadow: `3px 3px 0px ${vermilion}`,
                          }}
                        >
                          <div style={{ fontSize: '10px', fontWeight: 700 }}>
                            {album.title}
                          </div>
                          <div
                            className="font-mono-tech"
                            style={{ fontSize: '9px', color: '#F4F1EA', opacity: 0.7 }}
                          >
                            {album.artist}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        aria-label={`${album.title} by ${album.artist}`}
                        onMouseEnter={() => setHoveredShelfIdx(album.shelfIndex)}
                        onMouseLeave={() =>
                          setHoveredShelfIdx((cur) => (cur === album.shelfIndex ? null : cur))
                        }
                        onFocus={() => setHoveredShelfIdx(album.shelfIndex)}
                        onBlur={() =>
                          setHoveredShelfIdx((cur) => (cur === album.shelfIndex ? null : cur))
                        }
                        onClick={() => {
                          if (isPulled) putRecordBack();
                          else pullRecord(album);
                        }}
                        className="w-full h-full flex flex-col items-center justify-between py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B00]"
                        style={{
                          backgroundColor: album.spineColor,
                          color: textColor,
                          borderTop: '1px solid rgba(20, 20, 20, 0.35)',
                          borderLeft: '1px solid rgba(20, 20, 20, 0.28)',
                          borderRight: '1px solid rgba(20, 20, 20, 0.35)',
                          borderRadius: '2px 2px 0 0',
                          boxShadow:
                            'inset 1.5px 0 0 rgba(255,255,255,0.2), inset -1.5px 0 0 rgba(0,0,0,0.2)',
                          transformOrigin: '50% 100%',
                          transform: `translateY(${liftY}px) rotate(${album.spineTilt}deg)`,
                          filter: isPulled ? 'brightness(0.76)' : 'brightness(1)',
                          transition: prefersReduced()
                            ? 'none'
                            : `transform 0.24s ${mainEase}, filter 0.24s ease`,
                        }}
                      >
                        {/* Bottom-to-top title & artist */}
                        <div
                          className="flex items-center gap-1 overflow-hidden flex-1 w-full justify-center"
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                          }}
                        >
                          <span
                            className="uppercase truncate max-h-[62%]"
                            style={{
                              fontSize: '5.8px',
                              fontWeight: 800,
                              letterSpacing: '0.02em',
                            }}
                          >
                            {album.title}
                          </span>
                          <span
                            className="font-mono-tech truncate max-h-[32%]"
                            style={{
                              fontSize: '4.6px',
                              opacity: 0.78,
                            }}
                          >
                            {album.artist}
                          </span>
                        </div>

                        {/* Small record glyph at foot */}
                        <span
                          aria-hidden="true"
                          className="rounded-full flex items-center justify-center shrink-0"
                          style={{
                            width: '6px',
                            height: '6px',
                            border: `1px solid ${isPulled ? vermilion : textColor}`,
                            opacity: isPulled ? 1 : 0.8,
                          }}
                        >
                          <span
                            className="rounded-full"
                            style={{
                              width: '2px',
                              height: '2px',
                              backgroundColor: isPulled ? vermilion : textColor,
                            }}
                          />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* First Up Playlist — Krishna's Featured YouTube Songs */}
        <Reveal delay={0.14}>
          <div className="mt-6 rounded-2xl border-2 border-[#141414] bg-[#F4F1EA] p-4 sm:p-5 shadow-[6px_6px_0px_#141414]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#141414]/15">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-[#FF3B00] text-[#F4F1EA] flex items-center justify-center border border-[#141414]">
                  <Music2 className="w-3.5 h-3.5" />
                </span>
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#FF3B00] font-bold">
                    First On The Turntable · Featured Queue
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#141414] leading-tight">
                    {ownerName.split(' ')[0]}’s Top {FEATURED_YOUTUBE_ALBUMS.length} Tracks
                  </h3>
                </div>
              </div>
              <span className="font-mono-tech text-[11px] text-[#5C5952]">
                Click any song to play audio only on the turntable
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {FEATURED_YOUTUBE_ALBUMS.map((song, idx) => {
                const isSelected = pulledAlbum?.id === song.id;
                const isSongPlaying = isSelected && isPlaying;
                return (
                  <div
                    key={song.id}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border-2 transition-all ${
                      isSelected
                        ? 'bg-[#141414] text-[#F4F1EA] border-[#FF3B00] shadow-[3px_3px_0px_#FF3B00]'
                        : 'bg-white/75 text-[#141414] border-[#141414]/20 hover:border-[#141414]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isSelected && pullPhase === 'open') {
                          togglePlayback(song);
                        } else {
                          pullRecord(song, true);
                        }
                      }}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-[#141414]/25 bg-[#141414]">
                        {song.coverUrl && (
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span
                          className={`absolute inset-0 flex items-center justify-center transition-colors ${
                            isSongPlaying
                              ? 'bg-[#FF3B00]/80 text-white'
                              : 'bg-black/35 text-white hover:bg-[#FF3B00]/80'
                          }`}
                        >
                          {isSongPlaying ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 ml-0.5" />
                          )}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono-tech text-[10px] font-bold text-[#FF3B00]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-xs font-extrabold truncate">{song.title}</span>
                        </div>
                        <div
                          className={`text-[11px] truncate ${
                            isSelected ? 'text-[#F4F1EA]/70' : 'text-[#5C5952]'
                          }`}
                        >
                          {song.artist}
                        </div>
                      </div>
                    </button>

                    {song.youtubeUrl && (
                      <a
                        href={song.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Watch ${song.title} on YouTube`}
                        title="Open on YouTube"
                        className={`p-1.5 rounded-lg border shrink-0 transition-colors ${
                          isSelected
                            ? 'border-white/20 text-[#F4F1EA] hover:bg-[#FF3B00]'
                            : 'border-[#141414]/20 text-[#141414] hover:bg-[#FF3B00] hover:text-[#F4F1EA] hover:border-[#141414]'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
