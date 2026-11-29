/* web-studio runtime — ws.js  (point d'entrée, sans dépendance)
 * <link rel="stylesheet" href="runtime/ws.css"><script type="module" src="runtime/ws.js"></script>
 * Garde-fous : la classe .ws-js (qui masque les éléments avant leur révélation) n'est posée qu'APRÈS une
 * initialisation réussie ; en cas d'erreur elle est retirée et tout le contenu reste visible.
 * Un bouton « Animations » (WCAG 2.2.2) met en pause tous les mouvements > 5 s. */
import { initShaders, glInfo, regionList } from './gl.js';
import { initScroll } from './scroll.js';
import { initPointer } from './pointer.js';
import { initText } from './text.js';
import { metrics, prefs, budget, onPrefsChange } from './scheduler.js';

const root = document.documentElement;

function pauseButton() {
  if (document.querySelector('[data-ws-pause]') || !document.querySelector('[data-fx~="shader"], [data-scroll~="marquee"], [data-fx~="border"]')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ws-pause'; b.setAttribute('data-ws-pause', ''); b.setAttribute('aria-pressed', 'false');
  b.textContent = 'Pause des animations';
  Object.assign(b.style, { position: 'fixed', right: '12px', bottom: '12px', zIndex: 2147483000, minHeight: '44px', padding: '0 16px', font: '600 14px/1 system-ui,sans-serif', borderRadius: '999px', border: '1px solid currentColor', background: 'rgb(0 0 0 / .72)', color: '#fff', cursor: 'pointer' });
  b.addEventListener('click', () => { const on = !root.hasAttribute('data-ws-reduce'); root.toggleAttribute('data-ws-reduce', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Reprendre les animations' : 'Pause des animations'; try { localStorage.setItem('ws-pause', on ? '1' : '0'); } catch (e) { /* stockage indisponible */ } });
  try { if (localStorage.getItem('ws-pause') === '1' && !prefs.reducedMotion) { root.setAttribute('data-ws-reduce', ''); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Reprendre les animations'; } } catch (e) { /* ignore */ }
  document.body.append(b);
}

export function init() {
  try {
    initText();
    initShaders();
    initScroll();
    initPointer();
    pauseButton();
    root.classList.add('ws-js');                     // seulement après réussite
    root.dataset.wsReady = '1';
  } catch (err) {
    root.classList.remove('ws-js'); root.dataset.wsReady = 'error'; console.error('[web-studio]', err);
  }
  window.__ws = { metrics, glInfo, regions: regionList, prefs, budget, version: '0.1.0' };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
