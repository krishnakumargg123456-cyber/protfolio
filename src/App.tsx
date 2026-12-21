import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminStudioPanel } from './components/AdminStudioPanel';
import { AndroidAppShowcase } from './components/AndroidAppShowcase';
import { BookshelfSection } from './components/BookshelfSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ContainerDepotSection } from './components/ContainerDepotSection';
import { DotFollower } from './components/DotFollower';
import { HeroSection } from './components/HeroSection';
import { KineticMarquee } from './components/KineticMarquee';
import { MotionBackdrop } from './components/MotionBackdrop';
import { Navbar } from './components/Navbar';
import { PocketContactConsole } from './components/PocketContactConsole';
import { RecordWallSection } from './components/RecordWallSection';
import { ScrollProgressTop } from './components/ScrollProgressTop';
import { TornEdge } from './components/TornEdge';
import { WindingTimeline } from './components/WindingTimeline';
import { WorksDeckSection } from './components/WorksDeckSection';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import { InboxMessage, PortfolioData } from './types/portfolio';
import {
  clearPortfolioData,
  INBOX_STORAGE_KEY,
  isStudioAuthenticated,
  loadInboxMessages,
  loadPortfolioData,
  PORTFOLIO_STORAGE_KEY,
  saveInboxMessages,
  savePortfolioData,
  setStudioAuthenticated,
} from './utils/portfolioStorage';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(() => loadPortfolioData());
  const [messages, setMessages] = useState<InboxMessage[]>(() => loadInboxMessages());
  const [started, setStarted] = useState(false);

  // Sync edits & visitor messages across tabs cleanly
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PORTFOLIO_STORAGE_KEY) {
        setPortfolio(loadPortfolioData());
      } else if (e.key === INBOX_STORAGE_KEY) {
        setMessages(loadInboxMessages());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const unreadCount = messages.filter((m) => !m.read).length;

  const handleMessageSent = (msg: InboxMessage) => {
    setMessages((prev) => [msg, ...prev]);
  };

  const handleUpdateMessages = (next: InboxMessage[]) => {
    saveInboxMessages(next);
    setMessages(next);
  };

  // Private single-owner studio auth & drawers
  const [isStudioAuthed, setIsStudioAuthed] = useState<boolean>(() => isStudioAuthenticated());
  const [loginOpen, setLoginOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);

  const handleOpenStudio = () => {
    if (isStudioAuthed) {
      setStudioOpen(true);
    } else {
      setLoginOpen(true);
    }
  };

  const handleLoginSuccess = () => {
    setStudioAuthenticated(true);
    setIsStudioAuthed(true);
    setLoginOpen(false);
    setStarted(true);
    setStudioOpen(true);
  };

  const handleLogout = () => {
    setStudioAuthenticated(false);
    setIsStudioAuthed(false);
    setStudioOpen(false);
  };

  const handleSavePortfolio = (next: PortfolioData): boolean => {
    const ok = savePortfolioData(next);
    setPortfolio(next);
    return ok;
  };

  const handleResetDefaults = () => {
    clearPortfolioData();
    setPortfolio(DEFAULT_PORTFOLIO);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#060709] text-[#F4F1EA]">
        <DotFollower />

        <Navbar
          ownerName={portfolio.ownerName}
          started={started}
          isStudioAuthed={isStudioAuthed}
          unreadCount={unreadCount}
          onUnlock={() => setStarted(true)}
          onOpenStudio={handleOpenStudio}
        />

        <main className="flex-1">
          {/* Starts with ONLY 1 dot; scrolling or tapping reveals Hero & unfolds sections */}
          <HeroSection
            ownerName={portfolio.ownerName}
            tagline={portfolio.tagline}
            avatarUrl={portfolio.avatarUrl}
            personas={portfolio.personas}
            started={started}
            onStart={() => setStarted(true)}
            onResetToDot={() => setStarted(false)}
          />

          {started && (
            <>
              <KineticMarquee />

              <AboutSection
                ownerName={portfolio.ownerName}
                tagline={portfolio.tagline}
                about={portfolio.about}
              />

              <WindingTimeline milestones={portfolio.milestones} />

              <TornEdge from="vermilion" to="paper" />

              <WorksDeckSection projects={portfolio.projects} />
              <CapabilitiesSection capabilities={portfolio.capabilities} />

              <TornEdge from="paper" to="noir" />

              <AndroidAppShowcase androidApp={portfolio.androidApp} />

              <TornEdge from="noir" to="vermilion" />

              <ContainerDepotSection />

              <TornEdge from="vermilion" to="paper" />

              <RecordWallSection
                tracks={portfolio.tracks}
                ownerName={portfolio.ownerName}
                avatarUrl={portfolio.avatarUrl}
              />

              <TornEdge from="paper" to="vermilion" />

              <BookshelfSection books={portfolio.books} />

              <TornEdge from="vermilion" to="paper" />

              <PocketContactConsole
                ownerName={portfolio.ownerName}
                contact={portfolio.contact}
                onMessageSent={handleMessageSent}
              />
              <TornEdge from="paper" to="noir" />
            </>
          )}
        </main>

        {started && (
          <footer className="relative overflow-hidden bg-[#060709] text-[#F4F1EA]/80 pt-16 pb-10 px-5 sm:px-8 border-t border-[#F4F1EA]/12">
            <MotionBackdrop variant="footer" />

            {/* Subtle Giant Editorial Footer Watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 -bottom-6 flex items-center justify-center overflow-hidden"
            >
              <span className="font-extrabold uppercase tracking-[0.06em] whitespace-nowrap leading-none text-[clamp(3.6rem,12vw,10.5rem)] text-[#F4F1EA]/[0.035]">
                {portfolio.ownerName}
              </span>
            </div>

            <div className="relative z-10 max-w-6xl mx-auto space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-[#F4F1EA]/12">
                <div className="space-y-2.5 max-w-md">
                  <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-bold uppercase tracking-[0.18em] text-[#F4F1EA]/70">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ADE80]" />
                    <span>Available for projects &amp; internships</span>
                  </div>
                  <div className="font-editorial italic text-3xl sm:text-4xl font-semibold text-[#F4F1EA] leading-tight">
                    {portfolio.ownerName}
                  </div>
                  <p className="text-xs sm:text-sm text-[#F4F1EA]/65">
                    {portfolio.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${portfolio.contact.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF3B00] hover:bg-[#D93200] text-[#F4F1EA] text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <span>{portfolio.contact.email}</span>
                  </a>
                  {portfolio.contact.phone && (
                    <a
                      href={`tel:${portfolio.contact.phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F1EA]/8 hover:bg-[#F4F1EA]/15 border border-[#F4F1EA]/18 text-[#F4F1EA] text-xs font-mono-tech font-bold transition-colors whitespace-nowrap"
                    >
                      <span>{portfolio.contact.phone}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                <span className="text-[#F4F1EA]/60">
                  © {new Date().getFullYear()} {portfolio.ownerName}. All rights reserved.
                </span>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <a href="#works" className="hover:text-[#F4F1EA] transition-colors">
                    Projects
                  </a>
                  <a href="#android-app" className="hover:text-[#F4F1EA] transition-colors">
                    KAMPUS APK
                  </a>
                  <a
                    href="/assets/aistudio/Krishna_Kumar_Gupta_Resume_Template_c1bf2988.pdf"
                    download="Krishna_Kumar_Gupta_Resume.pdf"
                    className="hover:text-[#F4F1EA] transition-colors"
                  >
                    Resume
                  </a>
                  <a href="#contact" className="hover:text-[#F4F1EA] transition-colors">
                    Contact
                  </a>
                  <a href="#top" className="hover:text-[#FF3B00] transition-colors">
                    Back to top
                  </a>
                  <button
                    type="button"
                    onClick={handleOpenStudio}
                    className="inline-flex items-center gap-1 hover:text-[#FF3B00] transition-colors cursor-pointer"
                  >
                    <Lock className="w-3 h-3" />
                    <span>{isStudioAuthed ? 'Studio' : 'Owner'}</span>
                  </button>
                </div>
              </div>
            </div>
          </footer>
        )}

        {started && <ScrollProgressTop />}

        {/* Private Owner Login Modal (Login ONLY — No Signup) */}
        <AdminLoginModal
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          onSuccess={handleLoginSuccess}
        />

        {/* Full-Portfolio Owner Studio CMS */}
        <AdminStudioPanel
          open={studioOpen}
          portfolio={portfolio}
          messages={messages}
          onUpdateMessages={handleUpdateMessages}
          onSave={handleSavePortfolio}
          onResetDefaults={handleResetDefaults}
          onClose={() => setStudioOpen(false)}
          onLogout={handleLogout}
        />
      </div>
    </MotionConfig>
  );
}
