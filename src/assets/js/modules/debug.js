// Messanzeige für die Fehlersuche: erscheint nur mit ?debug in der Adresse.
// Zeigt die geladene Version und, was bei Klicks und Sprüngen wirklich passiert.
export function initDebug() {
  const box = document.createElement('pre');
  box.setAttribute('aria-hidden', 'true');
  Object.assign(box.style, {
    position: 'fixed',
    right: '12px',
    bottom: '12px',
    zIndex: '100',
    margin: '0',
    padding: '12px',
    maxWidth: 'min(520px, 90vw)',
    font: '12px/1.4 ui-monospace, Menlo, monospace',
    color: 'var(--text)',
    background: 'var(--surface)',
    border: '1px solid var(--separator)',
    borderRadius: 'var(--radius-small)',
    whiteSpace: 'pre-wrap',
    pointerEvents: 'none',
  });
  document.body.append(box);

  const version = new URL(import.meta.url).search.replace('?v=', '') || 'ohne';
  const lines = [];
  const t0 = performance.now();
  const add = (text) => {
    lines.push(`${String(Math.round(performance.now() - t0)).padStart(6)} ms  ${text}`);
    while (lines.length > 16) lines.shift();
    box.textContent = `Version ${version} · ${window.innerWidth}×${window.innerHeight} · y ${Math.round(window.scrollY)}\n${lines.join('\n')}`;
  };

  window.addEventListener('pi-debug', (event) => add(event.detail));
  const describe = (event) => {
    const el = event.target instanceof Element ? event.target : null;
    const link = el?.closest('a');
    return link ? `Link „${link.textContent.trim()}“` : (el?.tagName.toLowerCase() ?? '?');
  };
  for (const type of [
    'pointerdown',
    'mousedown',
    'pointerup',
    'mouseup',
    'pointercancel',
    'dragstart',
    'click',
  ]) {
    window.addEventListener(
      type,
      (e) => add(`${type} auf ${describe(e)} (${Math.round(e.clientX)}|${Math.round(e.clientY)})`),
      true,
    );
  }
  // Erst nach allen anderen: Hat jemand den Klick verworfen?
  window.addEventListener(
    'click',
    (e) => e.defaultPrevented && add('click wurde verworfen (preventDefault)'),
  );
  let wheel = 0;
  let wheelTimer = null;
  window.addEventListener(
    'wheel',
    (e) => {
      wheel += e.deltaY;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        add(`wheel Summe ${Math.round(wheel)}`);
        wheel = 0;
      }, 150);
    },
    { passive: true },
  );
  let scrollTimer = null;
  window.addEventListener(
    'scroll',
    () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => add(`scroll steht bei ${Math.round(window.scrollY)}`), 200);
    },
    { passive: true },
  );
  window.addEventListener('popstate', () => add(`popstate ${window.location.hash}`));
  window.addEventListener('hashchange', () => add(`hashchange ${window.location.hash}`));
  add('Messanzeige bereit');
}
