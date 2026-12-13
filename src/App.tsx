import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { AndroidAppShowcase } from './components/AndroidAppShowcase';
import { BookshelfSection } from './components/BookshelfSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ContainerDepotSection } from './components/ContainerDepotSection';
import { DotFollower } from './components/DotFollower';
import { FlipbookSection } from './components/FlipbookSection';
import { HeroSection } from './components/HeroSection';
import { KineticMarquee } from './components/KineticMarquee';
import { MotionBackdrop } from './components/MotionBackdrop';
import { Navbar } from './components/Navbar';
import { PocketContactConsole } from './components/PocketContactConsole';
import { RecordWallSection } from './components/RecordWallSection';
import { TornEdge } from './components/TornEdge';
import { WindingTimeline } from './components/WindingTimeline';
import { WorksDeckSection } from './components/WorksDeckSection';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';

export default function App() {
  const portfolio = DEFAULT_PORTFOLIO;
  const [started, setStarted] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#060709] text-[#141414]">
        <DotFollower />

        <Navbar
          ownerName={portfolio.ownerName}
          started={started}
          onUnlock={() => setStarted(true)}
        />

        <main className="flex-1">
          {/* Starts with ONLY 1 dot; scrolling or tapping reveals Hero & unfolds sections */}
          <HeroSection
            ownerName={portfolio.ownerName}
            tagline={portfolio.tagline}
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

              <RecordWallSection />

              <TornEdge from="paper" to="vermilion" />

              <BookshelfSection books={portfolio.books} />

              <TornEdge from="vermilion" to="paper" />

              <FlipbookSection
                chapters={portfolio.chapters}
                ownerName={portfolio.ownerName}
              />
              <PocketContactConsole
                ownerName={portfolio.ownerName}
                contact={portfolio.contact}
              />
              <TornEdge from="paper" to="noir" />
            </>
          )}
        </main>

        {started && (
          <footer className="relative overflow-hidden bg-[#060709] text-[#F4F1EA]/80 py-10 px-5 sm:px-8 border-t border-[#F4F1EA]/12">
            <MotionBackdrop variant="footer" />
            <div className="relative z-10 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <span>
                © {new Date().getFullYear()} {portfolio.ownerName}. {portfolio.tagline}.
              </span>
              <div className="flex items-center gap-6">
                <a href="#works" className="hover:text-[#F4F1EA] transition-colors">
                  Projects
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
              </div>
            </div>
          </footer>
        )}
      </div>
    </MotionConfig>
  );
}
