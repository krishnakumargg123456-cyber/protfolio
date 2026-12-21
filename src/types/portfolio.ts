export type MascotPose =
  | 'laptop'
  | 'coding'
  | 'sketching'
  | 'cube'
  | 'reading'
  | 'chai'
  | 'juggling';

export interface PersonaItem {
  id: string;
  label: string;
  displayLines: [string, string];
  noteLeft: string;
  noteRight: string;
  pose: MascotPose;
  inverted: boolean;
}

export interface TimelineMilestone {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  handNote: string;
  category: string;
  yOffset: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  role: string;
  category: 'App & Mobile' | 'Websites' | 'AI & Web Apps';
  summary: string;
  impact: string;
  stack: string[];
  link: string;
  problem?: string;
  decisions?: string[];
  accentBg?: string;
  previewDomain?: string;
  imageUrl?: string;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  spineColor: string;
  textColor: string;
  heightClass: string;
  widthPx: number;
  takeaway: string;
  yearRead: string;
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  bpm: number;
  accentColor: string;
  chords: number[][];
  note: string;
  year?: number;
}

export interface ChapterItem {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  caption: string;
  body: string;
  scene: 'childhood' | 'desk' | 'workshop' | 'chai' | 'studio';
}

export interface ContactInfo {
  email: string;
  phone?: string;
  location: string;
  availability: string;
  github: string;
  linkedin: string;
  figma: string;
  instagram: string;
  xHandle: string;
}

export interface CapabilityGroup {
  design: string[];
  development: string[];
  aiWorkflows: string[];
  craft: string[];
}

export interface AboutProfile {
  badgeLabel: string;
  greeting: string;
  headline: string;
  bioParagraphs: [string, string];
  education: string;
  disciplines: string;
  location: string;
}

export interface AndroidAppProfile {
  appName: string;
  subtitle: string;
  packageId: string;
  version: string;
  versionCode: number;
  fileSize: string;
  minAndroid: string;
  targetSdk: string;
  overview: string;
  features: string[];
  techStack: string[];
  apkDownloadUrl: string;
  githubUrl: string;
  liveWebUrl?: string;
}

export interface InboxMessage {
  id: string;
  sender: string;
  topic: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface PortfolioData {
  ownerName: string;
  tagline: string;
  avatarUrl?: string;
  about: AboutProfile;
  androidApp: AndroidAppProfile;
  personas: PersonaItem[];
  milestones: TimelineMilestone[];
  projects: ProjectItem[];
  capabilities: CapabilityGroup;
  books: BookItem[];
  tracks: TrackItem[];
  chapters: ChapterItem[];
  contact: ContactInfo;
}
