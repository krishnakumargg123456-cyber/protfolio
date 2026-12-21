import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCheck,
  Code2,
  Copy,
  Disc3,
  Download,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  User,
  Waypoints,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookItem,
  CapabilityGroup,
  InboxMessage,
  MascotPose,
  PersonaItem,
  PortfolioData,
  ProjectItem,
  TimelineMilestone,
  TrackItem,
} from '../types/portfolio';
import {
  buildPortfolioTsCode,
  extractYouTubeId,
  mergeWithDefaults,
} from '../utils/portfolioStorage';

type StudioTab =
  | 'overview'
  | 'messages'
  | 'profile'
  | 'projects'
  | 'music'
  | 'android'
  | 'timeline'
  | 'capabilities'
  | 'personas'
  | 'books'
  | 'contact';

interface AdminStudioPanelProps {
  open: boolean;
  portfolio: PortfolioData;
  messages: InboxMessage[];
  onUpdateMessages: (next: InboxMessage[]) => void;
  onSave: (next: PortfolioData) => boolean;
  onResetDefaults: () => void;
  onClose: () => void;
  onLogout: () => void;
}

const STUDIO_TABS: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview & Backup', icon: LayoutDashboard },
  { id: 'messages', label: 'Messages / Inbox', icon: Inbox },
  { id: 'profile', label: 'Profile & About', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'music', label: 'Music / Vinyl', icon: Disc3 },
  { id: 'android', label: 'Android APK', icon: Smartphone },
  { id: 'timeline', label: 'Journey', icon: Waypoints },
  { id: 'capabilities', label: 'Skills & Craft', icon: Wrench },
  { id: 'personas', label: 'Hero Personas', icon: Sparkles },
  { id: 'books', label: 'Bookshelf', icon: BookOpen },
  { id: 'contact', label: 'Contact & Social', icon: Mail },
];

const PROJECT_CATEGORIES: ProjectItem['category'][] = [
  'App & Mobile',
  'Websites',
  'AI & Web Apps',
];

const MASCOT_POSES: MascotPose[] = [
  'laptop',
  'sketching',
  'coding',
  'cube',
  'reading',
  'chai',
  'juggling',
];

const BOOK_HEIGHTS = ['h-52', 'h-56', 'h-60', 'h-64'];

const DEFAULT_CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88],
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 349.23],
];

const CAP_GROUPS: { key: keyof CapabilityGroup; label: string }[] = [
  { key: 'design', label: 'Website Creator / Design' },
  { key: 'development', label: 'App & Full-Stack Dev' },
  { key: 'aiWorkflows', label: 'AI & ML Workflows' },
  { key: 'craft', label: 'CS Core & Craft' },
];

function moveItem<T>(arr: T[], index: number, delta: -1 | 1): T[] {
  const next = index + delta;
  if (next < 0 || next >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

const inputCls =
  'w-full rounded-lg bg-[#141720] border border-[#F4F1EA]/15 px-3 py-2 text-sm text-[#F4F1EA] placeholder:text-[#F4F1EA]/45 focus:outline-none focus:border-[#FF3B00] focus:ring-1 focus:ring-[#FF3B00] transition-colors';
const labelCls =
  'block font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#F4F1EA]/60 mb-1';
const cardCls =
  'rounded-xl bg-[#0F1219] border border-[#F4F1EA]/12 p-4 sm:p-5 space-y-4';

export const AdminStudioPanel: React.FC<AdminStudioPanelProps> = ({
  open,
  portfolio,
  messages,
  onUpdateMessages,
  onSave,
  onResetDefaults,
  onClose,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [msgFilter, setMsgFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [draft, setDraft] = useState<PortfolioData>(portfolio);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(portfolio.projects[0]?.id || '');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(portfolio.tracks[0]?.id || '');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(portfolio.milestones[0]?.id || '');
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(portfolio.personas[0]?.id || '');
  const [selectedBookId, setSelectedBookId] = useState<string>(portfolio.books[0]?.id || '');
  const [newSkillText, setNewSkillText] = useState<Record<keyof CapabilityGroup, string>>({
    design: '',
    development: '',
    aiWorkflows: '',
    craft: '',
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedTs, setCopiedTs] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(portfolio);
      setDirty(false);
      setConfirmReset(false);
    }
  }, [open, portfolio]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const showToast = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ text, kind });
    window.setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 2800);
  };

  const mutate = (updater: (prev: PortfolioData) => PortfolioData) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSaveChanges = () => {
    const ok = onSave(draft);
    if (ok) {
      setDirty(false);
      showToast('All changes saved live to portfolio!');
    } else {
      showToast('Storage full (try smaller images or export JSON).', 'err');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `krishna-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<PortfolioData>;
      const merged = mergeWithDefaults(parsed);
      setDraft(merged);
      setDirty(true);
      onSave(merged);
      showToast('Backup imported and applied live!');
    } catch {
      showToast('Invalid JSON backup file.', 'err');
    } finally {
      e.target.value = '';
    }
  };

  const handleCopyTsCode = async () => {
    try {
      await navigator.clipboard.writeText(buildPortfolioTsCode(draft));
      setCopiedTs(true);
      showToast('Copied defaultPortfolio.ts code!');
      window.setTimeout(() => setCopiedTs(false), 2200);
    } catch {
      showToast('Clipboard copy failed.', 'err');
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void,
  ) => {
    if (!file) return;
    if (file.size > 1_600_000) {
      showToast('Please use an image under 1.5 MB for browser storage.', 'err');
      return;
    }
    try {
      const url = await readFileAsDataUrl(file);
      onDone(url);
      showToast('Image loaded — click Save Changes to publish.');
    } catch {
      showToast('Failed to read image.', 'err');
    }
  };

  // Convenience getters for selected items
  const activeProject =
    draft.projects.find((p) => p.id === selectedProjectId) || draft.projects[0];
  const activeTrack =
    draft.tracks.find((t) => t.id === selectedTrackId) || draft.tracks[0];
  const activeMilestone =
    draft.milestones.find((m) => m.id === selectedMilestoneId) || draft.milestones[0];
  const activePersona =
    draft.personas.find((p) => p.id === selectedPersonaId) || draft.personas[0];
  const activeBook =
    draft.books.find((b) => b.id === selectedBookId) || draft.books[0];

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    mutate((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const addProject = () => {
    const id = `p-${Date.now()}`;
    const newProj: ProjectItem = {
      id,
      title: 'New Project Title',
      year: String(new Date().getFullYear()),
      role: 'Website & App Creator',
      category: 'Websites',
      summary: 'Short crisp description of what this project does and who it helps.',
      impact: 'Live deployment · Responsive & fast',
      stack: ['React', 'TypeScript', 'Tailwind CSS'],
      link: 'https://github.com/krishnakumargg123456-cyber',
      problem: '',
      decisions: [],
      accentBg: '#FF3B00',
      previewDomain: 'new-project.vercel.app',
    };
    mutate((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
    setSelectedProjectId(id);
    showToast('New project added — edit details & Save!');
  };

  const updateTrack = (id: string, patch: Partial<TrackItem>) => {
    mutate((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const addTrack = () => {
    const id = `t-${Date.now()}`;
    const newTrack: TrackItem = {
      id,
      title: 'New Song Title',
      artist: 'Artist Name',
      album: 'Featured YouTube Track',
      durationSec: 210,
      bpm: 84,
      accentColor: '#FF3B00',
      chords: DEFAULT_CHORDS,
      note: 'https://youtu.be/',
      year: new Date().getFullYear(),
    };
    mutate((prev) => ({ ...prev, tracks: [newTrack, ...prev.tracks] }));
    setSelectedTrackId(id);
    showToast('New track added — paste YouTube link & Save!');
  };

  const updateMilestone = (id: string, patch: Partial<TimelineMilestone>) => {
    mutate((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const addMilestone = () => {
    const id = `m-${Date.now()}`;
    const newM: TimelineMilestone = {
      id,
      year: String(new Date().getFullYear()),
      title: 'New Milestone',
      subtitle: 'Key highlight or tech stack',
      description: 'Describe what you learned, shipped, or achieved.',
      handNote: 'milestone note',
      category: 'Shipping',
      yOffset: draft.milestones.length % 2 === 0 ? 0.4 : -0.4,
    };
    mutate((prev) => ({ ...prev, milestones: [...prev.milestones, newM] }));
    setSelectedMilestoneId(id);
  };

  const updatePersona = (id: string, patch: Partial<PersonaItem>) => {
    mutate((prev) => ({
      ...prev,
      personas: prev.personas.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const addPersona = () => {
    const id = `persona-${Date.now()}`;
    const newP: PersonaItem = {
      id,
      label: 'Creator',
      displayLines: ['NEW', 'ROLE'],
      noteLeft: 'left margin note',
      noteRight: 'right margin note',
      pose: 'laptop',
      inverted: false,
    };
    mutate((prev) => ({ ...prev, personas: [...prev.personas, newP] }));
    setSelectedPersonaId(id);
  };

  const updateBook = (id: string, patch: Partial<BookItem>) => {
    mutate((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const addBook = () => {
    const id = `b-${Date.now()}`;
    const newB: BookItem = {
      id,
      title: 'New Book Title',
      author: 'Author Name',
      spineColor: '#FF3B00',
      textColor: '#F4F1EA',
      heightClass: 'h-60',
      widthPx: 38,
      takeaway: 'Key lesson or favorite quote from this book.',
      yearRead: String(new Date().getFullYear()),
    };
    mutate((prev) => ({ ...prev, books: [...prev.books, newB] }));
    setSelectedBookId(id);
  };

  const addSkill = (group: keyof CapabilityGroup) => {
    const val = newSkillText[group].trim();
    if (!val) return;
    if (draft.capabilities[group].includes(val)) {
      showToast('Skill already exists in this group.', 'err');
      return;
    }
    mutate((prev) => ({
      ...prev,
      capabilities: {
        ...prev.capabilities,
        [group]: [...prev.capabilities[group], val],
      },
    }));
    setNewSkillText((prev) => ({ ...prev, [group]: '' }));
  };

  const removeSkill = (group: keyof CapabilityGroup, item: string) => {
    mutate((prev) => ({
      ...prev,
      capabilities: {
        ...prev.capabilities,
        [group]: prev.capabilities[group].filter((s) => s !== item),
      },
    }));
  };

  const totalSkills =
    draft.capabilities.design.length +
    draft.capabilities.development.length +
    draft.capabilities.aiWorkflows.length +
    draft.capabilities.craft.length;

  const unreadCount = messages.filter((m) => !m.read).length;
  const filteredMessages = messages.filter((m) =>
    msgFilter === 'all' ? true : msgFilter === 'unread' ? !m.read : m.read,
  );

  const toggleMessageRead = (id: string) => {
    onUpdateMessages(
      messages.map((m) => (m.id === id ? { ...m, read: !m.read } : m)),
    );
  };

  const markAllRead = () => {
    onUpdateMessages(messages.map((m) => ({ ...m, read: true })));
    showToast('All messages marked as read.');
  };

  const deleteMessage = (id: string) => {
    onUpdateMessages(messages.filter((m) => m.id !== id));
    showToast('Message deleted.');
  };

  const clearReadMessages = () => {
    onUpdateMessages(messages.filter((m) => !m.read));
    showToast('Cleared all read messages.');
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[75] bg-[#060709]/85 backdrop-blur-md flex items-stretch justify-end"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            style={{ colorScheme: 'dark' }}
            className="w-full max-w-6xl bg-[#08090C] text-[#F4F1EA] border-l border-[#F4F1EA]/15 flex flex-col shadow-[-24px_0_80px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Top Bar */}
            <header className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#0C0E13] border-b border-[#F4F1EA]/12 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#FF3B00] text-[#F4F1EA] flex items-center justify-center shrink-0">
                  <LayoutDashboard className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#FF3B00] font-bold">
                    Owner Studio CMS
                  </div>
                  <div className="text-sm sm:text-base font-extrabold truncate">
                    {draft.ownerName}
                    {dirty && (
                      <span className="ml-2 font-mono-tech text-[10px] font-bold text-[#FACC15]">
                        • Unsaved changes
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    dirty
                      ? 'bg-[#FF3B00] hover:bg-[#D93200] text-[#F4F1EA] shadow-[0_6px_18px_-6px_rgba(255,59,0,0.7)]'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/25'
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{dirty ? 'Save Live' : 'Saved'}</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  title="Lock & Logout"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/12 hover:border-red-400/40 text-xs font-semibold text-[#F4F1EA]/80 hover:text-red-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Owner Studio"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 border border-white/12 text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Body: Sidebar Nav + Scrollable Content */}
            <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
              {/* Navigation Tabs */}
              <nav className="md:w-56 shrink-0 bg-[#0A0C10] border-b md:border-b-0 md:border-r border-[#F4F1EA]/12 p-2.5 overflow-x-auto md:overflow-y-auto flex md:flex-col gap-1">
                {STUDIO_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 text-left ${
                        active
                          ? 'bg-[#FF3B00] text-[#F4F1EA]'
                          : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA] hover:bg-white/6'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="flex-1">{tab.label}</span>
                      {tab.id === 'messages' && unreadCount > 0 && (
                        <span
                          className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-mono-tech text-[10px] font-bold leading-none ${
                            active
                              ? 'bg-[#141414] text-[#FACC15]'
                              : 'bg-[#FF3B00] text-[#F4F1EA]'
                          }`}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Editor Workspace */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
                {toast && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`sticky top-0 z-20 rounded-xl px-4 py-2.5 text-xs font-bold border backdrop-blur-md flex items-center gap-2 ${
                      toast.kind === 'ok'
                        ? 'bg-emerald-950/90 border-emerald-400/40 text-emerald-200'
                        : 'bg-red-950/90 border-red-400/40 text-red-200'
                    }`}
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{toast.text}</span>
                  </motion.div>
                )}

                {/* ── TAB: OVERVIEW & BACKUP ── */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-2xl font-extrabold tracking-tight">
                        Welcome back, {draft.ownerName.split(' ')[0]}
                      </h3>
                      <p className="text-sm text-[#F4F1EA]/65 mt-1">
                        Edit anything across your entire portfolio — projects, YouTube music records, KAMPUS APK details, journey milestones, skills, books, hero avatar & contact info. Click <strong className="text-[#FF3B00]">Save Live</strong> to apply immediately.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {[
                        {
                          label: unreadCount > 0 ? `Inbox (${unreadCount} new)` : 'Inbox Messages',
                          count: messages.length,
                          tab: 'messages' as StudioTab,
                          highlight: unreadCount > 0,
                        },
                        { label: 'Projects', count: draft.projects.length, tab: 'projects' as StudioTab, highlight: false },
                        { label: 'Music Tracks', count: draft.tracks.length, tab: 'music' as StudioTab, highlight: false },
                        { label: 'Milestones', count: draft.milestones.length, tab: 'timeline' as StudioTab, highlight: false },
                        { label: 'Skills', count: totalSkills, tab: 'capabilities' as StudioTab, highlight: false },
                        { label: 'Books', count: draft.books.length, tab: 'books' as StudioTab, highlight: false },
                      ].map((stat) => (
                        <button
                          key={stat.label}
                          type="button"
                          onClick={() => setActiveTab(stat.tab)}
                          className={`rounded-xl p-4 text-left transition-colors cursor-pointer border ${
                            stat.highlight
                              ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                              : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#FF3B00]'
                          }`}
                        >
                          <div
                            className={`font-mono-tech text-2xl font-extrabold tabular-nums ${
                              stat.highlight ? 'text-[#FACC15]' : 'text-[#FF3B00]'
                            }`}
                          >
                            {stat.count}
                          </div>
                          <div className="text-xs font-semibold text-[#F4F1EA]/80 mt-1">
                            {stat.label}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className={cardCls}>
                      <div>
                        <h4 className="text-sm font-extrabold">Backup, Publish & Reset</h4>
                        <p className="text-xs text-[#F4F1EA]/60 mt-1 leading-relaxed">
                          Changes save directly in this browser&apos;s storage (<code className="font-mono-tech text-[#FACC15]">localStorage</code>). To make your updates permanent across all visitors &amp; devices after deploying, copy the generated <code className="font-mono-tech text-[#FACC15]">defaultPortfolio.ts</code> code or export JSON.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={handleExportJson}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141720] hover:bg-white/10 border border-[#F4F1EA]/15 text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-[#FACC15]" />
                          <span>Export JSON Backup</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => importInputRef.current?.click()}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141720] hover:bg-white/10 border border-[#F4F1EA]/15 text-xs font-bold cursor-pointer"
                        >
                          <Upload className="w-4 h-4 text-emerald-400" />
                          <span>Import JSON Backup</span>
                        </button>
                        <input
                          ref={importInputRef}
                          type="file"
                          accept="application/json"
                          className="hidden"
                          onChange={handleImportJson}
                        />

                        <button
                          type="button"
                          onClick={handleCopyTsCode}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold text-[#F4F1EA] cursor-pointer"
                        >
                          {copiedTs ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedTs ? 'Copied TS!' : 'Copy defaultPortfolio.ts'}</span>
                        </button>
                      </div>

                      <div className="pt-4 border-t border-[#F4F1EA]/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-[#F4F1EA]/60">
                          <Code2 className="w-4 h-4 text-[#FF3B00]" />
                          <span>Need to revert everything back to original defaults?</span>
                        </div>
                        {!confirmReset ? (
                          <button
                            type="button"
                            onClick={() => setConfirmReset(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-400/35 text-red-300 hover:bg-red-500/15 text-xs font-semibold cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset to Defaults</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onResetDefaults();
                                setConfirmReset(false);
                                setDirty(false);
                                showToast('Portfolio restored to original defaults.');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
                            >
                              Confirm Reset
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmReset(false)}
                              className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── TAB: MESSAGES / INBOX ── */}
                {activeTab === 'messages' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-extrabold flex items-center gap-2">
                          <span>Messages / Inbox</span>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FF3B00] text-[#F4F1EA] font-mono-tech text-xs font-bold">
                              {unreadCount} unread
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-[#F4F1EA]/60 mt-0.5">
                          Every message sent through your Contact Pocket Console appears right here.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141720] hover:bg-white/10 border border-[#F4F1EA]/15 text-xs font-semibold cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Mark All Read</span>
                          </button>
                        )}
                        {messages.some((m) => m.read) && (
                          <button
                            type="button"
                            onClick={clearReadMessages}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/12 hover:bg-red-500/25 border border-red-400/25 text-xs font-semibold text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Clear Read</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0F1219] border border-[#F4F1EA]/12">
                      {(['all', 'unread', 'read'] as const).map((f) => {
                        const count =
                          f === 'all'
                            ? messages.length
                            : f === 'unread'
                              ? unreadCount
                              : messages.length - unreadCount;
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setMsgFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                              msgFilter === f
                                ? 'bg-[#FF3B00] text-[#F4F1EA]'
                                : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                            }`}
                          >
                            {f} ({count})
                          </button>
                        );
                      })}
                    </div>

                    {filteredMessages.length === 0 ? (
                      <div className={`${cardCls} text-center py-12`}>
                        <Inbox className="w-9 h-9 text-[#F4F1EA]/25 mx-auto mb-3" />
                        <div className="text-sm font-bold text-[#F4F1EA]/80">
                          {messages.length === 0
                            ? 'No messages yet'
                            : `No ${msgFilter} messages`}
                        </div>
                        <p className="text-xs text-[#F4F1EA]/50 mt-1 max-w-sm mx-auto">
                          When someone sends a note from the Pocket Contact Console at the bottom of your portfolio, it will show up here immediately.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredMessages.map((msg) => {
                          const looksLikeEmail = /\S+@\S+\.\S+/.test(msg.sender);
                          const replyHref = looksLikeEmail
                            ? `mailto:${msg.sender.trim()}?subject=${encodeURIComponent(
                                `Re: [${msg.topic}] Message from Krishna`,
                              )}&body=${encodeURIComponent(`\n\n> ${msg.message}`)}`
                            : `mailto:${draft.contact.email}?subject=${encodeURIComponent(
                                `[${msg.topic}] Follow-up: ${msg.sender}`,
                              )}&body=${encodeURIComponent(msg.message)}`;

                          return (
                            <div
                              key={msg.id}
                              className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                                msg.read
                                  ? 'bg-[#0C0F16] border-[#F4F1EA]/12'
                                  : 'bg-[#121622] border-[#FF3B00]/65 shadow-[0_0_0_1px_rgba(255,59,0,0.18)]'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F4F1EA]/10">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    {!msg.read && (
                                      <span className="w-2 h-2 rounded-full bg-[#FF3B00] shrink-0" />
                                    )}
                                    <span className="text-sm font-extrabold text-[#F4F1EA]">
                                      {msg.sender}
                                    </span>
                                    <span className="px-2 py-0.5 rounded bg-[#FACC15]/15 border border-[#FACC15]/30 text-[#FACC15] font-mono-tech text-[10px] font-bold">
                                      {msg.topic}
                                    </span>
                                  </div>
                                  <div className="font-mono-tech text-[11px] text-[#F4F1EA]/50 mt-1">
                                    {formatTimestamp(msg.createdAt)}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleMessageRead(msg.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-[11px] font-semibold cursor-pointer"
                                  >
                                    {msg.read ? (
                                      <>
                                        <Mail className="w-3 h-3 text-[#FACC15]" />
                                        <span>Unread</span>
                                      </>
                                    ) : (
                                      <>
                                        <MailOpen className="w-3 h-3 text-emerald-400" />
                                        <span>Mark Read</span>
                                      </>
                                    )}
                                  </button>

                                  <a
                                    href={replyHref}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-[#F4F1EA] text-[11px] font-semibold"
                                  >
                                    <Mail className="w-3 h-3" />
                                    <span>Reply</span>
                                  </a>

                                  <button
                                    type="button"
                                    onClick={() => deleteMessage(msg.id)}
                                    aria-label="Delete message"
                                    className="p-1.5 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <p className="mt-3 text-sm text-[#F4F1EA]/90 leading-relaxed whitespace-pre-wrap break-words">
                                {msg.message}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ── TAB: PROFILE & ABOUT ── */}
                {activeTab === 'profile' && (
                  <div className="space-y-5">
                    <h3 className="text-xl font-extrabold">Profile, Hero Avatar & About</h3>
                    <div className={cardCls}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Owner Name</label>
                          <input
                            className={inputCls}
                            value={draft.ownerName}
                            onChange={(e) => mutate((p) => ({ ...p, ownerName: e.target.value }))}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Location</label>
                          <input
                            className={inputCls}
                            value={draft.about.location}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, location: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Tagline</label>
                          <input
                            className={inputCls}
                            value={draft.tagline}
                            onChange={(e) => mutate((p) => ({ ...p, tagline: e.target.value }))}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Custom Hero Avatar URL or Upload</label>
                          <div className="flex flex-wrap gap-2">
                            <input
                              className={`${inputCls} flex-1 min-w-[200px]`}
                              value={draft.avatarUrl || ''}
                              placeholder="Leave empty for default 3D studio avatar"
                              onChange={(e) => mutate((p) => ({ ...p, avatarUrl: e.target.value }))}
                            />
                            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141720] hover:bg-white/10 border border-[#F4F1EA]/15 text-xs font-semibold cursor-pointer whitespace-nowrap">
                              <Upload className="w-3.5 h-3.5 text-[#FF3B00]" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleImageUpload(e.target.files?.[0], (url) =>
                                    mutate((p) => ({ ...p, avatarUrl: url })),
                                  )
                                }
                              />
                            </label>
                            {draft.avatarUrl && (
                              <button
                                type="button"
                                onClick={() => mutate((p) => ({ ...p, avatarUrl: '' }))}
                                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-xs font-semibold text-red-300 cursor-pointer"
                              >
                                Use Default
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={cardCls}>
                      <h4 className="text-sm font-bold text-[#FF3B00]">About Section Copy</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Badge Label</label>
                          <input
                            className={inputCls}
                            value={draft.about.badgeLabel}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, badgeLabel: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Greeting</label>
                          <input
                            className={inputCls}
                            value={draft.about.greeting}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, greeting: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Headline</label>
                          <input
                            className={inputCls}
                            value={draft.about.headline}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, headline: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Bio Paragraph 1</label>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={draft.about.bioParagraphs[0]}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  bioParagraphs: [e.target.value, p.about.bioParagraphs[1]],
                                },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Bio Paragraph 2</label>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={draft.about.bioParagraphs[1]}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: {
                                  ...p.about,
                                  bioParagraphs: [p.about.bioParagraphs[0], e.target.value],
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Education / Focus</label>
                          <input
                            className={inputCls}
                            value={draft.about.education}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, education: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Disciplines</label>
                          <input
                            className={inputCls}
                            value={draft.about.disciplines}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                about: { ...p.about, disciplines: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── TAB: PROJECTS ── */}
                {activeTab === 'projects' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-extrabold">
                        Projects ({draft.projects.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addProject}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Project</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      {/* List */}
                      <div className="lg:col-span-4 space-y-2">
                        {draft.projects.map((proj, idx) => {
                          const selected = proj.id === activeProject?.id;
                          return (
                            <div
                              key={proj.id}
                              onClick={() => setSelectedProjectId(proj.id)}
                              className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                                  : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-mono-tech text-[10px] text-[#FACC15]">
                                    {proj.year} · {proj.category}
                                  </div>
                                  <div className="text-xs font-bold truncate mt-0.5">
                                    {proj.title}
                                  </div>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      mutate((p) => ({
                                        ...p,
                                        projects: moveItem(p.projects, idx, -1),
                                      }));
                                    }}
                                    disabled={idx === 0}
                                    className="p-1 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      mutate((p) => ({
                                        ...p,
                                        projects: moveItem(p.projects, idx, 1),
                                      }));
                                    }}
                                    disabled={idx === draft.projects.length - 1}
                                    className="p-1 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Editor */}
                      {activeProject && (
                        <div className={`lg:col-span-8 ${cardCls}`}>
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F4F1EA]/10">
                            <span className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                              Editing Project
                            </span>
                            <button
                              type="button"
                              disabled={draft.projects.length <= 1}
                              onClick={() => {
                                const rest = draft.projects.filter(
                                  (p) => p.id !== activeProject.id,
                                );
                                mutate((p) => ({ ...p, projects: rest }));
                                setSelectedProjectId(rest[0]?.id || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Title</label>
                              <input
                                className={inputCls}
                                value={activeProject.title}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { title: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Category</label>
                              <select
                                className={inputCls}
                                value={activeProject.category}
                                onChange={(e) =>
                                  updateProject(activeProject.id, {
                                    category: e.target.value as ProjectItem['category'],
                                  })
                                }
                              >
                                {PROJECT_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelCls}>Year</label>
                              <input
                                className={inputCls}
                                value={activeProject.year}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { year: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Role</label>
                              <input
                                className={inputCls}
                                value={activeProject.role}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { role: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Preview Domain</label>
                              <input
                                className={inputCls}
                                value={activeProject.previewDomain || ''}
                                onChange={(e) =>
                                  updateProject(activeProject.id, {
                                    previewDomain: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Live URL / GitHub Link</label>
                              <input
                                className={inputCls}
                                value={activeProject.link}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { link: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Custom Cover Image (URL or Upload)</label>
                              <div className="flex flex-wrap gap-2">
                                <input
                                  className={`${inputCls} flex-1 min-w-[180px]`}
                                  value={activeProject.imageUrl || ''}
                                  placeholder="Optional image URL"
                                  onChange={(e) =>
                                    updateProject(activeProject.id, { imageUrl: e.target.value })
                                  }
                                />
                                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141720] hover:bg-white/10 border border-[#F4F1EA]/15 text-xs font-semibold cursor-pointer">
                                  <Upload className="w-3.5 h-3.5 text-[#FF3B00]" />
                                  <span>Upload</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleImageUpload(e.target.files?.[0], (url) =>
                                        updateProject(activeProject.id, { imageUrl: url }),
                                      )
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Summary</label>
                              <textarea
                                rows={3}
                                className={inputCls}
                                value={activeProject.summary}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { summary: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Impact Line</label>
                              <input
                                className={inputCls}
                                value={activeProject.impact}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { impact: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Accent Color</label>
                              <div className="flex gap-2">
                                <input
                                  type="color"
                                  className="h-9 w-12 rounded bg-transparent border border-white/15 cursor-pointer"
                                  value={activeProject.accentBg || '#FF3B00'}
                                  onChange={(e) =>
                                    updateProject(activeProject.id, { accentBg: e.target.value })
                                  }
                                />
                                <input
                                  className={inputCls}
                                  value={activeProject.accentBg || '#FF3B00'}
                                  onChange={(e) =>
                                    updateProject(activeProject.id, { accentBg: e.target.value })
                                  }
                                />
                              </div>
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Tech Stack (comma separated)</label>
                              <input
                                className={inputCls}
                                value={activeProject.stack.join(', ')}
                                onChange={(e) =>
                                  updateProject(activeProject.id, {
                                    stack: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Problem Statement (Optional)</label>
                              <textarea
                                rows={2}
                                className={inputCls}
                                value={activeProject.problem || ''}
                                onChange={(e) =>
                                  updateProject(activeProject.id, { problem: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Key Decisions (one per line)</label>
                              <textarea
                                rows={3}
                                className={inputCls}
                                value={(activeProject.decisions || []).join('\n')}
                                onChange={(e) =>
                                  updateProject(activeProject.id, {
                                    decisions: e.target.value
                                      .split('\n')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB: MUSIC / RECORD WALL ── */}
                {activeTab === 'music' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-extrabold">
                          Music / Record Wall ({draft.tracks.length})
                        </h3>
                        <p className="text-xs text-[#F4F1EA]/60">
                          Paste any YouTube song link — cover thumbnail & playable turntable sync automatically!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addTrack}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Track</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-4 space-y-2">
                        {draft.tracks.map((tr, idx) => {
                          const ytId = extractYouTubeId(tr.note);
                          const selected = tr.id === activeTrack?.id;
                          return (
                            <div
                              key={tr.id}
                              onClick={() => setSelectedTrackId(tr.id)}
                              className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                                selected
                                  ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                                  : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                              }`}
                            >
                              <div className="w-10 h-10 rounded-md overflow-hidden bg-black shrink-0 border border-white/10">
                                {ytId ? (
                                  <img
                                    src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                                    alt={tr.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div
                                    className="w-full h-full"
                                    style={{ backgroundColor: tr.accentColor }}
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold truncate">{tr.title}</div>
                                <div className="text-[11px] text-[#F4F1EA]/55 truncate">
                                  {tr.artist}
                                </div>
                              </div>
                              <div className="flex flex-col shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    mutate((p) => ({
                                      ...p,
                                      tracks: moveItem(p.tracks, idx, -1),
                                    }));
                                  }}
                                  className="p-0.5 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === draft.tracks.length - 1}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    mutate((p) => ({
                                      ...p,
                                      tracks: moveItem(p.tracks, idx, 1),
                                    }));
                                  }}
                                  className="p-0.5 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {activeTrack && (
                        <div className={`lg:col-span-8 ${cardCls}`}>
                          <div className="flex items-center justify-between pb-3 border-b border-[#F4F1EA]/10">
                            <span className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                              Editing Vinyl Track
                            </span>
                            <button
                              type="button"
                              disabled={draft.tracks.length <= 1}
                              onClick={() => {
                                const rest = draft.tracks.filter((t) => t.id !== activeTrack.id);
                                mutate((p) => ({ ...p, tracks: rest }));
                                setSelectedTrackId(rest[0]?.id || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          {extractYouTubeId(activeTrack.note) && (
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-black/35 border border-white/10">
                              <img
                                src={`https://i.ytimg.com/vi/${extractYouTubeId(
                                  activeTrack.note,
                                )}/hqdefault.jpg`}
                                alt={activeTrack.title}
                                className="w-24 h-16 rounded-lg object-cover border border-white/15"
                              />
                              <div className="text-xs">
                                <div className="font-mono-tech text-emerald-400 font-bold">
                                  YouTube Linked ✓
                                </div>
                                <div className="text-[#F4F1EA]/65 mt-0.5">
                                  ID: {extractYouTubeId(activeTrack.note)}
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Song Title</label>
                              <input
                                className={inputCls}
                                value={activeTrack.title}
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, { title: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Artist</label>
                              <input
                                className={inputCls}
                                value={activeTrack.artist}
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, { artist: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>YouTube URL or Video ID</label>
                              <input
                                className={inputCls}
                                value={activeTrack.note}
                                placeholder="https://youtu.be/..."
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, { note: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Album / Label</label>
                              <input
                                className={inputCls}
                                value={activeTrack.album}
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, { album: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Vinyl Spine Color</label>
                              <div className="flex gap-2">
                                <input
                                  type="color"
                                  className="h-9 w-12 rounded bg-transparent border border-white/15 cursor-pointer"
                                  value={activeTrack.accentColor}
                                  onChange={(e) =>
                                    updateTrack(activeTrack.id, { accentColor: e.target.value })
                                  }
                                />
                                <input
                                  className={inputCls}
                                  value={activeTrack.accentColor}
                                  onChange={(e) =>
                                    updateTrack(activeTrack.id, { accentColor: e.target.value })
                                  }
                                />
                              </div>
                            </div>
                            <div>
                              <label className={labelCls}>Year</label>
                              <input
                                type="number"
                                className={inputCls}
                                value={activeTrack.year ?? 2024}
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, {
                                    year: Number(e.target.value) || 2024,
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>BPM</label>
                              <input
                                type="number"
                                className={inputCls}
                                value={activeTrack.bpm}
                                onChange={(e) =>
                                  updateTrack(activeTrack.id, {
                                    bpm: Number(e.target.value) || 84,
                                  })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB: ANDROID APP ── */}
                {activeTab === 'android' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-extrabold">Android App Showcase (KAMPUS)</h3>
                    <div className={cardCls}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>App Name</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.appName}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, appName: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Package ID</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.packageId}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, packageId: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Subtitle</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.subtitle}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, subtitle: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Version</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.version}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, version: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>APK File Size</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.fileSize}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, fileSize: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Direct APK Download URL</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.apkDownloadUrl}
                            placeholder="https://github.com/.../kampus.apk"
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, apkDownloadUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>GitHub Repo URL</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.githubUrl}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, githubUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Live Web Demo URL</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.liveWebUrl || ''}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, liveWebUrl: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Overview</label>
                          <textarea
                            rows={3}
                            className={inputCls}
                            value={draft.androidApp.overview}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: { ...p.androidApp, overview: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Features (one per line)</label>
                          <textarea
                            rows={4}
                            className={inputCls}
                            value={draft.androidApp.features.join('\n')}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: {
                                  ...p.androidApp,
                                  features: e.target.value
                                    .split('\n')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Tech Stack (comma separated)</label>
                          <input
                            className={inputCls}
                            value={draft.androidApp.techStack.join(', ')}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                androidApp: {
                                  ...p.androidApp,
                                  techStack: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                },
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── TAB: TIMELINE ── */}
                {activeTab === 'timeline' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-extrabold">
                        Journey Milestones ({draft.milestones.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addMilestone}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Milestone</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-4 space-y-2">
                        {draft.milestones.map((m, idx) => (
                          <div
                            key={m.id}
                            onClick={() => setSelectedMilestoneId(m.id)}
                            className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 ${
                              m.id === activeMilestone?.id
                                ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                                : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-mono-tech text-[10px] text-[#FACC15]">
                                {m.year} · {m.category}
                              </div>
                              <div className="text-xs font-bold truncate">{m.title}</div>
                            </div>
                            <div className="flex items-center shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  mutate((p) => ({
                                    ...p,
                                    milestones: moveItem(p.milestones, idx, -1),
                                  }));
                                }}
                                className="p-1 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === draft.milestones.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  mutate((p) => ({
                                    ...p,
                                    milestones: moveItem(p.milestones, idx, 1),
                                  }));
                                }}
                                className="p-1 text-[#F4F1EA]/50 hover:text-white disabled:opacity-20 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {activeMilestone && (
                        <div className={`lg:col-span-8 ${cardCls}`}>
                          <div className="flex items-center justify-between pb-3 border-b border-[#F4F1EA]/10">
                            <span className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                              Editing Milestone
                            </span>
                            <button
                              type="button"
                              disabled={draft.milestones.length <= 1}
                              onClick={() => {
                                const rest = draft.milestones.filter(
                                  (m) => m.id !== activeMilestone.id,
                                );
                                mutate((p) => ({ ...p, milestones: rest }));
                                setSelectedMilestoneId(rest[0]?.id || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Year</label>
                              <input
                                className={inputCls}
                                value={activeMilestone.year}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, { year: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Category</label>
                              <input
                                className={inputCls}
                                value={activeMilestone.category}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, { category: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Title</label>
                              <input
                                className={inputCls}
                                value={activeMilestone.title}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, { title: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Subtitle</label>
                              <input
                                className={inputCls}
                                value={activeMilestone.subtitle}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, { subtitle: e.target.value })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Description</label>
                              <textarea
                                rows={3}
                                className={inputCls}
                                value={activeMilestone.description}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, {
                                    description: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Margin Note</label>
                              <input
                                className={inputCls}
                                value={activeMilestone.handNote}
                                onChange={(e) =>
                                  updateMilestone(activeMilestone.id, { handNote: e.target.value })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB: CAPABILITIES / SKILLS ── */}
                {activeTab === 'capabilities' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-extrabold">Skills & Capabilities ({totalSkills})</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {CAP_GROUPS.map((grp) => (
                        <div key={grp.key} className={cardCls}>
                          <h4 className="text-sm font-bold text-[#FF3B00]">{grp.label}</h4>
                          <div className="flex flex-wrap gap-2">
                            {draft.capabilities[grp.key].map((item) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#141720] border border-[#F4F1EA]/15 text-xs font-medium"
                              >
                                <span>{item}</span>
                                <button
                                  type="button"
                                  onClick={() => removeSkill(grp.key, item)}
                                  aria-label={`Remove ${item}`}
                                  className="text-[#F4F1EA]/45 hover:text-red-400 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-2 pt-2">
                            <input
                              className={inputCls}
                              value={newSkillText[grp.key]}
                              placeholder="Add new skill..."
                              onChange={(e) =>
                                setNewSkillText((prev) => ({
                                  ...prev,
                                  [grp.key]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addSkill(grp.key);
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => addSkill(grp.key)}
                              className="px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold shrink-0 cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── TAB: PERSONAS ── */}
                {activeTab === 'personas' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-extrabold">
                        Hero Persona Tabs ({draft.personas.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addPersona}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Persona</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-4 space-y-2">
                        {draft.personas.map((per) => (
                          <button
                            key={per.id}
                            type="button"
                            onClick={() => setSelectedPersonaId(per.id)}
                            className={`w-full text-left p-3 rounded-xl border cursor-pointer ${
                              per.id === activePersona?.id
                                ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                                : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                            }`}
                          >
                            <div className="text-xs font-bold">{per.label}</div>
                            <div className="font-mono-tech text-[10px] text-[#F4F1EA]/55 mt-0.5">
                              {per.noteLeft} · {per.noteRight}
                            </div>
                          </button>
                        ))}
                      </div>

                      {activePersona && (
                        <div className={`lg:col-span-8 ${cardCls}`}>
                          <div className="flex items-center justify-between pb-3 border-b border-[#F4F1EA]/10">
                            <span className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                              Editing Persona
                            </span>
                            <button
                              type="button"
                              disabled={draft.personas.length <= 1}
                              onClick={() => {
                                const rest = draft.personas.filter(
                                  (p) => p.id !== activePersona.id,
                                );
                                mutate((p) => ({ ...p, personas: rest }));
                                setSelectedPersonaId(rest[0]?.id || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Tab Label</label>
                              <input
                                className={inputCls}
                                value={activePersona.label}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, { label: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Accent Pose Key</label>
                              <select
                                className={inputCls}
                                value={activePersona.pose}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, {
                                    pose: e.target.value as MascotPose,
                                  })
                                }
                              >
                                {MASCOT_POSES.map((pose) => (
                                  <option key={pose} value={pose}>
                                    {pose}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelCls}>Watermark Line 1</label>
                              <input
                                className={inputCls}
                                value={activePersona.displayLines[0]}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, {
                                    displayLines: [
                                      e.target.value,
                                      activePersona.displayLines[1],
                                    ],
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Watermark Line 2</label>
                              <input
                                className={inputCls}
                                value={activePersona.displayLines[1]}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, {
                                    displayLines: [
                                      activePersona.displayLines[0],
                                      e.target.value,
                                    ],
                                  })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Left Editorial Note</label>
                              <input
                                className={inputCls}
                                value={activePersona.noteLeft}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, { noteLeft: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Right Editorial Note</label>
                              <input
                                className={inputCls}
                                value={activePersona.noteRight}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, { noteRight: e.target.value })
                                }
                              />
                            </div>
                            <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={activePersona.inverted}
                                onChange={(e) =>
                                  updatePersona(activePersona.id, { inverted: e.target.checked })
                                }
                                className="accent-[#FF3B00]"
                              />
                              <span>Inverted Vermilion Tint Mode</span>
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB: BOOKSHELF ── */}
                {activeTab === 'books' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-xl font-extrabold">
                        Bookshelf ({draft.books.length})
                      </h3>
                      <button
                        type="button"
                        onClick={addBook}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF3B00] hover:bg-[#D93200] text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Book</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-4 space-y-2">
                        {draft.books.map((bk) => (
                          <button
                            key={bk.id}
                            type="button"
                            onClick={() => setSelectedBookId(bk.id)}
                            className={`w-full text-left p-3 rounded-xl border flex items-center gap-2.5 cursor-pointer ${
                              bk.id === activeBook?.id
                                ? 'bg-[#FF3B00]/15 border-[#FF3B00]'
                                : 'bg-[#0F1219] border-[#F4F1EA]/12 hover:border-[#F4F1EA]/30'
                            }`}
                          >
                            <span
                              className="w-3 h-8 rounded-sm border border-white/25 shrink-0"
                              style={{ backgroundColor: bk.spineColor }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{bk.title}</div>
                              <div className="text-[11px] text-[#F4F1EA]/55 truncate">
                                {bk.author}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>

                      {activeBook && (
                        <div className={`lg:col-span-8 ${cardCls}`}>
                          <div className="flex items-center justify-between pb-3 border-b border-[#F4F1EA]/10">
                            <span className="font-mono-tech text-xs font-bold text-[#FF3B00]">
                              Editing Book
                            </span>
                            <button
                              type="button"
                              disabled={draft.books.length <= 1}
                              onClick={() => {
                                const rest = draft.books.filter((b) => b.id !== activeBook.id);
                                mutate((p) => ({ ...p, books: rest }));
                                setSelectedBookId(rest[0]?.id || '');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/12 hover:bg-red-500/25 text-red-300 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={labelCls}>Title</label>
                              <input
                                className={inputCls}
                                value={activeBook.title}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { title: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Author</label>
                              <input
                                className={inputCls}
                                value={activeBook.author}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { author: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Spine Color</label>
                              <input
                                type="color"
                                className="h-9 w-full rounded bg-transparent border border-white/15 cursor-pointer"
                                value={activeBook.spineColor}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { spineColor: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Text Color</label>
                              <input
                                type="color"
                                className="h-9 w-full rounded bg-transparent border border-white/15 cursor-pointer"
                                value={activeBook.textColor}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { textColor: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Year Read</label>
                              <input
                                className={inputCls}
                                value={activeBook.yearRead}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { yearRead: e.target.value })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Spine Height</label>
                              <select
                                className={inputCls}
                                value={activeBook.heightClass}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { heightClass: e.target.value })
                                }
                              >
                                {BOOK_HEIGHTS.map((h) => (
                                  <option key={h} value={h}>
                                    {h}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label className={labelCls}>Key Takeaway</label>
                              <textarea
                                rows={3}
                                className={inputCls}
                                value={activeBook.takeaway}
                                onChange={(e) =>
                                  updateBook(activeBook.id, { takeaway: e.target.value })
                                }
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB: CONTACT & SOCIAL ── */}
                {activeTab === 'contact' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-extrabold">Contact & Social Links</h3>
                    <div className={cardCls}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Public Email</label>
                          <input
                            className={inputCls}
                            value={draft.contact.email}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, email: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Phone / WhatsApp</label>
                          <input
                            className={inputCls}
                            value={draft.contact.phone || ''}
                            placeholder="+91 96935 33817"
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, phone: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Location</label>
                          <input
                            className={inputCls}
                            value={draft.contact.location}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, location: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Availability Status</label>
                          <input
                            className={inputCls}
                            value={draft.contact.availability}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, availability: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>GitHub URL</label>
                          <input
                            className={inputCls}
                            value={draft.contact.github}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, github: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>LinkedIn URL</label>
                          <input
                            className={inputCls}
                            value={draft.contact.linkedin}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, linkedin: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>LeetCode URL</label>
                          <input
                            className={inputCls}
                            value={draft.contact.figma}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, figma: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Previous Site / Portfolio URL</label>
                          <input
                            className={inputCls}
                            value={draft.contact.instagram}
                            onChange={(e) =>
                              mutate((p) => ({
                                ...p,
                                contact: { ...p.contact, instagram: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
