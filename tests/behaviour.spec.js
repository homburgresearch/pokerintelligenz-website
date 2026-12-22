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
  await expect(page.locator('#h-eq')).toHaveText('34.5%');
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

test.describe('Sprünge zu Abschnitten', () => {
  test('Chromes weiches Scrollen ist aus (hängt mit den Scroll-Animationen)', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.goto('');
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('auto');
  });

  test('Sprung über die Adresse landet unter der Navigation', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.goto('en/');
    for (const id of ['flow', 'tools', 'solver', 'pro']) {
      await page.evaluate((target) => {
        window.location.hash = target;
      }, id);
      await expect
        .poll(() =>
          page.evaluate((target) => {
            const nav = document.querySelector('.nav').getBoundingClientRect().bottom;
            // Abstand zum Ziel 16 px, auf ±2 px genau (Rundung bei Bruchteilen von Pixeln)
            return Math.abs(document.getElementById(target).getBoundingClientRect().top - nav - 16);
          }, id),
        )
        .toBeLessThanOrEqual(2);
    }
  });

  test('Sprung klappt, auch wenn ein fremdes Skript den Klick abfängt', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.goto('en/');
    // Wie manche Browser-Erweiterungen: Klick auf Text abfangen und verwerfen
    await page.evaluate(() =>
      document.addEventListener(
        'click',
        (event) => {
          event.preventDefault();
          event.stopPropagation();
        },
        true,
      ),
    );
    await page.locator('.nav-links a[href$="#tools"]').click();
    await expect(page).toHaveURL(/#tools$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const nav = document.querySelector('.nav').getBoundingClientRect().bottom;
          return Math.abs(document.getElementById('tools').getBoundingClientRect().top - nav - 16);
        }),
      )
      .toBeLessThanOrEqual(2);
  });

  test('Trackpad-Nachlauf bricht den Sprung nicht ab', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('en/');
    await page.locator('.nav-links a[href$="#flow"]').click();
    await page.waitForTimeout(1500);
    await page.locator('.nav-links a[href$="#tools"]').click();
    // Kleine Scroll-Ereignisse direkt nach dem Klick, wie ein Mac-Trackpad sie schickt
    for (let i = 0; i < 5; i++) {
      await page.mouse.wheel(0, 0.5);
      await page.waitForTimeout(30);
    }
    await expect(page).toHaveURL(/#tools$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const nav = document.querySelector('.nav').getBoundingClientRect().bottom;
          return Math.abs(document.getElementById('tools').getBoundingClientRect().top - nav - 16);
        }),
      )
      .toBeLessThanOrEqual(2);
  });

  test('Sprung klappt, wenn sich der Zeiger beim Klicken minimal bewegt (Trackpad)', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.goto('en/');
    const box = await page.locator('.nav-links a[href$="#tools"]').boundingBox();
    // Auf das Wort drücken, ein paar Pixel ziehen, loslassen: Chrome macht daraus sonst
    // „Link ziehen“ statt eines Klicks
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 6, box.y + box.height / 2 + 2, { steps: 4 });
    await page.mouse.up();
    await expect(page).toHaveURL(/#tools$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const nav = document.querySelector('.nav').getBoundingClientRect().bottom;
          return Math.abs(document.getElementById('tools').getBoundingClientRect().top - nav - 16);
        }),
      )
      .toBeLessThanOrEqual(2);
  });

  test('Cmd oder Shift stoppen einen laufenden Sprung nicht', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('en/');
    await page.locator('.nav-links a[href$="#tools"]').click();
    await page.keyboard.press('Shift');
    await page.keyboard.press('Meta');
    await expect
      .poll(() =>
        page.evaluate(() => {
          const nav = document.querySelector('.nav').getBoundingClientRect().bottom;
          return Math.abs(document.getElementById('tools').getBoundingClientRect().top - nav - 16);
        }),
      )
      .toBeLessThanOrEqual(2);
  });
});

test.describe('Links zu anderen Seiten, wenn der Zeiger beim Klicken wackelt', () => {
  const cases = [
    ['Support', 'en/', '.nav-links a[href$="support.html"]', /\/en\/support\.html$/],
    ['Sprache DE', 'en/', '.seg a[hreflang="de"]', /pokerintelligenz-website\/$/],
    ['Tools von der Hilfe aus', 'en/support.html', '.nav-links a[href$="#tools"]', /\/en\/#tools$/],
    ['Logo', 'en/support.html', '.brand', /\/en\/$/],
    ['Datenschutz im Footer', 'en/', '.foot a[href$="privacy.html"]', /\/en\/privacy\.html$/],
  ];
  for (const [name, from, selector, target] of cases) {
    test(name, async ({ page }, info) => {
      test.skip(info.project.name !== 'laptop', 'einmal genügt');
      await page.goto(from);
      const link = page.locator(selector);
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 6, y + 2, { steps: 4 });
      await page.mouse.up();
      await expect(page).toHaveURL(target);
    });
  }

  test('fehlt der click ganz, öffnet das Loslassen den Link', async ({ page }, info) => {
    test.skip(info.project.name !== 'laptop', 'einmal genügt');
    await page.goto('en/');
    const support = page.locator('.nav-links a[href$="support.html"]');
    // Die Module laden nach der Seite: warten, bis anchors.js die Links übernommen hat
    await expect(support).toHaveAttribute('draggable', 'false');
    // Nur Drücken und Loslassen melden, wie in der Messung am Mac, ohne click
    await support.evaluate((link) => {
      const options = { bubbles: true, button: 0, pointerType: 'mouse' };
      link.dispatchEvent(new PointerEvent('pointerdown', options));
      link.dispatchEvent(new PointerEvent('pointerup', options));
    });
    await expect(page).toHaveURL(/\/en\/support\.html$/);
  });
});

test('Große Bildschirme: Inhalt höchstens 1600 px breit und bündig mit dem Logo', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const [width, height] of [
    [1920, 1080],
    [2560, 1440],
    [3440, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('');
    const m = await page.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const [logo, title, matrix, grid] = ['.brand', 'h1', '.eq', '.eq-grid'].map(box);
      return {
        logo: logo.left,
        title: title.left,
        left: matrix.left,
        width: matrix.width,
        grid: grid.height,
      };
    });
    expect(m.width).toBeLessThanOrEqual(1600);
    expect(Math.abs(m.title - m.logo)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.left - m.logo)).toBeLessThanOrEqual(1);
    // Die Matrix passt samt Navigation auf den Bildschirm
    expect(m.grid).toBeLessThan(height - 72);
    // Schlusszeile bleibt einzeilig, Kacheln einer Reihe sind gleich hoch
    const rest = await page.evaluate(() => ({
      lines: document.querySelector('#final-title .sh').getClientRects().length,
      dark: document.querySelector('.b-dark').offsetHeight,
      suits: document.querySelector('.b-suits').offsetHeight,
    }));
    expect(rest.lines).toBe(1);
    expect(rest.suits).toBe(rest.dark);
  }
});

test('Ablauf: Text und Handy stehen in jedem Schritt nebeneinander', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  await page.goto('');
  await expect(page.locator('.flow-grid')).toHaveClass(/pinned/);
  const seen = new Set();
  for (let part = 0; part <= 10; part += 1) {
    await page.evaluate((share) => {
      const grid = document.querySelector('.flow-grid');
      const way = grid.offsetHeight - document.querySelector('.steps').offsetHeight;
      const top = grid.getBoundingClientRect().top + window.scrollY - 57;
      window.scrollTo({ top: top + way * share, behavior: 'instant' });
    }, part / 10);
    await page.waitForTimeout(80);
    const state = await page.evaluate(() => {
      const middle = (element) => {
        const box = element.getBoundingClientRect();
        return box.top + box.height / 2;
      };
      const index = (selector) =>
        [...document.querySelectorAll(selector)].findIndex((e) => e.classList.contains('on'));
      return {
        text: index('.step'),
        image: index('.phone img'),
        offset: Math.abs(
          middle(document.querySelector('.steps')) - middle(document.querySelector('.phone')),
        ),
      };
    });
    expect(state.text).toBe(state.image);
    expect(state.offset).toBeLessThanOrEqual(1);
    seen.add(state.text);
  }
  expect([...seen]).toEqual([0, 1, 2]);

  // Sehr niedriges Fenster: Schritte untereinander, das Bild passt trotzdem zum Text
  await page.setViewportSize({ width: 1280, height: 420 });
  for (const step of [0, 1, 2]) {
    await page
      .locator('.step')
      .nth(step)
      .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator('.phone img').nth(step)).toHaveClass(/on/);
  }
});
