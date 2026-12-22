// Ablauf auf der Startseite: Der sichtbare Schritt bestimmt das Bild im festen iPhone.
export function initStory() {
  const steps = [...document.querySelectorAll('.step')];
  if (!steps.length || !('IntersectionObserver' in window)) return;

  const images = [...document.querySelectorAll('.phone img')];
  const glow = document.querySelector('.glow');
  const show = (index) => {
    steps.forEach((step, i) => step.classList.toggle('on', i === index));
    images.forEach((image, i) => image.classList.toggle('on', i === index));
    if (glow)
      glow.style.background = `radial-gradient(circle, ${steps[index].dataset.glow}, transparent 65%)`;
  };

  show(0);
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => entry.isIntersecting && show(steps.indexOf(entry.target))),
    { rootMargin: '-45% 0px -45% 0px' },
  );
  steps.forEach((step) => observer.observe(step));
}
