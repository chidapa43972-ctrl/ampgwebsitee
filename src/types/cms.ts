export type Language = 'en' | 'th';

export type PublishStatus = 'published' | 'draft';

export type ScheduleCategory =
  | 'Fan Meeting'
  | 'Live Event'
  | 'TV & Variety'
  | 'Brand Appearance'
  | 'Release'
  | 'Livestream';

export type ScheduleConfirmation = 'confirmed' | 'tentative';

export type AchievementCategory =
  | 'Series'
  | 'Movies'
  | 'Music'
  | 'Television Shows'
  | 'Performances'
  | 'Awards'
  | 'Special Projects';

export interface BilingualText {
  en: string;
  th: string;
}

export interface SocialLink {
  platform: 'Instagram' | 'X' | 'TikTok' | 'YouTube' | 'Official';
  handle: string;
  url: string;
}

export interface SelectedWork {
  year: string;
  title: BilingualText;
  role: BilingualText;
  type: AchievementCategory;
}

export interface Profile {
  id: string;
  slug: 'almond' | 'progress' | 'ponpon' | string;
  roleType: 'member' | 'mascot';
  fullName: BilingualText;
  nickname: BilingualText;
  tagline: BilingualText;
  bio: BilingualText;
  photoUrl: string;
  birthDate: string;
  affiliation: BilingualText;
  debutYear: string;
  interests: { en: string[]; th: string[] };
  facts: { en: string[]; th: string[] };
  socialLinks: SocialLink[];
  selectedWorks: SelectedWork[];
  orderIndex: number;
  status: PublishStatus;
}

export interface NewsItem {
  id: string;
  title: BilingualText;
  summary: BilingualText;
  content: BilingualText;
  category: BilingualText;
  coverImage: string;
  publishedAt: string;
  sourceUrl: string;
  sourceLabel: BilingualText;
  status: PublishStatus;
}

export interface ScheduleItem {
  id: string;
  title: BilingualText;
  description: BilingualText;
  eventDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  venue: BilingualText;
  category: ScheduleCategory;
  confirmation: ScheduleConfirmation;
  isFeaturedCountdown: boolean;
  photos: string[];
  sourceUrl: string;
  hashtags: string[];
  keywords: { en: string[]; th: string[] };
  status: PublishStatus;
}

export interface HashtagRecord {
  id: string;
  scheduleId: string;
  tag: string;
  keywordEn: string;
  keywordTh: string;
  eventDate: string;
  status: PublishStatus;
}

export interface Achievement {
  id: string;
  title: BilingualText;
  description: BilingualText;
  category: AchievementCategory;
  year: string;
  dateLabel: string;
  coverImage: string;
  galleryImages: string[];
  referenceUrl: string;
  referenceLabel: BilingualText;
  featured: boolean;
  status: PublishStatus;
}

export interface SeatingSection {
  id: string;
  venueId: string;
  code: string;
  name: BilingualText;
  tier: 'Front Tier' | 'Center Tier' | 'Upper Tier';
  colorHex: string;
  description: BilingualText;
  notes: BilingualText;
  isReferenceDemo: boolean;
  // Relative 3D coordinates (meters in demonstration hall)
  posX: number;
  posY: number;
  posZ: number;
  width: number;
  depth: number;
  height: number;
  rotY: number;
}

export interface Venue {
  id: string;
  name: BilingualText;
  address: BilingualText;
  cityCountry: BilingualText;
  photos: string[];
  googleMapsUrl: string;
  transportation: BilingualText;
  seatingDisclaimer: BilingualText;
}

export interface FanMeetingEvent {
  id: string;
  venueId: string;
  title: BilingualText;
  subtitle: BilingualText;
  posterImage: string;
  eventDate: string; // ISO date e.g. 2027-01-23
  startTime: string;
  endTime: string;
  description: BilingualText;
  ticketInfo: BilingualText;
  livestreamInfo: BilingualText;
  announcements: { date: string; text: BilingualText }[];
  sourceUrl: string;
  sourceLabel: BilingualText;
  isFeatured: boolean;
  status: PublishStatus;
}

export interface GalleryItem {
  id: string;
  title: BilingualText;
  caption: BilingualText;
  imageUrl: string;
  category: string;
  takenAt: string;
  status: PublishStatus;
}

export interface SongItem {
  id: string;
  title: BilingualText;
  artist: BilingualText;
  projectLabel: BilingualText;
  releaseYear: string;
  coverImage: string;
  youtubeUrl: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  note: BilingualText;
  featuredOnHome: boolean;
  status: PublishStatus;
}

export interface TranslationEntry {
  id: string;
  key: string;
  en: string;
  th: string;
  group: string;
}

export interface SiteSettings {
  brandName: string;
  fanbaseIdentity: BilingualText;
  tagline: BilingualText;
  heroWelcome: BilingualText;
  heroImage: string;
  ponPonCornerMessage: BilingualText;
  contactEmail: string;
  disclaimer: BilingualText;
  copyrightText: string;
  socialLinks: SocialLink[];
}

export interface CmsDatabase {
  profiles: Profile[];
  news: NewsItem[];
  schedules: ScheduleItem[];
  hashtags: HashtagRecord[];
  achievements: Achievement[];
  events: FanMeetingEvent[];
  venues: Venue[];
  seatingSections: SeatingSection[];
  galleries: GalleryItem[];
  songs: SongItem[];
  translations: TranslationEntry[];
  settings: SiteSettings;
}
