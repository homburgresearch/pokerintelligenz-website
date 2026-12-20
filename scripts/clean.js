// Löscht erzeugte Dateien: _site, Zwischenspeicher und Testergebnisse.
import { rm } from 'node:fs/promises';

for (const dir of ['_site', '.cache', 'test-results', 'playwright-report', '.lighthouseci']) {
  await rm(dir, { recursive: true, force: true });
}
console.log('Aufgeräumt.');
