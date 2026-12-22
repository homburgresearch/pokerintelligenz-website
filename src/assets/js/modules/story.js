// Ablauf auf der Startseite. Auf breiten Bildschirmen stehen Text und iPhone fest
// nebeneinander (Klasse „pinned“), beim Scrollen wechseln beide gemeinsam.
// Sonst laufen die Schritte normal untereinander.
export function initStory() {
  const grid = document.querySelector('.flow-grid');
  const steps = [...document.querySelectorAll('.step')];
  if (!grid || !steps.length) return;

  const list = grid.querySelector('.steps');
  const images = [...document.querySelectorAll('.phone img')];
  const glow = document.querySelector('.glow');
  let current = -1;
  const show = (index) => {
    if (index === current) return;
    current = index;
    steps.forEach((step, i) => step.classList.toggle('on', i === index));
    images.forEach((image, i) => image.classList.toggle('on', i === index));
    if (glow)
      glow.style.background = `radial-gradient(circle, ${steps[index].dataset.glow}, transparent 65%)`;
  };

  // Der Weg, den die Bühne fest steht, ist gleichmäßig auf die Schritte verteilt
  const update = () => {
    const track = grid.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(list).top) || 0;
    const way = track.height - list.offsetHeight;
    if (way < 1) {
      // Schritte untereinander: Es gilt der, der der Mitte des Fensters am nächsten ist
      const distance = steps.map((step) => {
        const box = step.getBoundingClientRect();
        return Math.abs(box.top + box.height / 2 - window.innerHeight / 2);
      });
      show(distance.indexOf(Math.min(...distance)));
      return;
    }
    const progress = (top - track.top) / way;
    show(Math.min(steps.length - 1, Math.max(0, Math.floor(progress * steps.length))));
  };

  grid.classList.add('pinned');
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  update();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
}
