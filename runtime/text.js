/* web-studio runtime — text.js
 * data-split="chars" | "words" : splits the text into words (masked) and animatable characters.
 * The original text stays accessible: the container gets aria-label, the fragments are aria-hidden. */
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
    // A word wider than its box is never broken mid-word (CSS: nowrap): shrink the whole title until the longest word fits.
    const fit = () => {
      el.style.fontSize = '';
      const max = Math.max(...[...el.querySelectorAll('.ws-w')].map((w) => w.getBoundingClientRect().width)), box = el.clientWidth;
      if (box && max > box) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * box / max * 0.98).toFixed(2)}px`;
    };
    fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit);
  });
}
