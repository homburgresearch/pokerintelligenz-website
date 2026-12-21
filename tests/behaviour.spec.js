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

test.describe('Matrix-Tour', () => {
  // Die Tour läuft nur ohne „Bewegung reduzieren“. Die Uhr wird vorgespult statt zu warten.
  test.use({ reducedMotion: 'no-preference' });

  test('läuft nach dem Antippen auf dem iPhone wieder an', async ({ page }, info) => {
    test.skip(info.project.name !== 'iphone-15', 'einmal genügt');
    await page.clock.install();
    await page.goto('');
    await page.locator('.eq-grid').scrollIntoViewIfNeeded();
    await page.locator('.cell[data-h="QQ"]').tap();
    await expect(page.locator('#h-name')).toHaveText('QQ');
    await page.clock.runFor(4000);
    await expect(page.locator('#h-name')).toHaveText('QQ');
    await page.clock.runFor(6000);
    await expect(page.locator('#h-name')).not.toHaveText('QQ');
  });

  test('pausiert, solange die Matrix nicht sichtbar ist', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.clock.install();
    await page.goto('');
    // Erst selbst eine Hand wählen: Das plant das Weiterlaufen in 6 Sekunden.
    await page.locator('.cell[data-h="QQ"]').click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement.blur());
    await page.locator('#faq-title, .final').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const before = await page.locator('#h-name').textContent();
    await page.clock.runFor(10000);
    await expect(page.locator('#h-name')).toHaveText(before);
  });

  test('bleibt stehen, solange die Maus in der Matrix ist', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.clock.install();
    await page.goto('');
    await page.locator('.cell[data-h="KK"]').hover();
    await expect(page.locator('#h-name')).toHaveText('KK');
    await page.clock.runFor(15000);
    await expect(page.locator('#h-name')).toHaveText('KK');
  });
});
