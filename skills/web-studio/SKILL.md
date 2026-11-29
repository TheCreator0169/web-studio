---
name: web-studio
description: Creates a unique website or landing page (theme, page structure, WebGL shader background, refractive glass, scroll animations) with the plugin's generator, then tests it (measured contrast, mobile, reduced motion). Use whenever the user wants to create, redo or start a website, a home page or a web interface, even without mentioning style.
---

# web-studio: create a unique site

The generator and the runtime live in `${CLAUDE_PLUGIN_ROOT}` (Node ≥ 18, nothing to install).

## Principle
A site = **one theme** (12: obsidian, paper, frost, console, earth, cobalt, mint, dusk, phosphor, pastel, sage, blueprint) × **one structure** (12: story, gallery, bento, split, cards, timeline, immersive, editorial, command, showreel, desktop, catalog) × a seed (shader, reveals, rhythm). Never two identical sites: changing the seed is enough.

## Procedure
1. **A single question** (question tool): what the site is for + 2 adjectives. Deduce a theme and a structure from them; propose the combination and leave “Other” open. Mappings: see `${CLAUDE_PLUGIN_ROOT}/docs/historique/agent-design.md` §2–3. Do not run a multi-step questionnaire.
2. **Minimal brief** (only what is missing): name, goal, language, available texts and contact details. **Invent nothing** (prices, addresses, reviews, figures): without content, leave the sample texts, which are flagged as such, and say so.
3. **Write `brief.json`** in the project folder chosen by the user (never a temporary folder). Possible keys: `sector` (`studio|restaurant|shop|software|wellness`, picks fitting sample texts), `name, kicker, headline, lead, cta1, cta2, words[], items[{k,t,p}], steps[{t,p}], stats[{v,l}], quote{t,a}, manifesto, faq[{q,a}], specs[[a,b]], contact{title,p,mail}, footer, demo, images[{src,alt}], fonts{head|body:{file,family,weight}}`. Fonts: `"fonts": "bundled"` uses the plugin's open-licence fonts (offer it). Photos/fonts of their own: only if the user supplies them (paths relative to the brief, `alt` required); never download or invent any. If the user writes in another language, write the brief in that language.
4. **Generate**:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/generator/build.mjs" --out <folder>/site --seed <N> --theme <id> --structure <id> --brief <folder>/brief.json --single true
   ```
   `--single true`: a single self-contained `index.html`, openable by double-click. Without this option: `index.html` + `runtime/`, to be served over http. Add `--audit true` to also copy `tests/audit.js` (required for the audit).
   Without `--theme`/`--structure`, the seed draws them. A theme without shaders (paper) excludes the structures that require them.
5. **Test** (build with `--audit true`, non-`single`, served over http, opened with `?audit`): `await __audit.run(['cls','contrast','text','overflow','contexts','keyboard','size','pause'])`, at 375 px and on desktop. Run `cls` before `text`. An `invalid` test is not a success: say why. Fix, then re-run.
6. **Summarize**: theme, structure, seed (to reproduce), files, what was measured and what was not.

## Rules
- Sample texts stay visible as such until the user supplies their own.
- Never put text on a shader without a panel (glass or solid surface): the `text` test rejects it.
- Content fully readable without JavaScript and with reduced motion; keep the “Pause animations” button.
- No third-party asset, no image or font copied from another site.
- To change the design: edit `generator/themes.mjs` (then `node generator/validate.mjs`) or the sections, not the generated output.

## Limits to state
Without supplied files: system stacks and generative visuals; photos limited to the horizontal gallery and the grid; reduced motion emulated by an attribute in the audit (to check in the system settings); tested in Chromium only; performance measured on one machine.

Companion skills in the plugin: `motion-design`, `apply-design-md`, `choose-design-direction`, `review-design-md`, `extract-design-md`, `export-design-tokens`, `add-dark-mode`.
