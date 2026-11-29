// Construit le site de démonstration (GitHub Pages) dans _site/ : 4 pages autonomes + un index.
// node tests/build-pages.mjs   (aucune dépendance ; textes d'exemple signalés comme tels)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { write } from '../generator/build.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '_site');
const DEMOS = [
  { theme: 'obsidienne', structure: 'immersif', seed: 11, title: 'Obsidienne × immersif', p: 'Fond shader blobs 3D et panneau de verre réfractif.' },
  { theme: 'givre', structure: 'bento', seed: 5, title: 'Givre × bento', p: 'Grille bento, maquette d’interface, compteurs.' },
  { theme: 'terre', structure: 'galerie', seed: 4, title: 'Terre × galerie', p: 'Galerie horizontale liée au défilement, ton éditorial.' },
  { theme: 'blueprint', structure: 'catalogue', seed: 3, title: 'Blueprint × catalogue', p: 'Fiche technique triable, planches, capitales.' },
];
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const d of DEMOS) write(join(OUT, `${d.theme}-${d.structure}`), { seed: d.seed, theme: d.theme, structure: d.structure, single: true });
const cards = DEMOS.map((d) => `<li><a href="${d.theme}-${d.structure}/"><strong>${d.title}</strong><span>${d.p}</span><code>graine ${d.seed}</code></a></li>`).join('');
writeFileSync(join(OUT, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>web-studio — exemples</title><meta name="description" content="Quatre sites générés par web-studio, avec des textes d’exemple.">
<style>:root{color-scheme:light dark;--bg:#fafaf7;--fg:#16181d;--mu:#4b505b;--ln:#d9dad4;--ac:#0b5cd5}@media(prefers-color-scheme:dark){:root{--bg:#101216;--fg:#f1f1ee;--mu:#a9adb6;--ln:#2a2e36;--ac:#7fb0ff}}
body{margin:0;background:var(--bg);color:var(--fg);font:400 17px/1.6 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:48px 16px}h1{font-size:clamp(2rem,6vw,3rem);line-height:1.05;margin:0 0 12px}p{color:var(--mu)}ul{list-style:none;padding:0;display:grid;gap:12px;margin:28px 0}
a{display:grid;gap:4px;padding:18px 20px;border:1px solid var(--ln);border-radius:14px;color:inherit;text-decoration:none;min-height:44px}a:hover,a:focus-visible{border-color:var(--ac);outline:2px solid var(--ac);outline-offset:2px}a span{color:var(--mu)}code{font-size:13px;color:var(--mu)}footer{font-size:14px}footer a{display:inline;border:0;padding:0;color:var(--ac);text-decoration:underline}</style></head>
<body><main><h1>web-studio : quatre exemples</h1><p>Sites générés par le plugin, sans aucun texte réel : tout le contenu est un exemple signalé comme tel. Chaque page est un fichier autonome (CSS, JavaScript et shaders inclus).</p><ul>${cards}</ul>
<footer><p>Testé dans Chromium seulement ; Firefox, Safari et téléphone réel non vérifiés. Le mouvement se règle par « Pause des animations » ou par la préférence système de mouvement réduit. <a href="https://github.com/TheCreator0169/web-studio">Code source</a>.</p></footer></main></body></html>`);
console.log(`${DEMOS.length} démos + index → ${OUT}`);
