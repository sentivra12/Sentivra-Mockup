-- =============================================================================
-- Migration: Complete testimonials schema for bilingual redesign
-- Idempotent — safe to run multiple times.
-- =============================================================================

-- Add all missing columns
DO $$
BEGIN
  -- Rename old testimonial_text_* to quote_* for semantic clarity
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'testimonial_en'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'quote_en'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN testimonial_en TO quote_en;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'testimonial_ar'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'quote_ar'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN testimonial_ar TO quote_ar;
  END IF;

  -- Add quote columns if neither testimonial_* nor quote_* exists
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'quote_en'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN quote_en TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'quote_ar'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN quote_ar TEXT;
  END IF;

  -- Rename client_name to author_name_en for consistency
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_name'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'author_name_en'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_name TO author_name_en;
  END IF;

  -- Rename client_name_ar to author_name_ar
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_name_ar'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'author_name_ar'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_name_ar TO author_name_ar;
  END IF;

  -- Add author_name columns if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'author_name_en'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN author_name_en TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'author_name_ar'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN author_name_ar TEXT;
  END IF;

  -- Rename client_role / client_position to role_en
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_role'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_en'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_role TO role_en;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_position'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_en'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_position TO role_en;
  END IF;

  -- Rename client_position_ar / client_role_ar to role_ar
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_position_ar'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_ar'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_position_ar TO role_ar;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_role_ar'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_ar'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_role_ar TO role_ar;
  END IF;

  -- Add role columns if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_en'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN role_en TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'role_ar'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN role_ar TEXT;
  END IF;

  -- Rename client_company to company_en
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_company'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'company_en'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_company TO company_en;
  END IF;

  -- Rename client_company_ar to company_ar
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_company_ar'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'company_ar'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_company_ar TO company_ar;
  END IF;

  -- Add company columns if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'company_en'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN company_en TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'company_ar'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN company_ar TEXT;
  END IF;

  -- Add company_logo_url if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'company_logo_url'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN company_logo_url TEXT;
  END IF;

  -- Add avatar_url if missing (rename client_photo_url if exists)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_photo_url'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_photo_url TO avatar_url;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'client_photo'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN client_photo TO avatar_url;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN avatar_url TEXT;
  END IF;

  -- Add sort_order if missing (rename display_order if exists)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'display_order'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'sort_order'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN display_order TO sort_order;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'sort_order'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN sort_order INTEGER DEFAULT 0;
  END IF;

  -- Rename is_active to published for clarity
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'is_active'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'published'
  ) THEN
    ALTER TABLE testimonials RENAME COLUMN is_active TO published;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'published'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN published BOOLEAN DEFAULT FALSE;
  END IF;

  -- project_tag_en/ar already added in previous migration
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'project_tag_en'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN project_tag_en TEXT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'project_tag_ar'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN project_tag_ar TEXT;
  END IF;
END $$;

-- Ensure RLS policies use the correct column name
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "testimonials_select" ON testimonials;
CREATE POLICY "testimonials_select"
  ON testimonials FOR SELECT
  USING (published = TRUE);

DROP POLICY IF EXISTS "testimonials_manage" ON testimonials;
CREATE POLICY "testimonials_manage"
  ON testimonials FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Notify PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- MANUAL STEPS (run in this exact order in Supabase SQL editor):
-- =============================================================================
-- 1. Copy this entire file and run it in Supabase > SQL Editor > New Query.
-- 2. Verify the schema with:
--      SELECT column_name, data_type
--      FROM information_schema.columns
--      WHERE table_name = 'testimonials'
--      ORDER BY ordinal_position;
--    Expected columns: id, author_name_en, author_name_ar, role_en, role_ar,
--      company_en, company_ar, company_logo_url, avatar_url, rating,
--      quote_en, quote_ar, project_tag_en, project_tag_ar, sort_order,
--      published, is_featured, created_at, updated_at
-- 3. OPTIONAL: Unpublish demo testimonials (Sarah Johnson, Michael Chen, etc.):
--      SELECT author_name_en, company_en, published
--      FROM testimonials
--      WHERE author_name_en IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams');
--    If any show published = TRUE:
--      UPDATE testimonials
--      SET published = FALSE
--      WHERE author_name_en IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
--        AND company_en IN (
--          'Tech Innovations Inc.', 'Digital Solutions Ltd.', 'Global Retail Corp.'
--        );
-- =============================================================================
