# ROADMAP — web-studio (Claude Code plugin for building 2026-grade websites)

This file is the project's memory: tick the phases as they are done.

## Architecture decisions (advisor opinion, accepted)
- A new project, not a patch of the 12 showcases: a dependency-free runtime + themes as data + composable sections + effect recipes, combined by a seed.
- ES-module runtime: a single rAF scheduler (visibility, IntersectionObserver, reduced motion, hidden tab), a frame-time governor, a declarative `data-fx` / `data-scroll` API.
- ONE shared WebGL canvas, regions per element (viewport/scissor): not one context per effect.
- Real glass: refraction in the shader (panel rects as uniforms, rounded-rectangle SDF lens) + CSS specular rim; `backdrop-filter` fallback. Contrast measured on pixels (`readPixels`).
- Scrolling: CSS first (`animation-timeline`), IntersectionObserver fallback; never hijack native scrolling by default; with reduced motion, pinned scenes become stacked content.
- Pointer layer: magnetic buttons, tilt, spotlight, reactive shader.
- No third-party assets. Chromium-only, to be flagged honestly.

## Phases
- [x] 0. Repository + ROADMAP + AUDIT
- [x] 1. Agents (research, design/UI, UX/a11y/perf, plugin format) → docs/historique/AUDIT.md
- [x] 2. Runtime: scheduler, shared shader (4+ presets including raymarched SDF), real glass, scrolling, pointer
- [x] 3. Flagship page + test bench (pixel contrast, 3 s frame time, number of WebGL contexts, no JS, reduced motion)
- [x] 4. Themes (validated OKLCH), sections, seeded generator — 12 themes, 12 structures, ~28 sections; `node generator/build.mjs --out <dir> --seed N [--theme id] [--structure id] [--brief f.json]`; `node generator/validate.mjs`
- [ ] 5. Plugin: packaging, README, MIT license, tests

## Known limits at the start (to fix)
1. The glass = an 80–90 % tint over a flat background: that is not glass.
2. “Worst-case” contrast computed from the tokens' hex values, not from rendered pixels.
3. Reduced motion only simulated by a class.
4. Performance not measured.
5. Dead CSS (carousel) shipped in pages that do not use it.
6. Generator and site adaptation = exact string replacements, fragile.
7. No real image, only flat colors.
8. All heroes = “panel on the left, effect on the right”; the 11 showcases share the same skeleton.
9. Homonymous skills: `~/.claude/skills` and the plugin would compete (decide which is canonical).

## Log
- Runtime written (scheduler, presets, gl, scroll, pointer, text, ws.js, ws.css) — not yet tested in the browser.
- Phases 2+3 done (flagship `examples/flagship/index.html`, audit `tests/audit.js`): 10 tests out of 10 green in the app's browser (contrast 25 texts ≥ 5.16:1 on pixels, 1 WebGL context / 10 regions, frame 16.7 ms, JS 14.8 KB gzip, CLS 0, no JS, pause, keyboard, reduced motion EMULATED).
- Bugs found by the audit and fixed: pill SDF (radius > half-height); dark-text luminance ceiling; dimmed text too dark on glass; marquee without clip; card stack without class; content hidden without JS.
- Phase 4: added audit tests `text` (static contrast of all text) and `overflow`. Defects found and fixed by these tests: accent used as text < 4.5:1 (`--accent-text` token), tone-on-tone stacked cards, marquee that widened the hero grid (scrollWidth 5202), footer touch target, runtime path of the `size` test. 20 generated sites audited at 1009 px (0 failures); 8 at 375 px (0 failures). Not done: bundled OFL fonts (system stacks only), real images (generative visuals), non-module bundle for file://.
- Phase 5: `claude plugin validate --strict` OK (exit 0). 142-combination matrix: 375 px = 0 failures; 1000 px = 17 anomalies fixed (table “No.” touch target, audit negative control not generic → opposite polarity). Remaining: icon, fonts, photos, visual defects, Firefox/Safari/real phone.

## Phase 6 — user-supplied photos and fonts ✔ (partial)
- `generator/assets.mjs`: `brief.images` (horizontal gallery, grid) and `brief.fonts` (@font-face, fallback to the theme stack), inlined in `--single`.
- Remaining: photos in heroes/showreel, srcset/resizing, per-sector text pools, mobile menu, i18n.

## Phase 7 — visual defects ✔ (partial)
- Glass: anti-aliased edge (1 px coverage). 3D blobs: partial-coverage edge (no more halo → surface jump).
- Region canvases released (1 px) after 4 s off-screen, redrawn on return. `willReadFrequently` warning: came from the audit bench (reading through a scratch canvas), not from the runtime.
- Remaining: aesthetics of the text zone over the dither, no smoothness measurement on other hardware.

## Phase 8 — English ✔ (partial)
- All user-visible text, ids (themes, structures, sections), skills and docs are in English (0.2.0). `docs/historique/` is kept as the project's working history.
- Browser matrix re-run on 0.2.0 (1000 px: 0 failures; 375 px: 1 transient CLS failure, passed on re-run) and strict validation passes.
- Remaining: real i18n (several languages from a single brief) is still not implemented.
