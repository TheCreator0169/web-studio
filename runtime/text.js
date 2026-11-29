/* web-studio runtime — text.js
 * data-split="chars" | "words" : découpe le texte en mots (masqués) et caractères animables.
 * Le texte d'origine reste accessible : le conteneur reçoit aria-label, les fragments sont aria-hidden. */
export function initText(scope = document) {
  scope.querySelectorAll('[data-split]').forEach((el) => {
    if (el.__split || el.dataset.split === 'fill') return; el.__split = 1;
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text); el.classList.add('ws-split');
    const mode = el.dataset.split; let i = 0; el.textContent = '';
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span'); w.className = 'ws-w'; w.setAttribute('aria-hidden', 'true');
      if (mode === 'words') { const c = document.createElement('span'); c.className = 'ws-c'; c.style.setProperty('--i', i++); c.textContent = word; w.append(c); }
      else [...word].forEach((ch) => { const c = document.createElement('span'); c.className = 'ws-c'; c.style.setProperty('--i', i++); c.textContent = ch; w.append(c); });
      el.append(w); if (wi < arr.length - 1) el.append(document.createTextNode(' '));
    });
  });
}
