// Layout auf allen Geräten: kein seitliches Scrollen, ausreichend große Tippflächen, keine Fehler.
import { test, expect } from '@playwright/test';
import { allPages as pages } from './pages.js';

for (const page of pages) {
  test.describe(page.name, () => {
    test('passt in die Breite und hat keine Fehler', async ({ page: tab }) => {
      const errors = [];
      tab.on('pageerror', (error) => errors.push(String(error)));
      tab.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
      await tab.goto(page.path, { waitUntil: 'networkidle' });

      const overflow = await tab.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const wide = [];
        for (const el of document.querySelectorAll('body *')) {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          if (el.closest('.gal') && !el.classList.contains('gal')) continue;
          if (el.closest('.final') || el.classList.contains('skip')) continue;
          const box = el.getBoundingClientRect();
          if (box.width && (box.right > width + 1 || box.left < -1)) {
            wide.push(`${el.tagName.toLowerCase()}.${el.className}`);
          }
        }
        return { scroll: document.documentElement.scrollWidth - width, wide: wide.slice(0, 5) };
      });
      expect(
        overflow.scroll,
        `Seite scrollt seitlich: ${overflow.wide.join(', ')}`,
      ).toBeLessThanOrEqual(0);
      expect(overflow.wide).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('Tippflächen sind groß genug', async ({ page: tab }) => {
      await tab.goto(page.path);
      const small = await tab.evaluate(() =>
        [...document.querySelectorAll('a, button, summary')]
          .filter((el) => {
            const style = getComputedStyle(el);
            if (style.display === 'none' || style.visibility === 'hidden') return false;
            if (el.classList.contains('cell') || el.classList.contains('skip')) return false;
            if (el.closest('.legal-body') || el.closest('.nav-links[style*="hidden"]'))
              return false;
            const links = el.closest('.nav-links');
            if (links && getComputedStyle(links).visibility === 'hidden') return false;
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.height < 30 || (box.height < 44 && box.width < 44));
          })
          .map(
            (el) =>
              `${el.textContent.trim().slice(0, 20)} (${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)})`,
          ),
      );
      expect(small).toEqual([]);
    });
  });
}
