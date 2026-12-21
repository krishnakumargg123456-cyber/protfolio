import { TrackItem } from '../../types/portfolio';
import { extractYouTubeId } from '../../utils/portfolioStorage';

export type AlbumGrade = 'VG+' | 'NM' | 'VG' | 'M';
export type PlainMotif = 'rings' | 'stripes' | 'sun' | 'dots' | 'wave';

export interface RecordAlbum {
  id: string;
  title: string;
  artist: string;
  year: number;
  spineColor: string;
  grade: AlbumGrade;
  price: number;
  firstTrack: string;
  coverUrl?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  motif?: PlainMotif;
  illustrated: boolean;
  shelfIndex: number;
  spineHeight: number;
  spineTilt: number;
  lightText: boolean;
}


export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function isDarkColor(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.42;
}

export function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(parseInt(clean.slice(0, 2), 16) + amount);
  const g = clamp(parseInt(clean.slice(2, 4), 16) + amount);
  const b = clamp(parseInt(clean.slice(4, 6), 16) + amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

export const ILLUSTRATED_ALBUMS_BASE = [
  {
    id: 'yt-sochta-hoon',
    title: 'Sochta Hoon Ki Wo Kitne',
    artist: 'Nusrat Fateh Ali Khan',
    year: 2024,
    spineColor: '#FF3B00',
    grade: 'M' as AlbumGrade,
    price: 36,
    firstTrack: 'Mashup Remix · Viralics',
    coverUrl: 'https://i.ytimg.com/vi/8HB8qt158Pc/hqdefault.jpg',
    youtubeId: '8HB8qt158Pc',
    youtubeUrl: 'https://youtu.be/8HB8qt158Pc?si=wBx7DkL87Q0hiU3k',
  },
  {
    id: 'yt-barsaat',
    title: 'Barsaat',
    artist: 'Banjaare',
    year: 2024,
    spineColor: '#0F766E',
    grade: 'M' as AlbumGrade,
    price: 32,
    firstTrack: 'Barsaat (Official Video)',
    coverUrl: 'https://i.ytimg.com/vi/ebZj_nrmH-c/hqdefault.jpg',
    youtubeId: 'ebZj_nrmH-c',
    youtubeUrl: 'https://youtu.be/ebZj_nrmH-c?si=863GM4CLGB6R1jzD',
  },
  {
    id: 'yt-i-met-her-again',
    title: 'I Met Her Again',
    artist: 'Maan Panu',
    year: 2024,
    spineColor: '#222a6c',
    grade: 'M' as AlbumGrade,
    price: 34,
    firstTrack: 'I Met Her Again (Official MV)',
    coverUrl: 'https://i.ytimg.com/vi/Glhmg77LfAo/hqdefault.jpg',
    youtubeId: 'Glhmg77LfAo',
    youtubeUrl: 'https://youtu.be/Glhmg77LfAo?si=sZ9XuwlZix2fkEXr',
  },
  {
    id: 'yt-dil-pe-zakhm',
    title: 'Dil Pe Zakhm Khate Hain',
    artist: 'Nusrat Fateh Ali Khan',
    year: 2023,
    spineColor: '#18181a',
    grade: 'NM' as AlbumGrade,
    price: 35,
    firstTrack: 'Classic Qawwali · OSA',
    coverUrl: 'https://i.ytimg.com/vi/yqRjdsMVF3I/hqdefault.jpg',
    youtubeId: 'yqRjdsMVF3I',
    youtubeUrl: 'https://youtu.be/yqRjdsMVF3I?si=wFKA6YOTLBgWGSFS',
  },
  {
    id: 'yt-guzarish',
    title: 'Guzarish',
    artist: 'Satinder Sartaaj',
    year: 2024,
    spineColor: '#d65f2a',
    grade: 'M' as AlbumGrade,
    price: 33,
    firstTrack: 'Guzarish · T-Series',
    coverUrl: 'https://i.ytimg.com/vi/CEbB9kdu8ng/hqdefault.jpg',
    youtubeId: 'CEbB9kdu8ng',
    youtubeUrl: 'https://youtu.be/CEbB9kdu8ng?si=4OyAUrporkWvREGB',
  },
  {
    id: 'yt-afreen-afreen',
    title: 'Afreen Afreen',
    artist: 'Rahat Fateh Ali Khan & Momina Mustehsan',
    year: 2016,
    spineColor: '#991B1B',
    grade: 'M' as AlbumGrade,
    price: 38,
    firstTrack: 'Coke Studio Season 9',
    coverUrl: 'https://i.ytimg.com/vi/kw4tT7SCmaY/hqdefault.jpg',
    youtubeId: 'kw4tT7SCmaY',
    youtubeUrl: 'https://youtu.be/kw4tT7SCmaY?si=6VqPqarg4-YuoAEQ',
  },
  {
    id: 'yt-tera-woh-pyar',
    title: 'Tera Woh Pyar',
    artist: 'Momina Mustehsan & Asim Azhar',
    year: 2016,
    spineColor: '#1E293B',
    grade: 'M' as AlbumGrade,
    price: 36,
    firstTrack: 'Coke Studio Season 9',
    coverUrl: 'https://i.ytimg.com/vi/8367ETnagHo/hqdefault.jpg',
    youtubeId: '8367ETnagHo',
    youtubeUrl: 'https://youtu.be/8367ETnagHo?si=QgiElsEoYzR1UqdX',
  },
  {
    id: 'cautionary-bloom',
    title: 'Cautionary Bloom',
    artist: 'Odessa Vale',
    year: 2017,
    spineColor: '#f2d312',
    grade: 'VG+' as AlbumGrade,
    price: 30,
    firstTrack: 'Moth Season',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090400_76b6c330-8f70-4c36-835d-34f2bb31b76c.png&w=800&q=85',
  },
  {
    id: 'mesa-hours',
    title: 'Mesa Hours',
    artist: 'Lumen Kato',
    year: 2019,
    spineColor: '#2c8c84',
    grade: 'NM' as AlbumGrade,
    price: 28,
    firstTrack: 'Dry Lightning',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090438_64a26b3b-b0ef-47e6-90e6-d972bca28c84.png&w=800&q=85',
  },
  {
    id: 'night-swim',
    title: 'Night Swim',
    artist: 'Nova Tern',
    year: 2022,
    spineColor: '#222a6c',
    grade: 'M' as AlbumGrade,
    price: 36,
    firstTrack: 'Portal',
    coverUrl:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261130_090751_d9ffd9d8-0b0c-4024-b6a5-b6eb642138a0.png&w=800&q=85',
  },
];

const PLAIN_ALBUMS_RAW: [string, string, string, string][] = [
  ['Harbour Lights', 'Tessa Quill', '#1E293B', 'Foghorn Suite'],
  ['Paper Planets', 'Moss & Ivory', '#4D5D3B', 'Folded Sky'],
  ['Good Static', 'Rue Calder', '#EA580C', 'Amber Dial'],
  ['Lowlands', 'The Fennel Club', '#5C4A3D', 'Peat & Clover'],
  ['Undertow', 'Mira Sol', '#0F766E', 'Driftline'],
  ['Golden Hour Tapes', 'Bo Lindqvist', '#D97706', 'Stockholm 4PM'],
  ['After the Parade', 'June Okafor', '#991B1B', 'Confetti Sweep'],
  ['Small Engines', 'Pilot Year', '#27272A', 'Idle Piston'],
  ['Velvet Static', 'Anouk Vey', '#141414', 'Late FM'],
  ['Northern Rooms', 'Hollis Park', '#1E2D24', 'Birch Window'],
  ['Saltwater Hymns', 'Dune Choir', '#334155', 'Kelp & Bell'],
  ['Plain Language', 'Ada Brandt', '#E8E3D8', 'Simple Verb'],
  ['Long Division', 'Kestrel Hours', '#D93200', 'Remainder'],
  ['Second Light', 'Yuki Marrow', '#FACC15', 'Peach Dusk'],
  ['Night Buses', 'Tom Ferrant', '#091930', 'Route N19'],
  ['Green Room', 'Sunday Static', '#0F766E', 'Tuning Fork'],
  ['Loose Change', 'Petra Vale', '#7C5338', 'Copper Pocket'],
  ['Halfway Houses', 'The Quiet Sea', '#3B4D61', 'Buoy No. 4'],
  ['Tangerine Sky', 'Lola Beck', '#FF3B00', 'Citrus Haze'],
  ['Open Windows', 'Arlo Senn', '#5F7143', 'Courtyard'],
  ['Minor Planets', 'Odd Numbers', '#27272A', 'Ceres Drift'],
  ['Paper Tigers', 'Ines Roux', '#B91C1C', 'Origami Claw'],
  ['Slow Dissolve', 'Hana Whit', '#D6D3CD', 'Iris Fade'],
  ['Bright Corners', 'Field Day', '#F59E0B', 'Sunlit Tile'],
  ['Cold Harbour', 'Elias Rook', '#1E293B', 'Tide Wall'],
  ['Sugar Glass', 'Mono Lake', '#C2410C', 'Brittle Echo'],
  ['The Long Way', 'Cass Arden', '#3F4F2E', 'Moss Trail'],
  ['Quiet Riot Act', 'Vera Lune', '#141414', 'Midnight Curfew'],
  ['Tin Roof', 'Delta Fold', '#9A5B25', 'Rain On Zinc'],
  ['Swimmers', 'Oslo Fern', '#155E75', 'Fjord Lap'],
  ['Homecoming', 'Nell Travers', '#6B442A', 'Porch Lamp'],
  ['Parallels', 'Atlas Minor', '#F4F1EA', 'Twin Meridian'],
];

const GRADES: AlbumGrade[] = ['VG+', 'NM', 'VG', 'M'];
const MOTIFS: PlainMotif[] = ['rings', 'stripes', 'sun', 'dots', 'wave'];

function deterministicHeight(idx: number): number {
  const n = Math.sin(idx * 12.9898 + 4.1414) * 43758.5453;
  const frac = n - Math.floor(n);
  return 101 + Math.round(frac * 10);
}

function deterministicTilt(idx: number): number {
  const n = Math.sin(idx * 78.233 + 1.234) * 29431.71;
  const frac = n - Math.floor(n);
  return Number(((frac * 2 - 1) * 0.85).toFixed(2));
}

const PLAIN_ALBUMS_BUILT = PLAIN_ALBUMS_RAW.map(([title, artist, spineColor, firstTrack], i) => ({
  id: `plain-${i}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  title,
  artist,
  year: 1998 + i,
  spineColor,
  grade: GRADES[i % GRADES.length],
  price: 14 + ((i * 5) % 23),
  firstTrack,
  motif: MOTIFS[i % MOTIFS.length],
  illustrated: false,
}));

// Order: User's 7 YouTube songs FIRST, followed by remaining illustrated + plain albums (42 total spines)
export const SHELF_ALBUMS: RecordAlbum[] = (() => {
  const result: Omit<RecordAlbum, 'shelfIndex' | 'spineHeight' | 'spineTilt' | 'lightText'>[] = [];
  let plainCursor = 0;

  const featuredYouTube = ILLUSTRATED_ALBUMS_BASE.filter(
    (item) => 'youtubeId' in item && Boolean(item.youtubeId)
  );
  const studioIllustrated = ILLUSTRATED_ALBUMS_BASE.filter(
    (item) => !('youtubeId' in item && Boolean(item.youtubeId))
  );

  featuredYouTube.forEach((song) => {
    result.push({ ...song, illustrated: true });
  });

  studioIllustrated.forEach((ill, idx) => {
    result.push({ ...ill, illustrated: true });
    const count = idx === 0 ? 11 : 10;
    for (let j = 0; j < count && plainCursor < PLAIN_ALBUMS_BUILT.length; j++) {
      result.push(PLAIN_ALBUMS_BUILT[plainCursor++]);
    }
  });

  while (plainCursor < PLAIN_ALBUMS_BUILT.length) {
    result.push(PLAIN_ALBUMS_BUILT[plainCursor++]);
  }

  return result.map((item, shelfIndex) => ({
    ...item,
    shelfIndex,
    spineHeight: deterministicHeight(shelfIndex),
    spineTilt: deterministicTilt(shelfIndex),
    lightText: isDarkColor(item.spineColor),
  }));
})();

export const ILLUSTRATED_SHELF_ALBUMS: RecordAlbum[] = SHELF_ALBUMS.filter((a) => a.illustrated);
export const FEATURED_YOUTUBE_ALBUMS: RecordAlbum[] = ILLUSTRATED_SHELF_ALBUMS.filter(
  (a) => Boolean(a.youtubeId)
);

export function buildShelfFromTracks(tracks: TrackItem[]): {
  shelfAlbums: RecordAlbum[];
  illustratedAlbums: RecordAlbum[];
  featuredYouTubeAlbums: RecordAlbum[];
} {
  const studioIllustrated = ILLUSTRATED_ALBUMS_BASE.filter(
    (item) => !('youtubeId' in item && Boolean(item.youtubeId))
  );

  const dynamicFeatured = tracks.map((track) => {
    const youtubeId = extractYouTubeId(track.note || '');
    return {
      id: track.id,
      title: track.title,
      artist: track.artist,
      year: track.year ?? 2024,
      spineColor: track.accentColor || '#FF3B00',
      grade: 'M' as AlbumGrade,
      price: 34,
      firstTrack: track.album || 'Studio Featured Track',
      coverUrl: youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : undefined,
      youtubeId,
      youtubeUrl: youtubeId ? track.note : undefined,
      motif: 'rings' as PlainMotif,
      illustrated: true,
    };
  });

  const result: Omit<RecordAlbum, 'shelfIndex' | 'spineHeight' | 'spineTilt' | 'lightText'>[] = [];
  let plainCursor = 0;

  dynamicFeatured.forEach((song) => {
    result.push(song);
  });

  studioIllustrated.forEach((ill, idx) => {
    result.push({ ...ill, illustrated: true });
    const count = idx === 0 ? 11 : 10;
    for (let j = 0; j < count && plainCursor < PLAIN_ALBUMS_BUILT.length; j++) {
      result.push(PLAIN_ALBUMS_BUILT[plainCursor++]);
    }
  });

  while (plainCursor < PLAIN_ALBUMS_BUILT.length) {
    result.push(PLAIN_ALBUMS_BUILT[plainCursor++]);
  }

  const shelfAlbums: RecordAlbum[] = result.map((item, shelfIndex) => ({
    ...item,
    shelfIndex,
    spineHeight: deterministicHeight(shelfIndex),
    spineTilt: deterministicTilt(shelfIndex),
    lightText: isDarkColor(item.spineColor),
  }));

  const illustratedAlbums = shelfAlbums.filter((a) => a.illustrated);
  const featuredYouTubeAlbums = dynamicFeatured
    .map((f) => shelfAlbums.find((s) => s.id === f.id))
    .filter((a): a is RecordAlbum => Boolean(a));

  return { shelfAlbums, illustratedAlbums, featuredYouTubeAlbums };
}
