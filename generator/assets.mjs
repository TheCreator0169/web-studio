// Photos and fonts supplied by the user (no third-party asset is bundled).
// brief.images = [{ src, alt }]   brief.fonts = { head|body: { file, family, weight } }
// --single mode: files inlined as data: URIs. Otherwise: copied into img/ and fonts/.
import { readFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, resolve, basename, extname } from 'node:path';

const IMG = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const FONT = { '.woff2': ['font/woff2', 'woff2'], '.woff': ['font/woff', 'woff'], '.ttf': ['font/ttf', 'truetype'], '.otf': ['font/otf', 'opentype'] };
const REMOTE = /^https?:\/\//i;

/** Returns { brief (images rewritten), fonts[{role,family,url,fmt,weight,preload}], warnings[] }. */
export function prepareAssets(brief = {}, baseDir = process.cwd(), outDir = '.', single = false) {
  const warnings = [];
  const placed = new Map(); // head and body can share one file: write or inline it once
  const place = (file, sub, mime, tag = '') => {
    const abs = resolve(baseDir, file);
    if (placed.has(abs)) return placed.get(abs);
    const url = put(abs, file, sub, mime, tag); placed.set(abs, url); return url;
  };
  const put = (abs, file, sub, mime, tag) => {
    if (!existsSync(abs)) { warnings.push(`file not found: ${file}`); return null; }
    if (single) return `data:${mime};base64,${readFileSync(abs).toString('base64')}`;
    mkdirSync(join(outDir, sub), { recursive: true }); const n = tag + basename(abs); copyFileSync(abs, join(outDir, sub, n));
    return `${sub}/${encodeURIComponent(n)}`;
  };
  const images = [];
  for (const [i, im] of (brief.images || []).entries()) {
    if (!im || !im.src) continue;
    const mime = IMG[extname(String(im.src).split('?')[0]).toLowerCase()];
    if (!REMOTE.test(im.src) && !mime) { warnings.push(`unsupported image format: ${im.src}`); continue; }
    const src = REMOTE.test(im.src) ? im.src : place(im.src, 'img', mime, `${i}-`);
    if (!src) continue;
    if (im.alt === undefined) warnings.push(`image without alt (treated as decorative): ${im.src}`);
    images.push({ src, alt: im.alt || '' });
  }
  const fonts = [];
  for (const [role, f] of Object.entries(brief.fonts || {})) {
    if (!['head', 'body'].includes(role) || !f || !f.file) continue;
    const kind = FONT[extname(f.file).toLowerCase()];
    if (!kind) { warnings.push(`unsupported font format (woff2, woff, ttf, otf): ${f.file}`); continue; }
    const url = place(f.file, 'fonts', kind[0], `${role}-`); if (!url) continue;
    const family = String(f.family || basename(f.file, extname(f.file))).replace(/[^\w \-]/g, '').trim() || 'Custom';
    const weight = /^[1-9]\d{2}( [1-9]\d{2})?$/.test(String(f.weight)) ? String(f.weight) : '400';
    fonts.push({ role, family, url, fmt: kind[1], weight, preload: !single && kind[1] === 'woff2' });
  }
  return { brief: { ...brief, images }, fonts, warnings };
}

/** CSS: @font-face + variables, with the theme's stack as fallback (no blank text if the font fails). */
export function fontCss(fonts, t) {
  if (!fonts.length) return '';
  const face = [...new Map(fonts.map((f) => [`${f.url}|${f.family}|${f.weight}`, f])).values()].map((f) => `@font-face{font-family:"${f.family}";src:url("${f.url}") format("${f.fmt}");font-weight:${f.weight};font-display:swap}`).join('');
  const vars = fonts.map((f) => `--f-${f.role}:"${f.family}",${t[f.role]}`).join(';');
  return `${face}:root{${vars}}`;
}
