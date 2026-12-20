// Verhalten: feste Adressen, alte Links, Sprachwechsel, Menü und Matrix.
import { test, expect } from '@playwright/test';

test.describe('Adressen', () => {
  // Diese Adressen sind in der App und in App Store Connect hinterlegt.
  for (const path of ['', 'support.html', 'datenschutz.html', 'impressum.html']) {
    test(`/${path} antwortet`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(200);
    });
  }

  test('#english führt auf die englische Seite', async ({ page }) => {
    await page.goto('support.html#english');
    await expect(page).toHaveURL(/\/en\/support\.html$/);
    await page.goto('datenschutz.html#english');
    await expect(page).toHaveURL(/\/en\/privacy\.html$/);
  });

  test('unbekannte Seite zeigt 404', async ({ request }) => {
    expect((await request.get('gibt-es-nicht.html')).status()).toBe(404);
  });
});

test('Sprachwechsel verlinkt die passende Seite', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  await page.goto('datenschutz.html');
  await page.locator('.seg a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en\/privacy\.html$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('Menü öffnet und schließt auf dem iPhone', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('iphone'), 'nur iPhone');
  await page.goto('');
  const button = page.locator('.menu-btn');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#nav-links')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('Matrix zeigt die gewählte Hand', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  await page.goto('');
  await page.locator('.cell[data-h="AA"]').click();
  await expect(page.locator('#h-name')).toHaveText('AA');
  await expect(page.locator('#h-eq')).toHaveText('85,3 %');
  await page.goto('en/');
  await page.locator('.cell[data-h="72o"]').click();
  await expect(page.locator('#h-eq')).toHaveText('34.5 %');
});
