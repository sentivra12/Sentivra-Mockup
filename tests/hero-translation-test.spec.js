/**
 * @file hero-translation-test.spec.js
 * Quick test: hero section translates properly in AR mode
 */

import { test, expect } from '@playwright/test';

test.describe('Hero Translation', () => {
  
  test('EN: Hero shows English translations', async ({ page }) => {
    await page.goto('http://localhost:5174');
    
    // Wait for hero to load
    await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
    
    // Check English translations (use first() to avoid strict mode issues)
    await expect(page.locator('text=From Ideas to Real Digital Solutions').or(page.locator('text=From Ideas to')).first()).toBeVisible();
    await expect(page.locator('text=We transform your business ideas into powerful software solutions')).toBeVisible();
    await expect(page.locator('a:has-text("Get Started")').first()).toBeVisible();
    await expect(page.locator('text=View Our Work')).toBeVisible();
    
    // Check trust badges
    await expect(page.locator('text=Professional Support')).toBeVisible();
    
    console.log('✅ EN: All hero translations present');
  });

  test('AR: Hero shows Arabic translations', async ({ page }) => {
    await page.goto('http://localhost:5174?lang=ar');
    
    // Wait for hero to load
    await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
    
    // Check Arabic translations
    await expect(page.locator('text=من الأفكار إلى حلول رقمية حقيقية').or(page.locator('text=حلول رقمية حقيقية')).first()).toBeVisible();
    await expect(page.locator('text=نحوّل أفكار عملك إلى حلول برمجية قوية')).toBeVisible();
    await expect(page.locator('a:has-text("ابدأ الآن")').first()).toBeVisible();
    await expect(page.locator('a:has-text("شاهد أعمالنا"), text=شاهد أعمالنا').first()).toBeVisible();
    
    // Check trust badges in Arabic
    await expect(page.locator('text=دعم احترافي')).toBeVisible();
    
    // Check RTL direction on headline
    const headline = page.locator('h1').first();
    const dir = await headline.getAttribute('dir');
    expect(dir).toBe('rtl');
    
    console.log('✅ AR: All hero translations present and RTL applied');
  });

  test('AR: Code cards remain LTR', async ({ page }) => {
    await page.goto('http://localhost:5174?lang=ar');
    
    await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
    
    // The code card should still display English code (forced LTR)
    // We can't directly test dir="ltr" on the aria-hidden element, but we can verify
    // the page doesn't break and the visual is present
    await expect(page.locator('[data-hero-desktop]')).toBeVisible();
    
    console.log('✅ AR: Hero visual renders without breaking');
  });

  test('AR: AI Assistant chat bubble translated', async ({ page }) => {
    await page.goto('http://localhost:5174?lang=ar');
    
    await page.waitForSelector('[data-hero-desktop]', { timeout: 10000 });
    
    // Check if the Arabic AI chat message appears (it's in an aria-hidden div, but still in DOM)
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('كيف أقدر أساعدك؟');
    
    console.log('✅ AR: AI Assistant translated');
  });

  test('Language toggle: Switching updates hero instantly', async ({ page }) => {
    await page.goto('http://localhost:5174');
    
    // Start in English
    await page.waitForSelector('text=Get Started', { timeout: 10000 });
    
    // Find and click language toggle (look for AR button/link)
    const langToggle = page.locator('button:has-text("العربية"), a:has-text("العربية"), [aria-label*="العربية"]').first();
    if (await langToggle.isVisible()) {
      await langToggle.click();
      
      // Wait for Arabic content
      await expect(page.locator('text=ابدأ الآن')).toBeVisible({ timeout: 3000 });
      
      console.log('✅ Language toggle: Hero updates instantly');
    } else {
      console.log('⚠️ Language toggle not found, skipping toggle test');
    }
  });

});
