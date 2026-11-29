# AUDIT — web-studio

Summary of the four agents (research, design/UI, UX/a11y/perf, plugin format) + the limits spotted during construction.
Full reports: `agent-research.md`, `agent-design.md`, `agent-ux.md` (the plugin format is summarized below).

## A. Limits of what existed (the 12 showcases, visual-effects, create-website)
| Severity | Limit | Decision |
|---|---|---|
| Blocking | The 12 showcases share a single skeleton (nav → panel hero → 3 cards → 3 items → contact); the instruction “keep the showcase's structure” freezes it | Replace with **composable sections** and 12 page structures |
| Blocking | The “glass” = an 80–90 % tint over a nearly black aurora: it is an opaque card | **Real glass in the shader** (refraction + frosting + rim), contrast guaranteed by luminance compression, translucent CSS fallback |
| Blocking | No real image, only “Title to replace” flats | **Generative** visuals (shaders, SVG, patterns) + explicit image slots |
| Blocking | System fonts (`system-ui` for 9 styles out of 12) | Carefully chosen system stacks + a documented self-hostable OFL alternative |
| Blocking | No scroll-linked animation; parallax forbidden by the styles | Scroll engine: pin, horizontal gallery, reveals, velocity marquee, filling text, card stack |
| Important | “Worst-case” contrast computed from the tokens' hex values, not the pixels | **Pixel sampling** (`getImageData` on the region canvas) |
| Important | Reduced motion only simulated by a class | Also test the real media query (see `agent-ux.md`, emulation limits to state honestly) |
| Important | No keyboard/touch pause (WCAG 2.2.2) | “Pause animations” button provided by the runtime |
| Important | One rAF loop per effect; one WebGL context per page with 2+ effects; no pixel cap or `webglcontextlost` | Single scheduler, **one shared context**, 1.3 Mpx cap, context-loss handling |
| Important | If the JS crashes after `.js`, every `.reveal` stays at `opacity:0` | `.ws-js` set only after a successful init, removed on error |
| Important | Tests passing vacuously (off-screen effect, hidden iframe) | Each test has a **proven precondition** and a negative control |
| Important | 3D carousel on automatic loop, repeats the cards below; gray-bar mockups | Carousel driven by scroll/pointer; mockups replaced by SVG/shader scenes |
| Important | Contradictory rules (“no gradients” vs aurora; “3 animated max” vs a 4-effect page) | A **performance budget** in place of ad hoc rules |
| Minor | Generator and adaptation = exact string replacements, fragile | New data-driven generator (theme + structure + recipes + seed) |
| Minor | Dead CSS shipped, hard-coded values, fixed full-screen grain, unreadable spaced capitals, 4-step questionnaire | Cleanup in the generator; shorter questionnaire |
| Minor | Homonymous skills between `~/.claude/skills` and the plugin | See section D |

## B. Techniques retained (research) — “verified” support only
Source of versions: api.webstatus.dev (cross-check on caniuse before publishing).
1. `animation-timeline: view()/scroll()` — Chrome 115, Firefox 159, Safari 26 (verified); IntersectionObserver fallback.
2. `position: sticky` + scroll-snap for pin / gallery; native fallback on mobile.
3. `backdrop-filter` (Baseline 2024) for the glass fallback; SVG refraction `backdrop-filter:url()` = Chromium only, never required.
4. One WebGL1 canvas, reduced resolution, off-screen pause, CSS fallback.
5. Frame-time governor, `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`.
6. Pointer (spotlight, tilt, magnetic) only with `(hover:hover) and (pointer:fine)` and without reduced motion.
7. CSS foundation: `text-wrap:balance`, `light-dark()`, `color-mix()`, `:has()`, container queries, `svh`, `@starting-style`, popover (verified).
8. Options: View Transitions (cross-document without Firefox), in-house scroll smoothing disabled by default.
**To cut**: WebGPU (no Firefox data), replaced system cursor, one WebGL canvas per card, scroll hijacking, reliance on `@supports` for `backdrop-filter:url()`, a copy of Lenis.
**NOT VERIFIED** (do not claim): support for `@property` and `oklch()` (404 during research — used with fallback), Safari for SVG refraction, exact WebGL context limit, Awwwards trends.

## C. Budgets (UX/a11y/perf)
1 WebGL context; ≤ 3 canvases; ≤ 4 Mpx (2.1 on mobile); DPR ≤ 2 (1.5 mobile, 1.5 for shaders); mean frame ≤ 17.5 ms, p95 ≤ 25 ms, worst case ≤ 50 ms (starting values to calibrate); runtime JS ≤ 20 KB gzip; CLS ≤ 0.05.
Rules: pinned scene → stacked content with reduced motion and without JS; horizontal gallery → `overflow-x:auto` + snap with reduced motion; text on glass/shader = contrast measured on pixels; visible pause button; targets ≥ 44 px; DOM order = reading order.

## D. Plugin (format verified in the official docs + installed plugins)
- `.claude-plugin/plugin.json` (only `name` required), `.claude-plugin/marketplace.json` (`source: "./"`), `skills/<name>/SKILL.md`, `agents/<name>.md`, freely named assets.
- Referencing files: `${CLAUDE_SKILL_DIR}` (skill) and `${CLAUDE_PLUGIN_ROOT}` (plugin) — to be written in the SKILL.md text; to **test** with `claude --plugin-dir` before publishing.
- Validation: `claude plugin validate ./web-studio --strict` (not run here).
- Homonymous skills: a personal skill `~/.claude/skills/x` and `web-studio:x` both load → **the plugin is canonical**; delete the originals from `~/.claude/skills/` once the plugin is installed (to be done by the user).
- `version` only in `plugin.json`. Never rename `name` after publishing.

## E. Status
- [x] Agents finished, summary written.
- Next step: see `ROADMAP.md`.
