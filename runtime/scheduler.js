/* web-studio runtime — scheduler.js
 * Une seule boucle requestAnimationFrame pour toute la page.
 * - préférences (mouvement réduit, transparence réduite, pointeur fin) lues à la source
 * - suspension onglet caché
 * - gouverneur de temps de trame : dégrade la résolution des effets si la page rame
 * Aucune dépendance. */
const root = document.documentElement;
const mq = (q) => (window.matchMedia ? matchMedia(q) : { matches: false, addEventListener() {} });
const mqReduce = mq('(prefers-reduced-motion: reduce)');
const mqTransp = mq('(prefers-reduced-transparency: reduce)');
const mqFine = mq('(hover: hover) and (pointer: fine)');
const mqContrast = mq('(prefers-contrast: more)');

/** Préférences vivantes. Les attributs data-ws-* servent aux tests et aux réglages manuels. */
export const prefs = {
  get reducedMotion() { return mqReduce.matches || root.hasAttribute('data-ws-reduce'); },
  get reducedTransparency() { return mqTransp.matches || root.hasAttribute('data-ws-opaque'); },
  get highContrast() { return mqContrast.matches || root.hasAttribute('data-ws-contrast'); },
  get finePointer() { return mqFine.matches; },
};

const listeners = new Set();
/** Appelle cb quand une préférence change (média ou attribut de test). */
export function onPrefsChange(cb) { listeners.add(cb); return () => listeners.delete(cb); }
const fire = () => { syncRoot(); listeners.forEach((cb) => cb(prefs)); };
[mqReduce, mqTransp, mqContrast].forEach((m) => m.addEventListener && m.addEventListener('change', fire));
new MutationObserver(fire).observe(root, { attributes: true, attributeFilter: ['data-ws-reduce', 'data-ws-opaque', 'data-ws-contrast'] });
function syncRoot() {
  root.classList.toggle('ws-reduce', prefs.reducedMotion);
  root.classList.toggle('ws-opaque', prefs.reducedTransparency);
}
syncRoot();

/** Gouverneur : scale ∈ {1, .75, .5}; level 0..3 (3 = effets secondaires coupés). */
export const budget = { scale: 1, level: 0, avg: 16.7, targetMs: 22 };
export const stats = { frames: 0, running: false, avgDt: 0, maxDt: 0, subs: 0, since: 0 };

const subs = new Map(); // fn -> {priority}
let raf = 0, last = 0, slow = 0, fast = 0;

/** Abonne fn(now, dt). priority 0 = essentiel, 1 = décoratif (coupé au niveau 3). */
export function subscribe(fn, priority = 0) {
  subs.set(fn, { priority });
  stats.subs = subs.size;
  ensure();
  return () => { subs.delete(fn); stats.subs = subs.size; };
}
function ensure() {
  if (raf || !subs.size || document.hidden) return;
  last = performance.now(); stats.running = true; stats.since = last;
  raf = requestAnimationFrame(loop);
}
function loop(now) {
  raf = 0;
  const dt = Math.min(now - last, 250); last = now;
  stats.frames++; stats.avgDt += (dt - stats.avgDt) * 0.05; if (dt > stats.maxDt) stats.maxDt = dt;
  // gouverneur
  budget.avg += (dt - budget.avg) * 0.08;
  if (budget.avg > budget.targetMs) { slow += dt; fast = 0; } else if (budget.avg < budget.targetMs * 0.8) { fast += dt; slow = 0; } else { slow = fast = 0; }
  if (slow > 1200 && budget.level < 3) { budget.level++; budget.scale = [1, 0.75, 0.5, 0.5][budget.level]; slow = 0; }
  else if (fast > 4000 && budget.level > 0) { budget.level--; budget.scale = [1, 0.75, 0.5, 0.5][budget.level]; fast = 0; }
  for (const [fn, o] of subs) { if (o.priority > 0 && budget.level >= 3) continue; fn(now, dt); }
  if (subs.size && !document.hidden) raf = requestAnimationFrame(loop); else stats.running = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; stats.running = false; } else ensure(); });

/** Relevé de métriques pour les tests : window.__ws.metrics() */
export function metrics(reset = false) {
  const m = { frames: stats.frames, avgDt: +stats.avgDt.toFixed(2), maxDt: +stats.maxDt.toFixed(1), level: budget.level, scale: budget.scale, subs: stats.subs, running: stats.running };
  if (reset) { stats.frames = 0; stats.maxDt = 0; }
  return m;
}

/** IntersectionObserver partagé avec marge, pour savoir qui est visible. */
const vis = new Map();
let io;
export function observeVisible(el, cb, margin = '120px') {
  io = io || new IntersectionObserver((entries) => entries.forEach((e) => { const f = vis.get(e.target); if (f) f(e.isIntersecting, e); }), { rootMargin: margin });
  vis.set(el, cb); io.observe(el);
  return () => { vis.delete(el); io.unobserve(el); };
}
