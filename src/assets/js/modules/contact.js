// Kontaktformular auf der Hilfe-Seite. Vor dem Senden löst der Browser eine kleine
// Rechenaufgabe des Servers (etwa eine Sekunde, im Hintergrund). Menschen merken nichts,
// massenhafter Versand wird teuer. Gegenstück: App-Repo, deploy/kontakt/kontakt.py.
const MIN_AGE = 3200; // so alt muss die Aufgabe beim Senden mindestens sein
const MAX_AGE = 90 * 60 * 1000;
const TIMEOUT = 30000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Zahl finden, deren SHA-256 zusammen mit der Aufgabe mit „bits“ Nullen beginnt
async function solve(task, bits) {
  const encoder = new TextEncoder();
  for (let start = 0; ; start += 256) {
    const digests = await Promise.all(
      Array.from({ length: 256 }, (_, i) =>
        crypto.subtle.digest('SHA-256', encoder.encode(`${task}:${start + i}`)),
      ),
    );
    const hit = digests.findIndex((d) => new DataView(d).getUint32(0) >>> (32 - bits) === 0);
    if (hit >= 0) return start + hit;
  }
}

export function initContact() {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const button = form.querySelector('button');
  const status = form.querySelector('.contact-status');
  const { email, nachricht, website } = form.elements;
  const texts = JSON.parse(form.dataset.texts);
  const { url } = form.dataset;

  const request = async (path, options) => {
    const response = await fetch(url + path, { ...options, signal: AbortSignal.timeout(TIMEOUT) });
    const body = await response.json();
    if (!response.ok) throw Object.assign(new Error(body.code), { code: body.code });
    return body;
  };

  // Aufgabe holen und lösen, sobald jemand das Formular benutzt
  let prepared = null;
  const prepare = () => {
    if (prepared && Date.now() - prepared.at < MAX_AGE) return prepared.result;
    const current = { at: Date.now() };
    current.result = request('/aufgabe').then(async ({ aufgabe, bits }) => {
      const ready = Date.now() + MIN_AGE;
      return { aufgabe, loesung: await solve(aufgabe, bits), ready };
    });
    current.result.catch(() => {
      if (prepared === current) prepared = null;
    });
    prepared = current;
    return current.result;
  };
  form.addEventListener('focusin', () => prepare().catch(() => {}));

  const show = (text, field, isError = true) => {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
    for (const input of [email, nachricht]) {
      if (input === field) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    field?.focus();
  };
  const fail = (code) => {
    const field = { email, nachricht, links: nachricht }[code];
    show(texts.errors[code] ?? texts.errors.fehler, field);
  };

  const send = async () => {
    const { aufgabe, loesung, ready } = await prepare();
    await wait(Math.max(0, ready - Date.now()));
    prepared = null; // jede Aufgabe gilt nur einmal
    const body = new URLSearchParams({
      email: email.value.trim(),
      nachricht: nachricht.value.trim(),
      website: website.value,
      sprache: document.documentElement.lang,
      aufgabe,
      loesung,
    });
    await request('', { method: 'POST', body });
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    if (!email.value.trim() || !email.validity.valid) return fail('email');
    if (nachricht.value.trim().length < 10) return fail('nachricht');
    show('', null);
    button.disabled = true;
    button.textContent = texts.sending;
    try {
      // Aufgabe abgelaufen (etwa nach einem Neustart des Servers): einmal mit einer neuen versuchen
      await send().catch((error) => {
        if (error.code !== 'aufgabe') throw error;
        return send();
      });
      form.reset();
      show(texts.ok, null, false);
    } catch (error) {
      fail(error.code);
    } finally {
      button.disabled = false;
      button.textContent = texts.send;
    }
  });

  button.disabled = false;
}
