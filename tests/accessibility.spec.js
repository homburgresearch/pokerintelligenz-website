// Barrierefreiheit nach WCAG 2.2 AA mit axe-core. Läuft einmal je Seite auf dem Laptop-Format.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { pages } from './pages.js';

for (const page of pages) {
  test(`Barrierefreiheit: ${page.name}`, async ({ page: tab }, info) => {
    test.skip(
      info.project.name !== 'laptop' && info.project.name !== 'iphone-15',
      'nur Laptop und iPhone',
    );
    await tab.goto(page.path, { waitUntil: 'networkidle' });
    const result = await new AxeBuilder({ page: tab })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.length}× – ${v.help}`);
    expect(summary).toEqual([]);
  });
}
