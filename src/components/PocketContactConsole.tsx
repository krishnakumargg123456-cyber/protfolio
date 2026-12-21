import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Phone,
  Plug,
  Send,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ContactInfo, InboxMessage } from '../types/portfolio';
import { addInboxMessage } from '../utils/portfolioStorage';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const RESUME_PDF_URL = '/assets/aistudio/Krishna_Kumar_Gupta_Resume_Template_c1bf2988.pdf';

interface PocketContactConsoleProps {
  ownerName: string;
  contact: ContactInfo;
  onMessageSent?: (msg: InboxMessage) => void;
}

const INQUIRY_TOPICS = [
  'Website Creation',
  'Mobile App (Flutter)',
  'AI / Full-Stack',
  'Internship / Role',
] as const;

export const PocketContactConsole: React.FC<PocketContactConsoleProps> = ({
  ownerName,
  contact,
  onMessageSent,
}) => {
  const [pluggedIn, setPluggedIn] = useState(false);
  const [screenMode, setScreenMode] = useState<'details' | 'message'>('details');
  const [selectedTopic, setSelectedTopic] = useState<(typeof INQUIRY_TOPICS)[number]>(
    'Website Creation',
  );
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderMsg, setSenderMsg] = useState('');
  const [sentNotice, setSentNotice] = useState(false);
  const [lastSentMailto, setLastSentMailto] = useState<string | null>(null);

  const playJackClick = (connecting: boolean) => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(connecting ? 520 : 320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(connecting ? 880 : 190, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.085);
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 150);
    } catch {
      // Audio feedback is optional
    }
  };

  const togglePlug = () => {
    const next = !pluggedIn;
    setPluggedIn(next);
    playJackClick(next);
  };

  const handleTopicClick = (topic: (typeof INQUIRY_TOPICS)[number]) => {
    setSelectedTopic(topic);
    if (!pluggedIn) {
      setPluggedIn(true);
      playJackClick(true);
    }
    setScreenMode('message');
    if (!senderMsg.trim()) {
      setSenderMsg(`Hi ${ownerName.split(' ')[0]}, I'd love to discuss a ${topic} collaboration.`);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const phoneDisplay = contact.phone?.trim() || '';
  const phoneDigits = phoneDisplay.replace(/[^\d+]/g, '');
  const telHref = phoneDigits ? `tel:${phoneDigits}` : '';

  const handleCopyPhone = async () => {
    if (!phoneDisplay) return;
    try {
      await navigator.clipboard.writeText(phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(
    `[${selectedTopic}] Portfolio Inquiry`,
  )}&body=${encodeURIComponent(
    `${senderName ? `From: ${senderName}\n\n` : ''}${senderMsg}`,
  )}`;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderMsg.trim()) return;
    const saved = addInboxMessage({
      sender: senderName.trim() || 'Anonymous Visitor',
      topic: selectedTopic,
      message: senderMsg.trim(),
    });
    setLastSentMailto(mailtoHref);
    onMessageSent?.(saved);
    setSentNotice(true);
    setSenderName('');
    setSenderMsg('');
  };

  const initials = ownerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <section
      id="contact"
      className="bg-[#F4F1EA] text-[#141414] pt-8 pb-20 sm:pb-24 px-4 sm:px-8 paper-grain scroll-mt-14"
    >
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="08"
            kicker="Back Cover"
            title="Let’s Create Something"
            accentWord="Meaningful"
            subtitle="Open for websites, Flutter apps, internships & collaborations"
            theme="paper"
          />
        </Reveal>

        <Reveal delay={0.1}>
          {/* Back-Cover Editorial Broadsheet + Industrial Hardware Console Mat */}
          <div className="bg-[#FCFBF8] rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] overflow-hidden">
            {/* Top Studio Dispatch Header Strip */}
            <div className="px-6 sm:px-10 py-3.5 bg-[#E8E3D8] border-b border-[#141414]/15 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tech text-[#5C5952]">
              <div className="flex items-center gap-2 font-semibold text-[#141414]">
                <span>BACK COVER DISPATCH</span>
                <span aria-hidden="true" className="text-[#141414]/35">
                  ·
                </span>
                <span className="text-[#FF3B00]">{contact.location}</span>
              </div>
              <span>Replies within 24 hours</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* LEFT PANE: Editorial Letterpress Inquiry & Resume Column */}
              <div className="lg:col-span-6 p-6 sm:p-10 md:p-11 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#141414]/15">
                <div className="space-y-6">
                  {/* Editorial Stamp & Availability */}
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-base text-[#5C5952] leading-relaxed max-w-md">
                      {contact.availability}. Pick a focus area below, download my resume PDF, or plug in the pocket console to send a direct dispatch.
                    </p>
                    <div
                      aria-hidden="true"
                      className="hidden sm:flex shrink-0 w-14 h-14 rounded-full border-2 border-dashed border-[#FF3B00]/65 flex-col items-center justify-center -rotate-6 text-[#FF3B00]"
                    >
                      <span className="font-mono-tech text-[9px] font-bold leading-none">
                        STUDIO
                      </span>
                      <span className="text-sm font-extrabold leading-tight">
                        {initials}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Project Focus Selector */}
                  <div>
                    <div className="text-[11px] font-mono-tech font-bold uppercase tracking-[0.16em] text-[#5C5952] mb-2.5">
                      Project Focus
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {INQUIRY_TOPICS.map((topic) => {
                        const active = selectedTopic === topic;
                        return (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => handleTopicClick(topic)}
                            aria-pressed={active}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                              active
                                ? 'bg-[#141414] text-[#F4F1EA] border-[#141414] shadow-[3px_3px_0px_#FF3B00]'
                                : 'bg-[#F4F1EA] text-[#141414] border-[#141414]/20 hover:border-[#FF3B00] hover:text-[#FF3B00]'
                            }`}
                          >
                            {topic}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Direct Mail & Phone Lockup */}
                  <div className="pt-2 space-y-4">
                    <div>
                      <p className="text-[11px] font-mono-tech font-bold uppercase tracking-[0.18em] text-[#5C5952]">
                        Direct Mail
                      </p>
                      <a
                        href={mailtoHref}
                        className="mt-1 inline-block break-all text-lg sm:text-2xl font-extrabold tracking-tight text-[#141414] underline decoration-[#FF3B00] decoration-2 underline-offset-4 hover:text-[#FF3B00] transition-colors"
                      >
                        {contact.email}
                      </a>
                    </div>

                    {phoneDisplay && (
                      <div>
                        <p className="text-[11px] font-mono-tech font-bold uppercase tracking-[0.18em] text-[#5C5952]">
                          Phone / WhatsApp
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3">
                          <a
                            href={telHref}
                            className="inline-flex items-center gap-2 text-lg sm:text-xl font-extrabold tracking-tight text-[#141414] underline decoration-[#FF3B00] decoration-2 underline-offset-4 hover:text-[#FF3B00] transition-colors tabular-nums"
                          >
                            <Phone className="w-4 h-4 text-[#FF3B00]" />
                            <span>{phoneDisplay}</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyPhone}
                            className="inline-flex items-center gap-1 rounded-md border border-[#141414]/25 bg-[#F4F1EA] px-2.5 py-1 text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#141414] hover:border-[#FF3B00] hover:text-[#FF3B00] transition-colors cursor-pointer"
                          >
                            {copiedPhone ? (
                              <Check className="w-3 h-3 text-[#16A34A]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary Action Pair */}
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={RESUME_PDF_URL}
                      download="Krishna_Kumar_Gupta_Resume.pdf"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#141414] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F4F1EA] hover:bg-[#FF3B00] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[3px_3px_0px_rgba(20,20,20,0.2)]"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Resume</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141414] bg-[#F4F1EA] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#141414] hover:bg-[#141414] hover:text-[#F4F1EA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-[#16A34A]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copied ? 'Email Copied' : 'Copy Email'}</span>
                    </button>
                  </div>
                </div>

                {/* Clean Editorial Links Strip */}
                <div className="pt-5 border-t border-[#141414]/15 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'LinkedIn', url: contact.linkedin },
                    { label: 'GitHub', url: contact.github },
                    { label: 'LeetCode', url: contact.figma },
                    { label: 'Prev Site', url: contact.instagram },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-between border-b border-[#141414]/20 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#141414] hover:border-[#FF3B00] hover:text-[#FF3B00] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>

              {/* RIGHT PANE: Studio Drafting Mat + Signature Plug-in Pocket Console */}
              <div
                className="lg:col-span-6 p-6 sm:p-10 bg-[#EDE8DC] flex flex-col items-center justify-center relative"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(20,20,20,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.05) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                {/* Drafting Mat Corner Registration Crosshairs */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-4 font-mono-tech text-xs text-[#141414]/35"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-4 font-mono-tech text-xs text-[#141414]/35"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-4 font-mono-tech text-xs text-[#141414]/35"
                >
                  +
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-4 font-mono-tech text-xs text-[#141414]/35"
                >
                  +
                </span>

                {/* Signature Orange Pocket Console Hardware */}
                <div className="relative w-full max-w-[380px] bg-gradient-to-b from-[#FF632B] to-[#EE4B12] border-2 border-[#141414] rounded-[2.1rem] p-5 shadow-[7px_7px_0px_#141414]">
                  {/* Top Hardware Speaker Grille & Status LED */}
                  <div className="flex items-center justify-between mb-3.5 px-1">
                    <div className="grid grid-cols-4 gap-1" aria-hidden="true">
                      {Array.from({ length: 8 }).map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className="w-1.5 h-1.5 rounded-full bg-[#141414]/70"
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full border border-[#141414]/40 transition-colors ${
                          pluggedIn
                            ? 'bg-[#4ADE80] shadow-[0_0_8px_#4ADE80]'
                            : 'bg-[#141414]/45'
                        }`}
                      />
                      <span className="font-mono-tech text-[10px] font-bold tracking-wider text-[#141414]/85 uppercase">
                        POCKET-COM 01
                      </span>
                    </div>
                  </div>

                  {/* Recessed OLED Display with Boot Transition */}
                  <div className="relative bg-[#0D0D0F] rounded-2xl p-4 min-h-[224px] border-2 border-[#141414] shadow-inner flex flex-col justify-between text-[#F4F1EA] overflow-hidden">
                    {/* Subtle Scanline Sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, #FFFFFF 0px, #FFFFFF 1px, transparent 1px, transparent 3px)',
                      }}
                    />

                    <AnimatePresence mode="wait">
                      {!pluggedIn ? (
                        <motion.div
                          key="standby"
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.22 }}
                          className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-6"
                        >
                          <div className="w-11 h-11 rounded-full border-2 border-dashed border-[#F4F1EA]/30 flex items-center justify-center mb-3">
                            <Plug className="w-5 h-5 text-[#FF3B00]" />
                          </div>
                          <p className="text-sm font-semibold text-[#F4F1EA]">
                            Console Standby
                          </p>
                          <p className="text-xs text-[#F4F1EA]/60 mt-1 max-w-[220px]">
                            Click the 3.5mm jack below to power on the studio terminal.
                          </p>
                        </motion.div>
                      ) : screenMode === 'details' ? (
                        <motion.div
                          key="details"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.22 }}
                          className="relative z-10 flex flex-col justify-between h-full gap-3.5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FF3B00] mb-1">
                              <span>SIGNAL LOCKED</span>
                              <span>{contact.location}</span>
                            </div>
                            <div className="text-base font-bold text-[#F4F1EA]">
                              {ownerName}
                            </div>
                            <p className="text-xs text-[#F4F1EA]/70 mt-0.5 leading-relaxed">
                              Focus: {selectedTopic} · {contact.availability}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <div className="bg-[#1C1C20] rounded-xl p-2.5 flex items-center justify-between gap-2 border border-white/10">
                              <span className="font-mono-tech text-xs text-[#F4F1EA] truncate">
                                {contact.email}
                              </span>
                              <button
                                type="button"
                                onClick={handleCopyEmail}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FF3B00] text-[#F4F1EA] text-[11px] font-semibold hover:bg-[#D93200] transition-colors cursor-pointer shrink-0"
                              >
                                {copied ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copied ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>

                            {phoneDisplay && (
                              <div className="bg-[#1C1C20] rounded-xl p-2 flex items-center justify-between gap-2 border border-white/10">
                                <a
                                  href={telHref}
                                  className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#FACC15] hover:underline truncate"
                                >
                                  <Phone className="w-3 h-3 shrink-0" />
                                  <span>{phoneDisplay}</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={handleCopyPhone}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[#F4F1EA] text-[10px] font-semibold hover:bg-[#FF3B00] transition-colors cursor-pointer shrink-0"
                                >
                                  {copiedPhone ? (
                                    <Check className="w-3 h-3" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-4 gap-1.5">
                            {[
                              { label: 'LinkedIn', url: contact.linkedin },
                              { label: 'GitHub', url: contact.github },
                              { label: 'LeetCode', url: contact.figma },
                              { label: 'Site', url: contact.instagram },
                            ].map((s) => (
                              <a
                                key={s.label}
                                href={s.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#1C1C20] hover:bg-[#FF3B00] text-[11px] font-medium transition-colors border border-white/5"
                              >
                                <span>{s.label}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ))}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.form
                          key="message"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.22 }}
                          onSubmit={handleSendMessage}
                          className="relative z-10 flex flex-col gap-2"
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#FF3B00]">
                            <span>SEND QUICK NOTE</span>
                            <span className="text-[#FACC15]">{selectedTopic}</span>
                          </div>
                          <input
                            type="text"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder="Your name or email"
                            className="w-full px-3 py-1.5 rounded-lg bg-[#1C1C20] text-xs text-[#F4F1EA] placeholder:text-[#F4F1EA]/40 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#FF3B00]"
                          />
                          <textarea
                            rows={3}
                            value={senderMsg}
                            onChange={(e) => {
                              setSenderMsg(e.target.value);
                              if (sentNotice) setSentNotice(false);
                            }}
                            placeholder="Write a quick message..."
                            required
                            className="w-full px-3 py-1.5 rounded-lg bg-[#1C1C20] text-xs text-[#F4F1EA] placeholder:text-[#F4F1EA]/40 border border-white/5 resize-none focus:outline-none focus:ring-1 focus:ring-[#FF3B00]"
                          />
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            {sentNotice ? (
                              <div className="flex items-center gap-2 text-[11px] font-medium">
                                <span className="inline-flex items-center gap-1 text-[#4ADE80]">
                                  <Check className="w-3 h-3" />
                                  <span>Sent to Inbox!</span>
                                </span>
                                <a
                                  href={lastSentMailto || mailtoHref}
                                  className="inline-flex items-center gap-0.5 text-[#FACC15] hover:underline"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>Mail</span>
                                </a>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#F4F1EA]/55">
                                <Sparkles className="w-3 h-3 text-[#FACC15]" />
                                <span>Direct to inbox</span>
                              </span>
                            )}
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF3B00] text-[#F4F1EA] text-xs font-semibold hover:bg-[#D93200] transition-colors cursor-pointer shrink-0"
                            >
                              <Send className="w-3 h-3" />
                              <span>Send</span>
                            </button>
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Hardware Controls Row */}
                  <div className="mt-4 flex items-center justify-between px-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!pluggedIn) {
                          setPluggedIn(true);
                          playJackClick(true);
                        } else {
                          setScreenMode((m) => (m === 'details' ? 'message' : 'details'));
                        }
                      }}
                      aria-label="Rotary mode dial"
                      className={`w-14 h-14 rounded-full bg-[#141414] border-2 border-[#27272A] shadow-inner flex items-center justify-center hover:scale-105 transition-transform cursor-pointer ${
                        screenMode === 'message' && pluggedIn ? 'rotate-45' : 'rotate-0'
                      }`}
                    >
                      <div className="w-8 h-2 bg-[#F4F1EA]/90 rounded-full" />
                    </button>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!pluggedIn) {
                            setPluggedIn(true);
                            playJackClick(true);
                          }
                          setScreenMode('details');
                        }}
                        className={`w-11 h-11 rounded-full font-bold text-[11px] border-2 border-[#141414] shadow-[0_3px_0_#141414] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer ${
                          pluggedIn && screenMode === 'details'
                            ? 'bg-[#141414] text-[#F4F1EA]'
                            : 'bg-[#F4F1EA] text-[#141414]'
                        }`}
                      >
                        INFO
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!pluggedIn) {
                            setPluggedIn(true);
                            playJackClick(true);
                          }
                          setScreenMode('message');
                        }}
                        className={`w-11 h-11 rounded-full font-bold text-[11px] border-2 border-[#141414] shadow-[0_3px_0_#141414] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer ${
                          pluggedIn && screenMode === 'message'
                            ? 'bg-[#141414] text-[#F4F1EA]'
                            : 'bg-[#F4F1EA] text-[#141414]'
                        }`}
                      >
                        MSG
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metallic 3.5mm Jack & Cable Assembly */}
                <div className="flex flex-col items-center">
                  <div className="w-9 h-2.5 bg-[#141414] rounded-b-md" />
                  <motion.button
                    type="button"
                    onClick={togglePlug}
                    animate={{ y: pluggedIn ? -6 : 14 }}
                    whileHover={{ y: pluggedIn ? -6 : 6 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="flex flex-col items-center cursor-pointer group"
                  >
                    <div className="w-2.5 h-4 bg-gradient-to-r from-[#E5E2DC] via-[#FFFFFF] to-[#A8A49B] border-x border-t border-[#141414] rounded-t-xs" />
                    <div className="w-7 h-9 bg-[#141414] rounded-b-lg flex items-center justify-center shadow-md">
                      <span
                        className={`w-2 h-2 rounded-full transition-colors ${
                          pluggedIn ? 'bg-[#4ADE80]' : 'bg-[#FF3B00]'
                        }`}
                      />
                    </div>
                    <div className="w-1.5 h-7 bg-[#141414]" />
                    <span className="mt-1.5 px-3.5 py-1.5 rounded-lg bg-[#141414] text-[#F4F1EA] text-xs font-semibold group-hover:bg-[#FF3B00] transition-colors shadow-sm whitespace-nowrap">
                      {pluggedIn ? 'Plugged in (Unplug)' : 'Plug in to connect'}
                    </span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
