// Kontaktformular: Der Dienst wird hier nachgestellt, es geht nie eine echte Mail raus.
import { createHash } from 'node:crypto';
import { test, expect } from '@playwright/test';

const SERVICE = '**/kontakt**';

/** Stellt den Dienst nach. `answers`: Antworten auf das Senden, der Reihe nach. */
async function fakeService(page, answers = [[200, 'ok']]) {
  const sent = [];
  await page.route(SERVICE, async (route) => {
    const headers = { 'Access-Control-Allow-Origin': '*' };
    const { pathname } = new URL(route.request().url());
    if (pathname === '/kontakt/aufgabe') {
      return route.fulfill({ headers, json: { aufgabe: `a${sent.length}`, bits: 8 } });
    }
    if (pathname !== '/kontakt') return route.fallback();
    sent.push(Object.fromEntries(new URLSearchParams(route.request().postData())));
    const [status, code] = answers[Math.min(sent.length, answers.length) - 1];
    return route.fulfill({ status, headers, json: { code } });
  });
  return sent;
}

const fill = async (page, email = 'gast@example.com', text = 'Der Solver rechnet zu lange.') => {
  await page.locator('#contact-email').fill(email);
  await page.locator('#contact-message').fill(text);
  await page.locator('.contact-form button').click();
};

for (const [path, thanks, lang] of [
  ['support.html', 'Danke', 'de'],
  ['en/support.html', 'Thanks', 'en'],
]) {
  test(`${path}: Nachricht wird gesendet`, async ({ page }) => {
    const sent = await fakeService(page);
    await page.goto(path);
    await fill(page);
    await expect(page.locator('.contact-status')).toContainText(thanks, { timeout: 15000 });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ email: 'gast@example.com', website: '', sprache: lang });
    // Die Rechenaufgabe ist wirklich gelöst: 8 Nullen am Anfang
    const hash = createHash('sha256').update(`${sent[0].aufgabe}:${sent[0].loesung}`).digest();
    expect(hash[0]).toBe(0);
    await expect(page.locator('#contact-message')).toHaveValue('');
  });
}

test('Falsche Eingaben werden gemeldet und nicht gesendet', async ({ page }) => {
  const sent = await fakeService(page);
  await page.goto('support.html');
  await fill(page, 'gast');
  await expect(page.locator('.contact-status')).toContainText('E-Mail-Adresse stimmt nicht');
  await expect(page.locator('#contact-email')).toBeFocused();
  await fill(page, 'gast@example.com', 'kurz');
  await expect(page.locator('.contact-status')).toContainText('zwischen 10 und');
  await expect(page.locator('#contact-message')).toHaveAttribute('aria-invalid', 'true');
  expect(sent).toHaveLength(0);
});

test('Bei einem Fehler bleibt der Text stehen, eine abgelaufene Aufgabe wird erneuert', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  const sent = await fakeService(page, [
    [400, 'aufgabe'],
    [502, 'versand'],
    [429, 'zu_viele'],
  ]);
  await page.goto('support.html');
  await fill(page);
  const status = page.locator('.contact-status');
  await expect(status).toContainText('nicht geklappt', { timeout: 15000 });
  expect(sent.map((s) => s.aufgabe)).toEqual(['a0', 'a1']);
  await expect(page.locator('#contact-message')).toHaveValue('Der Solver rechnet zu lange.');
  await page.locator('.contact-form button').click();
  await expect(status).toContainText('in einer Stunde', { timeout: 15000 });
});

test('Im Quelltext steht keine E-Mail-Adresse', async ({ request }) => {
  for (const path of ['support.html', 'impressum.html', 'datenschutz.html', 'en/support.html']) {
    expect(await (await request.get(path)).text()).not.toMatch(/mailto:|[\w.]+@[\w-]+\.\w{2,}/);
  }
});

test('Impressum zeigt alle Pflichtangaben', async ({ page }) => {
  for (const path of ['impressum.html', 'en/legal-notice.html']) {
    await page.goto(path);
    const main = page.locator('main');
    for (const text of ['Homburg GmbH', 'Dodeshausweg 19', 'Norbert Homburg', 'HRB 144042 B']) {
      await expect(main).toContainText(text);
    }
    await expect(main).toContainText('DE286090716');
    await expect(main).toContainText('WhatsApp: @homburg');
    // Pflicht nach § 5 DDG: E-Mail-Adresse, im Browser lesbar und anklickbar
    await expect(main.locator('a[href^="mailto:"]')).toHaveText(/^\S+@\S+\.com$/);
  }
});

test('Impressum: vier Kacheln als 2×2, auf jedem breiten Bildschirm', async ({ page }, info) => {
  test.skip(info.project.name !== 'laptop', 'einmal genügt');
  for (const width of [1100, 1440, 1792, 2560]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('impressum.html');
    const rows = await page.locator('.imp').evaluateAll((cards) => cards.map((c) => c.offsetTop));
    expect(rows[0]).toBe(rows[1]);
    expect(rows[2]).toBe(rows[3]);
    expect(rows[2]).toBeGreaterThan(rows[0]);
  }
});
