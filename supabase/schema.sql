-- Supabase PostgreSQL Schema & Row Level Security for almond progress Official Fanbase
-- Run in your Supabase SQL Editor when connecting a hosted Supabase project.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE auth_user_id = auth.uid()
  );
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  role_type TEXT NOT NULL CHECK (role_type IN ('member', 'mascot')),
  full_name_en TEXT NOT NULL,
  full_name_th TEXT NOT NULL,
  nickname_en TEXT NOT NULL,
  nickname_th TEXT NOT NULL,
  tagline_en TEXT NOT NULL DEFAULT '',
  tagline_th TEXT NOT NULL DEFAULT '',
  bio_en TEXT NOT NULL DEFAULT '',
  bio_th TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  birth_date DATE,
  affiliation_en TEXT NOT NULL DEFAULT '',
  affiliation_th TEXT NOT NULL DEFAULT '',
  debut_year TEXT NOT NULL DEFAULT '',
  interests_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  interests_th JSONB NOT NULL DEFAULT '[]'::jsonb,
  facts_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  facts_th JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  selected_works JSONB NOT NULL DEFAULT '[]'::jsonb,
  order_index INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.news (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_th TEXT NOT NULL,
  summary_en TEXT NOT NULL DEFAULT '',
  summary_th TEXT NOT NULL DEFAULT '',
  content_en TEXT NOT NULL DEFAULT '',
  content_th TEXT NOT NULL DEFAULT '',
  category_en TEXT NOT NULL DEFAULT '',
  category_th TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  published_at DATE NOT NULL DEFAULT CURRENT_DATE,
  source_url TEXT NOT NULL DEFAULT '',
  source_label_en TEXT NOT NULL DEFAULT '',
  source_label_th TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.schedules (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_th TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_th TEXT NOT NULL DEFAULT '',
  event_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  venue_en TEXT NOT NULL DEFAULT '',
  venue_th TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  confirmation TEXT NOT NULL DEFAULT 'confirmed' CHECK (confirmation IN ('confirmed', 'tentative')),
  is_featured_countdown BOOLEAN NOT NULL DEFAULT FALSE,
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_url TEXT NOT NULL DEFAULT '',
  hashtags JSONB NOT NULL DEFAULT '[]'::jsonb,
  keywords_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  keywords_th JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.hashtags (
  id TEXT PRIMARY KEY,
  schedule_id TEXT REFERENCES public.schedules(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  keyword_en TEXT NOT NULL DEFAULT '',
  keyword_th TEXT NOT NULL DEFAULT '',
  event_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft'))
);

CREATE TABLE IF NOT EXISTS public.achievements (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_th TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_th TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  year TEXT NOT NULL,
  date_label TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  reference_url TEXT NOT NULL DEFAULT '',
  reference_label_en TEXT NOT NULL DEFAULT '',
  reference_label_th TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.venues (
  id TEXT PRIMARY KEY,
  name_en TEXT NOT NULL,
  name_th TEXT NOT NULL,
  address_en TEXT NOT NULL DEFAULT '',
  address_th TEXT NOT NULL DEFAULT '',
  city_country_en TEXT NOT NULL DEFAULT '',
  city_country_th TEXT NOT NULL DEFAULT '',
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  google_maps_url TEXT NOT NULL DEFAULT '',
  transportation_en TEXT NOT NULL DEFAULT '',
  transportation_th TEXT NOT NULL DEFAULT '',
  seating_disclaimer_en TEXT NOT NULL DEFAULT '',
  seating_disclaimer_th TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.seating_sections (
  id TEXT PRIMARY KEY,
  venue_id TEXT NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_th TEXT NOT NULL,
  tier TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_th TEXT NOT NULL DEFAULT '',
  notes_en TEXT NOT NULL DEFAULT '',
  notes_th TEXT NOT NULL DEFAULT '',
  is_reference_demo BOOLEAN NOT NULL DEFAULT TRUE,
  pos_x DOUBLE PRECISION NOT NULL DEFAULT 0,
  pos_y DOUBLE PRECISION NOT NULL DEFAULT 0,
  pos_z DOUBLE PRECISION NOT NULL DEFAULT 0,
  width DOUBLE PRECISION NOT NULL DEFAULT 4,
  depth DOUBLE PRECISION NOT NULL DEFAULT 3,
  height DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  rot_y DOUBLE PRECISION NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY,
  venue_id TEXT REFERENCES public.venues(id) ON DELETE SET NULL,
  title_en TEXT NOT NULL,
  title_th TEXT NOT NULL,
  subtitle_en TEXT NOT NULL DEFAULT '',
  subtitle_th TEXT NOT NULL DEFAULT '',
  poster_image TEXT NOT NULL DEFAULT '',
  event_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  description_en TEXT NOT NULL DEFAULT '',
  description_th TEXT NOT NULL DEFAULT '',
  ticket_info_en TEXT NOT NULL DEFAULT '',
  ticket_info_th TEXT NOT NULL DEFAULT '',
  livestream_info_en TEXT NOT NULL DEFAULT '',
  livestream_info_th TEXT NOT NULL DEFAULT '',
  announcements JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_url TEXT NOT NULL DEFAULT '',
  source_label_en TEXT NOT NULL DEFAULT '',
  source_label_th TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft'))
);

CREATE TABLE IF NOT EXISTS public.galleries (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_th TEXT NOT NULL,
  caption_en TEXT NOT NULL DEFAULT '',
  caption_th TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  taken_at DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft'))
);

CREATE TABLE IF NOT EXISTS public.translations (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  en TEXT NOT NULL,
  th TEXT NOT NULL,
  "group" TEXT NOT NULL DEFAULT 'General'
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  payload JSONB NOT NULL
);

-- Enable Row Level Security across all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seating_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public read policies (published content only)
CREATE POLICY "Public read published profiles" ON public.profiles FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published news" ON public.news FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published schedules" ON public.schedules FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published hashtags" ON public.hashtags FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published achievements" ON public.achievements FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read venues" ON public.venues FOR SELECT USING (TRUE);
CREATE POLICY "Public read seating_sections" ON public.seating_sections FOR SELECT USING (TRUE);
CREATE POLICY "Public read published events" ON public.events FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read published galleries" ON public.galleries FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Public read translations" ON public.translations FOR SELECT USING (TRUE);
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (TRUE);

-- Admin write policies
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage news" ON public.news FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage schedules" ON public.schedules FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage hashtags" ON public.hashtags FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage achievements" ON public.achievements FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage venues" ON public.venues FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage seating_sections" ON public.seating_sections FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage events" ON public.events FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage galleries" ON public.galleries FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage translations" ON public.translations FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage site_settings" ON public.site_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin self read" ON public.admin_users FOR SELECT USING (auth.uid() = auth_user_id);
