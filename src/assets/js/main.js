// Einstieg für alle Seiten. Jedes Modul prüft selbst, ob es auf der Seite etwas zu tun hat.
//
// Die Module werden einzeln geladen: Fällt eines aus (z. B. kurzer Serverfehler),
// laufen die anderen weiter, und das fehlende wird einmal neu versucht.
// Die Versionsnummer von main.js (?v=…) wird an jedes Modul gehängt, damit der Browser
// nie ein altes Modul aus dem Zwischenspeicher mit einer neuen Seite mischt.
const version = new URL(import.meta.url).search;

const modules = [
  ['legacy-links', 'initLegacyLinks'],
  ['menu', 'initMenu'],
  ['anchors', 'initAnchors'],
  ['spotlight', 'initSpotlight'],
  ['equity-matrix', 'initMatrix'],
  ['story', 'initStory'],
  ['gallery', 'initGallery'],
  ['contact', 'initContact'],
  ['mail', 'initMail'],
];
// Messanzeige nur mit ?debug in der Adresse
if (/[?&]debug\b/.test(window.location.search)) modules.unshift(['debug', 'initDebug']);

async function load(name, attempt = 1) {
  try {
    return await import(`./modules/${name}.js${version}`);
  } catch (error) {
    if (attempt >= 2) throw error;
    await new Promise((resolve) => setTimeout(resolve, 800));
    return load(name, attempt + 1);
  }
}

for (const [name, init] of modules) {
  load(name)
    .then((module) => module[init]())
    .catch((error) => console.error(`Modul ${name} konnte nicht geladen werden`, error));
}
