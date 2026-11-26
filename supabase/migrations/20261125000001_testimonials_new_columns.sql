-- =============================================================================
-- Migration: Add project_tag columns to testimonials
-- Idempotent — safe to run multiple times.
-- =============================================================================

-- Add project_tag columns if not present
DO $$
BEGIN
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

-- Notify PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- MANUAL STEPS (run in this exact order in Supabase SQL editor):
-- =============================================================================
-- 1. Run this entire file in Supabase > SQL Editor.
-- 2. Verify with:
--      SELECT column_name FROM information_schema.columns
--      WHERE table_name = 'testimonials'
--      ORDER BY ordinal_position;
--    You should see project_tag_en and project_tag_ar in the list.
-- =============================================================================

-- =============================================================================
-- OPTIONAL: Preview the seed/demo testimonials before unpublishing
-- (they should already be unpublished — this is just a safety check)
-- =============================================================================
-- SELECT client_name, client_company, is_active, is_seeded
-- FROM testimonials
-- WHERE client_name IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams');
--
-- If any row shows is_active = TRUE, run:
-- UPDATE testimonials
-- SET is_active = FALSE
-- WHERE client_name IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
--   AND client_company IN (
--     'Tech Innovations Inc.', 'Digital Solutions Ltd.', 'Global Retail Corp.'
--   );
