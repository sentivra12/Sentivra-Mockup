-- =============================================
-- Update Site Settings with New Contact Info
-- =============================================
-- Run this in your Supabase SQL Editor to update the contact information
-- across the entire site (Footer, WhatsApp, Contact Page, etc.)
-- =============================================

UPDATE site_settings
SET 
  primary_email = 'info@sentivra-tech.com',
  primary_phone = '01035141388',
  whatsapp_number = '01558952126',
  updated_at = NOW()
WHERE id = (SELECT id FROM site_settings LIMIT 1);

-- Verify the update
SELECT 
  primary_email,
  primary_phone,
  whatsapp_number,
  updated_at
FROM site_settings;
