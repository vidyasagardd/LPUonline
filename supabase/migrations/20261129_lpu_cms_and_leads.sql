-- =============================================================================
-- LPU Online — Non-Destructive Supabase Migration & RLS Security Policies
-- Safe to execute multiple times in Supabase SQL Editor.
-- Preserves all existing data in public.leads, public.blog_posts,
-- public.websites, and public.blog_admins.
-- =============================================================================

-- 1. Ensure LPU website entry exists in public.websites
INSERT INTO public.websites (website_id, website_name, is_active)
VALUES ('lpu', 'Lovely Professional University (LPU) Online', true)
ON CONFLICT (website_id) DO NOTHING;

-- 2. Non-destructive extensions to public.leads for multi-university & blog source tracking
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS website_source TEXT DEFAULT 'lpu',
  ADD COLUMN IF NOT EXISTS student_name TEXT,
  ADD COLUMN IF NOT EXISTS mobile TEXT,
  ADD COLUMN IF NOT EXISTS university_name TEXT DEFAULT 'Lovely Professional University (LPU)',
  ADD COLUMN IF NOT EXISTS university_slug TEXT DEFAULT 'lpu',
  ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS source_page TEXT,
  ADD COLUMN IF NOT EXISTS source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_title TEXT,
  ADD COLUMN IF NOT EXISTS source_blog_slug TEXT,
  ADD COLUMN IF NOT EXISTS form_name TEXT,
  ADD COLUMN IF NOT EXISTS lead_status TEXT DEFAULT 'new';

-- 3. Non-destructive extensions to public.blog_posts for full CMS, SEO, CTA & scheduling
ALTER TABLE public.blog_posts
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General',
  ADD COLUMN IF NOT EXISTS category_slug TEXT DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS author_name TEXT DEFAULT 'LPU Editorial Desk',
  ADD COLUMN IF NOT EXISTS image_alt TEXT,
  ADD COLUMN IF NOT EXISTS image_title TEXT,
  ADD COLUMN IF NOT EXISTS primary_keyword TEXT,
  ADD COLUMN IF NOT EXISTS robots TEXT DEFAULT 'index, follow',
  ADD COLUMN IF NOT EXISTS og_title TEXT,
  ADD COLUMN IF NOT EXISTS og_description TEXT,
  ADD COLUMN IF NOT EXISTS og_image TEXT,
  ADD COLUMN IF NOT EXISTS faqs JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS toc JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_enabled BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS cta_text TEXT DEFAULT 'Apply Now for LPU Online Admission',
  ADD COLUMN IF NOT EXISTS cta_course TEXT,
  ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ;

-- 4. Enable Row Level Security on leads & blog tables (do NOT disable RLS)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY;

-- 5. Secure Policies for public.leads:
--    - Public can INSERT validated lead records only
--    - Public CANNOT SELECT, UPDATE, or DELETE leads
--    - Authenticated Master Admin / blog_admins can SELECT and UPDATE leads
DROP POLICY IF EXISTS "Allow public validated lead inserts" ON public.leads;
CREATE POLICY "Allow public validated lead inserts"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(coalesce(name, ''))) >= 2
    AND length(trim(coalesce(email, ''))) >= 5
    AND length(trim(coalesce(phone, ''))) >= 10
  );

DROP POLICY IF EXISTS "Allow authorized admins to view leads" ON public.leads;
CREATE POLICY "Allow authorized admins to view leads"
  ON public.leads
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = 'lpu')
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

DROP POLICY IF EXISTS "Allow authorized admins to update leads" ON public.leads;
CREATE POLICY "Allow authorized admins to update leads"
  ON public.leads
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = 'lpu')
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

-- 6. Strict Website-Isolated Policies for public.blog_posts:
--    - Public can ONLY read published posts (drafts / pending_review / future scheduled hidden)
--    - Authenticated Master Admin or matching website admin can manage posts for that website_id
DROP POLICY IF EXISTS "Public can read published blogs" ON public.blog_posts;
CREATE POLICY "Public can read published blogs"
  ON public.blog_posts
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    AND (published_at IS NULL OR published_at <= now())
  );

DROP POLICY IF EXISTS "Admins can read own website blogs and drafts" ON public.blog_posts;
CREATE POLICY "Admins can read own website blogs and drafts"
  ON public.blog_posts
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = blog_posts.website_id)
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

DROP POLICY IF EXISTS "Admins can insert blogs for authorized website" ON public.blog_posts;
CREATE POLICY "Admins can insert blogs for authorized website"
  ON public.blog_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = blog_posts.website_id)
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

DROP POLICY IF EXISTS "Admins can update blogs for authorized website" ON public.blog_posts;
CREATE POLICY "Admins can update blogs for authorized website"
  ON public.blog_posts
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = blog_posts.website_id)
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = blog_posts.website_id)
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

DROP POLICY IF EXISTS "Admins can delete blogs for authorized website" ON public.blog_posts;
CREATE POLICY "Admins can delete blogs for authorized website"
  ON public.blog_posts
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.blog_admins ba
      WHERE ba.user_id = auth.uid()
        AND (ba.role = 'master_admin' OR ba.website_id = blog_posts.website_id)
    )
    OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
  );

-- 7. Policies for public.blog_admins & public.websites
DROP POLICY IF EXISTS "Users can view their own admin role" ON public.blog_admins;
CREATE POLICY "Users can view their own admin role"
  ON public.blog_admins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Public can read active websites" ON public.websites;
CREATE POLICY "Public can read active websites"
  ON public.websites
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- 8. Create Supabase Storage bucket for featured & media library images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-media',
  'blog-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read blog media" ON storage.objects;
CREATE POLICY "Public read blog media"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'blog-media');

DROP POLICY IF EXISTS "Admin upload blog media" ON storage.objects;
CREATE POLICY "Admin upload blog media"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'blog-media'
    AND (
      EXISTS (
        SELECT 1 FROM public.blog_admins ba
        WHERE ba.user_id = auth.uid()
          AND (ba.role = 'master_admin' OR ba.website_id = 'lpu')
      )
      OR lower(coalesce(auth.jwt() ->> 'email', '')) = 'vidyasagarchaurasiya38@gmail.com'
    )
  );
