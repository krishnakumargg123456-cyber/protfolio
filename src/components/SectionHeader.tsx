import React from 'react';
import { motion } from 'motion/react';

interface SectionHeaderProps {
  index: string;
  kicker: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  theme?: 'paper' | 'vermilion' | 'noir';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  kicker,
  title,
  accentWord,
  subtitle,
  theme = 'paper',
}) => {
  const isVermilion = theme === 'vermilion';
  const isNoir = theme === 'noir';

  return (
    <div className="pb-7 mb-10 relative">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-wrap items-center justify-between gap-2 mb-3"
      >
        <span
          className={`inline-flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-[0.18em] ${
            isVermilion ? 'text-[#F4F1EA]/90' : 'text-[#FF3B00]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${
              isVermilion ? 'bg-[#141414]' : 'bg-[#FF3B00] shadow-[0_0_8px_#FF3B00]'
            }`}
          />
          <span>
            {index}. {kicker}
          </span>
        </span>
        {subtitle && (
          <span
            className={`font-editorial italic text-sm sm:text-base ${
              isVermilion || isNoir ? 'text-[#F4F1EA]/80' : 'text-[#5C5952]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className={`text-3xl sm:text-5xl font-extrabold tracking-tight leading-[0.96] text-balance ${
          isVermilion || isNoir ? 'text-[#F4F1EA]' : 'text-[#141414]'
        }`}
      >
        {title}{' '}
        {accentWord && (
          <span
            className={`font-editorial italic font-semibold ${
              isVermilion ? 'text-[#141414]' : 'text-[#FF3B00]'
            }`}
          >
            {accentWord}
          </span>
        )}
      </motion.h2>

      {/* Self-drawing architectural hairline rule */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className={`origin-left h-px w-full mt-7 ${
          isVermilion || isNoir ? 'bg-[#F4F1EA]/25' : 'bg-[#141414]/15'
        }`}
      />
    </div>
  );
};
