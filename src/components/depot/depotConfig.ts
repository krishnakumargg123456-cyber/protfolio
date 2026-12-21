export type ContainerSizeKey = 'std' | 'hero' | 'cube';

export interface ContainerSpec {
  id: 'process' | 'work' | 'about' | 'kit' | 'hello' | 'do' | 'archive';
  label: string;
  color: string;
  ink: string;
  size: ContainerSizeKey;
  pos: [number, number, number]; // design coords (x, y_down, z)
  rot: [number, number, number]; // radians (x, y, z)
  menuLabel: string;
  card: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    body?: string;
    chips?: string[];
    mail?: string;
  };
}

export const DEPOT_COLORS = {
  page: '#FF3B00',
  word: '#F4F1EA',
  ui: '#F4F1EA',
  accent: '#FF3B00',
  ink: '#141414',
  charcoal: '#27272A',
  kraft: '#E8E3D8',
  slate: '#1E293B',
  teal: '#0F766E',
  ochre: '#FACC15',
  inside: '#141414',
  steel: '#F4F1EA',
  bolts: '#5C5952',
  lockRods: '#E8E3D8',
  cable: '#E8E3D8',
} as const;

export const CONTAINER_DIMS: Record<ContainerSizeKey, [number, number, number]> = {
  std: [252, 104, 104],
  hero: [430, 158, 140],
  cube: [142, 96, 112],
};

export const CONTAINERS: ContainerSpec[] = [
  {
    id: 'process',
    label: 'PROCESS',
    color: DEPOT_COLORS.word,
    ink: DEPOT_COLORS.ink,
    size: 'std',
    pos: [352, 575, 34],
    rot: [0.22, -0.52, 0.27],
    menuLabel: 'Open process',
    card: {
      eyebrow: '04 / PROCESS',
      titleLead: 'How I ',
      titleAccent: 'work.',
      body: 'Flow first, crisp type & grids, and rapid AI-assisted prototyping. Small steps, shipped clean.',
    },
  },
  {
    id: 'work',
    label: 'THE\nWORK',
    color: DEPOT_COLORS.ink,
    ink: DEPOT_COLORS.word,
    size: 'hero',
    pos: [676, 620, 0],
    rot: [0.14, 0.06, 0],
    menuLabel: 'Open the work',
    card: {
      eyebrow: '03 / THE WORK',
      titleLead: 'Selected ',
      titleAccent: 'work.',
      chips: ['KAMPUS App', 'ÉLÉGANCE', 'KALAKRITI', 'MediSlot', 'RakshaNet AI'],
    },
  },
  {
    id: 'about',
    label: 'ABOUT\nME',
    color: DEPOT_COLORS.ochre,
    ink: DEPOT_COLORS.ink,
    size: 'cube',
    pos: [560, 500, -6],
    rot: [0.16, 0.2, 0],
    menuLabel: 'Open about me',
    card: {
      eyebrow: '01 / HELLO',
      titleLead: 'Hi, I’m ',
      titleAccent: 'Krishna.',
      body: 'B.Tech CSE at GLA University — Website Creator, Flutter App Builder & AI Developer turning real ideas into fast products.',
    },
  },
  {
    id: 'kit',
    label: 'TOOL\nKIT',
    color: DEPOT_COLORS.teal,
    ink: DEPOT_COLORS.word,
    size: 'cube',
    pos: [556, 410, -14],
    rot: [0.18, 0.14, 0],
    menuLabel: 'Open tool kit',
    card: {
      eyebrow: '05 / TOOL KIT',
      titleLead: 'My ',
      titleAccent: 'kit.',
      chips: ['React & Next.js', 'Flutter & Dart', 'FastAPI & Python', 'Tailwind & UI/UX'],
    },
  },
  {
    id: 'hello',
    label: 'SAY\nHELLO',
    color: DEPOT_COLORS.slate,
    ink: DEPOT_COLORS.word,
    size: 'std',
    pos: [792, 474, -40],
    rot: [0.24, -0.2, -0.4],
    menuLabel: 'Open say hello',
    card: {
      eyebrow: '07 / SAY HELLO',
      titleLead: 'Got an ',
      titleAccent: 'idea?',
      body: 'Need a custom website, a Flutter mobile app, or a full-stack collaboration? Let’s build it.',
      mail: 'kumark04906@gmail.com',
    },
  },
  {
    id: 'do',
    label: 'WHAT\nI DO',
    color: DEPOT_COLORS.kraft,
    ink: DEPOT_COLORS.ink,
    size: 'std',
    pos: [1000, 592, 28],
    rot: [0.22, -0.4, -0.4],
    menuLabel: 'Open what i do',
    card: {
      eyebrow: '02 / WHAT I DO',
      titleLead: 'What I ',
      titleAccent: 'do.',
      chips: ['Website Creation', 'Flutter Apps', 'AI Web Systems', 'UI/UX & SEO'],
    },
  },
  {
    id: 'archive',
    label: 'ARCHIVE',
    color: DEPOT_COLORS.charcoal,
    ink: DEPOT_COLORS.ochre,
    size: 'std',
    pos: [1196, 616, 120],
    rot: [0.2, -0.28, -0.32],
    menuLabel: 'Open archive',
    card: {
      eyebrow: '06 / ARCHIVE',
      titleLead: 'Old ',
      titleAccent: 'boxes.',
      body: 'Websites, Flutter mobile builds, AI prototypes & GLAU certifications crafted between 2023 and 2026.',
    },
  },
];

export const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
export const easeInQuad = (t: number) => t * t;
export const easeInOutQuad = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
