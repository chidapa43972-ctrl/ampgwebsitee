import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Database,
  Eye,
  KeyRound,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ImageUploaderField } from './ImageUploaderField';
import { SafeImage } from '../SafeImage';
import {
  DEFAULT_TRANSLATION_ENTRIES,
  normalizeAchievementCategory,
  normalizeScheduleCategory,
} from '../../i18n/translations';
import { changeAdminPassword, getAdminAuthStatus, type DataMode } from '../../services/cmsService';
import type {
  Achievement,
  AchievementCategory,
  CmsDatabase,
  FanMeetingEvent,
  GalleryItem,
  HashtagRecord,
  Language,
  NewsItem,
  Profile,
  PublishStatus,
  ScheduleCategory,
  ScheduleItem,
  SeatingSection,
  SelectedWork,
  SiteSettings,
  SocialLink,
  SongItem,
  TranslationEntry,
  Venue,
} from '../../types/cms';

export type AdminModuleId =
  | 'dashboard'
  | 'news'
  | 'profiles'
  | 'schedules'
  | 'hashtags'
  | 'achievements'
  | 'songs'
  | 'fan-meeting'
  | 'gallery'
  | 'translations'
  | 'settings';

interface EditorContextProps {
  cms: CmsDatabase;
  token: string;
  lang: Language;
  dataMode: DataMode;
  onSaveCollection: <K extends keyof CmsDatabase>(key: K, value: CmsDatabase[K]) => Promise<void>;
  onResetSeed: () => Promise<void>;
  onNavigate?: (m: AdminModuleId) => void;
}

function StatusFilterBar({
  search,
  onSearch,
  statusFilter,
  onStatusFilter,
  onCreate,
  createLabel,
}: {
  search: string;
  onSearch: (v: string) => void;
  statusFilter: 'all' | PublishStatus;
  onStatusFilter: (v: 'all' | PublishStatus) => void;
  onCreate?: () => void;
  createLabel?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 border-b border-[#DCEEFF]">
      <div className="flex flex-wrap items-center gap-2.5 flex-1">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-[#8294A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E] focus:outline-2 focus:outline-[#7897B2]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilter(e.target.value as 'all' | PublishStatus)}
          className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF] text-[#34495E]"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      {onCreate && (
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{createLabel || 'Add New'}</span>
        </button>
      )}
    </div>
  );
}

function ConfirmDeleteModal({
  title,
  onConfirm,
  onCancel,
}: {
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#34495E]/40 flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
        <h3 className="text-base font-semibold text-[#34495E]">Confirm Deletion</h3>
        <p className="text-sm text-[#8294A5]">
          Are you sure you want to delete <strong className="text-[#34495E]">{title}</strong>? This
          action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#F5F9FC] text-[#34495E] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* 1. OVERVIEW DASHBOARD */
export function DashboardModule({
  cms,
  dataMode,
  onNavigate,
  onResetSeed,
}: {
  cms: CmsDatabase;
  dataMode: DataMode;
  onNavigate: (m: AdminModuleId) => void;
  onResetSeed: () => Promise<void>;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  const cards: { label: string; total: number; published: number; target: AdminModuleId }[] = [
    {
      label: 'Profiles & Mascot',
      total: cms.profiles.length,
      published: cms.profiles.filter((i) => i.status === 'published').length,
      target: 'profiles',
    },
    {
      label: 'News & Updates',
      total: cms.news.length,
      published: cms.news.filter((i) => i.status === 'published').length,
      target: 'news',
    },
    {
      label: 'Schedules',
      total: cms.schedules.length,
      published: cms.schedules.filter((i) => i.status === 'published').length,
      target: 'schedules',
    },
    {
      label: 'Hashtags',
      total: cms.hashtags.length,
      published: cms.hashtags.filter((i) => i.status === 'published').length,
      target: 'hashtags',
    },
    {
      label: 'Achievements',
      total: cms.achievements.length,
      published: cms.achievements.filter((i) => i.status === 'published').length,
      target: 'achievements',
    },
    {
      label: 'Fan Meeting Events',
      total: cms.events.length,
      published: cms.events.filter((i) => i.status === 'published').length,
      target: 'fan-meeting',
    },
    {
      label: 'Gallery Photos',
      total: cms.galleries.length,
      published: cms.galleries.filter((i) => i.status === 'published').length,
      target: 'gallery',
    },
    {
      label: 'Songs & Music (เพลงของทั้งคู่)',
      total: (cms.songs || []).length,
      published: (cms.songs || []).filter((i) => i.status === 'published').length,
      target: 'songs',
    },
    {
      label: 'All Site Texts (ข้อความทั้งหมด)',
      total: Math.max(cms.translations.length, DEFAULT_TRANSLATION_ENTRIES.length),
      published: Math.max(cms.translations.length, DEFAULT_TRANSLATION_ENTRIES.length),
      target: 'translations',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7897B2]">
            <Database className="w-4 h-4" />
            <span>
              {dataMode === 'firebase'
                ? 'Connected to Firebase Firestore (บันทึกถาวรบนคลาวด์)'
                : dataMode === 'supabase'
                  ? 'Connected to Supabase Production DB'
                  : 'Local Full-Stack Preview Persistence (Express JSON Store)'}
            </span>
          </div>
          <p className="text-sm text-[#8294A5]">
            Changes saved here immediately update the public website and persist permanently in the
            cloud. Public routes display only items marked as Published.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCEEFF] text-xs font-medium text-[#34495E] hover:bg-[#F5F9FC] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>กู้คืนและบันทึกข้อมูลต้นฉบับ</span>
        </button>
      </div>

      <div className="bg-gradient-to-r from-[#DCEEFF] via-[#EAF7FB] to-[#DDF3E9] border border-[#96C8EE] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#1D3E53]">
            แก้ไขข้อความทุกอย่างที่แสดงบนหน้าเว็บ (All Site Texts)
          </h3>
          <p className="text-xs text-[#24435A]/80">
            ปุ่ม เมนู หัวข้อ คำอธิบาย และข้อความทุกหน้าสามารถแก้ไขได้ทันทีทั้งไทยและอังกฤษ ({Math.max(cms.translations.length, DEFAULT_TRANSLATION_ENTRIES.length)} ข้อความ)
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('translations')}
          className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:bg-[#F5F9FC] cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
        >
          เปิดหน้าแก้ไขข้อความทั้งหมด →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigate(c.target)}
            className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-5 text-left hover:border-[#7897B2] transition-colors cursor-pointer space-y-2"
          >
            <div className="text-xs font-medium text-[#8294A5]">{c.label}</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-[#34495E]">
              {c.total}
            </div>
            <div className="text-xs text-[#7897B2] tabular-nums">
              {c.published} published · {c.total - c.published} draft
            </div>
          </button>
        ))}
      </div>

      {confirmReset && (
        <ConfirmDeleteModal
          title="current edits (restore default sample data)"
          onConfirm={() => {
            setConfirmReset(false);
            void onResetSeed();
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </div>
  );
}

/* 2. NEWS MANAGEMENT */
export function NewsModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [previewItem, setPreviewItem] = useState<NewsItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);

  const list = cms.news.filter((n) => {
    if (statusFilter !== 'all' && n.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return n.title.en.toLowerCase().includes(q) || n.title.th.toLowerCase().includes(q);
  });

  const handleSave = async (statusOverride?: PublishStatus) => {
    if (!editing) return;
    if (!editing.title.en.trim() && !editing.title.th.trim()) return;
    const nextItem: NewsItem = {
      ...editing,
      status: statusOverride ?? editing.status,
    };
    const exists = cms.news.some((n) => n.id === nextItem.id);
    const nextList = exists
      ? cms.news.map((n) => (n.id === nextItem.id ? nextItem : n))
      : [nextItem, ...cms.news];
    await onSaveCollection('news', nextList);
    setEditing(null);
  };

  const togglePublish = async (item: NewsItem) => {
    const nextStatus: PublishStatus = item.status === 'published' ? 'draft' : 'published';
    await onSaveCollection(
      'news',
      cms.news.map((n) => (n.id === item.id ? { ...n, status: nextStatus } : n))
    );
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-5">
      <StatusFilterBar
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        createLabel="New Article"
        onCreate={() =>
          setEditing({
            id: `news-${Date.now()}`,
            title: { en: '', th: '' },
            summary: { en: '', th: '' },
            content: { en: '', th: '' },
            category: { en: 'Update', th: 'อัปเดต' },
            coverImage: cms.settings.heroImage,
            publishedAt: new Date().toISOString().slice(0, 10),
            sourceUrl: '',
            sourceLabel: { en: 'Official Source', th: 'ลิงก์ต้นทาง' },
            status: 'draft',
          })
        }
      />

      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#34495E]">Edit News Article</h3>
            <button
              type="button"
              onClick={() => setPreviewItem(editing)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7897B2] hover:text-[#34495E] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Title (EN)"
              value={editing.title.en}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Title (TH)"
              value={editing.title.th}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Summary (EN)"
              rows={2}
              value={editing.summary.en}
              onChange={(e) =>
                setEditing({ ...editing, summary: { ...editing.summary, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Summary (TH)"
              rows={2}
              value={editing.summary.th}
              onChange={(e) =>
                setEditing({ ...editing, summary: { ...editing.summary, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Full Content (EN)"
              rows={3}
              value={editing.content.en}
              onChange={(e) =>
                setEditing({ ...editing, content: { ...editing.content, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Full Content (TH)"
              rows={3}
              value={editing.content.th}
              onChange={(e) =>
                setEditing({ ...editing, content: { ...editing.content, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Category (EN)"
              value={editing.category.en}
              onChange={(e) =>
                setEditing({ ...editing, category: { ...editing.category, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Category (TH)"
              value={editing.category.th}
              onChange={(e) =>
                setEditing({ ...editing, category: { ...editing.category, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.publishedAt}
              onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Original Source URL (https://...)"
              value={editing.sourceUrl}
              onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Source Button Label (EN)"
              value={editing.sourceLabel.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  sourceLabel: { ...editing.sourceLabel, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Source Button Label (TH)"
              value={editing.sourceLabel.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  sourceLabel: { ...editing.sourceLabel, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
          </div>
          <ImageUploaderField
            label="Cover Image"
            value={editing.coverImage}
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
            token={token}
          />
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] text-[#34495E] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave('draft')}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#DCEEFF] text-[#34495E] font-medium cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => void handleSave('published')}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Publish
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {list.map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="text-xs text-[#8294A5] tabular-nums">
                  {item.publishedAt} · {item.category[lang]} ·{' '}
                  <span
                    className={
                      item.status === 'published' ? 'text-[#3B826E] font-medium' : 'text-amber-700'
                    }
                  >
                    {item.status}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[#34495E]">{item.title[lang]}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] text-[#34495E] cursor-pointer"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublish(item)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] text-[#34495E] cursor-pointer"
                >
                  {item.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#34495E] font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label="Delete"
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#34495E]/40 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-[#FFFFFF] rounded-2xl max-w-lg w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#F5F9FC] relative">
              <SafeImage src={previewItem.coverImage} alt="Preview" className="w-full h-auto block" />
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-[#FFFFFF] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              <div className="text-xs text-[#7897B2]">
                {previewItem.category[lang]} · {previewItem.publishedAt}
              </div>
              <h4 className="text-lg font-semibold text-[#34495E]">{previewItem.title[lang]}</h4>
              <p className="text-sm text-[#8294A5]">
                {previewItem.content[lang] || previewItem.summary[lang]}
              </p>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title[lang] || 'article'}
          onConfirm={() => {
            void onSaveCollection(
              'news',
              cms.news.filter((n) => n.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 3. PROFILE MANAGEMENT */
export function ProfilesModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [editing, setEditing] = useState<Profile | null>(null);

  const handleSave = async () => {
    if (!editing) return;
    await onSaveCollection(
      'profiles',
      cms.profiles.map((p) => (p.id === editing.id ? editing : p))
    );
    setEditing(null);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-5">
      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <h3 className="text-sm font-semibold text-[#34495E]">
            Editing: {editing.fullName[lang]}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Full Name (EN)"
              value={editing.fullName.en}
              onChange={(e) =>
                setEditing({ ...editing, fullName: { ...editing.fullName, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Full Name (TH)"
              value={editing.fullName.th}
              onChange={(e) =>
                setEditing({ ...editing, fullName: { ...editing.fullName, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Nickname (EN)"
              value={editing.nickname.en}
              onChange={(e) =>
                setEditing({ ...editing, nickname: { ...editing.nickname, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Nickname (TH)"
              value={editing.nickname.th}
              onChange={(e) =>
                setEditing({ ...editing, nickname: { ...editing.nickname, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Tagline (EN)"
              value={editing.tagline.en}
              onChange={(e) =>
                setEditing({ ...editing, tagline: { ...editing.tagline, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Tagline (TH)"
              value={editing.tagline.th}
              onChange={(e) =>
                setEditing({ ...editing, tagline: { ...editing.tagline, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Biography (EN)"
              rows={4}
              value={editing.bio.en}
              onChange={(e) =>
                setEditing({ ...editing, bio: { ...editing.bio, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Biography (TH)"
              rows={4}
              value={editing.bio.th}
              onChange={(e) =>
                setEditing({ ...editing, bio: { ...editing.bio, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Interests (EN, comma-separated)"
              value={editing.interests.en.join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  interests: {
                    ...editing.interests,
                    en: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Interests (TH, comma-separated)"
              value={editing.interests.th.join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  interests: {
                    ...editing.interests,
                    th: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Affiliation (EN)"
              value={editing.affiliation.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  affiliation: { ...editing.affiliation, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Affiliation (TH)"
              value={editing.affiliation.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  affiliation: { ...editing.affiliation, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Debut Year (e.g. 2024)"
              value={editing.debutYear}
              onChange={(e) => setEditing({ ...editing, debutYear: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <div className="hidden md:block" />
            <textarea
              placeholder="Interesting Facts (EN — one per line)"
              rows={3}
              value={editing.facts.en.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  facts: {
                    ...editing.facts,
                    en: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Interesting Facts (TH — บรรทัดละ 1 ข้อ)"
              rows={3}
              value={editing.facts.th.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  facts: {
                    ...editing.facts,
                    th: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.birthDate}
              onChange={(e) => setEditing({ ...editing, birthDate: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as PublishStatus })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          {/* Profile Social Links */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#34495E]">Social Links</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    socialLinks: [
                      ...editing.socialLinks,
                      { platform: 'Instagram', handle: '@', url: 'https://' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Social</span>
              </button>
            </div>
            {editing.socialLinks.map((soc, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <select
                  value={soc.platform}
                  onChange={(e) => {
                    const next = [...editing.socialLinks];
                    next[idx] = { ...soc, platform: e.target.value as SocialLink['platform'] };
                    setEditing({ ...editing, socialLinks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="X">X</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Official">Official</option>
                </select>
                <input
                  placeholder="Handle"
                  value={soc.handle}
                  onChange={(e) => {
                    const next = [...editing.socialLinks];
                    next[idx] = { ...soc, handle: e.target.value };
                    setEditing({ ...editing, socialLinks: next });
                  }}
                  className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="https://..."
                  value={soc.url}
                  onChange={(e) => {
                    const next = [...editing.socialLinks];
                    next[idx] = { ...soc, url: e.target.value };
                    setEditing({ ...editing, socialLinks: next });
                  }}
                  className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      socialLinks: editing.socialLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-2 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Profile Selected Works */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#34495E]">Selected Works</span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    selectedWorks: [
                      ...editing.selectedWorks,
                      {
                        year: '2026',
                        title: { en: '', th: '' },
                        role: { en: '', th: '' },
                        type: 'Series',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Work</span>
              </button>
            </div>
            {editing.selectedWorks.map((wk, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  placeholder="Year"
                  value={wk.year}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, year: e.target.value };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                />
                <select
                  value={normalizeAchievementCategory(wk.type)}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, type: e.target.value as SelectedWork['type'] };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                >
                  {(
                    [
                      'Series',
                      'Movies',
                      'Variety Show',
                      'Awards',
                      'Behind the Scenes & Reaction',
                    ] as AchievementCategory[]
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Title (EN)"
                  value={wk.title.en}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, title: { ...wk.title, en: e.target.value } };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Title (TH)"
                  value={wk.title.th}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, title: { ...wk.title, th: e.target.value } };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      selectedWorks: editing.selectedWorks.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-1.5 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <input
                  placeholder="Role (EN)"
                  value={wk.role.en}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, role: { ...wk.role, en: e.target.value } };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-6 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Role (TH)"
                  value={wk.role.th}
                  onChange={(e) => {
                    const next = [...editing.selectedWorks];
                    next[idx] = { ...wk, role: { ...wk.role, th: e.target.value } };
                    setEditing({ ...editing, selectedWorks: next });
                  }}
                  className="sm:col-span-6 px-2.5 py-1.5 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
                />
              </div>
            ))}
          </div>

          <ImageUploaderField
            label="Profile Photo"
            value={editing.photoUrl}
            onChange={(url) => setEditing({ ...editing, photoUrl: url })}
            token={token}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {cms.profiles.map((p) => (
            <div key={p.id} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={p.photoUrl}
                  alt={p.fullName[lang]}
                  className="w-12 h-12 rounded-xl object-cover bg-[#F5F9FC]"
                />
                <div>
                  <div className="text-sm font-semibold text-[#34495E]">{p.fullName[lang]}</div>
                  <div className="text-xs text-[#8294A5]">
                    {p.roleType} · {p.affiliation[lang]} · {p.status}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditing(p)}
                className="px-3 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#34495E] font-medium cursor-pointer"
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 4. SCHEDULE MANAGEMENT */
export function SchedulesModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScheduleItem | null>(null);

  const list = cms.schedules.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return s.title.en.toLowerCase().includes(q) || s.title.th.toLowerCase().includes(q);
  });

  const handleSave = async (statusOverride?: PublishStatus) => {
    if (!editing) return;
    if (!editing.title.en.trim() && !editing.title.th.trim()) return;
    const nextItem: ScheduleItem = { ...editing, status: statusOverride ?? editing.status };
    const exists = cms.schedules.some((s) => s.id === nextItem.id);
    const nextList = exists
      ? cms.schedules.map((s) => (s.id === nextItem.id ? nextItem : s))
      : [nextItem, ...cms.schedules];
    await onSaveCollection('schedules', nextList);
    setEditing(null);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-5">
      <StatusFilterBar
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        createLabel="New Schedule"
        onCreate={() =>
          setEditing({
            id: `sch-${Date.now()}`,
            title: { en: '', th: '' },
            description: { en: '', th: '' },
            eventDate: '2027-01-23',
            startTime: '15:00',
            endTime: '18:00',
            venue: { en: '', th: '' },
            category: 'AlmondProgress',
            confirmation: 'confirmed',
            isFeaturedCountdown: false,
            photos: [],
            sourceUrl: '',
            hashtags: [],
            keywords: { en: [], th: [] },
            status: 'draft',
          })
        }
      />

      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <h3 className="text-sm font-semibold text-[#34495E]">Edit Schedule Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Event Title (EN)"
              value={editing.title.en}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Event Title (TH)"
              value={editing.title.th}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.eventDate}
              onChange={(e) => setEditing({ ...editing, eventDate: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={editing.startTime}
                onChange={(e) => setEditing({ ...editing, startTime: e.target.value })}
                className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
              />
              <input
                type="time"
                value={editing.endTime}
                onChange={(e) => setEditing({ ...editing, endTime: e.target.value })}
                className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
              />
            </div>
            <input
              placeholder="Venue (EN)"
              value={editing.venue.en}
              onChange={(e) =>
                setEditing({ ...editing, venue: { ...editing.venue, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Venue (TH)"
              value={editing.venue.th}
              onChange={(e) =>
                setEditing({ ...editing, venue: { ...editing.venue, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={normalizeScheduleCategory(editing.category)}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as ScheduleCategory })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              {(['Almond', 'Progress', 'AlmondProgress', 'PONPON'] as ScheduleCategory[]).map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
            <select
              value={editing.confirmation}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  confirmation: e.target.value as 'confirmed' | 'tentative',
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              <option value="confirmed">Confirmed</option>
              <option value="tentative">Tentative</option>
            </select>
            <textarea
              placeholder="Description (EN)"
              rows={2}
              value={editing.description.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  description: { ...editing.description, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Description (TH)"
              rows={2}
              value={editing.description.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  description: { ...editing.description, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Hashtags (space or comma separated)"
              value={editing.hashtags.join(' ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  hashtags: e.target.value
                    .split(/[\s,]+/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Source URL"
              value={editing.sourceUrl}
              onChange={(e) => setEditing({ ...editing, sourceUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Keywords (EN, comma-separated)"
              value={editing.keywords.en.join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  keywords: {
                    ...editing.keywords,
                    en: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Keywords (TH, คั่นด้วยเครื่องหมายจุลภาค)"
              value={editing.keywords.th.join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  keywords: {
                    ...editing.keywords,
                    th: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
          </div>
          <ImageUploaderField
            label="Event Photo (รูปภาพกิจกรรม 1 รูป)"
            value={editing.photos[0] || ''}
            onChange={(url) =>
              setEditing({
                ...editing,
                photos: url ? [url] : [],
              })
            }
            token={token}
          />
          <label className="inline-flex items-center gap-2 text-xs text-[#34495E]">
            <input
              type="checkbox"
              checked={editing.isFeaturedCountdown}
              onChange={(e) =>
                setEditing({ ...editing, isFeaturedCountdown: e.target.checked })
              }
            />
            <span>Feature in Homepage Countdown</span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave('draft')}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#DCEEFF] text-[#34495E] font-medium cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => void handleSave('published')}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Publish
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {list.map((s) => (
            <div
              key={s.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs text-[#8294A5] tabular-nums">
                  {s.eventDate} · {s.startTime}–{s.endTime} · {s.category} · {s.confirmation} ·{' '}
                  {s.status}
                </div>
                <div className="text-sm font-semibold text-[#34495E]">{s.title[lang]}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(s)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#34495E] font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title[lang]}
          onConfirm={() => {
            void onSaveCollection(
              'schedules',
              cms.schedules.filter((s) => s.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 5. HASHTAG & KEYWORD MANAGEMENT */
export function HashtagsModule({ cms, lang, onSaveCollection }: EditorContextProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<HashtagRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HashtagRecord | null>(null);

  const list = cms.hashtags.filter((h) => {
    if (statusFilter !== 'all' && h.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      h.tag.toLowerCase().includes(q) ||
      h.keywordEn.toLowerCase().includes(q) ||
      h.keywordTh.toLowerCase().includes(q)
    );
  });

  const handleSave = async () => {
    if (!editing || !editing.tag.trim()) return;
    const exists = cms.hashtags.some((h) => h.id === editing.id);
    const nextList = exists
      ? cms.hashtags.map((h) => (h.id === editing.id ? editing : h))
      : [editing, ...cms.hashtags];
    await onSaveCollection('hashtags', nextList);
    setEditing(null);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-5">
      <StatusFilterBar
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        createLabel="New Hashtag"
        onCreate={() =>
          setEditing({
            id: `ht-${Date.now()}`,
            scheduleId: cms.schedules[0]?.id || '',
            tag: '#',
            keywordEn: '',
            keywordTh: '',
            eventDate: new Date().toISOString().slice(0, 10),
            status: 'published',
          })
        }
      />

      {editing ? (
        <div className="space-y-3 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Hashtag (e.g. #AlmondProgress)"
              value={editing.tag}
              onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={editing.scheduleId}
              onChange={(e) => setEditing({ ...editing, scheduleId: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              {cms.schedules.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.eventDate} — {s.title[lang]}
                </option>
              ))}
            </select>
            <input
              placeholder="Keyword (EN)"
              value={editing.keywordEn}
              onChange={(e) => setEditing({ ...editing, keywordEn: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Keyword (TH)"
              value={editing.keywordTh}
              onChange={(e) => setEditing({ ...editing, keywordTh: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.eventDate}
              onChange={(e) => setEditing({ ...editing, eventDate: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as PublishStatus })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {list.map((h) => (
            <div key={h.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[#34495E]">{h.tag}</div>
                <div className="text-xs text-[#8294A5]">
                  {h.keywordEn} · {h.keywordTh} · {h.eventDate}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(h)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#34495E] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(h)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.tag}
          onConfirm={() => {
            void onSaveCollection(
              'hashtags',
              cms.hashtags.filter((h) => h.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 6. ACHIEVEMENTS MANAGEMENT */
export function AchievementsModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Achievement | null>(null);
  const [saving, setSaving] = useState(false);

  const list = cms.achievements.filter((a) => {
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return a.title.en.toLowerCase().includes(q) || a.title.th.toLowerCase().includes(q);
  });

  const handleSave = async (statusOverride?: PublishStatus) => {
    if (!editing || saving) return;
    setSaving(true);
    try {
      const nextItem: Achievement = { ...editing, status: statusOverride ?? editing.status };
      const exists = cms.achievements.some((a) => a.id === nextItem.id);
      const nextList = exists
        ? cms.achievements.map((a) => (a.id === nextItem.id ? nextItem : a))
        : [nextItem, ...cms.achievements];
      await onSaveCollection('achievements', nextList);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-5">
      <StatusFilterBar
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        createLabel="New Achievement"
        onCreate={() =>
          setEditing({
            id: `ach-${Date.now()}`,
            title: { en: '', th: '' },
            description: { en: '', th: '' },
            category: 'Series',
            year: '2026',
            dateLabel: '2026-12-01',
            coverImage: cms.settings.heroImage,
            galleryImages: [],
            referenceUrl: '',
            referenceLabel: { en: 'Reference Link', th: 'ลิงก์อ้างอิง' },
            featured: false,
            status: 'draft',
          })
        }
      />

      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Title (EN)"
              value={editing.title.en}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Title (TH)"
              value={editing.title.th}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Description (EN)"
              rows={3}
              value={editing.description.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  description: { ...editing.description, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Description (TH)"
              rows={3}
              value={editing.description.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  description: { ...editing.description, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={normalizeAchievementCategory(editing.category)}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as AchievementCategory })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              {(
                [
                  'Series',
                  'Movies',
                  'Variety Show',
                  'Awards',
                  'Behind the Scenes & Reaction',
                ] as AchievementCategory[]
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              placeholder="Year (e.g. 2027)"
              value={editing.year}
              onChange={(e) => setEditing({ ...editing, year: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.dateLabel}
              onChange={(e) => setEditing({ ...editing, dateLabel: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="External Reference URL"
              value={editing.referenceUrl}
              onChange={(e) => setEditing({ ...editing, referenceUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Reference Link Label (EN)"
              value={editing.referenceLabel.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  referenceLabel: { ...editing.referenceLabel, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Reference Link Label (TH)"
              value={editing.referenceLabel.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  referenceLabel: { ...editing.referenceLabel, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <textarea
              placeholder="Gallery Image URLs (one per line)"
              rows={2}
              value={editing.galleryImages.join('\n')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  galleryImages: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="md:col-span-2 px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#34495E]">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
            />
            <span>Feature on Homepage</span>
          </label>
          <ImageUploaderField
            label="Cover Image"
            value={editing.coverImage}
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
            token={token}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('draft')}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#DCEEFF] text-[#34495E] font-medium disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('published')}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Publish'}
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {list.map((a) => (
            <div key={a.id} className="py-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#8294A5]">
                  {a.category} · {a.year} · {a.status}
                </div>
                <div className="text-sm font-semibold text-[#34495E]">{a.title[lang]}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(a)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#34495E] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(a)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title[lang]}
          onConfirm={() => {
            void onSaveCollection(
              'achievements',
              cms.achievements.filter((a) => a.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 7. FAN MEETING & VENUE MANAGEMENT */
export function FanMeetingModule({ cms, token, onSaveCollection }: EditorContextProps) {
  const [eventDraft, setEventDraft] = useState<FanMeetingEvent | undefined>(cms.events[0]);
  const [venueDraft, setVenueDraft] = useState<Venue | undefined>(cms.venues[0]);
  const [sectionsDraft, setSectionsDraft] = useState<SeatingSection[]>(cms.seatingSections);

  useEffect(() => {
    setEventDraft(cms.events[0]);
    setVenueDraft(cms.venues[0]);
    setSectionsDraft(cms.seatingSections);
  }, [cms.events, cms.venues, cms.seatingSections]);

  if (!eventDraft || !venueDraft) {
    return (
      <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 text-sm text-[#8294A5]">
        No fan meeting or venue record configured yet.
      </div>
    );
  }

  const saveAll = async () => {
    await onSaveCollection('events', [eventDraft, ...cms.events.slice(1)]);
    await onSaveCollection('venues', [venueDraft, ...cms.venues.slice(1)]);
    await onSaveCollection('seatingSections', sectionsDraft);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#DCEEFF] rounded-2xl p-6 space-y-6">
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#34495E]">Fan Meeting Event Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            placeholder="Event Title (EN)"
            value={eventDraft.title.en}
            onChange={(e) =>
              setEventDraft({ ...eventDraft, title: { ...eventDraft.title, en: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Event Title (TH)"
            value={eventDraft.title.th}
            onChange={(e) =>
              setEventDraft({ ...eventDraft, title: { ...eventDraft.title, th: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Subtitle (EN)"
            value={eventDraft.subtitle.en}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                subtitle: { ...eventDraft.subtitle, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Subtitle (TH)"
            value={eventDraft.subtitle.th}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                subtitle: { ...eventDraft.subtitle, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Event Description (EN)"
            rows={2}
            value={eventDraft.description.en}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                description: { ...eventDraft.description, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Event Description (TH)"
            rows={2}
            value={eventDraft.description.th}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                description: { ...eventDraft.description, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            type="date"
            value={eventDraft.eventDate}
            onChange={(e) => setEventDraft({ ...eventDraft, eventDate: e.target.value })}
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={eventDraft.startTime}
              onChange={(e) => setEventDraft({ ...eventDraft, startTime: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
            />
            <input
              type="time"
              value={eventDraft.endTime}
              onChange={(e) => setEventDraft({ ...eventDraft, endTime: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
            />
          </div>
          <input
            placeholder="Ticket Source URL (https://...)"
            value={eventDraft.sourceUrl}
            onChange={(e) => setEventDraft({ ...eventDraft, sourceUrl: e.target.value })}
            className="md:col-span-2 px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Source Button Label (EN)"
            value={eventDraft.sourceLabel.en}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                sourceLabel: { ...eventDraft.sourceLabel, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Source Button Label (TH)"
            value={eventDraft.sourceLabel.th}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                sourceLabel: { ...eventDraft.sourceLabel, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Ticket Info (EN)"
            rows={2}
            value={eventDraft.ticketInfo.en}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                ticketInfo: { ...eventDraft.ticketInfo, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Ticket Info (TH)"
            rows={2}
            value={eventDraft.ticketInfo.th}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                ticketInfo: { ...eventDraft.ticketInfo, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Live Stream Info (EN)"
            rows={2}
            value={eventDraft.livestreamInfo.en}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                livestreamInfo: { ...eventDraft.livestreamInfo, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Live Stream Info (TH)"
            rows={2}
            value={eventDraft.livestreamInfo.th}
            onChange={(e) =>
              setEventDraft({
                ...eventDraft,
                livestreamInfo: { ...eventDraft.livestreamInfo, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
        </div>

        {/* Official Announcements Editor */}
        <div className="pt-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#34495E]">Official Announcements</span>
            <button
              type="button"
              onClick={() =>
                setEventDraft({
                  ...eventDraft,
                  announcements: [
                    ...eventDraft.announcements,
                    { date: new Date().toISOString().slice(0, 10), text: { en: '', th: '' } },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Announcement</span>
            </button>
          </div>
          {eventDraft.announcements.map((ann, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="date"
                value={ann.date}
                onChange={(e) => {
                  const next = [...eventDraft.announcements];
                  next[idx] = { ...ann, date: e.target.value };
                  setEventDraft({ ...eventDraft, announcements: next });
                }}
                className="sm:col-span-3 px-2.5 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
              />
              <input
                placeholder="Announcement (EN)"
                value={ann.text.en}
                onChange={(e) => {
                  const next = [...eventDraft.announcements];
                  next[idx] = { ...ann, text: { ...ann.text, en: e.target.value } };
                  setEventDraft({ ...eventDraft, announcements: next });
                }}
                className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
              />
              <input
                placeholder="Announcement (TH)"
                value={ann.text.th}
                onChange={(e) => {
                  const next = [...eventDraft.announcements];
                  next[idx] = { ...ann, text: { ...ann.text, th: e.target.value } };
                  setEventDraft({ ...eventDraft, announcements: next });
                }}
                className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
              />
              <button
                type="button"
                onClick={() =>
                  setEventDraft({
                    ...eventDraft,
                    announcements: eventDraft.announcements.filter((_, i) => i !== idx),
                  })
                }
                className="sm:col-span-1 p-2 text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <ImageUploaderField
          label="Promotional Poster Artwork"
          value={eventDraft.posterImage}
          onChange={(url) => setEventDraft({ ...eventDraft, posterImage: url })}
          token={token}
        />
      </div>

      <div className="pt-4 border-t border-[#DCEEFF] space-y-3">
        <h3 className="text-sm font-semibold text-[#34495E]">Venue & Directions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            placeholder="Venue Name (EN)"
            value={venueDraft.name.en}
            onChange={(e) =>
              setVenueDraft({ ...venueDraft, name: { ...venueDraft.name, en: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Venue Name (TH)"
            value={venueDraft.name.th}
            onChange={(e) =>
              setVenueDraft({ ...venueDraft, name: { ...venueDraft.name, th: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="City & Country (EN)"
            value={venueDraft.cityCountry.en}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                cityCountry: { ...venueDraft.cityCountry, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="City & Country (TH)"
            value={venueDraft.cityCountry.th}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                cityCountry: { ...venueDraft.cityCountry, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Address (EN)"
            rows={2}
            value={venueDraft.address.en}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                address: { ...venueDraft.address, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Address (TH)"
            rows={2}
            value={venueDraft.address.th}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                address: { ...venueDraft.address, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Transportation Guide (EN)"
            rows={2}
            value={venueDraft.transportation.en}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                transportation: { ...venueDraft.transportation, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Transportation Guide (TH)"
            rows={2}
            value={venueDraft.transportation.th}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                transportation: { ...venueDraft.transportation, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Seating Disclaimer (EN)"
            rows={2}
            value={venueDraft.seatingDisclaimer.en}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                seatingDisclaimer: { ...venueDraft.seatingDisclaimer, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <textarea
            placeholder="Seating Disclaimer (TH)"
            rows={2}
            value={venueDraft.seatingDisclaimer.th}
            onChange={(e) =>
              setVenueDraft({
                ...venueDraft,
                seatingDisclaimer: { ...venueDraft.seatingDisclaimer, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF]"
          />
          <input
            placeholder="Google Maps URL"
            value={venueDraft.googleMapsUrl}
            onChange={(e) => setVenueDraft({ ...venueDraft, googleMapsUrl: e.target.value })}
            className="px-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF] md:col-span-2"
          />
        </div>
        <ImageUploaderField
          label="Venue Photo"
          value={venueDraft.photos[0] || ''}
          onChange={(url) =>
            setVenueDraft({
              ...venueDraft,
              photos: url ? [url, ...venueDraft.photos.slice(1)] : venueDraft.photos.slice(1),
            })
          }
          token={token}
        />
      </div>

      <div className="pt-4 border-t border-[#DCEEFF] space-y-3">
        <h3 className="text-sm font-semibold text-[#34495E]">3D / 2D Reference Seating Zones</h3>
        <div className="space-y-3">
          {sectionsDraft.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-3 rounded-xl bg-[#F5F9FC]/70 border border-[#DCEEFF] space-y-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <input
                  placeholder="Code"
                  value={sec.code}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, code: e.target.value };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <select
                  value={sec.tier}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, tier: e.target.value as SeatingSection['tier'] };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                >
                  <option value="Front Tier">Front Tier</option>
                  <option value="Center Tier">Center Tier</option>
                  <option value="Upper Tier">Upper Tier</option>
                </select>
                <input
                  placeholder="Zone Name (EN)"
                  value={sec.name.en}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, name: { ...sec.name, en: e.target.value } };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Zone Name (TH)"
                  value={sec.name.th}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, name: { ...sec.name, th: e.target.value } };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Color Hex"
                  value={sec.colorHex}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, colorHex: e.target.value };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] font-mono"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input
                  placeholder="Description (EN)"
                  value={sec.description.en}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = {
                      ...sec,
                      description: { ...sec.description, en: e.target.value },
                    };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Description (TH)"
                  value={sec.description.th}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = {
                      ...sec,
                      description: { ...sec.description, th: e.target.value },
                    };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Notes (EN)"
                  value={sec.notes.en}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, notes: { ...sec.notes, en: e.target.value } };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
                <input
                  placeholder="Notes (TH)"
                  value={sec.notes.th}
                  onChange={(e) => {
                    const next = [...sectionsDraft];
                    next[idx] = { ...sec, notes: { ...sec.notes, th: e.target.value } };
                    setSectionsDraft(next);
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void saveAll()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Save Fan Meeting & Venue</span>
        </button>
      </div>
    </div>
  );
}

/* 8. GALLERY MANAGEMENT */
export function GalleryModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  const handleSave = async () => {
    if (!editing) return;
    const exists = cms.galleries.some((g) => g.id === editing.id);
    const nextList = exists
      ? cms.galleries.map((g) => (g.id === editing.id ? editing : g))
      : [editing, ...cms.galleries];
    await onSaveCollection('galleries', nextList);
    setEditing(null);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-5">
      <div className="flex justify-between items-center pb-4 border-b border-[#CBE6FA]">
        <h3 className="text-sm font-semibold text-[#24435A]">Gallery Assets</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: `gal-${Date.now()}`,
              title: { en: '', th: '' },
              caption: { en: '', th: '' },
              imageUrl: cms.settings.heroImage,
              category: 'Editorial',
              takenAt: new Date().toISOString().slice(0, 10),
              status: 'published',
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Photo</span>
        </button>
      </div>

      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#DCEEFF]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Title (EN)"
              value={editing.title.en}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Title (TH)"
              value={editing.title.th}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Caption (EN)"
              value={editing.caption.en}
              onChange={(e) =>
                setEditing({ ...editing, caption: { ...editing.caption, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Caption (TH)"
              value={editing.caption.th}
              onChange={(e) =>
                setEditing({ ...editing, caption: { ...editing.caption, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              placeholder="Category"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <input
              type="date"
              value={editing.takenAt}
              onChange={(e) => setEditing({ ...editing, takenAt: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            />
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value as PublishStatus })
              }
              className="md:col-span-2 px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF]"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <ImageUploaderField
            label="Photo Upload"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            token={token}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#DCEEFF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Save Photo
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
          {cms.galleries.map((g) => (
            <div
              key={g.id}
              className="border border-[#DCEEFF] rounded-xl overflow-hidden bg-[#F5F9FC]/40"
            >
              <div>
                <SafeImage src={g.imageUrl} alt={g.title[lang]} className="w-full h-auto block" />
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#34495E] truncate">
                    {g.title[lang]}
                  </div>
                  <div className="text-[11px] text-[#8294A5]">
                    {g.category} · {g.status}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(g)}
                    className="px-2 py-1 text-xs rounded bg-[#DCEEFF]/70 text-[#34495E] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(g)}
                    className="p-1 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title[lang]}
          onConfirm={() => {
            void onSaveCollection(
              'galleries',
              cms.galleries.filter((g) => g.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 8B. SONGS & MUSIC MANAGEMENT */
export function SongsModule({ cms, token, lang, onSaveCollection }: EditorContextProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editing, setEditing] = useState<SongItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SongItem | null>(null);

  const songs = cms.songs || [];
  const list = songs.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.title.en.toLowerCase().includes(q) ||
      s.title.th.toLowerCase().includes(q) ||
      s.artist.en.toLowerCase().includes(q) ||
      s.artist.th.toLowerCase().includes(q)
    );
  });

  const handleSave = async (statusOverride?: PublishStatus) => {
    if (!editing) return;
    if (!editing.title.en.trim() && !editing.title.th.trim()) return;
    const nextItem: SongItem = { ...editing, status: statusOverride ?? editing.status };
    const exists = songs.some((s) => s.id === nextItem.id);
    const nextList = exists ? songs.map((s) => (s.id === nextItem.id ? nextItem : s)) : [nextItem, ...songs];
    await onSaveCollection('songs', nextList);
    setEditing(null);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-5">
      <StatusFilterBar
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        createLabel="New Song (เพิ่มเพลง)"
        onCreate={() =>
          setEditing({
            id: `song-${Date.now()}`,
            title: { en: '', th: '' },
            artist: { en: 'Almond & Progress', th: 'แอลม่อน & โปรเกรส' },
            projectLabel: { en: 'Single / OST', th: 'ซิงเกิล / เพลงประกอบซีรีส์' },
            releaseYear: new Date().getFullYear().toString(),
            coverImage: '',
            youtubeUrl: '',
            spotifyUrl: '',
            appleMusicUrl: '',
            note: { en: '', th: '' },
            featuredOnHome: true,
            status: 'published',
          })
        }
      />

      {editing ? (
        <div className="space-y-4 p-4 rounded-xl bg-[#F5F9FC] border border-[#CBE6FA]">
          <h3 className="text-sm font-semibold text-[#24435A]">Edit Song Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              placeholder="Song Title (EN)"
              value={editing.title.en}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="ชื่อเพลง (TH)"
              value={editing.title.th}
              onChange={(e) =>
                setEditing({ ...editing, title: { ...editing.title, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="Artist (EN)"
              value={editing.artist.en}
              onChange={(e) =>
                setEditing({ ...editing, artist: { ...editing.artist, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="ศิลปิน (TH)"
              value={editing.artist.th}
              onChange={(e) =>
                setEditing({ ...editing, artist: { ...editing.artist, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="Project / OST (EN, e.g. OST. LoveSick 2024)"
              value={editing.projectLabel.en}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  projectLabel: { ...editing.projectLabel, en: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="โปรเจกต์ / ชื่อซีรีส์ (TH)"
              value={editing.projectLabel.th}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  projectLabel: { ...editing.projectLabel, th: e.target.value },
                })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="Release Year (e.g. 2024)"
              value={editing.releaseYear}
              onChange={(e) => setEditing({ ...editing, releaseYear: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="YouTube / MV URL (https://...)"
              value={editing.youtubeUrl}
              onChange={(e) => setEditing({ ...editing, youtubeUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="Spotify URL (https://...)"
              value={editing.spotifyUrl}
              onChange={(e) => setEditing({ ...editing, spotifyUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <input
              placeholder="Apple Music URL (https://...)"
              value={editing.appleMusicUrl}
              onChange={(e) => setEditing({ ...editing, appleMusicUrl: e.target.value })}
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <textarea
              placeholder="Song Note / Lyrics Snippet (EN)"
              rows={2}
              value={editing.note.en}
              onChange={(e) =>
                setEditing({ ...editing, note: { ...editing.note, en: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
            <textarea
              placeholder="รายละเอียดเพลง / เนื้อเพลงย่อ (TH)"
              rows={2}
              value={editing.note.th}
              onChange={(e) =>
                setEditing({ ...editing, note: { ...editing.note, th: e.target.value } })
              }
              className="px-3 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#24435A]">
            <input
              type="checkbox"
              checked={editing.featuredOnHome}
              onChange={(e) => setEditing({ ...editing, featuredOnHome: e.target.checked })}
            />
            <span>แสดงเพลงนี้บนหน้าแรก (Feature on Home Page)</span>
          </label>

          <ImageUploaderField
            label="Cover Artwork (รูปปกเพลง)"
            value={editing.coverImage}
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
            token={token}
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave('draft')}
              className="px-3.5 py-2 text-xs rounded-lg bg-[#DCEEFF] text-[#24435A] font-medium cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => void handleSave('published')}
              className="px-4 py-2 text-xs rounded-lg bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] font-semibold cursor-pointer"
            >
              Publish
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#DCEEFF]">
          {list.map((s) => (
            <div
              key={s.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs text-[#6C869B]">
                  {s.projectLabel[lang]} · {s.releaseYear} · {s.status}
                  {s.featuredOnHome ? ' · Home Featured' : ''}
                </div>
                <div className="text-sm font-semibold text-[#24435A]">{s.title[lang]}</div>
                <div className="text-xs text-[#4A8F79]">{s.artist[lang]}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(s)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-[#DCEEFF]/70 text-[#24435A] font-medium cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title[lang]}
          onConfirm={() => {
            void onSaveCollection(
              'songs',
              songs.filter((s) => s.id !== deleteTarget.id)
            );
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

/* 9. ALL SITE TEXTS & TRANSLATION MANAGEMENT */
function mergeSiteTextRows(existing: TranslationEntry[]): TranslationEntry[] {
  const byKey = new Map<string, TranslationEntry>();
  for (const item of existing) {
    const cleanKey = (item?.key || '').trim();
    if (!cleanKey) continue;
    byKey.set(cleanKey, { ...item, key: cleanKey });
  }
  const merged: TranslationEntry[] = [];
  const seenKeys = new Set<string>();
  const usedIds = new Set<string>();

  const allocateUniqueId = (preferred: string | undefined, key: string): string => {
    const safePreferred = (preferred || '').replace(/[^a-zA-Z0-9_-]/g, '-');
    const safeFromKey = `tr-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    for (const candidate of [safePreferred, safeFromKey]) {
      if (candidate && !usedIds.has(candidate)) {
        usedIds.add(candidate);
        return candidate;
      }
    }
    const base = safeFromKey || 'tr';
    let suffix = 2;
    while (usedIds.has(`${base}-${suffix}`)) suffix += 1;
    const unique = `${base}-${suffix}`;
    usedIds.add(unique);
    return unique;
  };

  for (const def of DEFAULT_TRANSLATION_ENTRIES) {
    const saved = byKey.get(def.key);
    const id = allocateUniqueId(def.id, def.key);
    merged.push(
      saved
        ? {
            ...saved,
            id,
            key: def.key,
            group: saved.group || def.group,
          }
        : { ...def, id }
    );
    seenKeys.add(def.key);
  }

  for (const item of existing) {
    const cleanKey = (item?.key || '').trim();
    if (!cleanKey || seenKeys.has(cleanKey)) continue;
    const id = allocateUniqueId(item.id, cleanKey);
    merged.push({ ...item, id, key: cleanKey });
    seenKeys.add(cleanKey);
  }

  return merged;
}

export function TranslationsModule({ cms, onSaveCollection }: EditorContextProps) {
  const [rows, setRows] = useState<TranslationEntry[]>(() => mergeSiteTextRows(cms.translations));
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setRows(mergeSiteTextRows(cms.translations));
  }, [cms.translations]);

  const groups = useMemo(() => {
    const unique: string[] = [];
    for (const r of rows) {
      const g = r.group || 'General';
      if (!unique.includes(g)) unique.push(g);
    }
    return ['All', ...unique];
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const groupName = row.group || 'General';
      if (groupFilter !== 'All' && groupName !== groupFilter) return false;
      if (!q) return true;
      return (
        row.key.toLowerCase().includes(q) ||
        row.en.toLowerCase().includes(q) ||
        row.th.toLowerCase().includes(q) ||
        groupName.toLowerCase().includes(q)
      );
    });
  }, [rows, groupFilter, search]);

  const defaultByKey = useMemo(() => {
    const map = new Map<string, TranslationEntry>();
    for (const def of DEFAULT_TRANSLATION_ENTRIES) {
      map.set(def.key, def);
    }
    return map;
  }, []);

  const addRow = () => {
    setGroupFilter('All');
    setSearch('');
    setRows([
      {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        key: '',
        en: '',
        th: '',
        group: groupFilter !== 'All' ? groupFilter : 'General',
      },
      ...rows,
    ]);
  };

  const updateRowById = (id: string, patch: Partial<TranslationEntry>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const resetRowToDefault = (row: TranslationEntry) => {
    const def = defaultByKey.get(row.key);
    if (!def) return;
    updateRowById(row.id, { en: def.en, th: def.th, group: def.group });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = mergeSiteTextRows(rows.filter((r) => r.key.trim()));
      await onSaveCollection('translations', normalized);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#24435A]">
            All Site Texts & Bilingual Labels (แก้ไขข้อความทุกอย่างบนหน้าเว็บ)
          </h3>
          <p className="text-xs text-[#6C869B]">
            แก้ไขทุกหัวข้อ ปุ่ม คำอธิบาย เมนู และข้อความแจ้งเตือนบนหน้าเว็บทั้งภาษาอังกฤษและภาษาไทยได้ทั้งหมด ({rows.length} รายการ)
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EAF5FF] border border-[#CBE6FA] text-xs font-medium text-[#24435A] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Key</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save All Texts'}
          </button>
        </div>
      </div>

      {/* Search & Group Filters */}
      <div className="space-y-3 pb-3 border-b border-[#DCEEFF]">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8294A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาข้อความที่ต้องการแก้ไข (ไทย / EN / key)..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-[#F5F9FC] border border-[#DCEEFF] text-[#24435A] focus:outline-2 focus:outline-[#7897B2]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {groups.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setGroupFilter(grp)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                groupFilter === grp
                  ? 'bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border-[#96C8EE] text-[#1D3E53] font-semibold'
                  : 'bg-[#F2F9FD] border-[#CBE6FA] text-[#5D8FB5] hover:text-[#24435A]'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredRows.map((row) => {
          const isDefaultKey = defaultByKey.has(row.key);
          return (
            <div
              key={row.id}
              className="p-3 rounded-xl bg-[#F5F9FC]/70 border border-[#CBE6FA]/80 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
            >
              <div className="md:col-span-3 space-y-1">
                <div className="text-[10px] font-semibold text-[#5D8FB5]">{row.group || 'General'}</div>
                <input
                  placeholder="key (e.g. hero.badge)"
                  value={row.key}
                  onChange={(e) => updateRowById(row.id, { key: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] text-[#24435A]"
                />
              </div>
              <div className="md:col-span-4 space-y-1">
                <div className="text-[10px] font-medium text-[#6C869B]">English (EN)</div>
                {row.en.length > 65 ? (
                  <textarea
                    rows={2}
                    placeholder="English text"
                    value={row.en}
                    onChange={(e) => updateRowById(row.id, { en: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] text-[#24435A]"
                  />
                ) : (
                  <input
                    placeholder="English text"
                    value={row.en}
                    onChange={(e) => updateRowById(row.id, { en: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] text-[#24435A]"
                  />
                )}
              </div>
              <div className="md:col-span-4 space-y-1">
                <div className="text-[10px] font-medium text-[#6C869B]">ภาษาไทย (TH)</div>
                {row.th.length > 65 ? (
                  <textarea
                    rows={2}
                    placeholder="ข้อความภาษาไทย"
                    value={row.th}
                    onChange={(e) => updateRowById(row.id, { th: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] text-[#24435A]"
                  />
                ) : (
                  <input
                    placeholder="ข้อความภาษาไทย"
                    value={row.th}
                    onChange={(e) => updateRowById(row.id, { th: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#FFFFFF] border border-[#CBE6FA] text-[#24435A]"
                  />
                )}
              </div>
              <div className="md:col-span-1 flex items-center justify-end pt-3 md:pt-4">
                {isDefaultKey ? (
                  <button
                    type="button"
                    title="Reset to default text"
                    onClick={() => resetRowToDefault(row)}
                    className="p-2 rounded-lg text-[#5D8FB5] hover:bg-[#DCEEFF] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    title="Delete key"
                    onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save All Site Texts'}
        </button>
      </div>
    </div>
  );
}

/* 10. WEBSITE SETTINGS & SUPABASE GUIDE */
export function SettingsModule({
  cms,
  token,
  dataMode,
  onSaveCollection,
  onNavigate,
}: EditorContextProps) {
  const getTranslationPair = (key: string, fallbackEn: string, fallbackTh: string) => {
    const found = cms.translations.find((t) => t.key === key);
    return {
      en: found?.en ?? fallbackEn,
      th: found?.th ?? fallbackTh,
    };
  };

  const [draft, setDraft] = useState<SiteSettings>(cms.settings);
  const [heroBadge, setHeroBadge] = useState(() =>
    getTranslationPair(
      'hero.badge',
      'Official Thai & International Fanbase Hub',
      'ศูนย์รวมข้อมูลแฟนคลับอย่างเป็นทางการ (ไทย-อังกฤษ)'
    )
  );
  const [footerSocialsHeading, setFooterSocialsHeading] = useState(() =>
    getTranslationPair(
      'footer.socials',
      'Follow almond progress',
      'ช่องทางการติดตาม almond progress'
    )
  );
  const [footerIndependentNote, setFooterIndependentNote] = useState(() =>
    getTranslationPair(
      'footer.independentNote',
      'Independent Fanbase Website',
      'เว็บไซต์โดยกลุ่มแฟนคลับอย่างอิสระ'
    )
  );
  const [saving, setSaving] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdStatus, setPwdStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [envManaged, setEnvManaged] = useState(false);

  useEffect(() => {
    void getAdminAuthStatus()
      .then((res) => setEnvManaged(res.envManaged))
      .catch(() => setEnvManaged(false));
  }, []);

  useEffect(() => {
    setDraft(cms.settings);
    const hb = cms.translations.find((t) => t.key === 'hero.badge');
    setHeroBadge({
      en: hb?.en ?? 'Official Thai & International Fanbase Hub',
      th: hb?.th ?? 'ศูนย์รวมข้อมูลแฟนคลับอย่างเป็นทางการ (ไทย-อังกฤษ)',
    });
    const fs = cms.translations.find((t) => t.key === 'footer.socials');
    setFooterSocialsHeading({
      en: fs?.en ?? 'Follow almond progress',
      th: fs?.th ?? 'ช่องทางการติดตาม almond progress',
    });
    const fi = cms.translations.find((t) => t.key === 'footer.independentNote');
    setFooterIndependentNote({
      en: fi?.en ?? 'Independent Fanbase Website',
      th: fi?.th ?? 'เว็บไซต์โดยกลุ่มแฟนคลับอย่างอิสระ',
    });
  }, [cms.settings, cms.translations]);

  const upsertTranslation = (
    list: TranslationEntry[],
    key: string,
    group: string,
    val: { en: string; th: string }
  ): TranslationEntry[] => {
    const idx = list.findIndex((item) => item.key === key);
    if (idx >= 0) {
      const next = [...list];
      next[idx] = { ...next[idx], en: val.en, th: val.th };
      return next;
    }
    return [
      ...list,
      { id: `tr-${key.replace(/\./g, '-')}`, key, en: val.en, th: val.th, group },
    ];
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await onSaveCollection('settings', draft);
      let nextTranslations = [...cms.translations];
      nextTranslations = upsertTranslation(nextTranslations, 'hero.badge', 'Home', heroBadge);
      nextTranslations = upsertTranslation(
        nextTranslations,
        'footer.socials',
        'Footer',
        footerSocialsHeading
      );
      nextTranslations = upsertTranslation(
        nextTranslations,
        'footer.independentNote',
        'Footer',
        footerIndependentNote
      );
      await onSaveCollection('translations', nextTranslations);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus(null);
    if (newPwd.trim().length < 8) {
      setPwdStatus({ type: 'err', text: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdStatus({ type: 'err', text: 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน' });
      return;
    }
    setPwdSaving(true);
    try {
      await changeAdminPassword(token, currentPwd, newPwd);
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdStatus({ type: 'ok', text: 'เปลี่ยนรหัสผ่านแอดมินสำเร็จแล้ว' });
    } catch (err) {
      setPwdStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'ไม่สามารถเปลี่ยนรหัสผ่านได้',
      });
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {onNavigate && (
        <div className="bg-gradient-to-r from-[#DCEEFF] via-[#EAF7FB] to-[#DDF3E9] border border-[#96C8EE] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-[#1D3E53]">
              แก้ไขข้อความทุกปุ่ม ทุกหัวข้อ และทุกหน้าบนเว็บไซต์
            </h3>
            <p className="text-xs text-[#24435A]/80">
              หากต้องการแก้ไขข้อความส่วนอื่นๆ นอกเหนือจากตั้งค่าหลัก สามารถค้นหาและแก้ได้ครบทุกคำในหน้าเดียว
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('translations')}
            className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:bg-[#F5F9FC] cursor-pointer whitespace-nowrap shrink-0"
          >
            แก้ไขข้อความทั้งหมด →
          </button>
        </div>
      )}

      {/* Editable Official Fanbase Labels */}
      <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#24435A]">
            Official Fanbase Labels (แก้ไขข้อความ Official Fanbase)
          </h3>
          <p className="text-xs text-[#6C869B]">
            ปรับแต่งข้อความในส่วน Official Fanbase ทั้งด้านบนสุดของหน้าแรก (Hero Badge) ชื่อกลุ่มแฟนคลับในส่วนท้ายเว็บ (Footer) และหัวข้อช่องทางติดตาม
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              Homepage Hero Top Label (EN) — เช่น Official Fanbase
            </span>
            <input
              placeholder="Hero Official Fanbase Label (EN)"
              value={heroBadge.en}
              onChange={(e) => setHeroBadge({ ...heroBadge, en: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              ข้อความบนสุดหน้าแรก (TH)
            </span>
            <input
              placeholder="Hero Official Fanbase Label (TH)"
              value={heroBadge.th}
              onChange={(e) => setHeroBadge({ ...heroBadge, th: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              Fanbase Identity / Footer Brand Subtitle (EN)
            </span>
            <input
              placeholder="Fanbase Identity (EN)"
              value={draft.fanbaseIdentity.en}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  fanbaseIdentity: { ...draft.fanbaseIdentity, en: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              ชื่อแฟนคลับใน Footer (TH)
            </span>
            <input
              placeholder="Fanbase Identity (TH)"
              value={draft.fanbaseIdentity.th}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  fanbaseIdentity: { ...draft.fanbaseIdentity, th: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              Footer Channels Heading (EN)
            </span>
            <input
              placeholder="Official Fanbase Channels"
              value={footerSocialsHeading.en}
              onChange={(e) =>
                setFooterSocialsHeading({ ...footerSocialsHeading, en: e.target.value })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              หัวข้อช่องทางแฟนคลับใน Footer (TH)
            </span>
            <input
              placeholder="ช่องทางแฟนคลับ"
              value={footerSocialsHeading.th}
              onChange={(e) =>
                setFooterSocialsHeading({ ...footerSocialsHeading, th: e.target.value })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              Footer Bottom Fanbase Note (EN)
            </span>
            <input
              placeholder="Independent Fanbase Website"
              value={footerIndependentNote.en}
              onChange={(e) =>
                setFooterIndependentNote({ ...footerIndependentNote, en: e.target.value })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[#5D8FB5]">
              หมายเหตุแฟนคลับด้านล่างสุด (TH)
            </span>
            <input
              placeholder="เว็บไซต์โดยกลุ่มแฟนคลับอย่างอิสระ"
              value={footerIndependentNote.th}
              onChange={(e) =>
                setFooterIndependentNote({ ...footerIndependentNote, th: e.target.value })
              }
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
            />
          </label>
        </div>
      </div>

      {/* General Site Identity & Channels */}
      <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-[#24435A]">General Site Identity</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            placeholder="Brand Name"
            value={draft.brandName}
            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <input
            placeholder="Contact Email"
            value={draft.contactEmail}
            onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <input
            placeholder="Tagline (EN)"
            value={draft.tagline.en}
            onChange={(e) =>
              setDraft({ ...draft, tagline: { ...draft.tagline, en: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <input
            placeholder="Tagline (TH)"
            value={draft.tagline.th}
            onChange={(e) =>
              setDraft({ ...draft, tagline: { ...draft.tagline, th: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Hero Welcome (EN)"
            rows={2}
            value={draft.heroWelcome.en}
            onChange={(e) =>
              setDraft({ ...draft, heroWelcome: { ...draft.heroWelcome, en: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Hero Welcome (TH)"
            rows={2}
            value={draft.heroWelcome.th}
            onChange={(e) =>
              setDraft({ ...draft, heroWelcome: { ...draft.heroWelcome, th: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Pon Pon Corner Message (EN)"
            rows={2}
            value={draft.ponPonCornerMessage.en}
            onChange={(e) =>
              setDraft({
                ...draft,
                ponPonCornerMessage: { ...draft.ponPonCornerMessage, en: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Pon Pon Corner Message (TH)"
            rows={2}
            value={draft.ponPonCornerMessage.th}
            onChange={(e) =>
              setDraft({
                ...draft,
                ponPonCornerMessage: { ...draft.ponPonCornerMessage, th: e.target.value },
              })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Footer Disclaimer (EN)"
            rows={2}
            value={draft.disclaimer.en}
            onChange={(e) =>
              setDraft({ ...draft, disclaimer: { ...draft.disclaimer, en: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <textarea
            placeholder="Footer Disclaimer (TH)"
            rows={2}
            value={draft.disclaimer.th}
            onChange={(e) =>
              setDraft({ ...draft, disclaimer: { ...draft.disclaimer, th: e.target.value } })
            }
            className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
          <input
            placeholder="Copyright Text"
            value={draft.copyrightText}
            onChange={(e) => setDraft({ ...draft, copyrightText: e.target.value })}
            className="md:col-span-2 px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
          />
        </div>

        {/* Social Links Editor */}
        <div className="pt-2 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#24435A]">
              Fanbase Social Links
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  socialLinks: [
                    ...draft.socialLinks,
                    { platform: 'X', handle: '@', url: 'https://' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Channel</span>
            </button>
          </div>
          {draft.socialLinks.map((soc, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <select
                value={soc.platform}
                onChange={(e) => {
                  const next = [...draft.socialLinks];
                  next[idx] = {
                    ...soc,
                    platform: e.target.value as SiteSettings['socialLinks'][number]['platform'],
                  };
                  setDraft({ ...draft, socialLinks: next });
                }}
                className="sm:col-span-3 px-2.5 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
              >
                <option value="X">X</option>
                <option value="Instagram">Instagram</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube">YouTube</option>
                <option value="Official">Official</option>
              </select>
              <input
                placeholder="Handle (e.g. @AlmondProgressTH)"
                value={soc.handle}
                onChange={(e) => {
                  const next = [...draft.socialLinks];
                  next[idx] = { ...soc, handle: e.target.value };
                  setDraft({ ...draft, socialLinks: next });
                }}
                className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
              />
              <input
                placeholder="https://..."
                value={soc.url}
                onChange={(e) => {
                  const next = [...draft.socialLinks];
                  next[idx] = { ...soc, url: e.target.value };
                  setDraft({ ...draft, socialLinks: next });
                }}
                className="sm:col-span-4 px-2.5 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA]"
              />
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    socialLinks: draft.socialLinks.filter((_, i) => i !== idx),
                  })
                }
                aria-label="Remove social channel"
                className="sm:col-span-1 p-2 text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <ImageUploaderField
          label="Hero Promotional Banner"
          value={draft.heroImage}
          onChange={(url) => setDraft({ ...draft, heroImage: url })}
          token={token}
        />

        <div className="flex justify-end pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveSettings()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </div>

      {dataMode === 'firebase' ? (
        <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#5D8FB5]" />
            <h3 className="text-sm font-semibold text-[#24435A]">
              ระบบยืนยันตัวตนและฐานข้อมูลถาวร (Firebase Firestore &amp; Google Auth)
            </h3>
          </div>
          <p className="text-xs text-[#6C869B] leading-relaxed">
            ขณะนี้ระบบแอดมินใช้การยืนยันตัวตนด้วยบัญชี Google ของผู้ดูแลระบบ และบันทึกข้อมูลทุกหมวดลงฐานข้อมูล
            Firebase Firestore โดยตรง ข้อมูลที่แก้ไขจะถูกเก็บไว้อย่างถาวรและไม่สูญหายเมื่อรีสตาร์ทหรือ Deploy ใหม่
          </p>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleUpdatePassword(e)}
          className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#5D8FB5]" />
            <h3 className="text-sm font-semibold text-[#24435A]">
              เปลี่ยนรหัสผ่านแอดมิน (Change Admin Password)
            </h3>
          </div>
          {envManaged ? (
            <div className="p-3.5 rounded-xl bg-[#EDF7FF] border border-[#CBE6FA] text-xs text-[#24435A] leading-relaxed">
              ขณะนี้ระบบกำลังใช้งานรหัสผ่านจากตัวแปร <strong>ADMIN_PASSCODE</strong> ในการตั้งค่าของเซิร์ฟเวอร์
              หากต้องการเปลี่ยนรหัสผ่าน กรุณาแก้ไขค่า <strong>ADMIN_PASSCODE</strong> ที่เมนู{' '}
              <strong>Settings → Secrets</strong> (หรือลบตัวแปรนี้ออกเพื่อเปลี่ยนรหัสผ่านผ่านหน้าเว็บนี้)
            </div>
          ) : (
            <>
              <p className="text-xs text-[#6C869B]">
                เปลี่ยนรหัสผ่านสำหรับเข้าสู่ระบบจัดการแอดมิน (รหัสผ่านถูกเข้ารหัสบนเซิร์ฟเวอร์ด้วย scrypt)
              </p>
              {pwdStatus && (
                <div
                  role="status"
                  className={`px-3 py-2 rounded-xl text-xs border ${
                    pwdStatus.type === 'ok'
                      ? 'bg-[#E8F8F0] border-[#B6E6CE] text-[#1D543D]'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {pwdStatus.text}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="รหัสผ่านปัจจุบัน"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="ยืนยันรหัสผ่านใหม่"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg bg-[#F2F9FD] border border-[#CBE6FA] text-[#24435A]"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-[#1D3E53] text-xs font-semibold hover:from-[#B9DCFE] hover:to-[#BCECD7] disabled:opacity-60 cursor-pointer"
                >
                  {pwdSaving ? 'กำลังบันทึก...' : 'อัปเดตรหัสผ่าน'}
                </button>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}
