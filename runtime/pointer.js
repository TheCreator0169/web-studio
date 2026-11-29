/* web-studio runtime — pointer.js
 * Pointer effects, active only with a fine pointer AND without reduced motion:
 *  data-fx="spot"      projecteur lumineux qui suit le curseur (--mx / --my)
 *  data-fx="tilt"      3D tilt (data-tilt = max degrees, 8 by default)
 *  data-fx="magnetic"  the element is pulled toward the pointer (data-magnet = max px, 14 by default)
 * Nothing is hidden behind a hover: everything stays usable by keyboard and touch. */
import { prefs } from './scheduler.js';

const fine = () => prefs.finePointer && !prefs.reducedMotion;

function spot(el) {
  el.addEventListener('pointermove', (e) => { if (!fine()) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); el.classList.add('ws-hover'); }, { passive: true });
  el.addEventListener('pointerleave', () => el.classList.remove('ws-hover'));
}
function tilt(el) {
  const max = parseFloat(el.dataset.tilt || '8');
  el.addEventListener('pointermove', (e) => { if (!fine()) return; const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; el.style.setProperty('--ry', `${(x * max * 2).toFixed(2)}deg`); el.style.setProperty('--rx', `${(-y * max * 2).toFixed(2)}deg`); }, { passive: true });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
}
function magnetic(el) {
  const max = parseFloat(el.dataset.magnet || '14');
  const reset = () => { el.style.transform = ''; };
  document.addEventListener('pointermove', (e) => {
    if (!fine()) return reset();
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, dist = Math.hypot(dx, dy), reach = Math.max(r.width, r.height) * 0.9;
    if (dist < reach) el.style.transform = `translate3d(${(dx / reach * max).toFixed(1)}px,${(dy / reach * max).toFixed(1)}px,0)`; else reset();
  }, { passive: true });
}
export function initPointer(scope = document) {
  scope.querySelectorAll('[data-fx~="spot"]').forEach(spot);
  scope.querySelectorAll('[data-fx~="tilt"]').forEach(tilt);
  scope.querySelectorAll('[data-fx~="magnetic"]').forEach(magnetic);
}
