// Einstieg für alle Seiten. Jedes Modul prüft selbst, ob es auf der Seite etwas zu tun hat.
import { initMenu } from './modules/menu.js';
import { initLegacyLinks } from './modules/legacy-links.js';
import { initSpotlight } from './modules/spotlight.js';
import { initMatrix } from './modules/equity-matrix.js';
import { initStory } from './modules/story.js';
import { initGallery } from './modules/gallery.js';

initLegacyLinks();
initMenu();
initSpotlight();
initMatrix();
initStory();
initGallery();
