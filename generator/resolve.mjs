// Convertit un thème (OKLCH) en couleurs hex + dérivées (surface, inverse).
import { hex, contrast, rgbTriplet } from './color.mjs';
export function resolve(t) {
  const [L, C, h] = t.bg, d = t.mode === 'dark' ? .04 : -.04;
  const r = { bg: hex(t.bg), fg: hex(t.fg), muted: hex(t.muted), accent: hex(t.accent), onAccent: hex(t.onAccent), surface: hex([L + d, C, h]), sh: t.sh.map(hex) };
  // inverse : fond = texte du thème, texte = fond du thème ; muted = couleur la plus proche du fond qui tient 4,7:1 sur le fond inverse
  r.invBg = r.fg; r.invFg = r.bg; r.invMuted = r.bg;
  const [fL, fC] = t.fg, [bL, bC, bh] = t.bg;
  for (let k = 0; k <= 20; k++) { const x = k / 20, c = hex([bL + (fL - bL) * x, bC + (fC - bC) * x, bh]); if (contrast(c, r.invBg) < 4.7) break; r.invMuted = c; }
  // accent utilisable comme TEXTE courant : on éloigne la luminosité du fond jusqu'à 4,6:1 sur le fond ET sur la surface
  const [aL, aC, ah] = t.accent, dir = t.mode === 'dark' ? 1 : -1; r.accentText = r.accent;
  for (let k = 0; k <= 40; k++) { const c = hex([Math.min(1, Math.max(0, aL + dir * k * .01)), aC, ah]); r.accentText = c; if (contrast(c, r.bg) >= 4.6 && contrast(c, r.surface) >= 4.6) break; }
  r.fgRgb = rgbTriplet(r.fg);
  return r;
}
