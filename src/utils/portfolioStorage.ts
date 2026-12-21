import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio';
import { InboxMessage, PortfolioData } from '../types/portfolio';

export const PORTFOLIO_STORAGE_KEY = 'krishna_portfolio_studio_v1';
export const STUDIO_SESSION_KEY = 'krishna_studio_auth_v1';
export const INBOX_STORAGE_KEY = 'krishna_studio_messages_v1';

// SHA-256 digests of owner email (lowercased/trimmed) and password (no plaintext password stored)
const OWNER_EMAIL_HASH = 'd995e6fbba55269f548acc8270721c21f4ca5367a539dd4672b0e3d867713534';
const OWNER_PASSWORD_HASH = '1d033a6bec1d77334468d7558e139bdb6f84b1e604241fd60288cfea7dc31524';

export async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(value);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  throw new Error('Web Crypto API is unavailable in this browser.');
}

export async function verifyOwnerCredentials(
  email: string,
  password: string,
): Promise<boolean> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const [emailDigest, passDigest] = await Promise.all([
      sha256Hex(normalizedEmail),
      sha256Hex(password),
    ]);
    return emailDigest === OWNER_EMAIL_HASH && passDigest === OWNER_PASSWORD_HASH;
  } catch {
    return false;
  }
}

export function isStudioAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(STUDIO_SESSION_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function setStudioAuthenticated(authenticated: boolean): void {
  try {
    if (authenticated) {
      sessionStorage.setItem(STUDIO_SESSION_KEY, 'authenticated');
    } else {
      sessionStorage.removeItem(STUDIO_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode issues
  }
}

export function mergeWithDefaults(parsed: Partial<PortfolioData>): PortfolioData {
  return {
    ownerName:
      typeof parsed.ownerName === 'string' && parsed.ownerName.trim()
        ? parsed.ownerName
        : DEFAULT_PORTFOLIO.ownerName,
    tagline:
      typeof parsed.tagline === 'string' && parsed.tagline.trim()
        ? parsed.tagline
        : DEFAULT_PORTFOLIO.tagline,
    avatarUrl:
      typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : DEFAULT_PORTFOLIO.avatarUrl,
    about: {
      ...DEFAULT_PORTFOLIO.about,
      ...(parsed.about || {}),
      bioParagraphs:
        parsed.about &&
        Array.isArray(parsed.about.bioParagraphs) &&
        parsed.about.bioParagraphs.length === 2
          ? [parsed.about.bioParagraphs[0], parsed.about.bioParagraphs[1]]
          : DEFAULT_PORTFOLIO.about.bioParagraphs,
    },
    androidApp: {
      ...DEFAULT_PORTFOLIO.androidApp,
      ...(parsed.androidApp || {}),
      features: Array.isArray(parsed.androidApp?.features)
        ? parsed.androidApp.features
        : DEFAULT_PORTFOLIO.androidApp.features,
      techStack: Array.isArray(parsed.androidApp?.techStack)
        ? parsed.androidApp.techStack
        : DEFAULT_PORTFOLIO.androidApp.techStack,
    },
    personas:
      Array.isArray(parsed.personas) && parsed.personas.length > 0
        ? parsed.personas
        : DEFAULT_PORTFOLIO.personas,
    milestones:
      Array.isArray(parsed.milestones) && parsed.milestones.length > 0
        ? parsed.milestones
        : DEFAULT_PORTFOLIO.milestones,
    projects:
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? parsed.projects
        : DEFAULT_PORTFOLIO.projects,
    capabilities: {
      design: Array.isArray(parsed.capabilities?.design)
        ? parsed.capabilities.design
        : DEFAULT_PORTFOLIO.capabilities.design,
      development: Array.isArray(parsed.capabilities?.development)
        ? parsed.capabilities.development
        : DEFAULT_PORTFOLIO.capabilities.development,
      aiWorkflows: Array.isArray(parsed.capabilities?.aiWorkflows)
        ? parsed.capabilities.aiWorkflows
        : DEFAULT_PORTFOLIO.capabilities.aiWorkflows,
      craft: Array.isArray(parsed.capabilities?.craft)
        ? parsed.capabilities.craft
        : DEFAULT_PORTFOLIO.capabilities.craft,
    },
    books:
      Array.isArray(parsed.books) && parsed.books.length > 0
        ? parsed.books
        : DEFAULT_PORTFOLIO.books,
    tracks:
      Array.isArray(parsed.tracks) && parsed.tracks.length > 0
        ? parsed.tracks
        : DEFAULT_PORTFOLIO.tracks,
    chapters:
      Array.isArray(parsed.chapters) && parsed.chapters.length > 0
        ? parsed.chapters
        : DEFAULT_PORTFOLIO.chapters,
    contact: {
      ...DEFAULT_PORTFOLIO.contact,
      ...(parsed.contact || {}),
    },
  };
}

export function loadPortfolioData(): PortfolioData {
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_PORTFOLIO;
  }
}

export function savePortfolioData(data: PortfolioData): boolean {
  try {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearPortfolioData(): void {
  try {
    localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
}

export function extractYouTubeId(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

export function buildPortfolioTsCode(data: PortfolioData): string {
  return `import { PortfolioData } from '../types/portfolio';\n\nexport const DEFAULT_PORTFOLIO: PortfolioData = ${JSON.stringify(
    data,
    null,
    2,
  )};\n`;
}

export function loadInboxMessages(): InboxMessage[] {
  try {
    const raw = localStorage.getItem(INBOX_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is InboxMessage =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.message === 'string',
    );
  } catch {
    return [];
  }
}

export function saveInboxMessages(messages: InboxMessage[]): boolean {
  try {
    localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(messages));
    return true;
  } catch {
    return false;
  }
}

export function addInboxMessage(input: {
  sender: string;
  topic: string;
  message: string;
}): InboxMessage {
  const newMsg: InboxMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: input.sender.trim() || 'Anonymous Visitor',
    topic: input.topic || 'General Inquiry',
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
    read: false,
  };
  const existing = loadInboxMessages();
  saveInboxMessages([newMsg, ...existing]);
  return newMsg;
}
