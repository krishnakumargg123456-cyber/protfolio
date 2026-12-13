import React from 'react';
import { adjustHex, isDarkColor, RecordAlbum } from './recordWallData';

interface PlainAlbumArtProps {
  album: RecordAlbum;
  compact?: boolean;
}

export const PlainAlbumArt: React.FC<PlainAlbumArtProps> = ({ album, compact = false }) => {
  const dark = isDarkColor(album.spineColor);
  const ink = dark ? '#F4F1EA' : '#141414';
  const motifColor = dark
    ? adjustHex(album.spineColor, 26)
    : adjustHex(album.spineColor, -24);
  const motif = album.motif || 'rings';

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        backgroundColor: album.spineColor,
        color: ink,
        fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
      }}
    >
      {/* Simple cycling geometric motif */}
      <svg
        viewBox="0 0 260 260"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {motif === 'rings' && (
          <g fill="none" stroke={motifColor} strokeWidth="2.4" opacity="0.88">
            <circle cx="156" cy="128" r="24" />
            <circle cx="156" cy="128" r="46" />
            <circle cx="156" cy="128" r="68" />
            <circle cx="156" cy="128" r="90" />
          </g>
        )}

        {motif === 'stripes' && (
          <g stroke={motifColor} strokeWidth="14" opacity="0.72">
            <line x1="-30" y1="220" x2="180" y2="10" />
            <line x1="22" y1="260" x2="245" y2="37" />
            <line x1="88" y1="270" x2="290" y2="68" />
            <line x1="154" y1="275" x2="310" y2="119" />
          </g>
        )}

        {motif === 'sun' && (
          <g opacity="0.85">
            <circle cx="176" cy="108" r="42" fill={motifColor} />
            <rect x="0" y="150" width="260" height="46" fill={motifColor} opacity="0.7" />
          </g>
        )}

        {motif === 'dots' && (
          <g fill={motifColor} opacity="0.82">
            {[0, 1, 2, 3, 4].map((row) =>
              [0, 1, 2, 3, 4].map((col) => {
                const r = 3 + ((row + col) % 4) * 2.3;
                return (
                  <circle
                    key={`${row}-${col}`}
                    cx={68 + col * 34}
                    cy={68 + row * 30}
                    r={r}
                  />
                );
              })
            )}
          </g>
        )}

        {motif === 'wave' && (
          <g fill={motifColor} opacity="0.85">
            {[36, 62, 86, 52, 98, 70, 110, 64, 44, 78, 48].map((h, i) => (
              <rect
                key={i}
                x={32 + i * 18}
                y={132 - h / 2}
                width="10"
                height={h}
                rx="5"
              />
            ))}
          </g>
        )}
      </svg>

      {!compact && (
        <>
          <div
            className="absolute top-3.5 left-3.5 right-14 uppercase font-extrabold leading-tight truncate"
            style={{ fontSize: '10px', letterSpacing: '0.06em' }}
          >
            {album.artist}
          </div>
          <div
            className="absolute top-3.5 right-3.5 tabular-nums opacity-75"
            style={{
              fontFamily: '"JetBrains Mono", ui-monospace, Menlo, monospace',
              fontSize: '9px',
            }}
          >
            {album.year}
          </div>
          <div
            className="absolute bottom-3.5 left-3.5 right-3.5 font-extrabold uppercase leading-[0.95] line-clamp-2"
            style={{ fontSize: '18px', letterSpacing: '-0.03em' }}
          >
            {album.title}
          </div>
        </>
      )}
    </div>
  );
};
