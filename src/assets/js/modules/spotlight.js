// Lichtkegel im Kopfbereich der Startseite folgt der Maus
export function initSpotlight() {
  const hero = document.querySelector('.hero');
  if (!hero || !window.matchMedia('(hover: hover)').matches) return;
  hero.addEventListener('pointermove', (event) => {
    const box = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${Math.round(event.clientX - box.left)}px`);
    hero.style.setProperty('--my', `${Math.round(event.clientY - box.top)}px`);
  });
}
