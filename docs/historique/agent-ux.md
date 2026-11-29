# web-studio: UX / accessibility / performance audit, runtime rules, test protocol

Read: `tout.html`, `all.html`, `expected.json`, the 4 relevant SKILL.md files, a grep survey of the 11 showcases. Nothing executed in a browser: the “to verify” points require a rendering.

## 1. Audit of what existed

| Area | Finding | Severity |
|---|---|---|
| Reduced motion | `reduced()` = `matchMedia(...).matches \|\| .force-reduce`. The bench only sets the class: neither the `matchMedia` path nor the CSS `@media (prefers-reduced-motion)` is exercised. CSS rules duplicated by hand (`.force-reduce.js .reveal`): possible divergence without any alert. | Serious |
| Pause (WCAG 2.2.2) | Band: pause on hover only (no keyboard, no touch). 3D carousel and aurora: no button. | Serious (AA) |
| Contrast | Computed on tokens + a hand-entered `worst` + theoretical alpha blending. Ignored: the aurora lighter than `worst`, the `mix-blend-mode` grain (`body::before`, z-index 50), the `backdrop-filter` blur. | Serious |
| Partial JS | `.js` set in `<head>` if `IntersectionObserver` exists; if the script then crashes (e.g. `aurora()` before `io.observe`), every `.reveal` stays at `opacity:0`. No `<noscript>`. With pure no-JS: readable (`--hero-fill` fallback). | Serious |
| Keyboard / focus | Ring as a `::before` with opacity 0→1; the test forces `.is-focus`, not `:focus-visible`. Tab order, skip link, ring clipped by `overflow:hidden` (hero, `.stage`, `.mq`): not tested. | Medium |
| Screen reader | Canvas `aria-hidden`: correct. `.mq` and `.stage` entirely `aria-hidden`: correct only if purely decorative (the “Identity”, “Poster” tiles are content). DOM in visual order: good. | Medium |
| Touch | Hover used for pause, button elevation, underline; no `@media (hover:hover)`. Target test limited to `a`. | Medium |
| Performance | `tout.html`: 1 WebGL + 1 2D canvas; `luxe-noir`: 2 `getContext`. One `rAF` loop per effect (no master). Off-screen pause + `visibilitychange`: good. DPR ≤ 2 and shader at 0.5×: good, but no pixel cap (4K: ~8 Mpx), no `webglcontextlost`, no `resize` (grep). Full-screen `fixed` SVG `feTurbulence` grain + blend: continuous cost not measured. | Medium/serious |
| CLS | Canvas `position:absolute`: no shift; fonts (`font-display`, fallback metrics) not verified. No test. | Low, not measured |
| `vh` | No occurrence in the showcases (hero via padding): OK; future risk with pinning. | OK |
| Dead CSS | Test classes (`.is-hover`, `.is-focus`, `.force-reduce`) in production CSS; styles of every effect present even when absent from a page. No automatic detection. | Low |

## 2. Limits of the skills and of the test method

### Critical
1. **Vacuous off-screen tests.** Loops pause off-screen; the bench was rigged by manual `scrollIntoView` on 4 effects. Fix: every “active” test first proves visibility AND a measured change between two instants (T2/T4); every test has a **negative control** (a broken fixture that must fail); an unproven test = `invalid` = failure.
2. **Reduced motion only simulated by a class.** Emulate the real preference (T4); remove `force-reduce` from production code.
3. **Contrast on tokens, not pixels**: rendered sampling (T1).
4. **No contract for pinning / horizontal gallery** in the skills: §3 to integrate before any code.
5. **No global pause** (WCAG 2.2.2): an `aria-pressed` button driving `--play` and all the loops.
6. **Content hidden if the JS fails midway**: `window.onerror` removes `.js`; `<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>`.

### High
7. **Bench in an `opacity:0` `<iframe>`, z-index -1**: a background tab or panel = `rAF` at ~1 Hz, false measurements. Require `visibilityState==='visible'` and ≥ 150 frames in 3 s, otherwise `invalid`.
8. **No performance measurement** (frame, contexts, weight): T2, T3, T9.
9. **No WebGL context-loss handling** (~16 contexts max per browser): 1-context rule (§3.8).
10. **Text on glass**: “panel ≥ 78 %” verified on the token value; without `backdrop-filter` (reduced transparency) the pattern shows through. Opaque fallback (§3.5).
11. **Targets**: test `a, button, input, select, textarea, summary, [role=button]`, 44×44 px recommended, 24×24 minimum (2.5.8).

### Medium
12. Tab order, skip link, focus hidden under a sticky header (2.4.11) not tested (T6).
13. 320 px reflow (1.4.10) not tested: tests at 375 and 1024 only.
14. Text spacing (1.4.12) not tested.
15. `prefers-contrast`, `forced-colors`, `prefers-reduced-transparency` ignored.
16. `expected.json` copies the tokens by hand: generate it from the `DESIGN.md` files (`build_styles.py`).
17. Inconsistent thresholds (`h1` at 7:1, the rest 4.5:1): documented policy, 4.5 text; 3 for text ≥ 24 px (or ≥ 18.66 px bold) and UI components.

### Low
18. Test state classes in production. 19. The grain (z-index 50) enters the pixel capture: measure with and without. 20. No print test or `title` uniqueness test.

## 3. Rules of the future runtime

### 3.1 Principles
1. HTML + CSS alone is the static final state, readable without JS; the hidden state is set by `.js`, never in the base CSS.
2. **A single WebGL context**, a single master `rAF`.
3. All motion has three gates: `prefers-reduced-motion`, pause button, visibility (screen, tab).
4. Heights: `min-height:100vh; min-height:100svh;`. Pin distance in `svh` or pixels re-read on `resize`. `dvh` forbidden for a pinned area (jitter), allowed for a full-screen menu.

### 3.2 Pinned sections
Structure: `<section aria-labelledby>` > track (N × `svh`, N ≤ 5) > scene `position:sticky; top:0; height:100svh`. Each step is a real text block in the DOM, in reading order.
- **Keyboard**: no content reserved for the wheel. Out-of-view steps `inert`. Never `preventDefault` on `wheel`/`keydown`/`touchmove`, never `overflow:hidden` on `html`/`body`. `focusin` in a hidden step → `scrollTo` its offset. `scroll-padding-top` = header height + 8 px.
- **Screen reader**: all steps in the DOM (no `display:none`). No `aria-live` on scroll. At most one polite `role="status"` “Step 2 of 4”, 300 ms debounce, only if focus is inside the section.
- **`prefers-reduced-motion`**: pinning disabled (`position:static`), steps stacked, no parallax or transform, fades ≤ 100 ms, shader rendered once.
- **200 % zoom / small screens**: pinning disabled if `(max-height:520px), (max-width:640px)` (a 1280×800 at 200 % = 640×400 CSS px) or if a step exceeds `100svh - 2rem` (`scrollHeight > clientHeight`), re-checked on `resize`.
- **Without JS**: CSS `position:sticky` allowed, otherwise stacking.

### 3.3 Horizontal gallery
- **Recommended: native scrolling**: `overflow-x:auto; scroll-snap-type:x proximity; overscroll-behavior-x:contain`, `role="region"` + `aria-label` + `tabindex="0"`, visible focus; native arrows; thumbnails as `<li>` (with explicit `role="list"`); `focusin` scrolls the thumbnail into view.
- **Vertical converted to horizontal (pinned)**: only with the 3.2 fallback (reduced motion, zoom, no JS = vertical list or native band). Never capture the wheel outside the area.
- Previous/next buttons: `<button aria-label aria-controls>`, `disabled` at the ends. No announcement on scroll; `aria-label="Gallery, 12 items"` is enough.
- Touch: native finger scrolling, targets ≥ 44 px, no action requiring a drag without an alternative (2.5.7).

### 3.4 Pointer effects
Behind `@media (hover:hover) and (pointer:fine)` AND `prefers-reduced-motion: no-preference`. Nothing accessible only on hover. Keyboard focus has its own state (ring ≥ 3:1, ≥ 2 px, not clipped). Magnetic displacement ≤ 8 px, the content moves, not the target.

### 3.5 System preferences
| Media | Behavior |
|---|---|
| `prefers-reduced-motion: reduce` | No `rAF` loop, no pinning, parallax, auto-scroll; fades ≤ 100 ms; static shader. |
| `prefers-reduced-transparency: reduce` | `backdrop-filter:none`, 100 % opaque panels, grain and halftone removed (partial support: double with the switch). |
| `prefers-contrast: more` | Text and borders ≥ 7:1, decorative effects removed, 2 px borders, underlined links. |
| `forced-colors: active` | No information carried by background or shadow alone; canvas `display:none`. |
| `prefers-color-scheme` | Both themes pass the same tests. |
| `hover:none` | No hover interaction. |

Global switch `<button aria-pressed>` “Reduce animations and transparency”: sets `data-calm` on `<html>` (remembered in `localStorage`, `try/catch`). Rules written once: `@media (prefers-reduced-motion:reduce), :root[data-calm]`.

### 3.6 Text on glass / shader
Surface ≥ 85 % opaque (raised from 78), or a solid surface. Contrast ≥ 4.5:1 measured at render on the rectangle's worst pixel (p5), at 3 instants, grain included. No text directly on a moving shader, no `mix-blend-mode` on text; `text-shadow` does not count.

### 3.7 Targets and tabbing
Targets ≥ 44×44 px (min. 24×24 + spacing; inline links exempt). Tab order = DOM order, no positive `tabindex`, skip link first, modals as `<dialog>`. Focus never entirely hidden by a sticky header. Canvas: `aria-hidden="true"`, never focusable; if it carries information, an adjacent equivalent text.

### 3.8 Performance
- WebGL: `antialias:false`, `powerPreference:'low-power'`, context loss handled (`preventDefault`, rebuild, image/color fallback).
- One master `rAF`, scenes registered with `visible()`; loop cancelled (not rendering idly) if nothing is visible, tab hidden, reduced motion or pause.
- Adaptive resolution: average frame (30 frames) > 20 ms → scale −0.25 (floor 0.5); > 33 ms at the floor → still image; never go back up.
- `ResizeObserver` batched by `rAF`; one passive `scroll` listener, read once per frame, only `transform`/`opacity`. `content-visibility:auto` outside pinning; `will-change` during the animation only. `font-display:swap` + `size-adjust`.

## 4. Test protocol (no dependencies)

Files: `harness.html` + `harness.js` (built-in browser, foreground tab, `python -m http.server` server) and `check.py` (standard Python 3). Each test returns `pass | fail | invalid`. **Anti-vacuity rule**: (a) proven precondition (object exists, visible, size ≥ 1 px); (b) **control**: the test run on a defective fixture (`fixtures/bad-*.html`) must fail, otherwise it is invalid. `invalid` counts as a failure in integration.

**T1 Real contrast.** Method: same-origin iframe. Canvas: `drawImage` to a 2D canvas then `getImageData` (read in the same tick as the render or `preserveDrawingBuffer:true` in test mode). Other backgrounds: make the text transparent (`color:transparent;text-shadow:none`), capture the area, sample an 8×8 grid (≥ 64 points) inside `getBoundingClientRect()`; text color via `getComputedStyle`; WCAG luminance; at t = 0, 1.5, 3 s; two themes. Threshold: p5 ≥ 4.5:1 (3:1 large text, components). False positives: black canvas for lack of `preserveDrawingBuffer` → require ≥ 2 distinct colors, otherwise `invalid`; “tainted” canvas (exception) = `invalid`, never `pass`; unmasked text measured itself → standard deviation of background luminance < 0.15; `backdrop-filter` absent from `drawImage` → real screenshot for glass. Control: light text on an aurora forced to #fff = `fail`.

**T2 Frame time (3 s).** Scroll the effect on screen, wait 500 ms, check `visibilityState==='visible'`, record `performance.now()` at each `rAF` for 3000 ms: mean, p95, maximum, frames > 33 and > 50 ms. Thresholds (dev integrated GPU): mean ≤ 17.5 ms, p95 ≤ 25, worst ≤ 50, ≤ 2 frames > 33 ms; real mobile: mean ≤ 22. False positives: hidden tab → require ≥ 150 frames otherwise `invalid`; paused effect = zero cost → prove activity by pixel difference between two frames; shader compilation skews the maximum → discard the first 10 frames, count them separately (≤ 150 ms). Control: a loop blocking 40 ms per frame = `fail`.

**T3 Contexts and loops.** Before any page script, replace `HTMLCanvasElement.prototype.getContext` and `window.requestAnimationFrame` with spies (count per type, size, number of `rAF` per frame over 1 s). Thresholds: WebGL ≤ 1; canvases ≤ 3; total pixels ≤ 4 Mpx; 1 `rAF` chain. False positives: lazy contexts → count after a full scroll; include iframes. Control: a 3-context fixture = `fail`.

**T4 Real reduced motion.** Three levels of honesty, labeled in the report: (1) **real**: DevTools emulation (`Emulation.setEmulatedMedia` or the navigation tool's option) or OS setting (Windows: “Animation effects” off); (2) **JS-simulated**: `matchMedia` spy set before the page script, verifying that the page queries it (counter > 0 on `(prefers-reduced-motion: reduce)`); (3) **CSS-simulated**: copy of the stylesheets where `@media (prefers-reduced-motion:reduce)` becomes `@media all`. Thresholds: 0 active `rAF` over 1 s; `document.getAnimations()` with no `running` animation (excluding transitions ≤ 100 ms); positions unchanged between two instants without scrolling; 0 shader pixel difference between two frames. Anti-vacuity: **paired test**, same measurements without reduction (≥ 1 active animation) then with (stopped). Control: `animation:spin 1s infinite` without a reduction rule = `fail`.

**T5 No JS.** Load the page in an `iframe sandbox="allow-same-origin"` (without `allow-scripts`: JS is really blocked). Measure: visible text ≥ 90 % of the text with JS; no text permanently at `opacity:0`/`visibility:hidden`; contrast (T1) on the fallback color; valid `href`s. False positives: null `contentDocument` → `invalid`. Control: `.reveal{opacity:0}` without `.js` = `fail`. Complementary “crashing JS” test: inject a `throw` before `io.observe`; the text must stay visible.

**T6 Keyboard and focus.** List the focusable elements; 0 `tabindex>0`; geometric order vs DOM order (inversion > 1 line = warning); for each, `.focus({focusVisible:true})`, compare pixels before/after (ring ≥ 3:1, ≥ 2 px, contained in the `overflow:hidden` ancestor); after `scrollIntoView`, the rectangle is not under the sticky header. Thresholds: 0 without an indicator; 0 focusable inside `inert`/`aria-hidden`; 0 traps. False positives: `.focus()` does not always trigger `:focus-visible` → `focusVisible:true` if supported, otherwise `invalid`; check that `:focus-visible` rules exist in `styleSheets`. Control: a button with `outline:none` = `fail`.

**T7 CLS.** `PerformanceObserver({type:'layout-shift',buffered:true})` before loading; page scrolled in 12 steps of 100 ms, 1 s wait; sum of `value`s without `hadRecentInput`; at 375 and 1280 px, cold cache (`?v=timestamp`). Threshold: ≤ 0.05. False positives: API absent (Safari) → `invalid`; iframe ≠ top-level page; short page → precondition `scrollHeight > 2×innerHeight`. Control: an image without dimensions inserted at 500 ms = `fail`.

**T8 `vh`.** `check.py`: `\d+(\.\d+)?vh` outside `svh|dvh|lvh` (CSS comments removed) must be followed by an `svh`. Execution: iframe resized from 800 to 640 px tall, pinned content stays reachable or the fallback is active. Control: `min-height:100vh` alone = `fail`.

**T9 Weight.** `check.py`: raw and gzip (level 6) bytes of HTML/CSS/JS/images/fonts, decoded `data:` URIs included; no external request (`http(s)://` outside `<a href>`). Browser: `getEntriesByType('resource')` as confirmation. False positives: `transferSize` = 0 (cache, cross-origin) → prefer `decodedBodySize` and the Python analysis; `data:` invisible to Resource Timing. Control: 300 KB of JS = `fail`.

**T10 Targets and reflow.** Visible interactive elements: < 24 px = failure, 24 to 43 px = warning (inline links exempt), neighbor at ≥ 8 px if < 44 px; at 320 px `scrollWidth <= 320`; text-spacing injection (1.4.12): no `overflow:hidden` with `scrollHeight > clientHeight + 1`. False positives: `display:none`, outside the viewport, `inert`. Control: a 20 px button = `fail`.

**T11 Dead CSS.** `check.py`: class selectors in `<style>` (without pseudos) vs the HTML's classes and the JS's strings. Threshold: ≤ 5 % without a match; `.is-*` classes listed separately. False positives: concatenated classes (`'is-'+x`), unreached states → “suspect”, never an automatic failure.

**T12 Static.** `canvas` without `aria-hidden`, missing `html[lang]`, `h1` ≠ 1, `img` without `alt`, duplicate ids, `button` without a name = failure; informative content under `aria-hidden` = warning for human review. Control: a bare `<canvas>`.

**Order**: `check.py` (static T5, T8, T9, T11, T12); harness T1 to T4, T6, T7, T10 (controls first); T2 last, only tab active, 3 runs, median; a single JSON report.

## 5. Numeric budgets

| Resource | Budget |
|---|---|
| HTML | ≤ 60 KB |
| CSS | ≤ 40 KB raw, ≤ 10 KB gzip |
| JS | ≤ 60 KB raw, ≤ 20 KB gzip; no external library by default |
| Whole page excluding video | ≤ 400 KB transferred, ≤ 250 KB excluding the hero image |
| Effect image | ≤ 200 KB; textures ≤ 2048² (1024² mobile), ≤ 4 |
| Fonts | ≤ 2 `woff2`, ≤ 60 KB each |
| Canvas | WebGL 1 (2 with exception); animated 2D ≤ 1; total ≤ 3 |
| Canvas pixels | ≤ 4 Mpx desktop, ≤ 2.1 Mpx mobile |
| Render DPR | ≤ 2 desktop, ≤ 1.5 mobile; shader at 0.5× |
| `rAF` | 1 master; 0 off-screen, hidden tab, reduced motion |
| Frame (3 s, visible) | mean ≤ 17.5 ms; p95 ≤ 25; worst ≤ 50; ≤ 2 frames > 33 ms |
| Shader | compilation ≤ 150 ms; ≤ 120 lines; ≤ 4 noise octaves |
| Animated effects | ≤ 3 per page; 1 active pinned scene at a time |
| Pinning | ≤ 3 sections, ≤ 5 steps, ≤ 5 × `svh` |
| DOM | ≤ 1,500 elements, depth ≤ 20 |
| CLS / LCP / INP | ≤ 0.05 / ≤ 2.5 s (emulated 4G) / ≤ 200 ms |
| Measured contrast (p5) | ≥ 4.5:1 text; ≥ 3:1 large text and components |
| Targets | ≥ 44×44 px (absolute 24×24 + spacing) |

## 6. Implementation order
1. Remove `force-reduce` from production; unify `prefers-reduced-motion` + `data-calm`.
2. Global pause button; `window.onerror` fallback + `<noscript>`.
3. `harness.js`: T1 to T4 with controls, wired into `all.html` in place of the token-based checks.
4. Generate `expected.json` from the `DESIGN.md` files.
5. Write the §3.2 and §3.3 contracts into `visual-effects/SKILL.md` before the first pinning code.

**Not verified**: no real rendering (focus clipped by `overflow:hidden`, font CLS, forced colors, `focus({focusVisible})`). The frame thresholds are starting values to calibrate on the target hardware.
