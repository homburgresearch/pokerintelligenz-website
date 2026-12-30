// Technischer Zustand jeder Seite: alle Dateien laden, keine doppelten IDs, keine Verweise
// ins Leere, Kopfdaten vollständig. Läuft auf Laptop und iPhone.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import site from '../src/_data/site.js';
import { allPages, hiddenPages, redirects } from './pages.js';

const onlyLaptopAndPhone = (info) =>
  test.skip(
    info.project.name !== 'laptop' && info.project.name !== 'iphone-15',
    'nur Laptop und iPhone',
  );

function builtPages(dir = '_site', base = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = base + entry.name;
    if (entry.isDirectory()) return builtPages(path.join(dir, entry.name), `${rel}/`);
    if (!entry.name.endsWith('.html')) return [];
    return [rel.replace(/(^|\/)index\.html$/, '$1').replace(/^(?!404|design)(.+)\.html$/, '$1')];
  });
}

// Playwright verlangt hier ein Objektmuster, auch wenn nichts daraus gebraucht wird
// eslint-disable-next-line no-empty-pattern
test('Jede gebaute Seite ist in tests/pages.js eingetragen', async ({}, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  const known = new Set([...allPages.map((p) => p.path), ...redirects]);
  expect(builtPages().filter((p) => !known.has(p))).toEqual([]);
});

for (const page of allPages) {
  const hidden = hiddenPages.includes(page);

  test(`Zustand: ${page.name}`, async ({ page: tab }, info) => {
    onlyLaptopAndPhone(info);
    const problems = [];
    tab.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    tab.on('requestfailed', (r) => problems.push(`nicht geladen ${r.url()}`));
    await tab.goto(page.path, { waitUntil: 'networkidle' });
    // Einmal ganz durchscrollen, damit verzögert geladene Bilder kommen
    await tab.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    });
    await tab.waitForLoadState('networkidle');

    problems.push(
      ...(await tab.evaluate(() => {
        const out = [];
        const seen = new Set();
        for (const el of document.querySelectorAll('[id]')) {
          if (seen.has(el.id)) out.push(`doppelte ID #${el.id}`);
          seen.add(el.id);
        }
        for (const a of document.querySelectorAll('a[href^="#"]')) {
          const id = decodeURIComponent(a.getAttribute('href').slice(1));
          if (id && !document.getElementById(id)) out.push(`Anker ins Leere #${id}`);
        }
        for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
          for (const el of document.querySelectorAll(`[${attr}]`)) {
            for (const id of el.getAttribute(attr).split(/\s+/).filter(Boolean)) {
              if (!document.getElementById(id)) out.push(`${attr} ins Leere #${id}`);
            }
          }
        }
        for (const img of document.querySelectorAll('img')) {
          if (!img.hasAttribute('alt')) out.push(`Bild ohne alt ${img.src}`);
          const shown = img.getClientRects().length > 0;
          if (shown && img.complete && !img.naturalWidth) out.push(`Bild kaputt ${img.src}`);
        }
        return out;
      })),
    );
    expect(problems).toEqual([]);
  });

  test(`Kopfdaten: ${page.name}`, async ({ page: tab }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await tab.goto(page.path);
    const head = await tab.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content ?? '',
      robots: document.querySelector('meta[name="robots"]')?.content ?? '',
      canonical: document.querySelectorAll('link[rel="canonical"]').length,
      ogUrl: document.querySelector('meta[property="og:url"]')?.content ?? '',
      ogImage: document.querySelector('meta[property="og:image"]')?.content ?? '',
      ogImageAlt: document.querySelector('meta[property="og:image:alt"]')?.content ?? '',
      ogWidth: document.querySelector('meta[property="og:image:width"]')?.content ?? '',
      alternates: document.querySelectorAll('link[rel="alternate"][hreflang]').length,
      lang: document.documentElement.lang,
    }));
    expect(head.title).not.toBe('');
    expect(head.lang).toMatch(/^(de|en)$/);
    if (hidden) {
      expect(head.robots).toContain('noindex');
      expect(head.canonical).toBe(0);
    } else {
      expect(head.description.length).toBeGreaterThan(50);
      expect(head.robots).toBe('');
      expect(head.canonical).toBe(1);
      expect(head.ogUrl).toMatch(/^https:\/\//);
      expect(head.ogImage).toMatch(/^https:\/\/.+\.jpg$/);
      expect(head.ogImageAlt).toContain('Poker Intelligenz: Poker.');
      expect(head.ogWidth).toBe('1200');
      expect(head.alternates).toBe(3);
      // Das Vorschaubild fürs Teilen gibt es wirklich
      const image = new URL(head.ogImage).pathname.split('/images/')[1];
      expect((await tab.request.get(`images/${image}`)).status()).toBe(200);
    }
  });
}

test('Startseite: genau ein Bild lädt mit Vorrang', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const path of ['', 'en/']) {
    await page.goto(path);
    await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
    await expect(page.locator('img[fetchpriority="high"]')).toHaveAttribute('loading', 'eager');
  }
});

test('App-Store-Knopf nur, wenn die App im App Store ist', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const [path, text] of [
    ['', 'Kommt bald im App Store'],
    ['en/', 'Coming soon to the App Store'],
  ]) {
    await page.goto(path);
    await expect(page.locator('a[href*="apps.apple.com"]')).toHaveCount(site.appAvailable ? 2 : 0);
    await expect(page.locator('.store-soon')).toHaveText(site.appAvailable ? [] : [text, text]);
  }
});

test('App-Banner und Angaben zur App nur auf den Startseiten', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  const banner = page.locator('meta[name="apple-itunes-app"]');
  const data = page.locator('script[type="application/ld+json"]');
  for (const [path, url, system, image] of [
    ['', 'https://pokerintelligenz.com/', 'iOS 17 oder neuer', 'og-de.jpg'],
    ['en/', 'https://pokerintelligenz.com/en/', 'iOS 17 or later', 'og-en.jpg'],
  ]) {
    await page.goto(path);
    if (site.appAvailable)
      await expect(banner).toHaveAttribute('content', `app-id=${site.appStoreId}`);
    else await expect(banner).toHaveCount(0);
    const [app, ...others] = (await data.allTextContents()).map((text) => JSON.parse(text));
    // Den Namen der Webseite liest Google nur auf der obersten Startseite
    const website = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Poker Intelligenz',
      alternateName: 'pokerintelligenz.com',
      url: 'https://pokerintelligenz.com/',
    };
    expect(others).toEqual(path === '' ? [website] : []);
    expect(app).toEqual({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Poker Intelligenz',
      operatingSystem: system,
      applicationCategory: 'GameApplication',
      url,
      ...(site.appAvailable && { installUrl: site.appStoreUrl }),
      image: `https://pokerintelligenz.com/images/social/${image}`,
      inLanguage: ['de', 'en'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    });
    const social = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(app.image).toBe(social);
  }
  for (const path of ['hilfe', 'en/privacy']) {
    await page.goto(path);
    await expect(banner).toHaveCount(0);
    await expect(data).toHaveCount(0);
  }
});

test('Bilddateien heißen in der Sprache der Seite und nennen Poker', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const [path, name] of [
    ['', /\/poker-[a-z-]+-(hell|dunkel)-de-/],
    ['en/', /\/poker-[a-z-]+-(light|dark)-en-/],
  ]) {
    await page.goto(path);
    const names = await page
      .locator('main img[src*="/screenshots/"]')
      .evaluateAll((all) => all.map((img) => img.getAttribute('src')));
    expect(names.length).toBeGreaterThan(10);
    for (const src of names) expect(src).toMatch(name);
    if (path) expect(names.join()).not.toMatch(/rechner|lern|eroeffnen|verteidigen|positionen/);
  }
});

test('Gleiches Bild, gleicher Alternativtext', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const path of ['', 'en/']) {
    await page.goto(path);
    const images = await page
      .locator('main img[src*="/screenshots/"]')
      .evaluateAll((all) =>
        all.map((img) => [img.getAttribute('src').replace(/-\d+\.webp$/, ''), img.alt]),
      );
    const texts = {};
    // Der Rechner im Dunkelmodus steht für beide Fassungen und hat darum einen eigenen Text
    for (const [src, alt] of images) if (alt) (texts[src] ??= new Set()).add(alt);
    for (const [src, alts] of Object.entries(texts)) {
      if (!/rechner|calculator/.test(src)) expect([...alts], src).toHaveLength(1);
    }
    expect(Object.keys(texts).length).toBeGreaterThanOrEqual(6);
  }
});
