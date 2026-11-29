// Browser-free tests: node tests/run.mjs  (or npm test). Exit ≠ 0 on the first failing group.
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { prepareAssets } from '../generator/assets.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, BUNDLED } from '../generator/themes.mjs';
import { write } from '../generator/build.mjs';
import { STRUCTURES } from '../generator/structures.mjs';
import { compose } from '../generator/build.mjs';
import { check } from '../generator/validate.mjs';
import { bundleJs } from '../generator/bundle.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('  ✗', m); } };
const group = (n, f) => { const b = fails; f(); console.log(fails === b ? '✓' : '✗', n); };

group('themes: contrasts ≥ thresholds', () => { for (const { id, rows } of check()) for (const [n, v, min] of rows) ok(v >= min, `${id} ${n} ${v.toFixed(2)} < ${min}`); });

group('structures × themes: consistent, deterministic HTML', () => {
  let n = 0;
  for (const st of STRUCTURES) for (const t of THEMES) {
    if (st.needs === 'shader' && !t.shaders.length) continue;
    const a = compose({ seed: 3, theme: t.id, structure: st.id }), tag = `${st.id}×${t.id}`; n++;
    ok(a.html === compose({ seed: 3, theme: t.id, structure: st.id }).html, `${tag} not deterministic`);
    ok((a.html.match(/<h1[\s>]/g) || []).length === 1, `${tag} : ${(a.html.match(/<h1[\s>]/g) || []).length} h1`);
    const ids = [...a.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    ok(!dup.length, `${tag} duplicate ids: ${[...new Set(dup)]}`);
    for (const [, h] of a.html.matchAll(/href="#([^"]+)"/g)) ok(ids.includes(h), `${tag} dead anchor #${h}`);
    ok(!/undefined|\[object/.test(a.html), `${tag} contains “undefined”`);
  }
  console.log(`   ${n} combinations`);
});

group('seeds: different sites', () => {
  const sigs = new Set(Array.from({ length: 30 }, (_, i) => { const m = compose({ seed: i }).meta; return m.theme + m.structure; }));
  ok(sigs.size >= 15, `only ${sigs.size} distinct combinations out of 30 seeds`);
  const seqs = new Set(STRUCTURES.map((s) => s.seq({ pick: (a) => a[0] }).map(([f]) => f.name).join()));
  ok(seqs.size === STRUCTURES.length, 'two structures have the same section sequence');
});

group('single mode: bundle without import/export', () => {
  const js = bundleJs(); ok(!/^\s*(import|export)\s/m.test(js), 'leftover import/export');
  const h = compose({ seed: 2, single: true }).html;
  ok(!h.includes("s.type='module'"), 'module loader present'); ok(!h.includes('href="runtime/'), 'external stylesheet present');
});

group('plugin: manifests and skills', () => {
  const pj = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/plugin.json'), 'utf8')), mj = JSON.parse(readFileSync(join(ROOT, '.claude-plugin/marketplace.json'), 'utf8'));
  ok(/^[a-z0-9-]+$/.test(pj.name), 'invalid plugin name'); ok(/^\d+\.\d+\.\d+$/.test(pj.version), 'version is not semver');
  ok(mj.plugins.every((p) => p.name && p.source === './'), 'marketplace: expected source "./"');
  ok(existsSync(join(ROOT, 'LICENSE')) && existsSync(join(ROOT, 'README.md')), 'LICENSE or README missing');
  for (const d of readdirSync(join(ROOT, 'skills'))) {
    const f = join(ROOT, 'skills', d, 'SKILL.md'); ok(existsSync(f), `skills/${d}/SKILL.md missing`); if (!existsSync(f)) continue;
    const fm = readFileSync(f, 'utf8').match(/^---\n([\s\S]*?)\n---/); ok(!!fm, `${d}: frontmatter missing`);
    if (fm) { ok(new RegExp(`^name:\\s*${d}\\s*$`, 'm').test(fm[1]), `${d}: name ≠ folder`); ok(/^description:\s*\S/m.test(fm[1]), `${d}: description missing`); }
  }
});
group('brief photos and fonts', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ws-')); writeFileSync(join(tmp, 'a.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>'); writeFileSync(join(tmp, 'f.woff2'), 'x');
  const p = prepareAssets({ images: [{ src: 'a.svg', alt: 'A "x"' }, { src: 'nope.png', alt: 'y' }, { src: 'b.exe', alt: 'z' }, { src: 'a.svg' }], fonts: { head: { file: 'f.woff2', family: 'Ma <Police>', weight: 'x' }, mono: { file: 'f.woff2' } } }, tmp, join(tmp, 'o'), true);
  ok(p.brief.images.length === 2 && p.warnings.length === 3, 'missing/unsupported images dropped, missing alt flagged: ' + p.warnings.join('|'));
  ok(p.fonts.length === 1 && p.fonts[0].family === 'Ma Police' && p.fonts[0].weight === '400', 'font sanitized, unknown role ignored');
  const h = compose({ seed: 1, theme: 'frost', structure: 'gallery', brief: p.brief, fonts: p.fonts, single: true }).html;
  ok(/<img src="data:image\/svg\+xml;base64,[^"]+" alt="A &quot;x&quot;"/.test(h), 'photo inlined, alt escaped');
  ok(/@font-face\{font-family:"Ma Police"/.test(h) && /--f-head:"Ma Police",/.test(h), '@font-face + fallback to the theme stack');
  ok(!/undefined/.test(compose({ seed: 1, theme: 'frost', structure: 'gallery', brief: { images: [{ src: 'x.png' }] } }).html), 'no "undefined" without alt');
});
group('hostile or short brief: escaped, no crash', () => {
  const brief = { name: '<img src=x onerror=1>', lead: 'a" onload="x <b>', items: [{ k: '<script>1</script>', t: '<u>t</u>', p: 'p.' }], stats: [{ v: '<s>', l: '<em>' }] };
  for (const st of STRUCTURES) {
    let h; try { h = compose({ seed: 2, theme: 'frost', structure: st.id, brief }).html; } catch (e) { ok(false, `${st.id}: ${e.message}`); continue; }
    ok(!/<img src=x|<script>1|<u>t|<s>|<em>|<b>"/.test(h.replace(/<(?:i|b)><\/(?:i|b)>/g, '')), `${st.id}: unescaped HTML injection`);
  }
});
group('command line and ids', () => {
  const run = (...args) => spawnSync(process.execPath, [join(ROOT, 'generator', 'build.mjs'), ...args], { encoding: 'utf8' });
  const d = mkdtempSync(join(tmpdir(), 'ws-cli-'));
  let r = run('--out', join(d, 'a'), '--seed', '1', '--theme', 'frost', '--structure', 'gallery', '--single', 'true');
  ok(r.status === 0 && existsSync(join(d, 'a', 'index.html')), 'CLI writes index.html');
  ok(!/src="runtime|href="runtime/.test(readFileSync(join(d, 'a', 'index.html'), 'utf8')), '--single true inlines the runtime');
  ok(run('--out', join(d, 'b'), '--seed', '1', '--theme', 'frost', '--structure', 'gallery', '--single', 'false').status === 0 && existsSync(join(d, 'b', 'runtime')), '--single false keeps the runtime as files');
  ok(run('--out', join(d, 'c'), '--theme', 'givre').status === 2, 'unknown theme is an error');
  ok(run('--out', join(d, 'c'), '--structure', 'galerie').status === 2, 'unknown structure is an error');
  ok(run('--out', join(d, 'c'), '--brief', join(d, 'nope.json')).status === 2, 'missing brief file is an error');
  mkdirSync(join(d, 'x'), { recursive: true }); mkdirSync(join(d, 'y'), { recursive: true });
  writeFileSync(join(d, 'x', 'p.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>'); writeFileSync(join(d, 'y', 'p.svg'), '<svg xmlns="http://www.w3.org/2000/svg"><g/></svg>');
  const o = join(d, 'out'); const { brief } = prepareAssets({ images: [{ src: 'x/p.svg', alt: 'a' }, { src: 'y/p.svg', alt: 'b' }] }, d, o, false);
  ok(brief.images.length === 2 && brief.images[0].src !== brief.images[1].src, 'same-name photos get distinct files');
  rmSync(d, { recursive: true, force: true });
});
group('bundled fonts', () => {
  ok([...BUNDLED.values()].every(([f]) => existsSync(join(ROOT, 'fonts', f)) && readFileSync(join(ROOT, 'fonts', f)).subarray(0, 4).toString() === 'wOF2'), 'every bundled file exists and is a woff2');
  ok(THEMES.every((t) => BUNDLED.has(t.head) && BUNDLED.has(t.body)), 'every theme stack has a bundled font');
  const d = mkdtempSync(join(tmpdir(), 'ws-fonts-'));
  write(join(d, 's'), { seed: 1, theme: 'frost', structure: 'gallery', brief: { fonts: 'bundled' }, single: true });
  const h = readFileSync(join(d, 's', 'index.html'), 'utf8');
  ok(/@font-face\{font-family:"Inter"[^}]*data:font\/woff2;base64,/.test(h) && /--f-head:"Inter",/.test(h), 'single: Inter inlined for frost');
  ok((h.match(/@font-face/g) || []).length === 1, 'head and body share one @font-face');
  write(join(d, 'm'), { seed: 1, theme: 'earth', structure: 'gallery', brief: { fonts: 'bundled' } });
  ok(existsSync(join(d, 'm', 'fonts', 'head-SourceSerif4.woff2')) && existsSync(join(d, 'm', 'fonts', 'body-Inter.woff2')), 'multi-file: fonts copied');
  write(join(d, 'nb'), { seed: 1, theme: 'frost', structure: 'gallery', single: true });
  ok(existsSync(join(d, 'nb', 'index.html')), 'write() works without a brief');
  let threw = false; try { write(join(d, 'x'), { seed: 1, brief: { fonts: 'nope' } }); } catch { threw = true; }
  ok(threw, 'unknown fonts value throws');
  rmSync(d, { recursive: true, force: true });
});
group('sectors and phone menu', () => {
  for (const sector of ['studio', 'restaurant', 'shop', 'software', 'wellness']) {
    const h = compose({ seed: 3, theme: 'frost', structure: 'bento', brief: { sector } }).html;
    ok(/Sample text: /.test(h) && !/First strength/.test(h), `${sector}: sector texts, flagged as samples`);
  }
  let threw = false; try { compose({ seed: 1, brief: { sector: 'nope' } }); } catch { threw = true; }
  ok(threw, 'unknown sector throws');
  ok(/<details class="menu" open><summary>Menu<\/summary><nav aria-label="Main">/.test(compose({ seed: 1, theme: 'frost', structure: 'bento' }).html), 'nav is wrapped in the phone menu');
});
console.log(fails ? `FAILED: ${fails}` : 'ALL PASS'); process.exit(fails ? 1 : 0);
