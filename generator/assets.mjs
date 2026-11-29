// Photos et polices fournies par l'utilisateur (aucun asset tiers n'est embarqué).
// brief.images = [{ src, alt }]   brief.fonts = { head|body: { file, family, weight } }
// Mode --single : fichiers inlinés en data: URI. Sinon : copiés dans img/ et fonts/.
import { readFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, resolve, basename, extname } from 'node:path';

const IMG = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const FONT = { '.woff2': ['font/woff2', 'woff2'], '.woff': ['font/woff', 'woff'], '.ttf': ['font/ttf', 'truetype'], '.otf': ['font/otf', 'opentype'] };
const REMOTE = /^https?:\/\//i;

/** Retourne { brief (images réécrites), fonts[{role,family,url,fmt,weight,preload}], warnings[] }. */
export function prepareAssets(brief = {}, baseDir = process.cwd(), outDir = '.', single = false) {
  const warnings = [];
  const place = (file, sub, mime) => {
    const abs = resolve(baseDir, file);
    if (!existsSync(abs)) { warnings.push(`fichier introuvable : ${file}`); return null; }
    if (single) return `data:${mime};base64,${readFileSync(abs).toString('base64')}`;
    mkdirSync(join(outDir, sub), { recursive: true }); const n = basename(abs); copyFileSync(abs, join(outDir, sub, n));
    return `${sub}/${encodeURIComponent(n)}`;
  };
  const images = [];
  for (const im of brief.images || []) {
    if (!im || !im.src) continue;
    const mime = IMG[extname(String(im.src).split('?')[0]).toLowerCase()];
    if (!REMOTE.test(im.src) && !mime) { warnings.push(`format d'image non géré : ${im.src}`); continue; }
    const src = REMOTE.test(im.src) ? im.src : place(im.src, 'img', mime);
    if (!src) continue;
    if (im.alt === undefined) warnings.push(`image sans alt (traitée comme décorative) : ${im.src}`);
    images.push({ src, alt: im.alt || '' });
  }
  const fonts = [];
  for (const [role, f] of Object.entries(brief.fonts || {})) {
    if (!['head', 'body'].includes(role) || !f || !f.file) continue;
    const kind = FONT[extname(f.file).toLowerCase()];
    if (!kind) { warnings.push(`format de police non géré (woff2, woff, ttf, otf) : ${f.file}`); continue; }
    const url = place(f.file, 'fonts', kind[0]); if (!url) continue;
    const family = String(f.family || basename(f.file, extname(f.file))).replace(/[^\w \-]/g, '').trim() || 'Custom';
    const weight = /^[1-9]\d{2}( [1-9]\d{2})?$/.test(String(f.weight)) ? String(f.weight) : '400';
    fonts.push({ role, family, url, fmt: kind[1], weight, preload: !single && kind[1] === 'woff2' });
  }
  return { brief: { ...brief, images }, fonts, warnings };
}

/** CSS : @font-face + variables, avec la pile du thème en repli (pas de page blanche si la police échoue). */
export function fontCss(fonts, t) {
  if (!fonts.length) return '';
  const face = fonts.map((f) => `@font-face{font-family:"${f.family}";src:url("${f.url}") format("${f.fmt}");font-weight:${f.weight};font-display:swap}`).join('');
  const vars = fonts.map((f) => `--f-${f.role}:"${f.family}",${t[f.role]}`).join(';');
  return `${face}:root{${vars}}`;
}
