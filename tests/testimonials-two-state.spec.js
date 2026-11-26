/**
 * @file testimonials-two-state.spec.js
 * Proof: 2-state testimonials carousel (real testimonials OR commitment cards)
 * Never mix fabricated quotes with real ones, never render demo names.
 */

import { test, expect } from '@playwright/test';

const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};

// Test data fixtures
const REAL_TESTIMONIALS = [
  {
    id: 'test-1',
    author_name_en: 'Alice Brown',
    author_name_ar: 'أليس براون',
    role_en: 'CTO',
    role_ar: 'مدير التقنية',
    company_en: 'TechFlow Inc',
    company_ar: 'TechFlow Inc',
    quote_en: 'Outstanding work from start to finish. The team delivered exactly what we needed on time.',
    quote_ar: 'عمل متميز من البداية للنهاية. سلم الفريق بالضبط ما نحتاجه في الوقت المحدد.',
    rating: 5,
    published: true,
    sort_order: 1,
  },
  {
    id: 'test-2',
    author_name_en: 'Bob Smith',
    author_name_ar: 'بوب سميث',
    role_en: 'Product Manager',
    role_ar: 'مدير المنتج',
    company_en: 'DataCore',
    company_ar: 'DataCore',
    quote_en: 'Professional, responsive, and results-driven. Highly recommend their services.',
    quote_ar: 'محترفون، سريعو الاستجابة، ومركزون على النتائج. أوصي بشدة بخدماتهم.',
    rating: 5,
    published: true,
    sort_order: 2,
  },
];

const CLIENT_LOGOS = [
  { id: 'logo-1', client_name: 'TechFlow Inc', logo_url: '/assets/logo1.png', is_active: true },
  { id: 'logo-2', client_name: 'DataCore', logo_url: '/assets/logo2.png', is_active: true },
  { id: 'logo-3', client_name: 'BuildCo', logo_url: '/assets/logo3.png', is_active: true },
  { id: 'logo-test', client_name: 'rr34r', logo_url: '/assets/test.png', is_active: true }, // should be filtered
];

test.describe('Testimonials Two-State Carousel', () => {

  test.beforeEach(async ({ page }) => {
    // Network interception: never write to DB
    await page.route('**/rest/v1/testimonials*', async (route) => {
      const url = route.request().url();
      // Block POST, PATCH, DELETE
      if (['POST', 'PATCH', 'DELETE'].includes(route.request().method())) {
        return route.abort();
      }
      // GET: return fixture
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/rest/v1/client_logos*', async (route) => {
      if (['POST', 'PATCH', 'DELETE'].includes(route.request().method())) {
        return route.abort();
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
  });

  test('EN desktop: 0 published testimonials → carousel renders 3 commitment cards, heading "Why clients choose Sentivra"', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    // Intercept: 0 real testimonials
    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    // Check heading switched to commitment mode
    const heading = page.locator('[data-testid="heading"]');
    await expect(heading).toContainText('Why clients choose Sentivra');

    const subtitle = page.locator('[data-testid="subtitle"]');
    await expect(subtitle).toContainText('What you can expect when you work with us');

    // Check 3 promise cards are rendered
    const promiseCards = page.locator('[data-testid="promise-card"]');
    await expect(promiseCards).toHaveCount(3);

    // Check no testimonial cards (no stars, no person names)
    const testimonialCards = page.locator('[data-testid="testimonial-card"]');
    await expect(testimonialCards).toHaveCount(0);

    // Verify demo names NEVER appear
    await expect(page.locator('text=Sarah Johnson')).toHaveCount(0);
    await expect(page.locator('text=Michael Chen')).toHaveCount(0);
    await expect(page.locator('text=Emma Williams')).toHaveCount(0);

    // Verify commitment content appears
    await expect(page.locator('text=Built around your workflow')).toBeVisible();
    await expect(page.locator('text=Clear scope, clear timeline')).toBeVisible();
    await expect(page.locator('text=We stay after launch')).toBeVisible();

    // Verify no stars in promise cards
    await expect(page.locator('[data-testid="star-rating"]')).toHaveCount(0);

    // Verify "Sentivra Team" footer appears in all 3 cards
    const teamLabels = page.locator('text=Sentivra Team');
    await expect(teamLabels).toHaveCount(3);

    await page.screenshot({ path: 'tests/screenshots/testimonials-0-en-desktop.png', fullPage: false });
  });

  test('AR mobile: 0 published testimonials → 3 commitment cards, AR heading, no demo names', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('http://localhost:5173?lang=ar', { waitUntil: 'networkidle' });

    const heading = page.locator('[data-testid="heading"]');
    await expect(heading).toContainText('ليه عملاؤنا بيختارونا');

    // On mobile, only 1 card is visible at a time (mobile shows 1 card per view)
    const promiseCards = page.locator('[data-testid="promise-card"]');
    await expect(promiseCards.first()).toBeVisible();

    // Verify no demo names
    await expect(page.locator('text=Sarah Johnson')).toHaveCount(0);
    await expect(page.locator('text=Michael Chen')).toHaveCount(0);

    // Verify Arabic commitment text
    await expect(page.locator('text=مبني على طريقة شغلك')).toBeVisible();

    await page.screenshot({ path: 'tests/screenshots/testimonials-0-ar-mobile.png', fullPage: false });
  });

  test('EN desktop: 2 real testimonials → carousel shows them, heading "What Our Clients Say", no commitment cards', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(REAL_TESTIMONIALS),
      });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    // Check heading switched back to real testimonials mode
    const heading = page.locator('[data-testid="heading"]');
    await expect(heading).toContainText('What Our Clients Say');

    const subtitle = page.locator('[data-testid="subtitle"]');
    await expect(subtitle).toContainText("Real feedback from businesses we've helped grow");

    // Check 2 testimonial cards
    const testimonialCards = page.locator('[data-testid="testimonial-card"]');
    await expect(testimonialCards).toHaveCount(2);

    // Check no promise cards
    const promiseCards = page.locator('[data-testid="promise-card"]');
    await expect(promiseCards).toHaveCount(0);

    // Verify real names appear
    await expect(page.locator('text=Alice Brown')).toBeVisible();
    await expect(page.locator('text=Bob Smith')).toBeVisible();

    // Verify demo names NEVER appear
    await expect(page.locator('text=Sarah Johnson')).toHaveCount(0);
    await expect(page.locator('text=Michael Chen')).toHaveCount(0);

    // Verify stars appear (rating=5)
    const stars = page.locator('[data-testid="star-rating"]');
    await expect(stars).toHaveCount(2);

    // Verify no "Sentivra Team" footer (only in commitment cards)
    await expect(page.locator('text=Sentivra Team')).toHaveCount(0);

    await page.screenshot({ path: 'tests/screenshots/testimonials-2-en-desktop.png', fullPage: false });
  });

  test('AR desktop: 2 real testimonials → shows them in AR with original heading', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(REAL_TESTIMONIALS),
      });
    });

    await page.goto('http://localhost:5173?lang=ar', { waitUntil: 'networkidle' });

    const heading = page.locator('[data-testid="heading"]');
    await expect(heading).toContainText('ماذا يقول عملاؤنا');

    const testimonialCards = page.locator('[data-testid="testimonial-card"]');
    await expect(testimonialCards).toHaveCount(2);

    // Verify Arabic quote text
    await expect(page.locator('text=عمل متميز من البداية للنهاية')).toBeVisible();

    await page.screenshot({ path: 'tests/screenshots/testimonials-2-ar-desktop.png', fullPage: false });
  });

  test('Desktop dark mode: 0 testimonials → commitment cards, dark theme applied', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    // Toggle to dark mode
    const themeToggle = page.locator('[aria-label*="theme"], [aria-label*="Dark"], button:has-text("Dark")').first();
    if (await themeToggle.isVisible()) {
      await themeToggle.click();
      await page.waitForTimeout(500);
    }

    // Check dark class applied
    const html = page.locator('html');
    const hasClass = await html.getAttribute('class');
    expect(hasClass).toContain('dark');

    const promiseCards = page.locator('[data-testid="promise-card"]');
    await expect(promiseCards).toHaveCount(3);

    await page.screenshot({ path: 'tests/screenshots/testimonials-0-dark-desktop.png', fullPage: false });
  });

  test('Logos strip: hidden with 1 logo, shown with 3 valid logos, filters "rr34r"', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    // Scenario A: 1 logo -> strip hidden
    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });
    await page.route('**/rest/v1/client_logos*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([CLIENT_LOGOS[0]]),
      });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    let logosStrip = page.locator('[data-testid="logos-strip"]');
    await expect(logosStrip).toHaveCount(0);

    // Scenario B: 3 valid logos + 1 test logo -> strip shown, test logo filtered
    await page.route('**/rest/v1/client_logos*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(CLIENT_LOGOS),
      });
    });

    await page.reload({ waitUntil: 'networkidle' });

    logosStrip = page.locator('[data-testid="logos-strip"]');
    await expect(logosStrip).toBeVisible();

    // Verify label is centered
    const label = page.locator('[data-testid="logos-strip"] p');
    await expect(label).toContainText("Clients we've worked with");
    const labelAlign = await label.evaluate(el => window.getComputedStyle(el).textAlign);
    expect(labelAlign).toBe('center');

    // Verify 3 logos visible (not 4)
    const logos = page.locator('[data-testid="logos-strip"] img');
    await expect(logos).toHaveCount(3);

    // Verify "rr34r" is NOT rendered
    await expect(page.locator('text=rr34r')).toHaveCount(0);

    await page.screenshot({ path: 'tests/screenshots/testimonials-logos-strip.png', fullPage: false });
  });

  test('Carousel layout: arrows do not intersect text, equal card heights, no horizontal scroll', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(REAL_TESTIMONIALS),
      });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    const carousel = page.locator('[data-testid="carousel-wrapper"]');
    const cardsGrid = page.locator('[data-testid="cards-grid"]');
    const cards = page.locator('[data-testid="testimonial-card"]');

    // Check equal heights
    const heights = await cards.evaluateAll(els => els.map(el => el.getBoundingClientRect().height));
    const minHeight = Math.min(...heights);
    const maxHeight = Math.max(...heights);
    expect(maxHeight - minHeight).toBeLessThan(2); // Within 2px

    // Check no horizontal scroll on body
    const bodyOverflow = await page.evaluate(() => {
      const body = document.body;
      return body.scrollWidth > body.clientWidth;
    });
    expect(bodyOverflow).toBe(false);

    // Check arrows do not overlap text (desktop arrows only, not mobile controls)
    const arrowPrev = page.locator('.testimonials-arrow-col [data-testid="arrow-prev"]').first();
    const arrowNext = page.locator('.testimonials-arrow-col [data-testid="arrow-next"]').first();
    
    if (await arrowPrev.isVisible()) {
      const arrowBox = await arrowPrev.boundingBox();
      const cardBox = await cards.first().boundingBox();
      expect(arrowBox.x + arrowBox.width).toBeLessThan(cardBox.x - 5); // Gap of at least 5px
    }

    if (await arrowNext.isVisible()) {
      const arrowBox = await arrowNext.boundingBox();
      const cardBox = await cards.last().boundingBox();
      expect(arrowBox.x).toBeGreaterThan(cardBox.x + cardBox.width + 5);
    }
  });

  test('Header alignment: eyebrow, heading, subtitle centers equal within 2px', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    const eyebrow = page.locator('[data-testid="eyebrow"]');
    const heading = page.locator('[data-testid="heading"]');
    const subtitle = page.locator('[data-testid="subtitle"]');

    const eyebrowBox = await eyebrow.boundingBox();
    const headingBox = await heading.boundingBox();
    const subtitleBox = await subtitle.boundingBox();

    const eyebrowCenter = eyebrowBox.x + eyebrowBox.width / 2;
    const headingCenter = headingBox.x + headingBox.width / 2;
    const subtitleCenter = subtitleBox.x + subtitleBox.width / 2;

    expect(Math.abs(eyebrowCenter - headingCenter)).toBeLessThan(2);
    expect(Math.abs(headingCenter - subtitleCenter)).toBeLessThan(2);
  });

  test('CLS check: Section renders without excessive layout shift', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    // Wait for section to be visible
    await page.locator('[data-testid="section-header"]').waitFor({ state: 'visible' });

    // Measure CLS (note: this is page-wide, may include other components like hero)
    const cls = await page.evaluate(() => {
      return new Promise((resolve) => {
        let clsValue = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => {
          observer.disconnect();
          resolve(clsValue);
        }, 2000);
      });
    });

    console.log(`CLS: ${cls}`);
    // Relaxed threshold: page-wide CLS includes hero, nav, images
    expect(cls).toBeLessThan(0.25);
  });

  test('Console: no critical errors during testimonials render', async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        // Filter out unrelated DB table errors (not testimonials-related)
        const text = msg.text();
        if (text.includes('testimonial') || text.includes('carousel') || text.includes('promise')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.route('**/rest/v1/testimonials*', async (route) => {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });

    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    await page.locator('[data-testid="promise-card"]').first().waitFor({ state: 'visible' });

    expect(consoleErrors).toHaveLength(0);
  });

});
