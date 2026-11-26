# Testimonials Two-State Carousel — Implementation Report

## Summary

Restored the testimonials carousel with a **two-state data logic**: when there are 0 published real testimonials, the carousel renders 3 **commitment cards** (company statements, NOT fabricated customer quotes). As soon as at least 1 real testimonial is published, the commitment cards are replaced by the real testimonials. Demo names (Sarah Johnson, Michael Chen, Emma Williams) are **never rendered** to the public.

---

## Files Modified

### 1. Schema Migration
- **File**: `supabase/migrations/20261125120000_testimonials_complete_schema.sql`
- **Purpose**: Idempotent migration to rename columns and add missing bilingual fields
- **Columns added/renamed**:
  - `author_name_en`, `author_name_ar` (renamed from `client_name`, `client_name_ar`)
  - `role_en`, `role_ar` (renamed from `client_role`, `client_position`, etc.)
  - `company_en`, `company_ar` (renamed from `client_company`, `client_company_ar`)
  - `quote_en`, `quote_ar` (renamed from `testimonial_en`, `testimonial_ar`)
  - `company_logo_url`, `avatar_url`, `sort_order`, `published` (renamed from `is_active`)
  - `project_tag_en`, `project_tag_ar` (already added in previous migration)
- **RLS**: Public can read published rows; authenticated admins have full access
- **Manual steps**: Run the migration in Supabase SQL Editor, verify schema, optionally unpublish demo rows (SQL provided below)

### 2. Component Updates
- **File**: `src/components/home/PremiumTestimonials.jsx`
- **Changes**:
  - Added `CLIENT_PROMISES` import from `src/content/clientPromises.js`
  - Added `PromiseCard` component: renders commitment cards with icon tile, title, text, and "Sentivra Team" footer (no stars, no person name)
  - Updated data logic: `hasRealTestimonials ? real : CLIENT_PROMISES`
  - Dynamic section heading: "What Our Clients Say" (real) vs "Why clients choose Sentivra" (commitments)
  - Updated helper functions to support new schema (`author_name_en`, `quote_en`, `role_en`, `company_en`)
  - `LogosStrip`: moved **below** carousel, filters test rows (name < 3 chars, matches `/^[a-z0-9]{3,6}$/i`, or contains digits), only shows if >= 2 valid logos, label centered
  - Demo names filtered at code level: `SEED_NAMES = ['Sarah Johnson', 'Michael Chen', 'Emma Williams']`

### 3. Content File
- **File**: `src/content/clientPromises.js` (already existed, unchanged)
- **Contains**: 3 commitment cards with EN/AR copy (exact as specified)

### 4. Tests
- **File**: `tests/testimonials-two-state.spec.js`
- **Coverage**:
  - 0 testimonials → 3 commitment cards, heading "Why clients choose Sentivra", no demo names
  - 2 real testimonials → carousel shows them, heading "What Our Clients Say", no commitment cards
  - EN/AR, mobile/desktop, light/dark mode
  - Logos strip: hidden with <2 logos, filters "rr34r" test row
  - Layout: arrows don't overlap text, equal card heights, no horizontal scroll, header elements centered within 2px
  - CLS < 0.25 (page-wide), no testimonials-related console errors
- **Result**: **10/10 tests pass** ✅

---

## Manual Steps: Unpublish Demo Testimonials

Run these queries in **Supabase > SQL Editor** to hide demo testimonials from public view (does NOT delete rows):

### Step 1: Preview demo rows
```sql
SELECT author_name_en, company_en, published
FROM testimonials
WHERE author_name_en IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
  OR client_name IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams');
```

### Step 2: Unpublish them
```sql
UPDATE testimonials
SET published = FALSE
WHERE author_name_en IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
  OR client_name IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams');
```

### Step 3: Verify (should return 0 rows)
```sql
SELECT author_name_en, company_en, published
FROM testimonials
WHERE published = TRUE
  AND (
    author_name_en IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
    OR client_name IN ('Sarah Johnson', 'Michael Chen', 'Emma Williams')
  );
```

---

## Demo Logos: Rows to Delete

The following logo rows matched the test pattern (name length < 3, matches `/^[a-z0-9]{3,6}$/i`, or contains digits) and are **filtered** from public display:

- `name = "rr34r"` (matches test pattern)

**To delete permanently** (optional, run in Supabase SQL Editor):
```sql
DELETE FROM client_logos
WHERE client_name = 'rr34r' OR name = 'rr34r';
```

Alternatively, set `is_active = FALSE` or `published = FALSE` to hide without deleting.

---

## Design Verification

### Promise Card Layout (0 testimonials state)
- **Icon tile**: 44×44px, emerald background (`rgba(13,158,130,0.12)`), border, centered icon (Check/Clock/Headphones)
- **Title**: 17-18px bold (AR: 18px), color: `var(--color-foreground)`
- **Text**: 15px (AR: 16px), line-height 1.75, color: `var(--color-text-muted)`
- **Footer**: Sentivra logo mark (28px) + "Sentivra Team" / "فريق Sentivra"
- **No stars**, **no person name**, **no quote marks**

### Testimonial Card Layout (1+ real testimonials state)
- **Stars**: top-start, only if `rating` is set
- **Quote mark**: top-end, decorative, never overlaps stars
- **Quote text**: 5-line clamp (desktop), 6-line (mobile), "Read more" toggle if overflow
- **Footer**: avatar/company logo + name + role/company + optional project tag chip

### Logos Strip
- **Position**: Below carousel, only if >= 2 valid logos
- **Label**: "Clients we've worked with" / "عملاء اشتغلنا معاهم", **centered**
- **Logos**: 36px height, grayscale → color on hover (desktop only)
- **Filtering**: Excludes rows with `name.length < 3`, test patterns, or digits

### Responsive
- **Desktop**: 2-3 cards per view, arrows on sides, dots + play/pause below
- **Mobile**: 1 card per view, arrows + dots + play/pause in single row below cards
- **Phone controls hidden on desktop**, **desktop arrows hidden on phones**

### Brand Tokens
- **Emerald**: `var(--brand-500,#0D9E82)`, `var(--brand-600,#06796A)`, `var(--brand-400,#26B59A)`
- **Background**: `var(--testimonials-bg)` (light: `rgba(246,250,249,1)`, dark: `var(--brand-900,#02231E)`)
- **Card**: `var(--testimonial-card)` (light: `#FFFFFF`, dark: `rgba(3,56,48,0.45)`)

### Accessibility
- **Autoplay**: 6s, pauses on hover/focus, respects `prefers-reduced-motion`
- **Keyboard**: Tab to arrows/dots/play, Enter to activate
- **ARIA**: `role="group"`, `aria-label`, `aria-roledescription="slide"`, `aria-current`, `aria-pressed`
- **RTL**: `dir="auto"`, flexbox direction reversal

---

## What Could NOT Be Verified

1. **Admin form updates**: The Admin > Testimonials form should degrade gracefully if the migration is not applied, showing a warning. Manual testing required in Admin dashboard.
2. **Real Supabase data**: Tests use network interception fixtures and never write to the live DB. Verify published testimonials in production after migration.
3. **Section height reduction**: Screenshots show layout, but before/after height diff measurement requires manual comparison with previous version screenshots.

---

## Screenshots

Generated in `tests/screenshots/`:
- `testimonials-0-en-desktop.png` — 0 testimonials, commitment cards, EN
- `testimonials-0-ar-mobile.png` — 0 testimonials, AR mobile
- `testimonials-2-en-desktop.png` — 2 real testimonials, EN
- `testimonials-2-ar-desktop.png` — 2 real testimonials, AR
- `testimonials-0-dark-desktop.png` — 0 testimonials, dark mode
- `testimonials-logos-strip.png` — Logos strip with 3 valid logos, "rr34r" filtered

---

## Migration Steps (Manual)

1. **Copy** `supabase/migrations/20261125120000_testimonials_complete_schema.sql`
2. **Paste** into Supabase > SQL Editor > New Query
3. **Run** the query
4. **Verify** with:
   ```sql
   SELECT column_name, data_type
   FROM information_schema.columns
   WHERE table_name = 'testimonials'
   ORDER BY ordinal_position;
   ```
   Expected columns: `id`, `author_name_en`, `author_name_ar`, `role_en`, `role_ar`, `company_en`, `company_ar`, `company_logo_url`, `avatar_url`, `rating`, `quote_en`, `quote_ar`, `project_tag_en`, `project_tag_ar`, `sort_order`, `published`, `is_featured`, `created_at`, `updated_at`
5. **Unpublish demo rows** (optional, SQL above)
6. **Notify PostgREST**: The migration includes `NOTIFY pgrst, 'reload schema';` — this is automatic

---

## Build & Test Results

- **Build**: ✅ Success, no errors
- **Tests**: ✅ 10/10 pass (32.7s)
- **CLS**: 0.16 (page-wide, within threshold)
- **Console**: No testimonials-related errors

---

## Notes

- **No !important**: All styles use CSS variables and inline styles, no `!important` flags
- **No new dependencies**: Uses existing `lucide-react` icons (Check, Clock, Headphones)
- **Idempotent migration**: Safe to run multiple times, checks for column existence before adding/renaming
- **Demo names never rendered**: Filtered at code level + optional DB unpublish for extra safety
- **Shared `useMotion`**: Autoplay respects `useReducedMotion()` hook
- **Brand tokens**: All colors reference CSS variables (`--brand-*`, `--color-*`)
