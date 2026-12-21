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
// oder Tasten. Bewusst nicht „wheel“: Ein Mac-Trackpad meldet schon beim Auflegen der
// Finger und noch Sekunden nach einem Wisch kleine Scroll-Ereignisse. Der Sprung brach
// dann sofort ab, die Adresse zeigte #tools, die Seite blieb stehen.
for (const type of ['touchstart', 'keydown']) {
  window.addEventListener(
    type,
    () => {
      running++;
      log(`${type}: laufender Sprung gestoppt`);
    },
    { passive: true },
  );
}

export function initAnchors() {
  // In der Erfassungsphase, also bevor andere Skripte den Klick bekommen: Werkzeuge im
  // Browser, die auf Text unter dem Mauszeiger reagieren, schlucken sonst den Klick auf
  // das Wort (darunter ging es, auf dem Wort nicht). Bewusst ohne Prüfung auf
  // defaultPrevented, aus demselben Grund.
  window.addEventListener(
    'click',
    (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = event.target.closest('a[href*="#"]');
      if (!link) return;
      const url = new URL(link.href, window.location.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        !url.hash
      )
        return;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!scrollToId(id, true)) return;
      event.preventDefault();
      if (window.location.hash !== url.hash) history.pushState(null, '', url.hash);
      // Für Tastatur und VoiceOver: Fokus an das Ziel, ohne erneut zu springen
      const target = document.getElementById(id);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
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
