/* web-studio runtime — scroll.js
 * Choreographie au défilement, SANS détournement du défilement natif.
 *  data-scroll="reveal"  (+ data-reveal=up|fade|blur|clip|left|right|scale, --d délai) : apparition
 *  data-scroll="pin"     section épinglée : variables --p (0..1) et --step, étapes .ws-step
 *  data-scroll="hscroll" galerie horizontale pilotée par le scroll vertical (--p, --dist)
 *  data-scroll="marquee" bande défilante dont la vitesse suit celle du scroll
 *  data-scroll="fill"    texte qui se remplit mot à mot
 *  data-scroll="stack"   cartes empilées qui se tassent
 *  data-count="1234"     compteur
 *  data-morph            la page prend --morph-bg / --morph-fg de la section visible
 * Mouvement réduit : tout est statique et visible (voir ws.css). */
import { subscribe, prefs, observeVisible, onPrefsChange } from './scheduler.js';

const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const live = new Set(); // éléments animés visibles à mettre à jour à chaque trame
let unsub = null, lastY = scrollY, vel = 0;

function tick(now, dt) {
  const y = scrollY; vel += ((y - lastY) / Math.max(dt, 1) - vel) * 0.2; lastY = y;
  const vh = innerHeight;
  root.style.setProperty('--ws-scroll', clamp(y / Math.max(1, root.scrollHeight - vh)).toFixed(4));
  for (const f of live) f(y, vh, dt);
}
function run() { if (!unsub && live.size) unsub = subscribe(tick, 0); }
function track(el, update) { // met à jour update() seulement tant que l'élément est (presque) visible
  let on = false;
  const fn = (y, vh, dt) => update(y, vh, dt);
  observeVisible(el, (v) => { if (v && !on) { live.add(fn); on = true; run(); } else if (!v && on) { live.delete(fn); on = false; update(scrollY, innerHeight, 0); } }, '200px');
  return fn;
}

/* ---- révélations ---- */
function initReveal(scope) {
  const els = [...scope.querySelectorAll('[data-scroll~="reveal"], .ws-split')];
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ws-in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ---- scène épinglée ---- */
function initPin(el) {
  const steps = [...el.querySelectorAll('.ws-step')];
  el.style.setProperty('--steps', Math.max(steps.length, 2));
  const bar = el.querySelector('.ws-pin-bar');
  track(el, () => {
    const r = el.getBoundingClientRect(), vh = innerHeight, total = Math.max(1, r.height - vh);
    const p = clamp(-r.top / total);
    el.style.setProperty('--p', p.toFixed(4));
    const idx = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.9999));
    if (el.dataset.step !== String(idx)) { el.dataset.step = idx; el.style.setProperty('--step', idx); steps.forEach((s, i) => { s.classList.toggle('on', i === idx); s.setAttribute('aria-hidden', i === idx ? 'false' : 'true'); }); }
  });
  steps.forEach((s, i) => { s.classList.toggle('on', i === 0); });
}

/* ---- galerie horizontale ---- */
function initHScroll(el) {
  const track_ = el.querySelector('.ws-hs-track'); if (!track_) return;
  const measure = () => {
    const dist = Math.max(0, track_.scrollWidth - innerWidth);
    el.style.setProperty('--dist', dist);
    el.style.setProperty('--ws-hs-h', `${dist + innerHeight}px`);
  };
  measure(); new ResizeObserver(measure).observe(track_); addEventListener('resize', measure);
  track(el, () => { const r = el.getBoundingClientRect(); const total = Math.max(1, r.height - innerHeight); el.style.setProperty('--p', clamp(-r.top / total).toFixed(4)); });
}

/* ---- marquee piloté par la vélocité ---- */
function initMarquee(el) {
  const t = el.querySelector('.ws-mq-track'); if (!t) return;
  const base = parseFloat(el.dataset.speed || '40'); // px/s
  if (!t.dataset.cloned) { t.append(...[...t.children].map((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; })); t.dataset.cloned = '1'; }
  let off = 0, w = 0; const measure = () => { w = t.scrollWidth / 2; }; measure(); new ResizeObserver(measure).observe(t);
  track(el, (y, vh, dt) => { if (!dt) return; off += (base + Math.abs(vel) * 220) * (dt / 1000) * (el.dataset.dir === 'right' ? -1 : 1); if (w) off = ((off % w) + w) % w; t.style.transform = `translate3d(${-off}px,0,0)`; });
}

/* ---- texte qui se remplit ---- */
function initFill(el) {
  if (!el.dataset.split) { const words = el.textContent.trim().split(/\s+/); el.textContent = ''; words.forEach((w, i) => { const s = document.createElement('span'); s.className = 'ws-fw'; s.textContent = w + ' '; el.append(s); }); el.dataset.split = '1'; el.classList.add('ws-fill'); }
  const ws = [...el.querySelectorAll('.ws-fw')];
  track(el, () => { const r = el.getBoundingClientRect(), vh = innerHeight; const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.45)); const n = Math.round(p * ws.length); ws.forEach((s, i) => s.classList.toggle('on', i < n)); });
}

/* ---- pile de cartes ---- */
function initStack(el) {
  const cards = [...el.children]; el.classList.add('ws-stack');
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  track(el, () => { cards.forEach((c, i) => { const next = cards[i + 1]; if (!next) return; const r = next.getBoundingClientRect(), top = 88 + (i + 1) * 17; const p = clamp(1 - (r.top - top) / (innerHeight * 0.7)); c.style.setProperty('--s', (1 - p * 0.06).toFixed(4)); }); });
}

/* ---- compteurs ---- */
function initCount(el) {
  const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, fmt = (v) => v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  el.textContent = fmt(to); // sans JS ni animation : la valeur finale est déjà là
  if (prefs.reducedMotion) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(), d = 1400; el.textContent = fmt(0); const step = (n) => { const k = clamp((n - t0) / d); el.textContent = fmt(to * ease(k)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: 0.5 });
  io.observe(el);
}

/* ---- morphing du thème par section ---- */
function initMorph(scope) {
  const secs = [...scope.querySelectorAll('[data-morph]')]; if (!secs.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const s = getComputedStyle(e.target); const bg = s.getPropertyValue('--morph-bg').trim(), fg = s.getPropertyValue('--morph-fg').trim(); if (bg) root.style.setProperty('--ws-bg', bg); if (fg) root.style.setProperty('--ws-fg', fg); }), { rootMargin: '-45% 0px -45% 0px' });
  secs.forEach((s) => io.observe(s));
}

export function initScroll(scope = document) {
  initReveal(scope);
  const only = (sel, fn) => scope.querySelectorAll(sel).forEach((el) => { if (!el.__ws) { el.__ws = 1; fn(el); } });
  only('[data-scroll~="pin"]', initPin);
  only('[data-scroll~="hscroll"]', initHScroll);
  only('[data-scroll~="marquee"]', initMarquee);
  only('[data-scroll~="fill"]', initFill);
  only('[data-scroll~="stack"]', initStack);
  only('[data-count]', initCount);
  initMorph(scope);
  onPrefsChange(() => { /* en mouvement réduit les variables restent mais le CSS neutralise les effets */ });
}
