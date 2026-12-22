// Sprünge zu Abschnitten (#flow, #tools …) selbst ausführen.
// Das weiche Scrollen des Browsers („scroll-behavior: smooth“) bleibt in manchen
// Browsern zusammen mit scrollgesteuerten Animationen hängen. Deshalb fährt dieses
// Modul die Position mit einer eigenen Animation an, Bild für Bild, und rechnet das
// Ziel unterwegs nach, falls sich darüber noch etwas verschiebt.
import { reducedMotion } from './motion.js';

const GAP = 16;
let running = 0;

// Für die Messanzeige (?debug in der Adresse, modules/debug.js). Ohne sie passiert nichts.
const log = (text) => window.dispatchEvent(new CustomEvent('pi-debug', { detail: text }));

function navHeight() {
  return document.querySelector('.nav')?.getBoundingClientRect().height ?? 0;
}

function targetTop(target) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const top = target.getBoundingClientRect().top + window.scrollY - navHeight() - GAP;
  return Math.min(max, Math.max(0, top));
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function animateTo(getTop) {
  const id = ++running;
  const start = window.scrollY;
  const distance = Math.abs(getTop() - start);
  const duration = Math.min(1100, 450 + distance / 8);
  const begin = performance.now();
  log(
    `Sprung startet ${Math.round(start)} → ${Math.round(getTop())} in ${Math.round(duration)} ms`,
  );
  const step = (now) => {
    if (id !== running) {
      log(`Sprung abgebrochen bei ${Math.round(window.scrollY)}`);
      return; // ein neuer Sprung hat übernommen oder jemand scrollt selbst
    }
    const t = Math.min(1, (now - begin) / duration);
    window.scrollTo({ top: start + (getTop() - start) * ease(t), behavior: 'instant' });
    if (t < 1) requestAnimationFrame(step);
    else log(`Sprung fertig: ${Math.round(window.scrollY)} (Ziel ${Math.round(getTop())})`);
  };
  requestAnimationFrame(step);
}

function scrollToId(id, smooth) {
  const target = id && document.getElementById(id);
  log(
    `Ziel #${id}: ${target ? 'gefunden' : 'fehlt'}${smooth && reducedMotion.matches ? ', Bewegung reduziert' : ''}`,
  );
  if (!target) return false;
  if (smooth && !reducedMotion.matches) animateTo(() => targetTop(target));
  else window.scrollTo({ top: targetTop(target), behavior: 'instant' });
  return true;
}

// Wer selbst scrollt, hält eine laufende Sprung-Animation an: Finger auf dem Bildschirm
// oder eine Scroll-Taste. Bewusst nicht „wheel“: Ein Mac-Trackpad meldet schon beim
// Auflegen der Finger und noch Sekunden nach einem Wisch kleine Scroll-Ereignisse.
// Und nicht jede Taste: Cmd, Shift usw. (etwa für einen Screenshot) stoppen nichts.
const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
]);
window.addEventListener(
  'touchstart',
  () => {
    running++;
    log('touchstart: laufender Sprung gestoppt');
  },
  { passive: true },
);
window.addEventListener('keydown', (event) => {
  if (!SCROLL_KEYS.has(event.key)) return;
  running++;
  log(`Taste ${event.key}: laufender Sprung gestoppt`);
});

// Link zu einem Abschnitt derselben Seite, sonst null
function sectionLink(node) {
  const link = node instanceof Element ? node.closest('a[href*="#"]') : null;
  if (!link) return null;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin || url.pathname !== window.location.pathname)
    return null;
  return url.hash ? link : null;
}

export function initAnchors() {
  let lastFollowed = { link: null, time: 0 };

  const follow = (link, how) => {
    // Drücken-Loslassen und der Klick danach melden denselben Sprung: nur einmal ausführen
    const now = performance.now();
    if (lastFollowed.link === link && now - lastFollowed.time < 600) return true;
    const hash = new URL(link.href, window.location.href).hash;
    const id = decodeURIComponent(hash.slice(1));
    log(`Sprung über ${how}`);
    if (!scrollToId(id, true)) return false;
    lastFollowed = { link, time: now };
    if (window.location.hash !== hash) history.pushState(null, '', hash);
    // Für Tastatur und VoiceOver: Fokus an das Ziel, ohne erneut zu springen
    const target = document.getElementById(id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    return true;
  };

  const plain = (event) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

  // Klick (auch Tastatur und VoiceOver). In der Erfassungsphase und ohne Prüfung auf
  // defaultPrevented, damit andere Skripte im Browser den Sprung nicht verhindern.
  window.addEventListener(
    'click',
    (event) => {
      if (!plain(event)) return;
      const link = sectionLink(event.target);
      if (link && follow(link, 'click')) event.preventDefault();
    },
    true,
  );

  // Maus und Trackpad: Bewegt sich der Zeiger zwischen Drücken und Loslassen minimal,
  // macht Chrome aus dem Klick ein „Link ziehen“, und es kommt kein click. Auf dem Mac
  // passiert das mit dem Trackpad leicht. Deshalb gilt für alle Links, auch zu anderen
  // Seiten (Hilfe, DE/EN, App Store): Sie lassen sich nicht ziehen, und das Loslassen
  // über demselben Link zählt als Klick, falls Chrome selbst keinen meldet.
  const linkAt = (node) => (node instanceof Element ? node.closest('a[href]') : null);
  let pressed = null;
  let missingClick = 0;
  const press = (event) => {
    if (event.type === 'mousedown' && pressed) return; // pointerdown war schneller
    const mouse = event.pointerType === undefined || event.pointerType === 'mouse';
    pressed = mouse && plain(event) ? linkAt(event.target) : null;
  };
  const release = (event) => {
    const link = pressed;
    pressed = null;
    if (!link || linkAt(event.target) !== link) return;
    if (sectionLink(link)) {
      follow(link, event.type);
      return;
    }
    clearTimeout(missingClick);
    missingClick = setTimeout(() => {
      log('Kein click von Chrome, Link wird selbst geöffnet');
      link.click();
    }, 80);
  };
  window.addEventListener('pointerdown', press, true);
  window.addEventListener('mousedown', press, true);
  window.addEventListener('pointerup', release, true);
  window.addEventListener('mouseup', release, true);
  window.addEventListener('click', () => clearTimeout(missingClick), true);
  for (const link of document.querySelectorAll('a[href]')) link.draggable = false;
  window.addEventListener(
    'dragstart',
    (event) => {
      if (!linkAt(event.target)) return;
      event.preventDefault();
      log('Ziehen eines Links verhindert');
    },
    true,
  );

  // Kommt man von einer Unterseite mit #abschnitt, nach dem Laden genau ausrichten
  const fromHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) scrollToId(id, false);
  };
  if (window.location.hash) {
    if (document.readyState === 'complete') fromHash();
    else window.addEventListener('load', fromHash, { once: true });
  }
  // Zurück/Vor und Sprünge, die nicht über einen Klick auf der Seite kommen
  // (Adresszeile, Erweiterungen, die Links selbst öffnen) melden sich als popstate.
  window.addEventListener('popstate', () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) scrollToId(id, true);
    else if (reducedMotion.matches) window.scrollTo({ top: 0, behavior: 'instant' });
    else animateTo(() => 0);
  });
}
