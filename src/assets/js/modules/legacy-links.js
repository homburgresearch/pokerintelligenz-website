// Alte Links wie datenschutz.html#english führen auf die englische Seite.
export function initLegacyLinks() {
  const root = document.documentElement;
  const alt = root.dataset.altUrl;
  if (root.lang === 'de' && alt && /^#english$/i.test(window.location.hash)) {
    window.location.replace(alt);
  }
}
