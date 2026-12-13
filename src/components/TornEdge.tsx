import React from 'react';

interface TornEdgeProps {
  from: 'paper' | 'vermilion' | 'noir';
  to: 'paper' | 'vermilion' | 'noir';
}

const COLOR_MAP: Record<'paper' | 'vermilion' | 'noir', string> = {
  paper: '#F4F1EA',
  vermilion: '#FF3B00',
  noir: '#060709',
};

export const TornEdge: React.FC<TornEdgeProps> = ({ from, to }) => {
  const topBg = COLOR_MAP[from];
  const bottomFill = COLOR_MAP[to];
  const midPaper = from === 'paper' ? '#E4DFD4' : '#F4F1EA';

  return (
    <div
      className="relative w-full leading-none pointer-events-none select-none -my-px"
      style={{ backgroundColor: topBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 md:h-20 block"
      >
        {/* Subtle ink shadow beneath paper tear */}
        <path
          d="M0,62 L46,40 L98,58 L152,26 L214,52 L274,22 L338,50 L398,18 L464,48 L530,24 L596,56 L662,16 L732,46 L798,24 L864,54 L932,18 L998,48 L1066,14 L1134,46 L1202,22 L1268,52 L1336,26 L1396,50 L1440,28 L1440,96 L0,96 Z"
          fill="rgba(20, 20, 20, 0.14)"
        />
        {/* Deckled inner paper fiber edge */}
        <path
          d="M0,68 L46,46 L98,64 L152,32 L214,58 L274,28 L338,56 L398,24 L464,54 L530,30 L596,62 L662,22 L732,52 L798,30 L864,60 L932,24 L998,54 L1066,20 L1134,52 L1202,28 L1268,58 L1336,32 L1396,56 L1440,34 L1440,96 L0,96 Z"
          fill={midPaper}
          opacity="0.55"
        />
        {/* Crisp target canvas fill */}
        <path
          d="M0,74 L46,52 L98,70 L152,38 L214,64 L274,34 L338,62 L398,30 L464,60 L530,36 L596,68 L662,28 L732,58 L798,36 L864,66 L932,30 L998,60 L1066,26 L1134,58 L1202,34 L1268,64 L1336,38 L1396,62 L1440,40 L1440,96 L0,96 Z"
          fill={bottomFill}
        />
      </svg>
    </div>
  );
};
