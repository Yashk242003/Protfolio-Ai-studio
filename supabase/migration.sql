-- Portfolio CMS PostgreSQL Migration & Row Level Security Reference
-- Compatible with PostgreSQL 15+ and Supabase (uses the same schema as src/db/schema.ts)

-- 1. Admin Role Table
CREATE TABLE IF NOT EXISTS public.admin_users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  short_intro TEXT NOT NULL,
  about_intro TEXT NOT NULL,
  design_philosophy TEXT NOT NULL,
  location TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  whatsapp_number TEXT NOT NULL,
  availability_text TEXT NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  years_experience TEXT NOT NULL DEFAULT '8+',
  projects_delivered TEXT NOT NULL DEFAULT '64+',
  awards_won TEXT NOT NULL DEFAULT '14',
  profile_image_url TEXT NOT NULL,
  resume_pdf_url TEXT NOT NULL DEFAULT '',
  resume_file_name TEXT NOT NULL DEFAULT 'Resume.pdf',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Site Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id SERIAL PRIMARY KEY,
  brand_name TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  favicon_url TEXT NOT NULL DEFAULT '',
  accent_color TEXT NOT NULL DEFAULT '#D5FF3F',
  hero_heading TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  hero_description TEXT NOT NULL,
  primary_cta_label TEXT NOT NULL DEFAULT 'Explore My Work',
  primary_cta_link TEXT NOT NULL DEFAULT '#featured-work',
  secondary_cta_label TEXT NOT NULL DEFAULT 'Let''s Talk',
  secondary_cta_link TEXT NOT NULL DEFAULT '/contact',
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  og_image_url TEXT NOT NULL DEFAULT '',
  footer_note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Categories
CREATE TABLE IF NOT EXISTS public.categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS categories_sort_idx ON public.categories (sort_order);

-- 5. Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id INTEGER REFERENCES public.categories(id) ON DELETE SET NULL,
  short_description TEXT NOT NULL,
  overview TEXT NOT NULL,
  challenge TEXT NOT NULL,
  solution TEXT NOT NULL,
  design_process TEXT NOT NULL,
  client_name TEXT NOT NULL DEFAULT '',
  deliverables TEXT NOT NULL DEFAULT '',
  tools TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL,
  cover_image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS projects_category_idx ON public.projects (category_id);
CREATE INDEX IF NOT EXISTS projects_published_sort_idx ON public.projects (is_published, sort_order);

-- 6. Project Gallery Images
CREATE TABLE IF NOT EXISTS public.project_images (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS project_images_project_idx ON public.project_images (project_id, sort_order);

-- 7. Skills & Software Tools
CREATE TABLE IF NOT EXISTS public.skills (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  skill_group TEXT NOT NULL DEFAULT 'core' CHECK (skill_group IN ('core', 'tool')),
  proficiency INTEGER NOT NULL DEFAULT 90 CHECK (proficiency BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS skills_group_sort_idx ON public.skills (skill_group, sort_order);

-- 8. Services
CREATE TABLE IF NOT EXISTS public.services (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  deliverables TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS services_sort_idx ON public.services (sort_order);

-- 9. Experience
CREATE TABLE IF NOT EXISTS public.experience (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS experience_sort_idx ON public.experience (sort_order);

-- 10. Education
CREATE TABLE IF NOT EXISTS public.education (
  id SERIAL PRIMARY KEY,
  degree TEXT NOT NULL,
  institution TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS education_sort_idx ON public.education (sort_order);

-- 11. Contact Messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON public.contact_messages (created_at DESC);

-- 12. Social Links
CREATE TABLE IF NOT EXISTS public.social_links (
  id SERIAL PRIMARY KEY,
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS social_links_sort_idx ON public.social_links (sort_order);

-- 13. Media Assets (PostgreSQL-backed Storage Library)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  bucket TEXT NOT NULL DEFAULT 'portfolio-images'
    CHECK (bucket IN ('portfolio-images', 'project-gallery', 'profile-assets', 'documents')),
  data_base64 TEXT NOT NULL,
  uploaded_by_uid TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- OPTIONAL SUPABASE ROW LEVEL SECURITY (RLS) & STORAGE BUCKETS REFERENCE
-- =============================================================================
-- Helper function checking admin role in public.admin_users:
-- CREATE OR REPLACE FUNCTION public.is_portfolio_admin()
-- RETURNS BOOLEAN LANGUAGE SQL SECURITY DEFINER AS $$
--   SELECT EXISTS (
--     SELECT 1 FROM public.admin_users
--     WHERE uid = auth.uid()::text AND is_admin = TRUE
--   );
-- $$;
--
-- Enable RLS on all tables:
-- ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
--
-- Public read published projects only; admins manage all rows:
-- CREATE POLICY "Public read published projects" ON public.projects
--   FOR SELECT USING (is_published = TRUE OR public.is_portfolio_admin());
-- CREATE POLICY "Admin write projects" ON public.projects
--   FOR ALL USING (public.is_portfolio_admin()) WITH CHECK (public.is_portfolio_admin());
--
-- Public insert contact messages; admin-only read/update/delete:
-- CREATE POLICY "Public submit contact message" ON public.contact_messages
--   FOR INSERT WITH CHECK (TRUE);
-- CREATE POLICY "Admin manage contact messages" ON public.contact_messages
--   FOR ALL USING (public.is_portfolio_admin()) WITH CHECK (public.is_portfolio_admin());
--
-- Supabase Storage buckets:
-- INSERT INTO storage.buckets (id, name, public) VALUES
--   ('portfolio-images', 'portfolio-images', true),
--   ('project-gallery', 'project-gallery', true),
--   ('profile-assets', 'profile-assets', true),
--   ('documents', 'documents', true)
-- ON CONFLICT (id) DO NOTHING;
