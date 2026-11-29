// OKLCH -> sRGB (matrices de Björn Ottosson), contraste WCAG 2.1. Zéro dépendance.
const enc = (v) => { v = Math.min(1, Math.max(0, v)); return v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055; };
const dec = (v) => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
function lin([L, C, h]) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
const inGamut = (v) => v.every((x) => x >= -.0005 && x <= 1.0005);
/** Hex sRGB ; si la couleur sort du gamut, la chroma est réduite (la luminosité est conservée). */
export function hex(c) {
  let [L, C, h] = c, v = lin([L, C, h]);
  if (!inGamut(v)) { let lo = 0, hi = C; for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; inGamut(lin([L, mid, h])) ? lo = mid : hi = mid; } v = lin([L, lo, h]); }
  return '#' + v.map((x) => Math.round(enc(x) * 255).toString(16).padStart(2, '0')).join('');
}
export const rgb = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
export const lum = (hx) => { const [r, g, b] = rgb(hx).map((x) => dec(x / 255)); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export const rgbTriplet = (hx) => rgb(hx).join(' ');
