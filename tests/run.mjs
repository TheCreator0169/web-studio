// Tests sans navigateur : node tests/run.mjs  (ou npm test). Sortie ≠ 0 au premier groupe en échec.
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { prepareAssets } from '../generator/assets.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from '../generator/themes.mjs';
import { STRUCTURES } from '../generator/structures.mjs';
import { compose } from '../generator/build.mjs';
import { check } from '../generator/validate.mjs';
import { bundleJs } from '../generator/bundle.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('  ✗', m); } };
const group = (n, f) => { const b = fails; f(); console.log(fails === b ? '✓' : '✗', n); };

group('thèmes : contrastes ≥ seuils', () => { for (const { id, rows } of check()) for (const [n, v, min] of rows) ok(v >= min, `${id} ${n} ${v.toFixed(2)} < ${min}`); });

group('structures × thèmes : HTML cohérent, déterministe', () => {
  let n = 0;
  for (const st of STRUCTURES) for (const t of THEMES) {
    if (st.needs === 'shader' && !t.shaders.length) continue;
    const a = compose({ seed: 3, theme: t.id, structure: st.id }), tag = `${st.id}×${t.id}`; n++;
    ok(a.html === compose({ seed: 3, theme: t.id, structure: st.id }).html, `${tag} non déterministe`);
    ok((a.html.match(/<h1[\s>]/g) || []).length === 1, `${tag} : ${(a.html.match(/<h1[\s>]/g) || []).length} h1`);
    const ids = [...a.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    ok(!dup.length, `${tag} ids dupliqués : ${[...new Set(dup)]}`);
    for (const [, h] of a.html.matchAll(/href="#([^"]+)"/g)) ok(ids.includes(h), `${tag} ancre morte #${h}`);
    ok(!/undefined|\[object/.test(a.html), `${tag} contient « undefined »`);
  }
  console.log(`   ${n} combinaisons`);
});

group('graines : sites différents', () => {
  const sigs = new Set(Array.from({ length: 30 }, (_, i) => { const m = compose({ seed: i }).meta; return m.theme + m.structure; }));
  ok(sigs.size >= 15, `seulement ${sigs.size} combinaisons distinctes sur 30 graines`);
  const seqs = new Set(STRUCTURES.map((s) => s.seq({ pick: (a) => a[0] }).map(([f]) => f.name).join()));
  ok(seqs.size === STRUCTURES.length, 'deux structures ont la même séquence de sections');
});

group('mode autonome : bundle sans import/export', () => {
  const js = bundleJs(); ok(!/^\s*(import|export)\s/m.test(js), 'import/export restant');
  const h = compose({ seed: 2, single: true }).html;
  ok(!h.includes("s.type='module'"), 'chargeur de module présent'); ok(!h.includes('href="runtime/'), 'feuille externe présente');
});

group('plugin : manifestes et skills', () => {
  const pj = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/plugin.json'), 'utf8')), mj = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/marketplace.json'), 'utf8'));
  ok(/^[a-z0-9-]+$/.test(pj.name), 'nom de plugin invalide'); ok(/^\d+\.\d+\.\d+$/.test(pj.version), 'version non semver');
  ok(mj.plugins.every((p) => p.name && p.source === './'), 'marketplace : source attendue "./"');
  ok(existsSync(join(ROOT, 'LICENSE')) && existsSync(join(ROOT, 'README.md')), 'LICENSE ou README manquant');
  for (const d of readdirSync(join(ROOT, 'skills'))) {
    const f = join(ROOT, 'skills', d, 'SKILL.md'); ok(existsSync(f), `skills/${d}/SKILL.md absent`); if (!existsSync(f)) continue;
    const fm = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/); ok(!!fm, `${d} : frontmatter absent`);
    if (fm) { ok(new RegExp(`^name:\\s*${d}\\s*$`, 'm').test(fm[1]), `${d} : name ≠ dossier`); ok(/^description:\s*\S/m.test(fm[1]), `${d} : description absente`); }
  }
});
group('photos et polices du brief', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ws-')); writeFileSync(join(tmp, 'a.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>'); writeFileSync(join(tmp, 'f.woff2'), 'x');
  const p = prepareAssets({ images: [{ src: 'a.svg', alt: 'A "x"' }, { src: 'nope.png', alt: 'y' }, { src: 'b.exe', alt: 'z' }, { src: 'a.svg' }], fonts: { head: { file: 'f.woff2', family: 'Ma <Police>', weight: 'x' }, mono: { file: 'f.woff2' } } }, tmp, join(tmp, 'o'), true);
  ok(p.brief.images.length === 2 && p.warnings.length === 3, 'images manquantes/non gérées écartées, alt manquant signalé : ' + p.warnings.join('|'));
  ok(p.fonts.length === 1 && p.fonts[0].family === 'Ma Police' && p.fonts[0].weight === '400', 'police assainie, rôle inconnu ignoré');
  const h = compose({ seed: 1, theme: 'givre', structure: 'galerie', brief: p.brief, fonts: p.fonts, single: true }).html;
  ok(/<img src="data:image\/svg\+xml;base64,[^"]+" alt="A &quot;x&quot;"/.test(h), 'photo inlinée, alt échappé');
  ok(/@font-face\{font-family:"Ma Police"/.test(h) && /--f-head:"Ma Police",/.test(h), '@font-face + repli de la pile du thème');
  ok(!/undefined/.test(compose({ seed: 1, theme: 'givre', structure: 'galerie', brief: { images: [{ src: 'x.png' }] } }).html), 'pas de "undefined" sans alt');
});
group('brief hostile ou court : échappé, sans plantage', () => {
  const brief = { name: '<img src=x onerror=1>', lead: 'a" onload="x <b>', items: [{ k: '<script>1</script>', t: '<u>t</u>', p: 'p.' }], stats: [{ v: '<s>', l: '<em>' }] };
  for (const st of STRUCTURES) {
    let h; try { h = compose({ seed: 2, theme: 'givre', structure: st.id, brief }).html; } catch (e) { ok(false, `${st.id} : ${e.message}`); continue; }
    ok(!/<img src=x|<script>1|<u>t|<s>|<em>|<b>"/.test(h.replace(/<(?:i|b)><\/(?:i|b)>/g, '')), `${st.id} : injection HTML non échappée`);
  }
});
console.log(fails ? `ÉCHEC : ${fails}` : 'TOUT PASSE'); process.exit(fails ? 1 : 0);
