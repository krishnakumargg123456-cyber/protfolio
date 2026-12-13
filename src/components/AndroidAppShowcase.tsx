import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FolderGit2,
  IdCard,
  Maximize2,
  PlayCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import kampusHeroImg from '../assets/images/kampus_campus_hero.jpg';
import kampusIconImg from '../assets/images/kampus_icon.png';
import { AndroidAppProfile } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface AndroidAppShowcaseProps {
  androidApp: AndroidAppProfile;
}

type ScreenId = 'video' | 'home' | 'id' | 'ai' | 'poster';
type DetailTab = 'overview' | 'install' | 'specs';

const WALKTHROUGH_VIDEO_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-12-13_at_5.12.41_PM_bb277ad0.mp4';

const GALLERY_SCREENS: {
  id: ScreenId;
  label: string;
  caption: string;
  badge: string;
}[] = [
  {
    id: 'video',
    label: '01. App Walkthrough',
    caption: 'Complete KAMPUS mobile walkthrough — Launch, Digital ID, Study Hub & AI',
    badge: 'Video Demo',
  },
  {
    id: 'home',
    label: '02. Campus Home',
    caption: 'Academic dashboard, quick modules & live campus updates',
    badge: 'Home UI',
  },
  {
    id: 'id',
    label: '03. Digital Student ID',
    caption: 'QR-verified university identity pass built into KAMPUS',
    badge: 'KAMPUS ID',
  },
  {
    id: 'ai',
    label: '04. KAMPUS AI & Rooms',
    caption: 'Gemini AI study copilot, flashcards & 24/7 WebSocket rooms',
    badge: 'Gemini AI',
  },
  {
    id: 'poster',
    label: '05. Release Showcase',
    caption: 'Full KAMPUS multi-screen Android showcase poster',
    badge: 'Showcase',
  },
];

const QUICK_MODULES = [
  { label: 'Career & Placements', icon: Briefcase },
  { label: 'College Explorer', icon: Building2 },
  { label: 'KAMPUS Market', icon: Store },
  { label: 'Student Toolkit', icon: Wrench },
  { label: 'KAMPUS ID', icon: IdCard },
  { label: 'Study Hub', icon: BookOpen },
  { label: 'KAMPUS AI', icon: Sparkles },
  { label: 'Community', icon: Users },
];

export const AndroidAppShowcase: React.FC<AndroidAppShowcaseProps> = ({
  androidApp,
}) => {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('video');
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  // Subtle interactive 3D tilt for the smartphone frame
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const tiltX = useSpring(rawRx, { stiffness: 180, damping: 22 });
  const tiltY = useSpring(rawRy, { stiffness: 180, damping: 22 });

  const handlePhoneMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-py * 7);
    rawRy.set(px * 8);
  };

  const handlePhoneLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
  };

  const normalizedApkUrl = androidApp.apkDownloadUrl.trim();
  const hasRealApkUrl = /^https?:\/\/.+/i.test(normalizedApkUrl);
  const hasLiveWeb = Boolean(androidApp.liveWebUrl && /^https?:\/\/.+/i.test(androidApp.liveWebUrl));

  const renderWalkthroughVideo = (large = false) => {
    const sizeClass = large ? 'max-w-[380px] max-h-[70vh]' : 'max-w-[330px]';
    return (
      <div
        className={`relative mx-auto w-full ${sizeClass} aspect-[9/16] rounded-2xl overflow-hidden bg-[#0A1328] border border-white/15 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.88),0_0_48px_-14px_rgba(255,59,0,0.22)]`}
      >
        <video
          src={WALKTHROUGH_VIDEO_SRC}
          poster="/assets/aistudio/image_b7ac451d.png"
          controls
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="KAMPUS Android application full walkthrough video"
          className="w-full h-full object-contain bg-[#0A1328]"
        />
      </div>
    );
  };

  const renderPhoneViewport = (large = false) => {
    const sizeClass = large ? 'max-w-[340px]' : 'max-w-[292px]';
    return (
      <div
        className={`relative mx-auto w-full ${sizeClass} rounded-[2.65rem] p-[9px] bg-gradient-to-b from-[#30384B] via-[#171B26] to-[#0E1118] border border-white/20 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.85),0_0_50px_-12px_rgba(255,59,0,0.2)]`}
      >
        {/* Side Hardware Buttons */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-28 w-[3px] h-12 rounded-r bg-[#4B5568]"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-44 w-[3px] h-16 rounded-r bg-[#3E4759]"
        />

        {/* Inner AMOLED Display */}
        <div className="relative rounded-[2.15rem] overflow-hidden bg-[#0A1328] text-[#F4F1EA] border border-white/10 aspect-[9/19.2] flex flex-col">
          {/* Android Punch-Hole Status Bar */}
          <div className="relative z-20 px-5 pt-2.5 pb-1.5 flex items-center justify-between text-[10px] font-mono-tech text-white/80 bg-[#0A1328]/90">
            <span>9:41</span>
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full bg-[#050608] border border-white/15"
            />
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-1.5 rounded-[1px] bg-emerald-400" />
              <span>5G</span>
            </span>
          </div>

          <AnimatePresence mode="wait">
            {activeScreen === 'home' && (
              <motion.div
                key="screen-home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col justify-between bg-[#F7F8FC] text-[#0F1E3C] overflow-hidden"
              >
                <div className="p-3 space-y-2.5 overflow-hidden">
                  {/* App Header Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={kampusIconImg}
                        alt="KAMPUS app icon"
                        className="w-7 h-7 rounded-lg object-cover border border-[#0F1E3C]/10"
                      />
                      <div>
                        <div className="text-[11px] font-extrabold leading-none text-[#0F1E3C]">
                          Good Afternoon, Krishna
                        </div>
                        <div className="text-[9px] text-[#5C667E] mt-0.5">
                          GLA University · Sem 4
                        </div>
                      </div>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-[#0F224A] text-[#FACC15] text-[8px] font-mono-tech font-bold">
                      {androidApp.version}
                    </span>
                  </div>

                  {/* Hero Campus Banner */}
                  <div className="relative rounded-xl overflow-hidden h-24 border border-[#0F1E3C]/10">
                    <img
                      src={kampusHeroImg}
                      alt="GLA University campus banner inside KAMPUS"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0A1736]/92 via-[#0A1736]/70 to-transparent p-2.5 flex flex-col justify-between">
                      <span className="text-[8px] font-mono-tech uppercase tracking-wider text-[#FACC15] font-bold">
                        CAMPUS LIFE
                      </span>
                      <div>
                        <div className="text-xs font-extrabold text-white leading-tight">
                          Your Campus. One Connected Space.
                        </div>
                        <div className="text-[8.5px] text-white/80 mt-0.5">
                          Events, AI study rooms & student services
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4x2 Quick Action Tiles */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {QUICK_MODULES.map((mod) => {
                      const Icon = mod.icon;
                      return (
                        <div
                          key={mod.label}
                          className="rounded-lg bg-white border border-[#0F1E3C]/10 p-1.5 flex flex-col items-center text-center gap-1 shadow-[0_1px_2px_rgba(15,30,60,0.06)]"
                        >
                          <div className="w-6 h-6 rounded-md bg-[#EEF2FA] text-[#0F224A] flex items-center justify-center">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-[7.5px] font-semibold leading-[1.15] text-[#1D2A4A] line-clamp-2">
                            {mod.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Academic Snapshot Card */}
                  <div className="rounded-xl bg-[#0F224A] text-white p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[9px] font-mono-tech text-[#FACC15]">
                        STUDY STREAK · ACTIVE
                      </div>
                      <div className="text-[11px] font-bold mt-0.5">
                        Notes, PYQs & KAMPUS AI Ready
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#FACC15] shrink-0" />
                  </div>
                </div>

                {/* Android Bottom Tabs */}
                <div className="bg-white border-t border-[#0F1E3C]/10 px-3 py-2 grid grid-cols-5 text-center text-[8px] font-semibold text-[#5C667E]">
                  <span className="text-[#0F224A] font-bold">Home</span>
                  <span>Study</span>
                  <span>Rooms</span>
                  <span>AI</span>
                  <span>More</span>
                </div>
              </motion.div>
            )}

            {activeScreen === 'id' && (
              <motion.div
                key="screen-id"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col justify-between bg-[#F7F8FC] text-[#0F1E3C] p-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#0F1E3C]/10">
                  <span className="text-xs font-extrabold">Student Identity Card</span>
                  <span className="text-[9px] font-mono-tech text-emerald-700 font-bold">
                    VERIFIED
                  </span>
                </div>

                <div className="rounded-2xl overflow-hidden border border-[#0F1E3C]/15 bg-white shadow-md my-auto">
                  <div className="bg-[#0F224A] text-white px-3.5 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <img
                        src={kampusIconImg}
                        alt="KAMPUS"
                        className="w-6 h-6 rounded-md object-cover"
                      />
                      <div>
                        <div className="text-[10px] font-extrabold tracking-wide">KAMPUS</div>
                        <div className="text-[8px] text-[#FACC15]">Digital Campus ID</div>
                      </div>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  </div>

                  <div className="p-3.5 text-center space-y-2.5">
                    <img
                      src="/assets/aistudio/image_b46f06b4.png"
                      alt="Krishna Kumar Gupta student portrait"
                      className="w-16 h-16 rounded-full mx-auto object-cover object-top border-2 border-[#0F224A]"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-[#0F1E3C]">Krishna Kumar</div>
                      <div className="text-[10px] font-semibold text-[#475569]">
                        B.Tech CSE · GLA University
                      </div>
                    </div>

                    <div className="mx-auto w-24 h-24 rounded-xl bg-[#F4F6FB] border border-[#0F1E3C]/15 flex items-center justify-center">
                      <QrCode className="w-16 h-16 text-[#0F224A]" strokeWidth={1.6} />
                    </div>

                    <div className="inline-block px-2.5 py-0.5 rounded-md bg-[#EEF2FA] text-[9px] font-mono-tech font-bold text-[#0F224A]">
                      ID: {androidApp.packageId}
                    </div>
                  </div>
                </div>

                <div className="text-center text-[9px] font-mono-tech text-[#5C667E]">
                  Offline QR verification · Android Secure Store
                </div>
              </motion.div>
            )}

            {activeScreen === 'ai' && (
              <motion.div
                key="screen-ai"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col justify-between bg-[#0B1224] text-[#F4F1EA] p-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#FACC15]" />
                      <span className="text-xs font-extrabold">KAMPUS AI Copilot</span>
                    </div>
                    <span className="text-[9px] font-mono-tech text-emerald-400">ONLINE</span>
                  </div>

                  <div className="rounded-xl bg-[#131F3D] border border-white/10 p-2.5 text-[10px] leading-relaxed">
                    <div className="text-[8px] font-mono-tech text-[#FACC15] mb-1">
                      GEMINI STUDY ASSISTANT
                    </div>
                    Generate flashcards from your DBMS PDF, practice timed quizzes, or solve DSA doubts step by step.
                  </div>

                  <div className="space-y-1.5">
                    {[
                      { title: 'Document Analyzer', tag: 'PDF -> Notes' },
                      { title: 'Smart Flashcards & Quizzes', tag: 'Active Recall' },
                      { title: '24/7 Live Study Rooms', tag: 'WebSocket Live' },
                    ].map((card) => (
                      <div
                        key={card.title}
                        className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 flex items-center justify-between"
                      >
                        <span className="text-[10px] font-semibold">{card.title}</span>
                        <span className="text-[8.5px] font-mono-tech text-[#FF3B00]">
                          {card.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-[#131F3D] border border-[#FF3B00]/40 p-2.5 flex items-center justify-between">
                  <span className="text-[9.5px] text-white/80">
                    Ask KAMPUS AI anything...
                  </span>
                  <span className="px-2 py-1 rounded bg-[#FF3B00] text-[9px] font-bold text-white">
                    Ask
                  </span>
                </div>
              </motion.div>
            )}

            {activeScreen === 'poster' && (
              <motion.div
                key="screen-poster"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex-1 bg-[#0A1328] flex flex-col justify-between"
              >
                <div className="flex-1 flex items-center justify-center p-2">
                  <img
                    src="/assets/aistudio/image_b7ac451d.png"
                    alt="KAMPUS Android App multi-screen preview"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
                <div className="px-3 py-2 text-center text-[9px] font-mono-tech text-white/75 border-t border-white/10">
                  {androidApp.appName} · {androidApp.version} · {androidApp.fileSize}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  };

  return (
    <section
      id="android-app"
      className="relative bg-[#060709] text-[#F4F1EA] py-16 sm:py-24 px-4 sm:px-8 overflow-hidden scroll-mt-14"
    >
      {/* Elegant Dark Atmospheric Gradients + Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 22% 35%, rgba(15, 42, 92, 0.42) 0%, transparent 70%), radial-gradient(ellipse 55% 45% at 85% 75%, rgba(255, 59, 0, 0.14) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244,241,234,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,241,234,0.18) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="05"
            kicker="Android Application"
            title={`${androidApp.appName} Mobile`}
            accentWord="APK"
            subtitle="Dedicated native Android build — React Native, Expo SDK 52, PostgreSQL & Gemini AI"
            theme="noir"
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: Interactive Android Smartphone Mockup & Screenshots Gallery */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.08}>
              <div
                onMouseMove={handlePhoneMove}
                onMouseLeave={handlePhoneLeave}
                className="relative rounded-3xl bg-gradient-to-b from-[#111829]/90 to-[#0B0E17]/95 border border-white/12 p-6 sm:p-8 perspective-1200"
              >
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="inline-flex items-center gap-2 text-xs font-mono-tech text-[#FACC15]">
                    {activeScreen === 'video' ? (
                      <PlayCircle className="w-3.5 h-3.5 text-[#FF3B00]" />
                    ) : (
                      <Smartphone className="w-3.5 h-3.5 text-[#FF3B00]" />
                    )}
                    <span>
                      {activeScreen === 'video'
                        ? 'APP WALKTHROUGH VIDEO'
                        : 'ANDROID DEVICE PREVIEW'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/8 hover:bg-[#FF3B00] text-[11px] font-mono-tech text-[#F4F1EA] border border-white/10 transition-colors cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Zoom</span>
                  </button>
                </div>

                {activeScreen === 'video' ? (
                  renderWalkthroughVideo(false)
                ) : (
                  <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="preserve-3d">
                    {renderPhoneViewport(false)}
                  </motion.div>
                )}

                {/* Application Screenshots Gallery */}
                <div className="mt-7 pt-5 border-t border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F4F1EA]/65">
                      App Video & Screenshots Gallery
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#FF3B00]">
                      {GALLERY_SCREENS.findIndex((s) => s.id === activeScreen) + 1} /{' '}
                      {GALLERY_SCREENS.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                    {GALLERY_SCREENS.map((screen) => {
                      const active = activeScreen === screen.id;
                      return (
                        <button
                          key={screen.id}
                          type="button"
                          onClick={() => setActiveScreen(screen.id)}
                          aria-pressed={active}
                          className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#FF3B00]/15 border-[#FF3B00] text-[#F4F1EA]'
                              : 'bg-white/[0.03] border-white/10 text-[#F4F1EA]/70 hover:border-white/25 hover:text-[#F4F1EA]'
                          }`}
                        >
                          <div className="font-mono-tech text-[10px] font-bold text-[#FACC15]">
                            {screen.badge}
                          </div>
                          <div className="text-xs font-bold mt-0.5 truncate">{screen.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* RIGHT: Overview, Download APK, GitHub, Live Demo, Stack & Install Guide */}
          <div className="lg:col-span-7 space-y-6">
            <Reveal delay={0.12}>
              <div className="rounded-3xl bg-gradient-to-br from-[#121622]/95 via-[#0E111B]/95 to-[#090B10]/95 border border-white/12 p-6 sm:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-7">
                {/* App Identity Lockup */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-white/10">
                  <div className="flex items-center gap-4">
                    <img
                      src={kampusIconImg}
                      alt={`${androidApp.appName} Android application icon`}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/20 shadow-lg shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#FF3B00] font-bold">
                        <span>ANDROID APK BUILD</span>
                        <span aria-hidden="true" className="text-white/30">
                          ·
                        </span>
                        <span className="text-[#FACC15]">{androidApp.packageId}</span>
                      </div>
                      <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F4F1EA] mt-1">
                        {androidApp.appName}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F4F1EA]/70 mt-0.5">
                        {androidApp.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Version & File Size Readout */}
                  <div className="flex items-center gap-4 text-right font-mono-tech">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F4F1EA]/50">
                        Version
                      </div>
                      <div className="text-sm font-bold text-[#F4F1EA] tabular-nums">
                        {androidApp.version} (Build {androidApp.versionCode})
                      </div>
                    </div>
                    <div className="h-8 w-px bg-white/15" />
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#F4F1EA]/50">
                        APK Size
                      </div>
                      <div className="text-sm font-bold text-[#FACC15] tabular-nums">
                        ~{androidApp.fileSize}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Project Overview */}
                <div>
                  <h4 className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#FF3B00] font-bold mb-2">
                    Project Overview
                  </h4>
                  <p className="text-sm sm:text-base text-[#F4F1EA]/85 leading-relaxed">
                    {androidApp.overview}
                  </p>
                </div>

                {/* Primary Actions: Download APK, GitHub Repository, Live Web Demo (conditional) */}
                <div className="flex flex-wrap items-center gap-3">
                  {hasRealApkUrl ? (
                    <a
                      href={normalizedApkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#FF3B00] hover:bg-[#D93200] text-[#F4F1EA] text-sm font-bold transition-colors shadow-[0_10px_25px_-8px_rgba(255,59,0,0.6)] whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download APK ({androidApp.fileSize})</span>
                    </a>
                  ) : (
                    <a
                      href={`${androidApp.githubUrl}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#FF3B00] hover:bg-[#D93200] text-[#F4F1EA] text-sm font-bold transition-colors shadow-[0_10px_25px_-8px_rgba(255,59,0,0.6)] whitespace-nowrap shrink-0"
                    >
                      <Download className="w-4 h-4" />
                      <span>APK Releases ({androidApp.fileSize})</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}

                  <a
                    href={androidApp.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 text-[#F4F1EA] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <FolderGit2 className="w-4 h-4 text-[#FACC15]" />
                    <span>GitHub Repository</span>
                    <ArrowUpRight className="w-4 h-4 opacity-75" />
                  </a>

                  {hasLiveWeb && androidApp.liveWebUrl && (
                    <a
                      href={androidApp.liveWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Live Web Demo</span>
                    </a>
                  )}
                </div>

                {/* Section Tabs: Features & Stack | Android Install Guide | Release Specs */}
                <div className="pt-2">
                  <div
                    role="tablist"
                    aria-label="Android app details"
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10 mb-5"
                  >
                    {(
                      [
                        { id: 'overview', label: 'Features & Stack' },
                        { id: 'install', label: 'Android Install Guide' },
                        { id: 'specs', label: 'APK & Build Specs' },
                      ] as const
                    ).map((tab) => {
                      const active = detailTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setDetailTab(tab.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#F4F1EA] text-[#141414]'
                              : 'text-[#F4F1EA]/70 hover:text-[#F4F1EA]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence mode="wait">
                    {detailTab === 'overview' && (
                      <motion.div
                        key="tab-overview"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-6"
                      >
                        <div>
                          <h5 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F4F1EA]/55 mb-3">
                            Key Application Features
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {androidApp.features.map((feat) => (
                              <div
                                key={feat}
                                className="flex items-start gap-2.5 text-sm text-[#F4F1EA]/90"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#FF3B00] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                          <h5 className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F4F1EA]/55 mb-3 flex items-center gap-1.5">
                            <Cpu className="w-3.5 h-3.5 text-[#FACC15]" />
                            <span>Technology Stack</span>
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {androidApp.techStack.map((tech) => (
                              <span
                                key={tech}
                                className="px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-xs font-mono-tech text-[#F4F1EA]"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {detailTab === 'install' && (
                      <motion.div
                        key="tab-install"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              step: '01',
                              title: 'Download the APK',
                              body: `Tap "Download APK (${androidApp.fileSize})" on your Android phone or transfer the .apk file from desktop.`,
                            },
                            {
                              step: '02',
                              title: 'Allow Unknown Sources',
                              body: 'In Android Settings -> Security / Special App Access, allow "Install unknown apps" for Chrome or Files.',
                            },
                            {
                              step: '03',
                              title: 'Install KAMPUS',
                              body: 'Open the downloaded KAMPUS .apk from your Notifications or Downloads folder and tap Install.',
                            },
                            {
                              step: '04',
                              title: 'Verify & Explore',
                              body: 'Launch KAMPUS, sign in with your campus email & OTP verification, and access your Digital ID & AI Copilot.',
                            },
                          ].map((item) => (
                            <div
                              key={item.step}
                              className="p-4 rounded-xl bg-white/[0.04] border border-white/10"
                            >
                              <div className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                                STEP {item.step}
                              </div>
                              <div className="text-sm font-bold text-[#F4F1EA] mt-1">
                                {item.title}
                              </div>
                              <p className="text-xs text-[#F4F1EA]/70 mt-1 leading-relaxed">
                                {item.body}
                              </p>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs font-mono-tech text-[#F4F1EA]/60">
                          Requires {androidApp.minAndroid} · Target {androidApp.targetSdk}
                        </p>
                      </motion.div>
                    )}

                    {detailTab === 'specs' && (
                      <motion.div
                        key="tab-specs"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                          {[
                            { label: 'Application Name', value: androidApp.appName },
                            { label: 'Package ID', value: androidApp.packageId },
                            {
                              label: 'Release Version',
                              value: `${androidApp.version} (versionCode ${androidApp.versionCode})`,
                            },
                            { label: 'APK File Size', value: `Approx. ${androidApp.fileSize}` },
                            { label: 'Minimum Android', value: androidApp.minAndroid },
                            { label: 'Target SDK', value: androidApp.targetSdk },
                          ].map((row) => (
                            <div
                              key={row.label}
                              className="py-2 border-b border-white/10 flex items-baseline justify-between gap-2"
                            >
                              <span className="text-xs font-mono-tech text-[#F4F1EA]/55">
                                {row.label}
                              </span>
                              <span className="font-semibold text-[#F4F1EA] text-right">
                                {row.value}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <span className="text-[#F4F1EA]/65">
                            {hasRealApkUrl
                              ? 'Direct external HTTPS APK download active.'
                              : 'APK releases and source builds are published via GitHub Releases.'}
                          </span>
                          <a
                            href={`${androidApp.githubUrl}/releases`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono-tech font-bold text-[#FACC15] hover:text-[#FF3B00] transition-colors"
                          >
                            <span>View GitHub Releases</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Enlarged Mobile Mockup / Screenshot Gallery */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full rounded-3xl bg-[#0D111D] border border-white/15 p-6 sm:p-8 text-[#F4F1EA]"
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <span className="font-mono-tech text-xs text-[#FF3B00] font-bold">
                    KAMPUS ANDROID SCREENSHOTS
                  </span>
                  <h4 className="text-lg font-extrabold mt-0.5">
                    {GALLERY_SCREENS.find((s) => s.id === activeScreen)?.caption}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close screenshot preview"
                  className="p-2 rounded-lg bg-white/10 hover:bg-[#FF3B00] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 w-full">
                  {activeScreen === 'video' ? (
                    renderWalkthroughVideo(true)
                  ) : activeScreen === 'poster' ? (
                    <img
                      src="/assets/aistudio/image_b7ac451d.png"
                      alt="KAMPUS showcase"
                      className="w-full max-h-[64vh] object-contain rounded-2xl mx-auto"
                    />
                  ) : (
                    renderPhoneViewport(true)
                  )}
                </div>

                <div className="w-full md:w-56 space-y-2 shrink-0">
                  {GALLERY_SCREENS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveScreen(s.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                        activeScreen === s.id
                          ? 'bg-[#FF3B00] text-[#F4F1EA] border-[#FF3B00]'
                          : 'bg-white/5 text-[#F4F1EA]/80 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-bold">{s.label}</div>
                      <div className="text-[11px] opacity-75 mt-0.5">{s.caption}</div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
