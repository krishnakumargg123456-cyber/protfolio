import React, { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BookItem } from '../types/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface BookshelfSectionProps {
  books: BookItem[];
}

export const BookshelfSection: React.FC<BookshelfSectionProps> = ({ books }) => {
  const [selectedId, setSelectedId] = useState<string | null>(books[1]?.id || books[0]?.id || null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedIndex = selectedId ? books.findIndex((b) => b.id === selectedId) : -1;
  const selectedBook = selectedIndex >= 0 ? books[selectedIndex] : null;

  const handleTouchOrClickBook = (bookId: string) => {
    setSelectedId((cur) => (cur === bookId ? null : bookId));
  };

  const stepBook = (dir: -1 | 1) => {
    if (books.length === 0) return;
    if (selectedIndex < 0) {
      setSelectedId(books[0].id);
      return;
    }
    const nextIdx = (selectedIndex + dir + books.length) % books.length;
    setSelectedId(books[nextIdx].id);
  };

  return (
    <section id="library" className="bg-[#FF3B00] pt-14 pb-14 px-4 sm:px-8 scroll-mt-14">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <SectionHeader
            index="07"
            kicker="Reading Shelf"
            title="Books That Shaped"
            accentWord="My Thinking"
            subtitle="Touch or click any hardcover spine on the walnut table stand to open it"
            theme="vermilion"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="bg-[#F4F1EA] text-[#141414] rounded-2xl border-2 border-[#141414] shadow-[8px_8px_0px_#141414] p-5 sm:p-10 paper-grain overflow-hidden">
            {/* Warm Architectural Wall Backdrop + Realistic Walnut Table Stand */}
            <div className="relative rounded-xl border border-[#141414]/15 bg-gradient-to-b from-[#EDE7D9] via-[#F4F1EA] to-[#E2DACB] pt-8 sm:pt-10 pb-0 px-2 sm:px-6 overflow-hidden">
              {/* Subtle warm gallery light halo above the bookshelf */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-56"
                style={{
                  background:
                    'radial-gradient(ellipse 65% 70% at 50% 15%, rgba(255, 250, 240, 0.85) 0%, transparent 75%)',
                }}
              />

              {/* Row of Realistic Hardcover Books standing on the Walnut Table */}
              <div className="relative z-10 overflow-x-auto pb-0">
                <div className="inline-flex sm:flex items-end justify-start sm:justify-center gap-1.5 sm:gap-2 min-w-max sm:min-w-0 px-4 pt-6">
                  {books.map((book, idx) => {
                    const isOpen = book.id === selectedId;
                    const isHovered = hoveredId === book.id;

                    return (
                      <motion.button
                        key={book.id}
                        type="button"
                        onClick={() => handleTouchOrClickBook(book.id)}
                        onMouseEnter={() => setHoveredId(book.id)}
                        onMouseLeave={() => setHoveredId((c) => (c === book.id ? null : c))}
                        onFocus={() => setHoveredId(book.id)}
                        onBlur={() => setHoveredId((c) => (c === book.id ? null : c))}
                        aria-pressed={isOpen}
                        title={`${book.title} — ${book.author}`}
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.4,
                          delay: idx * 0.035,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          width: isOpen ? `${Math.max(44, book.widthPx + 10)}px` : `${book.widthPx}px`,
                          transform: isOpen
                            ? 'translateY(-14px) scale(1.04)'
                            : isHovered
                              ? 'translateY(-9px)'
                              : 'translateY(0px)',
                          transition: 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), width 220ms ease',
                        }}
                        className={`${book.heightClass} relative flex flex-col shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B00]`}
                      >
                        {/* Floating Title Tag on Hover / Touch */}
                        {(isHovered || isOpen) && (
                          <span
                            className={`pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded font-mono-tech text-[9px] font-bold uppercase tracking-wider border border-[#141414] shadow-[2px_2px_0px_#FF3B00] z-20 ${
                              isOpen ? 'bg-[#FF3B00] text-[#F4F1EA]' : 'bg-[#141414] text-[#F4F1EA]'
                            }`}
                          >
                            {isOpen ? 'Opened' : 'Open'}
                          </span>
                        )}

                        {/* Cream Page-Block Top Edge peeking out */}
                        <div
                          aria-hidden="true"
                          className="mx-[2px] h-2 rounded-t-[2px] border-x border-t border-[#141414]/45"
                          style={{
                            background:
                              'repeating-linear-gradient(90deg, #F6F1E6 0px, #EAE2D0 1.5px, #F6F1E6 3px)',
                          }}
                        />

                        {/* Cloth-Bound Hardcover Spine */}
                        <div
                          className="relative flex-1 w-full rounded-t-[3px] flex flex-col items-center justify-between py-2.5 border-x border-t border-[#141414]/45 overflow-hidden"
                          style={{
                            backgroundColor: book.spineColor,
                            color: book.textColor,
                            boxShadow: isOpen
                              ? '0 12px 18px rgba(20, 20, 20, 0.35), inset 3px 0 6px rgba(255,255,255,0.22), inset -3px 0 6px rgba(0,0,0,0.28)'
                              : '3px 0 8px rgba(20, 20, 20, 0.2), inset 2px 0 4px rgba(255,255,255,0.18), inset -2px 0 5px rgba(0,0,0,0.26)',
                          }}
                        >
                          {/* Subtle linen weave + curved spine highlight */}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background:
                                'linear-gradient(90deg, rgba(255,255,255,0.2) 0%, transparent 28%, transparent 72%, rgba(0,0,0,0.26) 100%)',
                            }}
                          />
                          {/* Top & bottom embossed foil spine bands */}
                          <div
                            aria-hidden="true"
                            className="w-full h-[2px] bg-current/30 absolute top-2 inset-x-0"
                          />
                          <div
                            aria-hidden="true"
                            className="w-full h-[2px] bg-current/30 absolute bottom-2 inset-x-0"
                          />

                          <span className="relative z-10 text-[8px] font-mono-tech opacity-70 pt-1">
                            {book.yearRead.slice(2)}
                          </span>

                          <span
                            className="relative z-10 text-[11px] font-bold tracking-wide whitespace-nowrap overflow-hidden text-ellipsis max-h-[68%] px-0.5"
                            style={{
                              writingMode: 'vertical-rl',
                              transform: 'rotate(180deg)',
                            }}
                          >
                            {book.title}
                          </span>

                          <span className="relative z-10 w-3 h-0.5 bg-current/45 rounded-full mb-1" />
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Realistic Oiled Walnut Table Stand & Mid-Century Console Legs */}
              <div className="relative z-20 -mt-[1px]">
                {/* Contact shadow cast onto the walnut wood surface */}
                <div
                  aria-hidden="true"
                  className="h-2.5 mx-6 rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(20, 12, 8, 0.48) 0%, transparent 75%)',
                    filter: 'blur(2px)',
                  }}
                />

                {/* Solid Walnut Tabletop Plank with wood-grain depth */}
                <div
                  className="relative h-7 sm:h-8 rounded-md border-2 border-[#141414] overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(180deg, #8B5D3E 0%, #6A4329 45%, #4A2D1B 88%, #341E11 100%)',
                    boxShadow: '0 8px 18px rgba(20, 20, 20, 0.28)',
                  }}
                >
                  {/* Natural wood grain streaks */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 opacity-25 pointer-events-none"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(92deg, rgba(255,228,196,0.28) 0px, transparent 3px, rgba(20,10,5,0.45) 14px, transparent 28px)',
                    }}
                  />
                  {/* Beveled top edge specular highlight */}
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-[#E8C5A5]/45 pointer-events-none" />
                </div>

                {/* Matte-Black Steel Table Apron + Brass Rivets + Tapered Walnut Legs */}
                <div className="mx-4 sm:mx-10 bg-[#1B1917] border-x-2 border-b-2 border-[#141414] rounded-b-md px-5 py-2 flex items-center justify-between shadow-[0_10px_20px_rgba(20,20,20,0.22)]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#D9A441] border border-[#141414]" />
                    <span className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#F4F1EA]/65">
                      Oiled Walnut Reading Stand
                    </span>
                  </div>
                  <span className="font-mono-tech text-[9px] text-[#F4F1EA]/55 hidden sm:inline">
                    {selectedBook ? `Reading: ${selectedBook.title}` : 'Tap any spine above to open'}
                  </span>
                </div>

                {/* Tapered Table Stand Legs on Studio Floor */}
                <div className="mx-8 sm:mx-16 flex justify-between items-start h-7">
                  <div className="w-3.5 h-full bg-gradient-to-b from-[#3E2718] to-[#141414] border-x border-[#141414] -skew-x-6 rounded-b-xs" />
                  <div className="w-3.5 h-full bg-gradient-to-b from-[#3E2718] to-[#141414] border-x border-[#141414] skew-x-6 rounded-b-xs" />
                </div>
              </div>
            </div>

            {/* Interactive Realistic Open Book Spread (Opens on touch/click of any book) */}
            <AnimatePresence mode="wait">
              {selectedBook ? (
                <motion.div
                  key={selectedBook.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96, rotateX: 14 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-8 relative"
                >
                  {/* Hardcover Outer Binding Wrapper */}
                  <div
                    className="relative rounded-xl p-2 sm:p-3 border-2 border-[#141414] shadow-[0_18px_36px_rgba(20,20,20,0.24)]"
                    style={{
                      backgroundColor: selectedBook.spineColor,
                    }}
                  >
                    {/* Top-right Close / Controls */}
                    <div className="flex items-center justify-between gap-3 px-2 pb-2 text-xs">
                      <span
                        className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] opacity-90"
                        style={{ color: selectedBook.textColor }}
                      >
                        Hardcover Open · Volume #{selectedIndex + 1} of {books.length}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stepBook(-1)}
                          aria-label="Previous book"
                          className="p-1.5 rounded-md bg-[#F4F1EA] text-[#141414] border border-[#141414] hover:bg-[#FF3B00] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepBook(1)}
                          aria-label="Next book"
                          className="p-1.5 rounded-md bg-[#F4F1EA] text-[#141414] border border-[#141414] hover:bg-[#FF3B00] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedId(null)}
                          aria-label="Close open book"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#141414] text-[#F4F1EA] border border-[#141414] text-[10px] font-mono-tech font-bold uppercase tracking-wider hover:bg-[#FF3B00] transition-colors cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Close</span>
                        </button>
                      </div>
                    </div>

                    {/* Two-Page Open Book Spread */}
                    <div className="relative grid grid-cols-1 md:grid-cols-2 rounded-lg overflow-hidden border-2 border-[#141414] bg-[#FAF6EC] shadow-inner">
                      {/* Page Stack Depth on Left & Right Outer Margins */}
                      <div
                        aria-hidden="true"
                        className="hidden md:block absolute inset-y-0 left-0 w-2 border-r border-[#141414]/15"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, #E6DEC9 0px, #FAF6EC 2px)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="hidden md:block absolute inset-y-0 right-0 w-2 border-l border-[#141414]/15"
                        style={{
                          background:
                            'repeating-linear-gradient(90deg, #FAF6EC 0px, #E6DEC9 2px)',
                        }}
                      />

                      {/* Left Page: Bookplate & Cover Identity */}
                      <div className="relative p-6 sm:p-9 md:pl-10 md:pr-8 border-b md:border-b-0 md:border-r border-[#141414]/20 bg-gradient-to-r from-[#FAF6EC] via-[#FAF6EC] to-[#EAE2D0] flex flex-col justify-between min-h-[210px]">
                        <div>
                          <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#FF3B00] font-bold">
                            Edition · {selectedBook.yearRead}
                          </div>
                          <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#141414] leading-tight mt-2">
                            {selectedBook.title}
                          </h3>
                          <p className="text-sm font-semibold text-[#5C5952] mt-1.5">
                            by {selectedBook.author}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#141414]/12 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="w-5 h-5 rounded-full border border-[#141414]"
                              style={{ backgroundColor: selectedBook.spineColor }}
                            />
                            <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#5C5952]">
                              Studio Library Archive
                            </span>
                          </div>
                          <span className="font-mono-tech text-[10px] text-[#5C5952]">
                            p. {String((selectedIndex + 1) * 14).padStart(2, '0')}
                          </span>
                        </div>
                      </div>

                      {/* Right Page: Lined Reading Notes & Highlighted Takeaway */}
                      <div
                        className="relative p-6 sm:p-9 md:pl-8 md:pr-10 bg-gradient-to-l from-[#FAF6EC] via-[#FAF6EC] to-[#EAE2D0] flex flex-col justify-between min-h-[210px]"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, rgba(20,20,20,0.06) 0%, transparent 12%), repeating-linear-gradient(180deg, transparent 0px, transparent 27px, rgba(20,20,20,0.07) 28px)',
                        }}
                      >
                        <div>
                          <div className="flex items-center gap-2 text-[#FF3B00] font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Highlighted Takeaway</span>
                          </div>
                          <blockquote className="font-editorial italic text-lg sm:text-xl text-[#141414] leading-relaxed">
                            “{selectedBook.takeaway}”
                          </blockquote>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[#141414]/12 flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] text-[#5C5952] uppercase tracking-wider">
                            Krishna’s Margin Notes
                          </span>
                          <span className="font-mono-tech text-[10px] text-[#5C5952]">
                            p. {String((selectedIndex + 1) * 14 + 1).padStart(2, '0')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Vermilion Silk Bookmark Ribbon hanging from center spine */}
                    <div
                      aria-hidden="true"
                      className="hidden md:block absolute left-1/2 -translate-x-1/2 -bottom-4 w-3.5 h-7 bg-[#FF3B00] border-x border-b border-[#141414] shadow-sm"
                      style={{
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                      }}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="closed-prompt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-6 pt-5 border-t border-[#141414]/15 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 text-sm text-[#5C5952]">
                    <BookOpen className="w-4 h-4 text-[#FF3B00]" />
                    <span>Touch or click any book spine on the walnut stand to open its pages.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => books[0] && setSelectedId(books[0].id)}
                    className="font-mono-tech text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-[#141414] text-[#F4F1EA] hover:bg-[#FF3B00] transition-colors cursor-pointer"
                  >
                    Open First Book
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
