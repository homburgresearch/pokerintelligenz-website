// Galerie der Werkzeuge: Pfeile blättern, am Anfang und Ende werden sie ausgegraut.
import { reducedMotion } from './motion.js';

export function initGallery() {
  const gallery = document.querySelector('.gal');
  if (!gallery) return;
  const prev = document.querySelector('.arw[data-dir="-1"]');
  const next = document.querySelector('.arw[data-dir="1"]');

  const update = () => {
    if (!prev || !next) return;
    prev.disabled = gallery.scrollLeft < 8;
    next.disabled = gallery.scrollLeft + gallery.clientWidth > gallery.scrollWidth - 8;
  };

  [prev, next].forEach((button) =>
    button?.addEventListener('click', () =>
      gallery.scrollBy({
        left: Number(button.dataset.dir) * gallery.clientWidth * 0.6,
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
      }),
    ),
  );
  gallery.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
