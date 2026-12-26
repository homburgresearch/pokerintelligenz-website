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

test('Kacheln: zwei Innenabstände, Texte großer Kacheln bündig', async ({ page: tab }, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  const pads = new Set();
  for (const { path } of pages) {
    await tab.goto(path);
    const found = await tab
      .locator('.card, .eq')
      .evaluateAll((cards) => cards.map((c) => getComputedStyle(c).padding));
    found.forEach((pad) => pads.add(pad));
  }
  expect([...pads].sort()).toEqual(['40px', '56px']);
  // Hilfe: Formular und Solver-Kachel haben dieselben Spalten
  await tab.goto('hilfe');
  const left = (selector) => tab.locator(selector).evaluate((e) => e.getBoundingClientRect().left);
  expect(await left('.contact h2')).toBe(await left('.acc h2'));
  expect(Math.abs((await left('.contact-form')) - (await left('.acc-bars')))).toBeLessThan(1);
});

test('Kacheln einer Reihe: Überschriften und Texte auf einer Höhe', async ({ page: tab }, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  for (const width of [820, 1024, 1280, 1440, 1792, 2560]) {
    await tab.setViewportSize({ width, height: 1000 });
    for (const [path, card, parts] of [
      ['', '.b-suits, .b-small', ['h3', '.body']],
      ['en/', '.b-suits, .b-small', ['h3', '.body']],
      ['datenschutz', '.tile', ['p:last-child']],
      ['en/privacy', '.tile', ['p:last-child']],
    ]) {
      await tab.goto(path);
      const uneven = await tab.locator(card).evaluateAll((cards, names) => {
        const rows = new Map();
        const bad = [];
        for (const c of cards)
          for (const name of names) {
            const key = `${c.offsetTop} ${name}`;
            const own = Math.round(
              c.querySelector(name).getBoundingClientRect().top - c.getBoundingClientRect().top,
            );
            if (rows.has(key) && Math.abs(rows.get(key) - own) > 1) bad.push([key, own]);
            else rows.set(key, own);
          }
        return bad;
      }, parts);
      expect(uneven, `${path || 'start'} bei ${width} px`).toEqual([]);
    }
  }
});

test('Solver-Tabelle und Starthand-Werte brechen nicht mitten im Wort um', async ({
  page: tab,
}, info) => {
  test.skip(info.project.name !== 'iphone-se', 'einmal genügt');
  for (const width of [320, 375, 390, 430]) {
    await tab.setViewportSize({ width, height: 800 });
    for (const path of ['', 'en/']) {
      await tab.goto(path);
      const broken = await tab.locator('.rows th, .rows td, .stats span').evaluateAll((cells) =>
        cells
          .filter((cell) => {
            const lines = Math.round(
              cell.getBoundingClientRect().height / parseFloat(getComputedStyle(cell).lineHeight),
            );
            return (cell.matches('th, td') && lines > 1) || cell.scrollWidth > cell.clientWidth + 1;
          })
          .map((cell) => cell.textContent),
      );
      expect(broken, `${path || 'start'} bei ${width} px`).toEqual([]);
    }
  }
});

test('Startseite: gleicher Abstand zwischen den Abschnitten', async ({ page: tab }, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  for (const width of [390, 1280, 1792]) {
    await tab.setViewportSize({ width, height: 1000 });
    await tab.goto('');
    const gaps = await tab.evaluate(() => {
      const pad = (name, side) =>
        parseFloat(getComputedStyle(document.querySelector(name))[`padding${side}`]);
      const order = ['.tools', '.solver', '.bento', '.pro', '.faq'];
      return order
        .slice(1)
        .map(
          (name, i) =>
            pad(order[i], 'Bottom') + (i === 0 ? pad('.gal', 'Bottom') : 0) + pad(name, 'Top'),
        );
    });
    expect(new Set(gaps.map(Math.round)).size, `${gaps} bei ${width} px`).toBe(1);
    // Startbereich: über und unter dem ersten Block gleich viel Luft
    const hero = await tab.evaluate(() => {
      const box = (name) => document.querySelector(name).getBoundingClientRect();
      const top = box('.hero-top');
      return [top.top - box('.hero').top, box('.eq').top - top.bottom];
    });
    expect(Math.abs(hero[0] - hero[1]), `Startbereich bei ${width} px`).toBeLessThanOrEqual(1);
  }
});

test('Hilfe: Überschrift mit einem Satz je Zeile', async ({ page: tab }, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  for (const path of ['hilfe', 'en/support'])
    for (const width of [320, 375, 390, 820, 1280, 1792, 2560]) {
      await tab.setViewportSize({ width, height: 900 });
      await tab.goto(path);
      const lines = await tab.locator('h1').evaluate((title) => {
        const height = parseFloat(getComputedStyle(title).lineHeight);
        return Math.round(title.getBoundingClientRect().height / height);
      });
      expect(lines, `${path} bei ${width} px`).toBe(2);
    }
});

test('Kostenlos und Pro: Boards und Texte bündig, Karten im Maß der App', async ({
  page: tab,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  for (const path of ['', 'en/'])
    for (const width of [320, 390, 768, 820, 1280, 1792, 2560]) {
      await tab.setViewportSize({ width, height: 1000 });
      await tab.goto(path);
      const plans = await tab.locator('.plan').evaluateAll((list) =>
        list.map((plan) => {
          const box = (element) => {
            // Lage ohne Bewegung: Versatz im Dokument statt sichtbarer Lage
            let [x, y] = [0, 0];
            for (let e = element; e; e = e.offsetParent)
              [x, y] = [x + e.offsetLeft, y + e.offsetTop];
            return { x, y, w: element.offsetWidth, h: element.offsetHeight };
          };
          return {
            box: box(plan),
            cards: [...plan.querySelectorAll('.pc')].map(box),
            texts: [...plan.querySelectorAll('h3, .price, .plan-text')].map(box),
            wide: plan.scrollWidth - plan.clientWidth,
          };
        }),
      );
      const where = `${path || 'start'} bei ${width} px`;
      for (const { box, cards, texts, wide } of plans) {
        expect(cards, where).toHaveLength(5);
        expect(wide, where).toBeLessThanOrEqual(1);
        const last = cards[4];
        expect(Math.abs(cards[0].x - box.x), where).toBeLessThanOrEqual(1);
        expect(Math.abs(last.x + last.w - box.x - box.w), where).toBeLessThanOrEqual(2);
        for (const text of texts) expect(Math.abs(text.x - box.x), where).toBeLessThanOrEqual(1);
        for (const card of cards) {
          expect(card.y, where).toBe(cards[0].y);
          expect(Math.abs(card.w / card.h - 64 / 72), where).toBeLessThan(0.02);
        }
      }
      // Zusammen stehen die Boards genau in der Mitte der Seite
      const [free, pro] = plans.map((plan) => plan.box);
      const [first, last] = width > 640 ? [pro, free] : [free, pro];
      // Nebeneinander steht Kostenlos rechts, untereinander oben
      if (width > 640) expect(free.x, where).toBeGreaterThan(pro.x);
      else expect(free.y, where).toBeLessThan(pro.y);
      const middle = (first.x + last.x + last.w) / 2;
      const page = await tab.evaluate(() => document.documentElement.clientWidth / 2);
      expect(Math.abs(middle - page), where).toBeLessThanOrEqual(1);
      if (width > 640)
        plans[0].texts.forEach((text, i) => expect(text.y, where).toBe(plans[1].texts[i].y));
    }
});

test('Solver: Die drei Kennzahlen stehen am Mac nebeneinander', async ({ page: tab }, info) => {
  test.skip(info.project.name !== 'desktop', 'einmal genügt');
  for (const path of ['', 'en/'])
    for (const width of [768, 1024, 1280, 1440, 1792]) {
      await tab.setViewportSize({ width, height: 900 });
      await tab.goto(path);
      const tops = await tab
        .locator('.kpis > div')
        .evaluateAll((list) => list.map((item) => item.offsetTop));
      expect(new Set(tops).size, `${path || 'start'} bei ${width} px`).toBe(1);
    }
});

test('Pro: Überschrift, Satz und erstes Board beginnen an derselben Kante', async ({
  page: tab,
}) => {
  for (const path of ['', 'en/']) {
    await tab.goto(path);
    const [title, lead, ...plans] = await tab
      .locator('#pro-title, .pro-head .lead, .plan')
      .evaluateAll((list) => list.map((item) => item.getBoundingClientRect().left));
    const board = Math.min(...plans);
    expect(Math.abs(title - board)).toBeLessThanOrEqual(1);
    expect(Math.abs(lead - board)).toBeLessThanOrEqual(1);
  }
});

test('Werkzeuge: breite Kacheln passen zu den schmalen', async ({ page }) => {
  await page.goto('');
  const m = await page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect();
    const tools = [...document.querySelectorAll('.tool')];
    const gaps = tools.slice(1).map((el, i) => box(el).left - box(tools[i]).right);
    const narrow = document.querySelector('.tool:not(.tool-wide)');
    const landscape = document.querySelector('.tool-landscape');
    const image = box(landscape.querySelector('img'));
    return {
      phone: window.innerWidth <= 600,
      gaps,
      narrow: box(narrow).width,
      wide: [...document.querySelectorAll('.tool-wide')].map((el) => box(el).width),
      single: box(narrow.querySelector('img')).width,
      trio: [...document.querySelectorAll('.tool-trio img')].map((el) => box(el).width),
      offCenter: image.left + image.width / 2 - (box(landscape).left + box(landscape).width / 2),
    };
  });
  for (const gap of m.gaps) expect(gap).toBeCloseTo(m.gaps[0], 0);
  for (const wide of m.wide) {
    expect(Math.abs(wide - (m.phone ? m.narrow : 2 * m.narrow + m.gaps[0]))).toBeLessThan(1);
  }
  // Auf dem Handy zählt nur die mittlere Aufnahme, die anderen stehen kleiner dahinter
  for (const width of m.phone ? [m.trio[1]] : m.trio) {
    expect(Math.abs(width - m.single)).toBeLessThan(1);
  }
  expect(Math.abs(m.offCenter)).toBeLessThan(1);
});

test('Startseite: gleicher Abstand zwischen Überschrift und Inhalt', async ({ page }) => {
  await page.goto('');
  const m = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    const gap = (above, below) => Math.round(box(below).top - box(above).bottom);
    return {
      width: window.innerWidth,
      flow: gap('.flow h2', '.steps'),
      tools: gap('.tools-head', '.gal .tool'),
      bento: gap('.bento h2', '.bento-grid'),
    };
  });
  const expected = m.width <= 600 ? 48 : 64;
  expect(m.tools).toBe(expected);
  expect(m.bento).toBe(expected);
  // Ab dem iPad steht daneben das mitlaufende Handy, dort ist der Abstand bewusst größer
  expect(m.flow).toBe(m.width > 600 ? 80 : expected);
});

test('iPad im Querformat: Ergebnis steht neben dem Raster', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('');
  const m = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    return {
      gridRight: box('.eq-grid').right,
      gridHeight: box('.eq-grid').height,
      resultLeft: box('.eq-read').left,
      solverText: box('.solver-text').right,
      solverCard: box('.gto').left,
    };
  });
  expect(m.resultLeft).toBeGreaterThan(m.gridRight);
  expect(m.gridHeight).toBeLessThan(700);
  expect(m.solverCard).toBeGreaterThan(m.solverText);
});

test('iPhone im Querformat: Handy und Ergebnis passen ins Bild', async ({ page }) => {
  await page.setViewportSize({ width: 852, height: 343 });
  await page.goto('');
  const m = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    return {
      heroPhoneBottom: box('.hero-phones .hp-front').bottom,
      gridRight: box('.eq-grid').right,
      gridHeight: box('.eq-grid').height,
      resultLeft: box('.eq-read').left,
      resultHeight: box('.eq-read').height,
      stagePhone: box('.phone-stage .phone').height,
      screen: window.innerHeight,
    };
  });
  expect(m.heroPhoneBottom).toBeLessThanOrEqual(m.screen);
  expect(m.resultLeft).toBeGreaterThan(m.gridRight);
  expect(m.gridHeight).toBeLessThanOrEqual(m.screen);
  expect(m.resultHeight).toBeLessThanOrEqual(m.screen - 56);
  expect(m.stagePhone).toBeGreaterThan(0);
  expect(m.stagePhone).toBeLessThanOrEqual(m.screen - 56);

  await page.locator('.menu-btn').click();
  const menu = await page.locator('.nav-links').boundingBox();
  expect(menu.y + menu.height).toBeLessThanOrEqual(m.screen);
});

test('iPad im Hochformat: Raster, Ablauf und Pro stehen nebeneinander', async ({ page }) => {
  for (const width of [744, 820]) {
    await page.setViewportSize({ width, height: 1026 });
    await page.goto('');
    const m = await page.evaluate(() => {
      const box = (sel) => document.querySelector(sel).getBoundingClientRect();
      return {
        gridRight: box('.eq-grid').right,
        resultLeft: box('.eq-read').left,
        stepsRight: box('.steps').right,
        phoneLeft: box('.phone-stage .phone').left,
        plans: [...document.querySelectorAll('.plan')].map((p) => p.getBoundingClientRect().top),
      };
    });
    expect(m.resultLeft).toBeGreaterThan(m.gridRight);
    expect(m.phoneLeft).toBeGreaterThan(m.stepsRight);
    expect(Math.abs(m.plans[0] - m.plans[1])).toBeLessThan(1);
  }
});

test('Mac: Die Karte mit dem Raster passt ganz ins Fenster', async ({ page }) => {
  for (const [width, height] of [
    [1280, 680],
    [1470, 800],
    [1792, 980],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('');
    const card = await page.locator('.eq').boundingBox();
    expect(card.height).toBeLessThanOrEqual(height - 56);
  }
});

test('iPhone im Hochformat: Prozentwert bleibt beim Antippen des Rasters im Bild', async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 660 });
  await page.goto('');
  const m = await page.evaluate(() => {
    const box = (sel) => document.querySelector(sel).getBoundingClientRect();
    return {
      value: box('.eq-val').top,
      gridTop: box('.eq-grid').top,
      gridBottom: box('.eq-grid').bottom,
      stats: box('.stats').top,
    };
  });
  expect(m.gridBottom - m.value).toBeLessThanOrEqual(660 - 56);
  expect(m.gridTop).toBeGreaterThan(m.value);
  expect(m.stats).toBeGreaterThan(m.gridBottom);
});

test('Finger: Inhaltsverzeichnis und Sprachwahl mindestens 44px hoch', async ({
  browser,
}, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const [width, height] of [
    [393, 852],
    [820, 1180],
    [1180, 820],
  ]) {
    const page = await browser.newPage({
      baseURL: info.project.use.baseURL,
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    for (const path of ['datenschutz', 'en/privacy']) {
      await page.goto(path);
      const heights = await page
        .locator('.toc a')
        .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
      if (width < 601) continue;
      // Die Trefferfläche reicht über den sichtbaren Knopf hinaus
      const hits = await page.locator('.seg a').evaluateAll((links) =>
        links.map((link) => {
          const box = link.getBoundingClientRect();
          const middle = box.top + box.height / 2;
          return [middle - 21, middle + 21].every(
            (y) => document.elementFromPoint(box.left + box.width / 2, y) === link,
          );
        }),
      );
      expect(hits).toEqual([true, true]);
    }
    await page.close();
  }
});
