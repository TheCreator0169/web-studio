// Converts a theme (OKLCH) into hex colors + derived ones (surface, inverse).
import { hex, contrast, rgbTriplet } from './color.mjs';
export function resolve(t) {
  const [L, C, h] = t.bg, d = t.mode === 'dark' ? .04 : -.04;
  const r = { bg: hex(t.bg), fg: hex(t.fg), muted: hex(t.muted), accent: hex(t.accent), onAccent: hex(t.onAccent), surface: hex([L + d, C, h]), sh: t.sh.map(hex) };
  // inverse: background = theme text, text = theme background; muted = color closest to the background that holds 4.7:1 on the inverse background
  r.invBg = r.fg; r.invFg = r.bg; r.invMuted = r.bg;
  const [fL, fC] = t.fg, [bL, bC, bh] = t.bg;
  for (let k = 0; k <= 20; k++) { const x = k / 20, c = hex([bL + (fL - bL) * x, bC + (fC - bC) * x, bh]); if (contrast(c, r.invBg) < 4.7) break; r.invMuted = c; }
  // accent usable as body TEXT: lightness is moved away from the background until 4.6:1 on the background AND on the surface
  const [aL, aC, ah] = t.accent, dir = t.mode === 'dark' ? 1 : -1; r.accentText = r.accent;
  for (let k = 0; k <= 40; k++) { const c = hex([Math.min(1, Math.max(0, aL + dir * k * .01)), aC, ah]); r.accentText = c; if (contrast(c, r.bg) >= 4.6 && contrast(c, r.surface) >= 4.6) break; }
  r.fgRgb = rgbTriplet(r.fg);
  return r;
}
