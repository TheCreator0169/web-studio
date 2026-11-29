// Generator: node generator/build.mjs --out <folder> [--seed N] [--theme id] [--structure id] [--brief brief.json] [--split chars|words]
// Same seed = same site. Without options, the seed draws theme × structure × shader × motion personality.
import { mkdirSync, writeFileSync, readFileSync, cpSync, realpathSync } from 'node:fs';
import { dirname, join, resolve as rp } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { THEMES, THEME_BY_ID, BUNDLED } from './themes.mjs';
import { STRUCTURES, STRUCTURE_BY_ID } from './structures.mjs';
import { resolve } from './resolve.mjs';
import { tokens, BASE } from './css.mjs';
import { DEFAULTS, mergeBrief } from './content.mjs';
import { bundleJs, runtimeCss } from './bundle.mjs';
import { prepareAssets, fontCss } from './assets.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = rp(HERE, '..');
export function rngFrom(seed) {
  let a = Math.imul((seed >>> 0) + 1, 0x9E3779B1) >>> 0; const f = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = 0; i < 4; i++) f(); // discards the first outputs, which are correlated for neighboring seeds
  f.pick = (arr) => arr[Math.floor(f() * arr.length)]; return f;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const BG_CYCLE = ['bg-0', 'bg-1', 'bg-inv', 'bg-0', 'bg-acc', 'bg-1', 'bg-inv', 'bg-0'];
// Phone menu: collapsed under 641 px, always open above. Without JS the links stay a plain scrolling row. Runs right after the header, before first paint.
const MENU_JS = `<script>(()=>{const d=document.querySelector('.menu');if(!d)return;const m=matchMedia('(max-width:640px)'),f=()=>{d.open=!m.matches};d.classList.add('on');f();m.addEventListener('change',f);d.addEventListener('click',e=>{if(e.target.closest('a')&&m.matches)d.open=false});d.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.matches&&d.open){d.open=false;d.firstElementChild.focus()}})})()</script>`;
const NO_BG = /class="s (hero|story|cta-s|desk)|<footer/;

/** Composes a page. Returns { html, meta }. Pure: does not touch the disk. */
export function compose({ seed = 1, theme, structure, brief = {}, split, single = false, fonts = [] }) {
  const rng0 = rngFrom(seed);
  if (theme && !THEME_BY_ID[theme]) throw new Error(`unknown theme "${theme}"; valid: ${THEMES.map((x) => x.id).join(', ')}`);
  if (structure && !STRUCTURE_BY_ID[structure]) throw new Error(`unknown structure "${structure}"; valid: ${STRUCTURES.map((x) => x.id).join(', ')}`);
  const t = THEME_BY_ID[theme] || rng0.pick(THEMES); // the same first draw is repeated in bundledFonts()
  // a structure that requires a shader does not combine with a theme without shaders (unless explicitly requested)
  const pool = STRUCTURES.filter((s) => !(s.needs === 'shader' && !t.shaders.length));
  const st = STRUCTURE_BY_ID[structure] || rng0.pick(pool);
  const r = resolve(t), personality = { reveal: rng0.pick(['up', 'blur', 'clip']), split: split || rng0.pick(['chars', 'words']), shaderOffset: Math.floor(rng0() * 3), bgOffset: Math.floor(rng0() * 3) };
  const build = (nav) => {
    const rng = rngFrom(seed * 7919 + 13);
    const ctx = { t, r, rng, split: personality.split, nav, shaderFor: (i) => t.shaders[(i + personality.shaderOffset) % t.shaders.length],
      c: mergeBrief(DEFAULTS(rngFrom(seed + 101), brief.sector), brief), a1: '#top', a2: '#contact' };
    const items = st.seq(rng), out = items.map(([fn, o]) => ({ fn, o }));
    const ids = (nav || []).map((n) => n.id); ctx.a1 = '#' + (ids[0] || 'contact'); ctx.a2 = ids.includes('contact') ? '#contact' : '#footer';
    let bgi = personality.bgOffset;
    // sections with cards or tables: light backgrounds only (a tone-on-tone card would vanish on an accent or inverse flat)
    const CARDS = /class="s (stack-s|bento-s|spec|plates|ggrid|split|gallery)/;
    const secs = out.map(({ fn, o }) => { const s = fn(ctx, o); if (!NO_BG.test(s.html)) { let bg = BG_CYCLE[bgi++ % BG_CYCLE.length]; if (CARDS.test(s.html) && /inv|acc/.test(bg)) bg = 'bg-1'; s.html = s.html.replace('<section class="s ', `<section class="s ${bg} `); } return s; });
    return { ctx, secs };
  };
  const first = build([]); const nav = first.secs.filter((s) => s.label).map((s) => ({ id: s.id, label: s.label }));
  const { ctx, secs } = build(nav);
  const c = ctx.c, firstIsShader = /class="s hero hero-shader[^"]*ws-region/.test(secs[0].html);
  const navHtml = st.nav === 'none' ? '' : `<header class="hdr ${st.nav}"><div class="nav ${st.nav === 'pill' ? (firstIsShader ? 'ws-glass' : 'solid') : ''}" ${st.nav === 'pill' && firstIsShader ? `data-glass data-glass-text="${t.glass}"` : ''}><b>${esc(c.name)}</b><details class="menu" open><summary>Menu</summary><nav aria-label="Main">${nav.map((n) => `<a href="#${n.id}">${n.label}</a>`).join('')}</nav></details></div></header>${MENU_JS}`;
  const body = st.id === 'desktop' ? secs.map((s) => s.html).join('\n') : `${navHtml}\n<main id="main-c">${secs.filter((s) => !s.html.startsWith('<footer')).map((s) => s.html).join('\n')}</main>\n${secs.filter((s) => s.html.startsWith('<footer')).map((s) => s.html).join('')}`;
  const js = secs.map((s) => s.js).filter(Boolean).join('\n');
  const rv = `[data-scroll~="reveal"]{--rv:ws-rv-${personality.reveal}}`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="${t.mode}">
<title>${esc(c.name)} — ${st.name} · ${t.name}</title><meta name="description" content="${esc(c.lead.slice(0, 150))}">
${fonts.filter((f) => f.preload).map((f) => `<link rel="preload" as="font" type="font/woff2" href="${f.url}" crossorigin>`).join('')}${single ? `<style>${runtimeCss()}</style>` : '<link rel="stylesheet" href="runtime/ws.css">'}<style>${tokens(t, r)}${BASE}${rv}${fontCss(fonts, t)}</style></head>
<body class="${t.grain ? 'grain' : ''} th-${t.id} st-${st.id}"><a class="skip" href="#main">Skip to content</a>
${body}
${single ? `<script>if(!/[?&]nojs\\b/.test(location.search)){${bundleJs().replace(/<\/script>/gi, '<\\/script>')}}</script>` : `<script>if(!/[?&]nojs\\b/.test(location.search)){const s=document.createElement('script');s.type='module';s.src='runtime/ws.js';document.head.append(s)}if(/[?&]audit/.test(location.search)){const a=document.createElement('script');a.src='tests/audit.js';document.head.append(a)}</script>`}
${js ? `<script>${js}</script>` : ''}
</body></html>`;
  return { html, meta: { seed, theme: t.id, structure: st.id, shader: t.shaders.length ? [...new Set(secs.length && t.shaders.map((_, i) => ctx.shaderFor(i)))] : 'none', reveal: personality.reveal, split: personality.split, sections: nav.map((n) => n.id) } };
}

/** brief.fonts = "bundled": the repo's OFL fonts matching the theme's head and body stacks, in the brief.fonts object form. */
function bundledFonts(seed, theme) {
  const t = THEME_BY_ID[theme] || rngFrom(seed).pick(THEMES);
  return Object.fromEntries(['head', 'body'].map((role) => { const [file, family, weight] = BUNDLED.get(t[role]); return [role, { file: join(ROOT, 'fonts', file), family, weight }]; }));
}

/** Writes the site: index.html + a copy of the runtime and the audit bench (self-contained, served over http). */
export function write(outDir, opts) {
  mkdirSync(outDir, { recursive: true });
  let brief = opts.brief || {};
  if (brief.fonts === 'bundled') brief = { ...brief, fonts: bundledFonts(opts.seed, opts.theme) };
  else if (typeof brief.fonts === 'string') throw new Error('brief.fonts must be "bundled" or an object');
  const prep = prepareAssets(brief, opts.baseDir, outDir, opts.single);
  const { html, meta } = compose({ ...opts, brief: prep.brief, fonts: prep.fonts });
  meta.warnings = prep.warnings;
  writeFileSync(join(outDir, 'index.html'), html);
  if (!opts.single) { // single mode: everything is in index.html, nothing else to copy
    cpSync(join(ROOT, 'runtime'), join(outDir, 'runtime'), { recursive: true });
    if (opts.audit) { mkdirSync(join(outDir, 'tests'), { recursive: true }); cpSync(join(ROOT, 'tests', 'audit.js'), join(outDir, 'tests', 'audit.js')); }
  }
  writeFileSync(join(outDir, 'site.json'), JSON.stringify(meta, null, 2));
  return meta;
}

const flag = (a, k) => { if (a[k] === undefined) return false; if (a[k] === 'true' || a[k] === 'false') return a[k] === 'true'; throw new Error(`--${k} takes true or false`); };
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const a = Object.fromEntries(process.argv.slice(2).reduce((m, x, i, arr) => (x.startsWith('--') ? [...m, [x.slice(2), arr[i + 1]]] : m), []));
  if (!a.out) { console.error('usage: node build.mjs --out <folder> [--seed N] [--theme id] [--structure id] [--brief file.json] [--single true] [--audit true]'); process.exit(2); }
  try {
    const brief = a.brief ? JSON.parse(readFileSync(a.brief, 'utf8')) : {};
    console.log(JSON.stringify(write(a.out, { seed: Number(a.seed) || Date.now() % 100000, theme: a.theme, structure: a.structure, brief, baseDir: a.brief ? dirname(rp(a.brief)) : process.cwd(), split: a.split, single: flag(a, 'single'), audit: flag(a, 'audit') }), null, 1));
  } catch (e) { console.error(`error: ${e.message}`); process.exit(2); }
}
