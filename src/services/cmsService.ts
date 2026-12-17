import { INITIAL_CMS_DATA } from '../constants/cmsSeed';
import { fetchPublicFirebaseCms } from './firebaseCmsService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CmsDatabase } from '../types/cms';

export type DataMode = 'firebase' | 'local-preview' | 'supabase';

export interface AuthStatusResponse {
  setupRequired: boolean;
  envManaged: boolean;
}

export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function fetchPublicCmsData(): Promise<{
  data: CmsDatabase;
  mode: DataMode;
  isSeeded?: boolean;
}> {
  try {
    const fb = await fetchPublicFirebaseCms();
    return {
      data: fb.data,
      mode: 'firebase',
      isSeeded: fb.isSeeded,
    };
  } catch (err) {
    console.warn('Firebase public load fallback:', err);
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const [settingsRes, profilesRes, newsRes, schedulesRes, achievementsRes, eventsRes, venuesRes, seatingRes, galleriesRes, translationsRes] =
        await Promise.all([
          supabase.from('site_settings').select('payload').eq('id', 'default').maybeSingle(),
          supabase.from('profiles').select('*').eq('status', 'published').order('order_index'),
          supabase.from('news').select('*').eq('status', 'published').order('published_at', { ascending: false }),
          supabase.from('schedules').select('*').eq('status', 'published').order('event_date'),
          supabase.from('achievements').select('*').eq('status', 'published').order('year', { ascending: false }),
          supabase.from('events').select('*').eq('status', 'published'),
          supabase.from('venues').select('*'),
          supabase.from('seating_sections').select('*'),
          supabase.from('galleries').select('*').eq('status', 'published'),
          supabase.from('translations').select('*'),
        ]);

      if (!profilesRes.error && profilesRes.data && profilesRes.data.length > 0) {
        return {
          mode: 'supabase',
          data: {
            ...INITIAL_CMS_DATA,
            settings: settingsRes.data?.payload ?? INITIAL_CMS_DATA.settings,
            profiles: profilesRes.data.map((r) => ({
              id: r.id,
              slug: r.slug,
              roleType: r.role_type,
              fullName: { en: r.full_name_en, th: r.full_name_th },
              nickname: { en: r.nickname_en, th: r.nickname_th },
              tagline: { en: r.tagline_en, th: r.tagline_th },
              bio: { en: r.bio_en, th: r.bio_th },
              photoUrl: r.photo_url,
              birthDate: r.birth_date || '',
              affiliation: { en: r.affiliation_en, th: r.affiliation_th },
              debutYear: r.debut_year,
              interests: { en: r.interests_en || [], th: r.interests_th || [] },
              facts: { en: r.facts_en || [], th: r.facts_th || [] },
              socialLinks: r.social_links || [],
              selectedWorks: r.selected_works || [],
              orderIndex: r.order_index,
              status: r.status,
            })),
            news: (newsRes.data || []).map((r) => ({
              id: r.id,
              title: { en: r.title_en, th: r.title_th },
              summary: { en: r.summary_en, th: r.summary_th },
              content: { en: r.content_en, th: r.content_th },
              category: { en: r.category_en, th: r.category_th },
              coverImage: r.cover_image,
              publishedAt: r.published_at,
              sourceUrl: r.source_url,
              sourceLabel: { en: r.source_label_en, th: r.source_label_th },
              status: r.status,
            })),
            schedules: (schedulesRes.data || []).map((r) => ({
              id: r.id,
              title: { en: r.title_en, th: r.title_th },
              description: { en: r.description_en, th: r.description_th },
              eventDate: r.event_date,
              startTime: r.start_time,
              endTime: r.end_time,
              venue: { en: r.venue_en, th: r.venue_th },
              category: r.category,
              confirmation: r.confirmation,
              isFeaturedCountdown: r.is_featured_countdown,
              photos: r.photos || [],
              sourceUrl: r.source_url,
              hashtags: r.hashtags || [],
              keywords: { en: r.keywords_en || [], th: r.keywords_th || [] },
              status: r.status,
            })),
            achievements: (achievementsRes.data || []).map((r) => ({
              id: r.id,
              title: { en: r.title_en, th: r.title_th },
              description: { en: r.description_en, th: r.description_th },
              category: r.category,
              year: r.year,
              dateLabel: r.date_label,
              coverImage: r.cover_image,
              galleryImages: r.gallery_images || [],
              referenceUrl: r.reference_url,
              referenceLabel: { en: r.reference_label_en, th: r.reference_label_th },
              featured: r.featured,
              status: r.status,
            })),
            events: (eventsRes.data || []).map((r) => ({
              id: r.id,
              venueId: r.venue_id,
              title: { en: r.title_en, th: r.title_th },
              subtitle: { en: r.subtitle_en, th: r.subtitle_th },
              posterImage: r.poster_image,
              eventDate: r.event_date,
              startTime: r.start_time,
              endTime: r.end_time,
              description: { en: r.description_en, th: r.description_th },
              ticketInfo: { en: r.ticket_info_en, th: r.ticket_info_th },
              livestreamInfo: { en: r.livestream_info_en, th: r.livestream_info_th },
              announcements: r.announcements || [],
              sourceUrl: r.source_url,
              sourceLabel: { en: r.source_label_en, th: r.source_label_th },
              isFeatured: r.is_featured,
              status: r.status,
            })),
            venues: (venuesRes.data || []).map((r) => ({
              id: r.id,
              name: { en: r.name_en, th: r.name_th },
              address: { en: r.address_en, th: r.address_th },
              cityCountry: { en: r.city_country_en, th: r.city_country_th },
              photos: r.photos || [],
              googleMapsUrl: r.google_maps_url,
              transportation: { en: r.transportation_en, th: r.transportation_th },
              seatingDisclaimer: { en: r.seating_disclaimer_en, th: r.seating_disclaimer_th },
            })),
            seatingSections: (seatingRes.data || []).map((r) => ({
              id: r.id,
              venueId: r.venue_id,
              code: r.code,
              name: { en: r.name_en, th: r.name_th },
              tier: r.tier,
              colorHex: r.color_hex,
              description: { en: r.description_en, th: r.description_th },
              notes: { en: r.notes_en, th: r.notes_th },
              isReferenceDemo: r.is_reference_demo,
              posX: r.pos_x,
              posY: r.pos_y,
              posZ: r.pos_z,
              width: r.width,
              depth: r.depth,
              height: r.height,
              rotY: r.rot_y,
            })),
            galleries: (galleriesRes.data || []).map((r) => ({
              id: r.id,
              title: { en: r.title_en, th: r.title_th },
              caption: { en: r.caption_en, th: r.caption_th },
              imageUrl: r.image_url,
              category: r.category,
              takenAt: r.taken_at,
              status: r.status,
            })),
            songs: INITIAL_CMS_DATA.songs,
            translations: translationsRes.data || INITIAL_CMS_DATA.translations,
          },
        };
      }
    } catch {
      // Fall back to local Express API below
    }
  }

  const response = await fetch('/api/public');
  if (!response.ok) {
    throw new Error('Failed to load public content');
  }
  const json = (await response.json()) as { data: CmsDatabase; mode: 'local-preview' };
  return json;
}

export async function getAdminAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/admin/auth-status');
  if (!res.ok) throw new Error('Unable to check admin status');
  return res.json();
}

export async function claimInitialAdminPassword(password: string): Promise<string> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Setup failed');
  return json.token;
}

export async function loginAdmin(password: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Login failed');
  return json.token;
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Password update failed');
}

export async function fetchAdminCmsData(token: string): Promise<CmsDatabase> {
  const res = await fetch('/api/admin/data', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized or failed to load admin data');
  const json = (await res.json()) as { data: CmsDatabase };
  return json.data;
}

export async function updateAdminCollection<K extends keyof CmsDatabase>(
  token: string,
  key: K,
  value: CmsDatabase[K]
): Promise<CmsDatabase> {
  const res = await fetch(`/api/admin/collection/${key}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ value }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Save failed');
  return json.data;
}

export async function resetSeedData(token: string): Promise<CmsDatabase> {
  const res = await fetch('/api/admin/reset-seed', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Reset failed');
  return json.data;
}

export async function uploadAdminImage(token: string, file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP files are allowed.');
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('File must be smaller than 3 MB.');
  }

  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      dataBase64,
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Upload failed');
  return json.url;
}
