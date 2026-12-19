import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { INITIAL_CMS_DATA } from '../constants/cmsSeed';
import {
  DEFAULT_TRANSLATION_ENTRIES,
  normalizeAchievementCategory,
  normalizeScheduleCategory,
} from '../i18n/translations';
import type {
  Achievement,
  BilingualText,
  CmsDatabase,
  FanMeetingEvent,
  GalleryItem,
  HashtagRecord,
  NewsItem,
  Profile,
  PublishStatus,
  ScheduleItem,
  SeatingSection,
  SiteSettings,
  SongItem,
  TranslationEntry,
  Venue,
} from '../types/cms';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : fallback;
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function sanitizeId(raw: unknown, prefix: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  if (cleaned && ID_PATTERN.test(cleaned)) return cleaned;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function clampBilingual(val: Partial<BilingualText> | undefined, maxLen: number): BilingualText {
  return {
    en: clampStr(val?.en, maxLen),
    th: clampStr(val?.th, maxLen),
  };
}

function clampStrList(val: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .slice(0, maxItems)
    .map((item) => clampStr(item, maxItemLen))
    .filter((item) => item.length > 0);
}

function clampStatus(val: unknown): PublishStatus {
  return val === 'draft' ? 'draft' : 'published';
}

function clampNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function clampUrl(val: unknown): string {
  const s = clampStr(val, 2000).trim();
  // Never persist raw data:image base64 blobs into Firestore
  if (s.startsWith('data:')) return '';
  return s;
}

function ensureUniqueTranslationId(
  preferredId: string | undefined,
  key: string,
  usedIds: Set<string>
): string {
  const candidates = [
    preferredId ? sanitizeId(preferredId, 'tr') : '',
    sanitizeId(`tr-${key.replace(/\./g, '-')}`, 'tr'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (!usedIds.has(candidate)) {
      usedIds.add(candidate);
      return candidate;
    }
  }

  const base = candidates[candidates.length - 1] || 'tr';
  let suffix = 2;
  while (usedIds.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  const uniqueId = `${base}-${suffix}`;
  usedIds.add(uniqueId);
  return uniqueId;
}

function mergeTranslationsWithDefaults(overrides: TranslationEntry[]): TranslationEntry[] {
  const byKey = new Map<string, TranslationEntry>();
  const usedIds = new Set<string>();
  for (const entry of DEFAULT_TRANSLATION_ENTRIES) {
    byKey.set(entry.key, { ...entry });
    usedIds.add(entry.id);
  }
  for (const override of overrides) {
    const cleanKey = typeof override?.key === 'string' ? override.key.trim() : '';
    if (!cleanKey) continue;
    const existing = byKey.get(cleanKey);
    const id = existing
      ? existing.id
      : ensureUniqueTranslationId(override.id, cleanKey, usedIds);
    byKey.set(cleanKey, {
      id,
      key: cleanKey,
      en: override.en ?? existing?.en ?? '',
      th: override.th ?? existing?.th ?? '',
      group: override.group || existing?.group || 'General',
    });
  }
  return Array.from(byKey.values());
}

function extractCustomTranslations(allTranslations: TranslationEntry[]): TranslationEntry[] {
  const defaultMap = new Map(DEFAULT_TRANSLATION_ENTRIES.map((e) => [e.key, e]));
  const defaultIds = new Map(DEFAULT_TRANSLATION_ENTRIES.map((e) => [e.id, e.key]));
  const usedIds = new Set<string>();
  const seenKeys = new Set<string>();
  const overrides: TranslationEntry[] = [];
  for (const entry of allTranslations) {
    const cleanKey = clampStr(entry?.key, 120).trim();
    if (!cleanKey || seenKeys.has(cleanKey)) continue;
    seenKeys.add(cleanKey);
    const def = defaultMap.get(cleanKey);
    if (!def || def.en !== entry.en || def.th !== entry.th || def.group !== entry.group) {
      const collidesWithOtherDefault =
        Boolean(entry.id) && defaultIds.has(entry.id) && defaultIds.get(entry.id) !== cleanKey;
      const baseId = def?.id || (collidesWithOtherDefault ? undefined : entry.id);
      const id = ensureUniqueTranslationId(baseId, cleanKey, usedIds);
      overrides.push({
        id,
        key: cleanKey,
        en: clampStr(entry.en, 4000),
        th: clampStr(entry.th, 4000),
        group: clampStr(entry.group || 'General', 80, 'General'),
      });
    }
  }
  return overrides;
}

export async function checkFirebaseAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email && user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function stripSettingsDoc(data: DocumentData): SiteSettings {
  return {
    brandName: data.brandName ?? INITIAL_CMS_DATA.settings.brandName,
    fanbaseIdentity: data.fanbaseIdentity ?? INITIAL_CMS_DATA.settings.fanbaseIdentity,
    tagline: data.tagline ?? INITIAL_CMS_DATA.settings.tagline,
    heroWelcome: data.heroWelcome ?? INITIAL_CMS_DATA.settings.heroWelcome,
    heroImage: data.heroImage ?? INITIAL_CMS_DATA.settings.heroImage,
    ponPonCornerMessage: data.ponPonCornerMessage ?? INITIAL_CMS_DATA.settings.ponPonCornerMessage,
    contactEmail: data.contactEmail ?? INITIAL_CMS_DATA.settings.contactEmail,
    disclaimer: data.disclaimer ?? INITIAL_CMS_DATA.settings.disclaimer,
    copyrightText: data.copyrightText ?? INITIAL_CMS_DATA.settings.copyrightText,
    socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : INITIAL_CMS_DATA.settings.socialLinks,
  };
}

function stripProfileDoc(data: DocumentData): Profile {
  return {
    id: data.id,
    slug: data.slug,
    roleType: data.roleType,
    fullName: data.fullName,
    nickname: data.nickname,
    tagline: data.tagline,
    bio: data.bio,
    photoUrl: data.photoUrl,
    birthDate: data.birthDate ?? '',
    affiliation: data.affiliation,
    debutYear: data.debutYear ?? '',
    interests: data.interests ?? { en: [], th: [] },
    facts: data.facts ?? { en: [], th: [] },
    socialLinks: Array.isArray(data.socialLinks) ? data.socialLinks : [],
    selectedWorks: Array.isArray(data.selectedWorks) ? data.selectedWorks : [],
    orderIndex: clampNumber(data.orderIndex, 0),
    status: clampStatus(data.status),
  };
}

function stripNewsDoc(data: DocumentData): NewsItem {
  return {
    id: data.id,
    title: data.title,
    summary: data.summary,
    content: data.content,
    category: data.category,
    coverImage: data.coverImage ?? '',
    publishedAt: data.publishedAt ?? '',
    sourceUrl: data.sourceUrl ?? '',
    sourceLabel: data.sourceLabel,
    status: clampStatus(data.status),
  };
}

function stripScheduleDoc(data: DocumentData): ScheduleItem {
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    eventDate: data.eventDate ?? '',
    startTime: data.startTime ?? '',
    endTime: data.endTime ?? '',
    venue: data.venue,
    category: normalizeScheduleCategory(data.category),
    confirmation: data.confirmation === 'tentative' ? 'tentative' : 'confirmed',
    isFeaturedCountdown: Boolean(data.isFeaturedCountdown),
    photos: Array.isArray(data.photos) ? data.photos : [],
    sourceUrl: data.sourceUrl ?? '',
    hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
    keywords: data.keywords ?? { en: [], th: [] },
    status: clampStatus(data.status),
  };
}

function stripHashtagDoc(data: DocumentData): HashtagRecord {
  return {
    id: data.id,
    scheduleId: data.scheduleId ?? '',
    tag: data.tag ?? '',
    keywordEn: data.keywordEn ?? '',
    keywordTh: data.keywordTh ?? '',
    eventDate: data.eventDate ?? '',
    status: clampStatus(data.status),
  };
}

function stripAchievementDoc(data: DocumentData): Achievement {
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    category: normalizeAchievementCategory(data.category),
    year: data.year ?? '',
    dateLabel: data.dateLabel ?? '',
    coverImage: data.coverImage ?? '',
    galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages : [],
    referenceUrl: data.referenceUrl ?? '',
    referenceLabel: data.referenceLabel,
    featured: Boolean(data.featured),
    status: clampStatus(data.status),
  };
}

function stripSongDoc(data: DocumentData): SongItem {
  return {
    id: data.id,
    title: data.title,
    artist: data.artist,
    projectLabel: data.projectLabel,
    releaseYear: data.releaseYear ?? '',
    coverImage: data.coverImage ?? '',
    youtubeUrl: data.youtubeUrl ?? '',
    spotifyUrl: data.spotifyUrl ?? '',
    appleMusicUrl: data.appleMusicUrl ?? '',
    note: data.note,
    featuredOnHome: Boolean(data.featuredOnHome),
    status: clampStatus(data.status),
  };
}

function stripEventDoc(data: DocumentData): FanMeetingEvent {
  return {
    id: data.id,
    venueId: data.venueId ?? '',
    title: data.title,
    subtitle: data.subtitle,
    posterImage: data.posterImage ?? '',
    eventDate: data.eventDate ?? '',
    startTime: data.startTime ?? '',
    endTime: data.endTime ?? '',
    description: data.description,
    ticketInfo: data.ticketInfo,
    livestreamInfo: data.livestreamInfo,
    announcements: Array.isArray(data.announcements) ? data.announcements : [],
    sourceUrl: data.sourceUrl ?? '',
    sourceLabel: data.sourceLabel,
    isFeatured: Boolean(data.isFeatured),
    status: clampStatus(data.status),
  };
}

function stripVenueDoc(data: DocumentData): Venue {
  return {
    id: data.id,
    name: data.name,
    address: data.address,
    cityCountry: data.cityCountry,
    photos: Array.isArray(data.photos) ? data.photos : [],
    googleMapsUrl: data.googleMapsUrl ?? '',
    transportation: data.transportation,
    seatingDisclaimer: data.seatingDisclaimer,
  };
}

function stripSeatingDoc(data: DocumentData): SeatingSection {
  return {
    id: data.id,
    venueId: data.venueId ?? '',
    code: data.code ?? '',
    name: data.name,
    tier: data.tier,
    colorHex: data.colorHex ?? '#A4D4FF',
    description: data.description,
    notes: data.notes,
    isReferenceDemo: Boolean(data.isReferenceDemo),
    posX: clampNumber(data.posX),
    posY: clampNumber(data.posY),
    posZ: clampNumber(data.posZ),
    width: clampNumber(data.width, 4),
    depth: clampNumber(data.depth, 3),
    height: clampNumber(data.height, 1),
    rotY: clampNumber(data.rotY),
  };
}

function stripGalleryDoc(data: DocumentData): GalleryItem {
  return {
    id: data.id,
    title: data.title,
    caption: data.caption,
    imageUrl: data.imageUrl ?? '',
    category: data.category ?? '',
    takenAt: data.takenAt ?? '',
    status: clampStatus(data.status),
  };
}

function stripTranslationDoc(data: DocumentData): TranslationEntry {
  return {
    id: data.id,
    key: data.key,
    en: data.en ?? '',
    th: data.th ?? '',
    group: data.group ?? 'General',
  };
}

async function listPublishedDocs(colName: string, maxDocs = 100): Promise<DocumentData[]> {
  try {
    const q = query(collection(db, colName), where('status', '==', 'published'), limit(maxDocs));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

async function listAllAdminDocs(colName: string, maxDocs = 200): Promise<Map<string, DocumentData>> {
  try {
    const q = query(collection(db, colName), limit(maxDocs));
    const snap = await getDocs(q);
    const map = new Map<string, DocumentData>();
    snap.docs.forEach((d) => map.set(d.id, d.data()));
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

export async function fetchPublicFirebaseCms(): Promise<{
  data: CmsDatabase;
  isSeeded: boolean;
}> {
  let metaSnap;
  let settingsSnap;
  try {
    [metaSnap, settingsSnap] = await Promise.all([
      getDoc(doc(db, 'cms_meta', 'seed_state')),
      getDoc(doc(db, 'cms_settings', 'default')),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'cms_meta/seed_state');
  }

  const isSeeded = Boolean(metaSnap.exists() && metaSnap.data()?.seeded === true);

  if (!isSeeded && !settingsSnap.exists()) {
    return {
      data: structuredClone(INITIAL_CMS_DATA),
      isSeeded: false,
    };
  }

  const [
    profilesRaw,
    newsRaw,
    schedulesRaw,
    hashtagsRaw,
    achievementsRaw,
    songsRaw,
    eventsRaw,
    venuesRaw,
    seatingRaw,
    galleriesRaw,
    translationsRaw,
  ] = await Promise.all([
    listPublishedDocs('cms_profiles', 50),
    listPublishedDocs('cms_news', 100),
    listPublishedDocs('cms_schedules', 100),
    listPublishedDocs('cms_hashtags', 100),
    listPublishedDocs('cms_achievements', 100),
    listPublishedDocs('cms_songs', 100),
    listPublishedDocs('cms_events', 50),
    listPublishedDocs('cms_venues', 30),
    listPublishedDocs('cms_seating_sections', 100),
    listPublishedDocs('cms_galleries', 100),
    listPublishedDocs('cms_translations', 200),
  ]);

  const settings = settingsSnap.exists()
    ? stripSettingsDoc(settingsSnap.data())
    : structuredClone(INITIAL_CMS_DATA.settings);

  const profiles = profilesRaw.length > 0
    ? profilesRaw.map(stripProfileDoc).sort((a, b) => a.orderIndex - b.orderIndex)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.profiles);

  const news = newsRaw.length > 0
    ? newsRaw.map(stripNewsDoc).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.news);

  const schedules = schedulesRaw.length > 0
    ? schedulesRaw.map(stripScheduleDoc).sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.schedules);

  const hashtags = hashtagsRaw.length > 0
    ? hashtagsRaw.map(stripHashtagDoc)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.hashtags);

  const achievements = achievementsRaw.length > 0
    ? achievementsRaw.map(stripAchievementDoc).sort((a, b) => b.year.localeCompare(a.year))
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.achievements);

  const songs = songsRaw.length > 0
    ? songsRaw.map(stripSongDoc)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.songs);

  const events = eventsRaw.length > 0
    ? eventsRaw.map(stripEventDoc)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.events);

  const venues = venuesRaw.length > 0
    ? venuesRaw.map(stripVenueDoc)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.venues);

  const seatingSections = seatingRaw.length > 0
    ? seatingRaw.map(stripSeatingDoc)
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.seatingSections);

  const galleries = galleriesRaw.length > 0
    ? galleriesRaw.map(stripGalleryDoc).sort((a, b) => b.takenAt.localeCompare(a.takenAt))
    : isSeeded
      ? []
      : structuredClone(INITIAL_CMS_DATA.galleries);

  const translations = mergeTranslationsWithDefaults(translationsRaw.map(stripTranslationDoc));

  return {
    isSeeded,
    data: {
      settings,
      profiles,
      news,
      schedules,
      hashtags,
      achievements,
      songs,
      events,
      venues,
      seatingSections,
      galleries,
      translations,
    },
  };
}

export async function fetchAdminFirebaseCms(): Promise<{
  data: CmsDatabase;
  isSeeded: boolean;
}> {
  let metaSnap;
  let settingsSnap;
  try {
    [metaSnap, settingsSnap] = await Promise.all([
      getDoc(doc(db, 'cms_meta', 'seed_state')),
      getDoc(doc(db, 'cms_settings', 'default')),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'cms_meta/seed_state');
  }

  const isSeeded = Boolean(metaSnap.exists() && metaSnap.data()?.seeded === true);

  const [
    profilesMap,
    newsMap,
    schedulesMap,
    hashtagsMap,
    achievementsMap,
    songsMap,
    eventsMap,
    venuesMap,
    seatingMap,
    galleriesMap,
    translationsMap,
  ] = await Promise.all([
    listAllAdminDocs('cms_profiles', 50),
    listAllAdminDocs('cms_news', 200),
    listAllAdminDocs('cms_schedules', 200),
    listAllAdminDocs('cms_hashtags', 200),
    listAllAdminDocs('cms_achievements', 200),
    listAllAdminDocs('cms_songs', 200),
    listAllAdminDocs('cms_events', 100),
    listAllAdminDocs('cms_venues', 50),
    listAllAdminDocs('cms_seating_sections', 200),
    listAllAdminDocs('cms_galleries', 200),
    listAllAdminDocs('cms_translations', 300),
  ]);

  const hasAnyCloudData =
    isSeeded ||
    settingsSnap.exists() ||
    profilesMap.size > 0 ||
    newsMap.size > 0 ||
    achievementsMap.size > 0 ||
    songsMap.size > 0;

  if (!hasAnyCloudData) {
    return {
      isSeeded: false,
      data: structuredClone(INITIAL_CMS_DATA),
    };
  }

  return {
    isSeeded,
    data: {
      settings: settingsSnap.exists()
        ? stripSettingsDoc(settingsSnap.data())
        : structuredClone(INITIAL_CMS_DATA.settings),
      profiles:
        profilesMap.size > 0 || isSeeded
          ? Array.from(profilesMap.values())
              .map(stripProfileDoc)
              .sort((a, b) => a.orderIndex - b.orderIndex)
          : structuredClone(INITIAL_CMS_DATA.profiles),
      news:
        newsMap.size > 0 || isSeeded
          ? Array.from(newsMap.values())
              .map(stripNewsDoc)
              .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
          : structuredClone(INITIAL_CMS_DATA.news),
      schedules:
        schedulesMap.size > 0 || isSeeded
          ? Array.from(schedulesMap.values())
              .map(stripScheduleDoc)
              .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
          : structuredClone(INITIAL_CMS_DATA.schedules),
      hashtags:
        hashtagsMap.size > 0 || isSeeded
          ? Array.from(hashtagsMap.values()).map(stripHashtagDoc)
          : structuredClone(INITIAL_CMS_DATA.hashtags),
      achievements:
        achievementsMap.size > 0 || isSeeded
          ? Array.from(achievementsMap.values())
              .map(stripAchievementDoc)
              .sort((a, b) => b.year.localeCompare(a.year))
          : structuredClone(INITIAL_CMS_DATA.achievements),
      songs:
        songsMap.size > 0 || isSeeded
          ? Array.from(songsMap.values()).map(stripSongDoc)
          : structuredClone(INITIAL_CMS_DATA.songs),
      events:
        eventsMap.size > 0 || isSeeded
          ? Array.from(eventsMap.values()).map(stripEventDoc)
          : structuredClone(INITIAL_CMS_DATA.events),
      venues:
        venuesMap.size > 0 || isSeeded
          ? Array.from(venuesMap.values()).map(stripVenueDoc)
          : structuredClone(INITIAL_CMS_DATA.venues),
      seatingSections:
        seatingMap.size > 0 || isSeeded
          ? Array.from(seatingMap.values()).map(stripSeatingDoc)
          : structuredClone(INITIAL_CMS_DATA.seatingSections),
      galleries:
        galleriesMap.size > 0 || isSeeded
          ? Array.from(galleriesMap.values())
              .map(stripGalleryDoc)
              .sort((a, b) => b.takenAt.localeCompare(a.takenAt))
          : structuredClone(INITIAL_CMS_DATA.galleries),
      translations: mergeTranslationsWithDefaults(
        Array.from(translationsMap.values()).map(stripTranslationDoc)
      ),
    },
  };
}

function buildSettingsPayload(settings: SiteSettings, uid: string) {
  return {
    status: 'published',
    brandName: clampStr(settings.brandName, 160, 'ALMONDPROGRESS WEBSITE'),
    fanbaseIdentity: clampBilingual(settings.fanbaseIdentity, 300),
    tagline: clampBilingual(settings.tagline, 500),
    heroWelcome: clampBilingual(settings.heroWelcome, 2000),
    heroImage: clampUrl(settings.heroImage),
    ponPonCornerMessage: clampBilingual(settings.ponPonCornerMessage, 1000),
    contactEmail: clampStr(settings.contactEmail, 254),
    disclaimer: clampBilingual(settings.disclaimer, 2000),
    copyrightText: clampStr(settings.copyrightText, 300),
    socialLinks: (settings.socialLinks || []).slice(0, 20),
    updatedBy: uid,
  };
}

function buildProfilePayload(item: Profile, uid: string) {
  const id = sanitizeId(item.id, 'prof');
  return {
    id,
    slug: sanitizeId(item.slug || id, 'member').slice(0, 80),
    roleType: item.roleType === 'mascot' ? 'mascot' : 'member',
    fullName: clampBilingual(item.fullName, 200),
    nickname: clampBilingual(item.nickname, 120),
    tagline: clampBilingual(item.tagline, 400),
    bio: clampBilingual(item.bio, 5000),
    photoUrl: clampUrl(item.photoUrl),
    birthDate: clampStr(item.birthDate, 40),
    affiliation: clampBilingual(item.affiliation, 300),
    debutYear: clampStr(item.debutYear, 20),
    interests: {
      en: clampStrList(item.interests?.en, 30, 120),
      th: clampStrList(item.interests?.th, 30, 120),
    },
    facts: {
      en: clampStrList(item.facts?.en, 30, 400),
      th: clampStrList(item.facts?.th, 30, 400),
    },
    socialLinks: (item.socialLinks || []).slice(0, 20),
    selectedWorks: (item.selectedWorks || []).slice(0, 50),
    orderIndex: Math.max(0, Math.min(1000, clampNumber(item.orderIndex, 0))),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildNewsPayload(item: NewsItem, uid: string) {
  const id = sanitizeId(item.id, 'news');
  return {
    id,
    title: clampBilingual(item.title, 300),
    summary: clampBilingual(item.summary, 1000),
    content: clampBilingual(item.content, 10000),
    category: clampBilingual(item.category, 120),
    coverImage: clampUrl(item.coverImage),
    publishedAt: clampStr(item.publishedAt, 40),
    sourceUrl: clampUrl(item.sourceUrl),
    sourceLabel: clampBilingual(item.sourceLabel, 200),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildSchedulePayload(item: ScheduleItem, uid: string) {
  const id = sanitizeId(item.id, 'sch');
  return {
    id,
    title: clampBilingual(item.title, 300),
    description: clampBilingual(item.description, 5000),
    eventDate: clampStr(item.eventDate, 40),
    startTime: clampStr(item.startTime, 20),
    endTime: clampStr(item.endTime, 20),
    venue: clampBilingual(item.venue, 300),
    category: normalizeScheduleCategory(item.category),
    confirmation: item.confirmation === 'tentative' ? 'tentative' : 'confirmed',
    isFeaturedCountdown: Boolean(item.isFeaturedCountdown),
    photos: (item.photos || []).slice(0, 10).map((p) => clampUrl(p)).filter(Boolean),
    sourceUrl: clampUrl(item.sourceUrl),
    hashtags: clampStrList(item.hashtags, 30, 120),
    keywords: {
      en: clampStrList(item.keywords?.en, 30, 160),
      th: clampStrList(item.keywords?.th, 30, 160),
    },
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildHashtagPayload(item: HashtagRecord, uid: string) {
  const id = sanitizeId(item.id, 'ht');
  return {
    id,
    scheduleId: clampStr(item.scheduleId, 128),
    tag: clampStr(item.tag, 160, '#ALMONDPROGRESS'),
    keywordEn: clampStr(item.keywordEn, 200),
    keywordTh: clampStr(item.keywordTh, 200),
    eventDate: clampStr(item.eventDate, 40),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildAchievementPayload(item: Achievement, uid: string) {
  const id = sanitizeId(item.id, 'ach');
  return {
    id,
    title: clampBilingual(item.title, 300),
    description: clampBilingual(item.description, 5000),
    category: normalizeAchievementCategory(item.category),
    year: clampStr(item.year, 20),
    dateLabel: clampStr(item.dateLabel, 80),
    coverImage: clampUrl(item.coverImage),
    galleryImages: (item.galleryImages || []).slice(0, 20).map((u) => clampUrl(u)).filter(Boolean),
    referenceUrl: clampUrl(item.referenceUrl),
    referenceLabel: clampBilingual(item.referenceLabel, 200),
    featured: Boolean(item.featured),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildSongPayload(item: SongItem, uid: string) {
  const id = sanitizeId(item.id, 'song');
  return {
    id,
    title: clampBilingual(item.title, 300),
    artist: clampBilingual(item.artist, 200),
    projectLabel: clampBilingual(item.projectLabel, 300),
    releaseYear: clampStr(item.releaseYear, 20),
    coverImage: clampUrl(item.coverImage),
    youtubeUrl: clampUrl(item.youtubeUrl),
    spotifyUrl: clampUrl(item.spotifyUrl),
    appleMusicUrl: clampUrl(item.appleMusicUrl),
    note: clampBilingual(item.note, 2000),
    featuredOnHome: Boolean(item.featuredOnHome),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildEventPayload(item: FanMeetingEvent, uid: string) {
  const id = sanitizeId(item.id, 'evt');
  return {
    id,
    venueId: clampStr(item.venueId, 128),
    title: clampBilingual(item.title, 300),
    subtitle: clampBilingual(item.subtitle, 500),
    posterImage: clampUrl(item.posterImage),
    eventDate: clampStr(item.eventDate, 40),
    startTime: clampStr(item.startTime, 20),
    endTime: clampStr(item.endTime, 20),
    description: clampBilingual(item.description, 5000),
    ticketInfo: clampBilingual(item.ticketInfo, 3000),
    livestreamInfo: clampBilingual(item.livestreamInfo, 3000),
    announcements: (item.announcements || []).slice(0, 30),
    sourceUrl: clampUrl(item.sourceUrl),
    sourceLabel: clampBilingual(item.sourceLabel, 200),
    isFeatured: Boolean(item.isFeatured),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildVenuePayload(item: Venue, uid: string) {
  const id = sanitizeId(item.id, 'venue');
  return {
    id,
    status: 'published' as PublishStatus,
    name: clampBilingual(item.name, 300),
    address: clampBilingual(item.address, 600),
    cityCountry: clampBilingual(item.cityCountry, 200),
    photos: (item.photos || []).slice(0, 10).map((u) => clampUrl(u)).filter(Boolean),
    googleMapsUrl: clampUrl(item.googleMapsUrl),
    transportation: clampBilingual(item.transportation, 3000),
    seatingDisclaimer: clampBilingual(item.seatingDisclaimer, 3000),
    updatedBy: uid,
  };
}

function buildSeatingPayload(item: SeatingSection, uid: string) {
  const id = sanitizeId(item.id, 'seat');
  const tier =
    item.tier === 'Front Tier' || item.tier === 'Center Tier' || item.tier === 'Upper Tier'
      ? item.tier
      : 'Center Tier';
  return {
    id,
    venueId: clampStr(item.venueId, 128),
    status: 'published' as PublishStatus,
    code: clampStr(item.code, 40, 'A1'),
    name: clampBilingual(item.name, 200),
    tier,
    colorHex: clampStr(item.colorHex, 20, '#A4D4FF'),
    description: clampBilingual(item.description, 1000),
    notes: clampBilingual(item.notes, 1000),
    isReferenceDemo: Boolean(item.isReferenceDemo),
    posX: clampNumber(item.posX),
    posY: clampNumber(item.posY),
    posZ: clampNumber(item.posZ),
    width: clampNumber(item.width, 4),
    depth: clampNumber(item.depth, 3),
    height: clampNumber(item.height, 1),
    rotY: clampNumber(item.rotY),
    updatedBy: uid,
  };
}

function buildGalleryPayload(item: GalleryItem, uid: string) {
  const id = sanitizeId(item.id, 'gal');
  return {
    id,
    title: clampBilingual(item.title, 300),
    caption: clampBilingual(item.caption, 1000),
    imageUrl: clampUrl(item.imageUrl),
    category: clampStr(item.category, 80),
    takenAt: clampStr(item.takenAt, 40),
    status: clampStatus(item.status),
    updatedBy: uid,
  };
}

function buildTranslationPayload(item: TranslationEntry, uid: string) {
  const id = sanitizeId(item.id || `tr-${item.key.replace(/\./g, '-')}`, 'tr');
  return {
    id,
    status: 'published',
    key: clampStr(item.key, 120, id),
    en: clampStr(item.en, 4000),
    th: clampStr(item.th, 4000),
    group: clampStr(item.group, 80, 'General'),
    updatedBy: uid,
  };
}

function canonicalDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!canonicalDeepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const objA = a as Record<string, unknown>;
    const objB = b as Record<string, unknown>;
    const keysA = Object.keys(objA).filter((k) => objA[k] !== undefined);
    const keysB = Object.keys(objB).filter((k) => objB[k] !== undefined);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(objB, k)) return false;
      if (!canonicalDeepEqual(objA[k], objB[k])) return false;
    }
    return true;
  }
  return false;
}

function payloadsEqual(existingDoc: DocumentData, nextPayload: Record<string, unknown>): boolean {
  const cleanedExisting: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(existingDoc)) {
    if (k === 'createdAt' || k === 'updatedAt' || k === 'updatedBy') continue;
    cleanedExisting[k] = v;
  }
  const cleanedNext: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(nextPayload)) {
    if (k === 'createdAt' || k === 'updatedAt' || k === 'updatedBy') continue;
    cleanedNext[k] = v;
  }
  return canonicalDeepEqual(cleanedExisting, cleanedNext);
}

const collectionLocks = new Map<string, Promise<unknown>>();

function withCollectionLock<T>(colName: string, task: () => Promise<T>): Promise<T> {
  const previous = collectionLocks.get(colName) ?? Promise.resolve();
  const next = previous.then(task, task);
  collectionLocks.set(
    colName,
    next.catch(() => undefined)
  );
  return next;
}

async function syncCollectionDocs(
  colName: string,
  items: Array<{ id: string } & Record<string, unknown>>
): Promise<void> {
  await withCollectionLock(colName, async () => {
    const existingMap = await listAllAdminDocs(colName, 300);
    const nextIds = new Set<string>();
    const ops: Array<
      | { kind: 'set'; id: string; data: Record<string, unknown> }
      | { kind: 'update'; id: string; data: Record<string, unknown> }
      | { kind: 'delete'; id: string }
    > = [];

    for (const item of items) {
      const id = item.id;
      if (nextIds.has(id)) continue;
      nextIds.add(id);
      const prev = existingMap.get(id);
      if (prev) {
        if (!payloadsEqual(prev, item)) {
          const updatePayload: Record<string, unknown> = { ...item, updatedAt: serverTimestamp() };
          delete updatePayload.id;
          ops.push({ kind: 'update', id, data: updatePayload });
        }
      } else {
        ops.push({
          kind: 'set',
          id,
          data: {
            ...item,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }
    }

    for (const existingId of existingMap.keys()) {
      if (!nextIds.has(existingId)) {
        ops.push({ kind: 'delete', id: existingId });
      }
    }

    if (ops.length === 0) return;

    const BATCH_LIMIT = 400;
    try {
      for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
        const chunk = ops.slice(i, i + BATCH_LIMIT);
        const batch = writeBatch(db);
        for (const op of chunk) {
          const ref = doc(db, colName, op.id);
          if (op.kind === 'set') {
            batch.set(ref, op.data);
          } else if (op.kind === 'update') {
            batch.update(ref, op.data);
          } else {
            batch.delete(ref);
          }
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colName);
    }
  });
}

export async function saveFirebaseCollection<K extends keyof CmsDatabase>(
  key: K,
  value: CmsDatabase[K]
): Promise<CmsDatabase> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin authentication required.');
  }

  if (key === 'settings') {
    const ref = doc(db, 'cms_settings', 'default');
    const payload = buildSettingsPayload(value as SiteSettings, uid);
    try {
      const prev = await getDoc(ref);
      const batch = writeBatch(db);
      if (prev.exists()) {
        batch.update(ref, { ...payload, updatedAt: serverTimestamp() });
      } else {
        batch.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'cms_settings/default');
    }
  } else if (key === 'profiles') {
    await syncCollectionDocs(
      'cms_profiles',
      (value as Profile[]).map((i) => buildProfilePayload(i, uid))
    );
  } else if (key === 'news') {
    await syncCollectionDocs(
      'cms_news',
      (value as NewsItem[]).map((i) => buildNewsPayload(i, uid))
    );
  } else if (key === 'schedules') {
    await syncCollectionDocs(
      'cms_schedules',
      (value as ScheduleItem[]).map((i) => buildSchedulePayload(i, uid))
    );
  } else if (key === 'hashtags') {
    await syncCollectionDocs(
      'cms_hashtags',
      (value as HashtagRecord[]).map((i) => buildHashtagPayload(i, uid))
    );
  } else if (key === 'achievements') {
    await syncCollectionDocs(
      'cms_achievements',
      (value as Achievement[]).map((i) => buildAchievementPayload(i, uid))
    );
  } else if (key === 'songs') {
    await syncCollectionDocs(
      'cms_songs',
      (value as SongItem[]).map((i) => buildSongPayload(i, uid))
    );
  } else if (key === 'events') {
    await syncCollectionDocs(
      'cms_events',
      (value as FanMeetingEvent[]).map((i) => buildEventPayload(i, uid))
    );
  } else if (key === 'venues') {
    await syncCollectionDocs(
      'cms_venues',
      (value as Venue[]).map((i) => buildVenuePayload(i, uid))
    );
  } else if (key === 'seatingSections') {
    await syncCollectionDocs(
      'cms_seating_sections',
      (value as SeatingSection[]).map((i) => buildSeatingPayload(i, uid))
    );
  } else if (key === 'galleries') {
    await syncCollectionDocs(
      'cms_galleries',
      (value as GalleryItem[]).map((i) => buildGalleryPayload(i, uid))
    );
  } else if (key === 'translations') {
    const customOnly = extractCustomTranslations(value as TranslationEntry[]);
    await syncCollectionDocs(
      'cms_translations',
      customOnly.map((i) => buildTranslationPayload(i, uid))
    );
  }

  const refreshed = await fetchAdminFirebaseCms();
  return refreshed.data;
}

export async function saveAllCmsToFirebase(cms: CmsDatabase): Promise<CmsDatabase> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin authentication required.');
  }

  await saveFirebaseCollection('settings', cms.settings);
  await Promise.all([
    syncCollectionDocs('cms_profiles', cms.profiles.map((i) => buildProfilePayload(i, uid))),
    syncCollectionDocs('cms_news', cms.news.map((i) => buildNewsPayload(i, uid))),
    syncCollectionDocs('cms_schedules', cms.schedules.map((i) => buildSchedulePayload(i, uid))),
    syncCollectionDocs('cms_hashtags', cms.hashtags.map((i) => buildHashtagPayload(i, uid))),
    syncCollectionDocs('cms_achievements', cms.achievements.map((i) => buildAchievementPayload(i, uid))),
    syncCollectionDocs('cms_songs', (cms.songs || []).map((i) => buildSongPayload(i, uid))),
    syncCollectionDocs('cms_events', cms.events.map((i) => buildEventPayload(i, uid))),
    syncCollectionDocs('cms_venues', cms.venues.map((i) => buildVenuePayload(i, uid))),
    syncCollectionDocs(
      'cms_seating_sections',
      cms.seatingSections.map((i) => buildSeatingPayload(i, uid))
    ),
    syncCollectionDocs('cms_galleries', cms.galleries.map((i) => buildGalleryPayload(i, uid))),
    syncCollectionDocs(
      'cms_translations',
      extractCustomTranslations(cms.translations).map((i) => buildTranslationPayload(i, uid))
    ),
  ]);

  const metaRef = doc(db, 'cms_meta', 'seed_state');
  try {
    const prevMeta = await getDoc(metaRef);
    const batch = writeBatch(db);
    if (prevMeta.exists()) {
      batch.update(metaRef, {
        seeded: true,
        version: 1,
        seededBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(metaRef, {
        seeded: true,
        version: 1,
        seededBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms_meta/seed_state');
  }

  const refreshed = await fetchAdminFirebaseCms();
  return refreshed.data;
}
