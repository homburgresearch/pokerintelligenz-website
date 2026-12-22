// Matrix der 169 Starthände: Auswahl per Maus, Tastatur oder Tippen, dazu eine kurze Tour.
import { reducedMotion } from './motion.js';

const TOUR = ['AKs', 'AA', '72o', 'JTs', '55', 'KQo', 'A5s', 'T9s'];
// Pause nach eigener Bedienung, bevor die Tour weiterläuft
const RESUME_DELAY = 6000;
const TOUR_INTERVAL = 2600;
const TOTAL_COMBOS = 1326;

export function initMatrix() {
  const grid = document.querySelector('.eq-grid');
  if (!grid) return;

  const equity = JSON.parse(grid.dataset.eq);
  const order = Object.keys(equity).sort((a, b) => equity[b] - equity[a]);
  const { spade, heart, decimal = ',', percent = ' %' } = grid.dataset;
  // Vorlesbarer Name der Hand („Ass König suited“), Wörter aus i18n common.cards
  const names = JSON.parse(grid.dataset.cards || 'null');
  const spokenHand = (hand) => {
    if (!names) return hand;
    if (hand.length === 2) return names.pair.replace('{plural}', names.plural[hand[0]]);
    const pattern = hand[2] === 's' ? names.suited : names.offsuit;
    return pattern.replace('{r1}', names.ranks[hand[0]]).replace('{r2}', names.ranks[hand[1]]);
  };
  const format = (n, digits) => n.toFixed(digits).replace('.', decimal);
  const el = (id) => document.getElementById(id);
  const out = {
    c1: el('c1'),
    c2: el('c2'),
    name: el('h-name'),
    spoken: el('h-spoken'),
    eq: el('h-eq'),
    bar: el('h-bar'),
    rank: el('h-rank'),
    combos: el('h-combos'),
    prob: el('h-prob'),
  };

  const setCard = (card, rank, red) => {
    const color = red ? '#E0201A' : '#000000';
    card.style.color = color;
    // Wie in der App: Die Zehn steht als 10 auf der Karte, enger gesetzt.
    card.querySelector('span').textContent = rank === 'T' ? '10' : rank;
    card.classList.toggle('ten', rank === 'T');
    card.querySelector('svg').setAttribute('fill', color);
    card.querySelector('path').setAttribute('d', red ? heart : spade);
  };

  let current = null;
  const pick = (hand) => {
    if (hand === current || !(hand in equity)) return;
    current = hand;
    grid.querySelector('.cell[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    grid.querySelector(`[data-h="${hand}"]`)?.setAttribute('aria-pressed', 'true');
    const pair = hand.length === 2;
    const suited = hand[2] === 's';
    const combos = pair ? 6 : suited ? 4 : 12;
    const value = equity[hand];
    setCard(out.c1, hand[0], false);
    setCard(out.c2, hand[1], !suited);
    out.name.textContent = hand;
    if (out.spoken) out.spoken.textContent = spokenHand(hand);
    out.eq.textContent = `${format(value, 1)}${percent}`;
    out.bar.style.width = `${value}%`;
    out.rank.textContent = String(order.indexOf(hand) + 1);
    out.combos.textContent = String(combos);
    out.prob.textContent = `${format((combos / TOTAL_COMBOS) * 100, 2)}${percent}`;
  };

  let step = 0;
  let timer = null;
  let resume = null;
  let touched = false;
  let pointerInside = false;
  let visible = !('IntersectionObserver' in window);
  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (reducedMotion.matches || touched || !visible) return;
    timer = setInterval(() => {
      step = (step + 1) % TOUR.length;
      pick(TOUR[step]);
    }, TOUR_INTERVAL);
  };
  // Nach eigener Bedienung läuft die Tour erst nach einer Pause weiter, und nie, solange
  // die Maus oder der Tastaturfokus noch in der Matrix ist. Ein angetippter Knopf behält
  // in manchen Browsern den Fokus; das zählt nicht, nur sichtbarer Tastaturfokus.
  const keyboardInside = () =>
    grid.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  const resumeLater = () => {
    clearTimeout(resume);
    if (pointerInside || keyboardInside()) return;
    resume = setTimeout(() => {
      touched = false;
      const i = TOUR.indexOf(current);
      if (i >= 0) step = i;
      start();
    }, RESUME_DELAY);
  };
  const byUser = (event) => {
    const cell = event.target.closest('.cell');
    if (!cell) return;
    touched = true;
    stop();
    pick(cell.dataset.h);
    resumeLater();
  };

  // pointerover kommt vor pointerenter: Die Maus zählt schon hier als „in der Matrix“,
  // sonst plant byUser das Weiterlaufen, obwohl die Maus noch drin ist.
  grid.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerInside = true;
    byUser(event);
  });
  grid.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerInside = false;
    if (touched) resumeLater();
  });
  grid.addEventListener('focusin', byUser);
  grid.addEventListener('focusout', (event) => {
    if (touched && !grid.contains(event.relatedTarget)) resumeLater();
  });
  grid.addEventListener('click', byUser);
  reducedMotion.addEventListener?.('change', start);

  pick('AKs');
  // Die Tour läuft nur, solange die Matrix sichtbar ist.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    }).observe(grid);
  } else {
    start();
  }
}
