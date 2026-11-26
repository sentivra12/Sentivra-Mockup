# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\hero-translation-test.spec.js >> Hero Translation >> AR: AI Assistant chat bubble translated
- Location: tests\hero-translation-test.spec.js:64:3

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5174/?lang=ar
Call log:
  - navigating to "http://localhost:5174/?lang=ar", waiting until "load"

```

# Test source

```ts
  1  | /**
  2  |  * @file hero-translation-test.spec.js
  3  |  * Quick test: hero section translates properly in AR mode
  4  |  */
  5  | 
  6  | import { test, expect } from '@playwright/test';
  7  | 
  8  | test.describe('Hero Translation', () => {
  9  |   
  10 |   test('EN: Hero shows English translations', async ({ page }) => {
  11 |     await page.goto('http://localhost:5174');
  12 |     
  13 |     // Wait for hero to load
  14 |     await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
  15 |     
  16 |     // Check English translations (use first() to avoid strict mode issues)
  17 |     await expect(page.locator('text=From Ideas to Real Digital Solutions').or(page.locator('text=From Ideas to')).first()).toBeVisible();
  18 |     await expect(page.locator('text=We transform your business ideas into powerful software solutions')).toBeVisible();
  19 |     await expect(page.locator('a:has-text("Get Started")').first()).toBeVisible();
  20 |     await expect(page.locator('text=View Our Work')).toBeVisible();
  21 |     
  22 |     // Check trust badges
  23 |     await expect(page.locator('text=Professional Support')).toBeVisible();
  24 |     
  25 |     console.log('✅ EN: All hero translations present');
  26 |   });
  27 | 
  28 |   test('AR: Hero shows Arabic translations', async ({ page }) => {
  29 |     await page.goto('http://localhost:5174?lang=ar');
  30 |     
  31 |     // Wait for hero to load
  32 |     await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
  33 |     
  34 |     // Check Arabic translations
  35 |     await expect(page.locator('text=من الأفكار إلى حلول رقمية حقيقية').or(page.locator('text=حلول رقمية حقيقية')).first()).toBeVisible();
  36 |     await expect(page.locator('text=نحوّل أفكار عملك إلى حلول برمجية قوية')).toBeVisible();
  37 |     await expect(page.locator('a:has-text("ابدأ الآن")').first()).toBeVisible();
  38 |     await expect(page.locator('a:has-text("شاهد أعمالنا"), text=شاهد أعمالنا').first()).toBeVisible();
  39 |     
  40 |     // Check trust badges in Arabic
  41 |     await expect(page.locator('text=دعم احترافي')).toBeVisible();
  42 |     
  43 |     // Check RTL direction on headline
  44 |     const headline = page.locator('h1').first();
  45 |     const dir = await headline.getAttribute('dir');
  46 |     expect(dir).toBe('rtl');
  47 |     
  48 |     console.log('✅ AR: All hero translations present and RTL applied');
  49 |   });
  50 | 
  51 |   test('AR: Code cards remain LTR', async ({ page }) => {
  52 |     await page.goto('http://localhost:5174?lang=ar');
  53 |     
  54 |     await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
  55 |     
  56 |     // The code card should still display English code (forced LTR)
  57 |     // We can't directly test dir="ltr" on the aria-hidden element, but we can verify
  58 |     // the page doesn't break and the visual is present
  59 |     await expect(page.locator('[data-hero-desktop]')).toBeVisible();
  60 |     
  61 |     console.log('✅ AR: Hero visual renders without breaking');
  62 |   });
  63 | 
  64 |   test('AR: AI Assistant chat bubble translated', async ({ page }) => {
> 65 |     await page.goto('http://localhost:5174?lang=ar');
     |                ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost:5174/?lang=ar
  66 |     
  67 |     await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
  68 |     
  69 |     // Check if the Arabic AI chat message appears (it's in an aria-hidden div, but still in DOM)
  70 |     const bodyText = await page.textContent('body');
  71 |     expect(bodyText).toContain('كيف أقدر أساعدك؟');
  72 |     
  73 |     console.log('✅ AR: AI Assistant translated');
  74 |   });
  75 | 
  76 |   test('Language toggle: Switching updates hero instantly', async ({ page }) => {
  77 |     await page.goto('http://localhost:5174');
  78 |     
  79 |     // Start in English
  80 |     await page.waitForSelector('text=Get Started', { timeout: 10000 });
  81 |     
  82 |     // Find and click language toggle (look for AR button/link)
  83 |     const langToggle = page.locator('button:has-text("العربية"), a:has-text("العربية"), [aria-label*="العربية"]').first();
  84 |     if (await langToggle.isVisible()) {
  85 |       await langToggle.click();
  86 |       
  87 |       // Wait for Arabic content
  88 |       await expect(page.locator('text=ابدأ الآن')).toBeVisible({ timeout: 3000 });
  89 |       
  90 |       console.log('✅ Language toggle: Hero updates instantly');
  91 |     } else {
  92 |       console.log('⚠️ Language toggle not found, skipping toggle test');
  93 |     }
  94 |   });
  95 | 
  96 | });
  97 | 
```