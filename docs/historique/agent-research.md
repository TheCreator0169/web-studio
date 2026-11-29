# 2026 front-end research for the web-studio plugin

Date: 2026-11-29. Convention: VERIFIED (source: URL) = read in the cited source during this research; NOT VERIFIED = general knowledge, to be confirmed before relying on it.

Main support source (Baseline/web-platform-dx API): `https://api.webstatus.dev/v1/features/<id>`. The fetched MDN pages did not contain their compatibility tables; only the Baseline status appears there. Method limit: WebFetch responses are summarized by a small model, so cross-check critical versions on caniuse/MDN before publishing.

## Ranking by priority

| # | Topic | Recommendation |
|---|---|---|
| 1 | Scroll-driven CSS animations + fallback | INCLUDE |
| 2 | Modern CSS features (foundation) | INCLUDE |
| 3 | An “honest” glass layer (blur + contrast) | INCLUDE |
| 4 | A single, full-screen, governed WebGL1 shader background | INCLUDE |
| 5 | Frame-time governor + user media queries | INCLUDE |
| 6 | Light pointer effects (spotlight, tilt, magnetic) | INCLUDE (fine pointer only) |
| 7 | View Transitions | OPTION |
| 8 | Scroll smoothing (Lenis-like) | OPTION, disabled by default |
| 9 | SVG feDisplacementMap refraction in backdrop-filter | OPTION, Chromium only |
| 10 | WebGL shader refraction | OPTION (hero only) |
| 11 | SDF raymarching | OPTION (1 scene, quality-tiered) |
| 12 | WebGPU | CUT |
| 13 | Custom cursor, multi-canvas WebGL, scroll-jacking | CUT |

## 1. Scroll-driven animations (INCLUDE)

Technique: `animation-timeline: view()` (an element's progress through the viewport) or `scroll()` (a container's progress), `animation-range: entry 0% cover 40%`, named `scroll-timeline`/`view-timeline` to link another element. The keyframes are written in CSS and run off the main thread for opacity/transform.

```css
@keyframes rise { from { opacity:0; translate:0 40px } to { opacity:1; translate:0 0 } }
@supports (animation-timeline: view()) {
  .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
}
```

Support: Baseline “newly” since 2026-10-27; Chrome/Edge 115, Firefox 159, Safari 26. VERIFIED (source: https://api.webstatus.dev/v1/features/scroll-driven-animations). Browsers that are not up to date still have to be covered: a fallback is mandatory.

Fallback: `@supports not (animation-timeline: view())` + an IntersectionObserver that adds an `.in` class (simple CSS transition). Both paths must reach the same final state. Content must be visible without JS and without support (hidden initial state only inside `@supports`).

Cost: very low (compositor) if only transform/opacity/clip-path are animated; expensive if width/height/filter are animated. A11y risk: parallax motion; turn off under `prefers-reduced-motion: reduce` (animation: none, final state visible). Never hide text behind an animation whose end depends on scrolling in a viewport that is too tall.

Pinned sections: `position: sticky; top: 0` in a container of height `300svh`, progress via `animation-timeline: view()` on the container or `scroll()`. More robust than JS scroll-jacking, native, keyboard accessible. NOT VERIFIED in source this session (general knowledge, very widespread).

Horizontal gallery driven by scroll: a tall container (`height: calc(var(--n) * 100svh)`), a sticky child, a track `translate` animated from 0 to `-(n-1)*100vw+...` via `animation-timeline: view()`. Mobile fallback: `overflow-x: auto; scroll-snap-type: x mandatory` (native, touch). Recommendation: INCLUDE sticky + horizontal with a scroll-snap fallback below 768 px.

## 2. View Transitions (OPTION)

Same document: `document.startViewTransition(() => update())`. Cross-document: `@view-transition { navigation: auto; }` in both pages, plus `pageswap`/`pagereveal` for fine control. VERIFIED (source: https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) for the syntax.

Same-document support: Baseline “newly”; Chrome 111, Firefox 144, Safari 18. VERIFIED (source: https://api.webstatus.dev/v1/features/view-transitions). Cross-document: Baseline “limited”; Chrome 126, Safari 18.2, no Firefox entry. VERIFIED (source: https://api.webstatus.dev/v1/features/cross-document-view-transitions).

Cost: bitmap captures of the states; fine on light pages, bad with full-page WebGL canvases (the canvas freezes or flickers). A11y risk: animate under disabled `prefers-reduced-motion` (`::view-transition-group(*) { animation: none }`). Recommendation: progressive enhancement for a multi-page site (soft fade, 200-300 ms); do not build an architecture on it. Single-page sites: pointless.

## 3. “Liquid glass” (INCLUDE the honest version, OPTIONS for refraction)

Base: `backdrop-filter: blur(16px) saturate(1.4)`; Baseline “newly” since 2024-09-16, Chrome 76, Firefox 103, Safari 18 (the `-webkit-` prefix remains advisable for older Safari, NOT VERIFIED). VERIFIED (source: https://api.webstatus.dev/v1/features/backdrop-filter).

Rim lighting + specular, no JS, very cheap:
```css
.glass{
  background: linear-gradient(135deg, rgb(255 255 255 / .14), rgb(255 255 255 / .04));
  backdrop-filter: blur(18px) saturate(1.5);
  border: 1px solid rgb(255 255 255 / .18);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .35), inset 0 -1px 0 rgb(0 0 0 / .2), 0 20px 50px rgb(0 0 0 / .25);
}
.glass::before{ /* specular highlight following the mouse */
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
  background: radial-gradient(240px circle at var(--mx,30%) var(--my,0%), rgb(255 255 255 / .25), transparent 60%);
}
```

Text contrast: the main trap. Rules: (a) a dark/light veil of at least 0.35-0.55 opacity under the text, (b) measure contrast against the worst possible shader background, not its average, (c) glass text at size ≥ 16 px, weight ≥ 500, (d) `prefers-reduced-transparency: reduce` and `prefers-contrast: more` → opaque background. A strong animated background and thin glass are incompatible: if the background moves a lot, increase the blur (≥ 24 px) rather than lower the opacity.

`prefers-reduced-transparency`: Baseline “limited”; only Chrome/Edge 119, no Firefox/Safari entry. VERIFIED (source: https://api.webstatus.dev/v1/features/prefers-reduced-transparency). So also add a fallback via `prefers-contrast` and a button/site setting.

Real refraction `backdrop-filter: url(#svgfilter)` with feDisplacementMap: works reliably only under Chromium; Firefox does not support SVG filters in backdrop-filter (open bug); Safari: contradictory sources, `@supports` gives false positives. VERIFIED at the “search results” level (sources: https://connect.mozilla.org/t5/ideas/support-svg-filters-in-backdrop-filter-for-advanced-glass/idi-p/98453 , https://dev.to/dimonb19a/liquid-glass-needs-a-ladder-394j , https://frontendmasters.com/blog/?p=6644); the full content of these pages was not read. Recommendation: OPTION enabled only after Chromium detection, with blur + rim lighting fallback everywhere else; do not depend on `@supports`. Cost: high on large surfaces (the SVG filter runs every frame on the area), so limit it to small cards/buttons (< 400x300 px). The displacement map is generated in JS (canvas -> dataURL or SVG feImage).

Shader refraction: the only cross-browser method for real refraction, but it requires the background itself to be the canvas (the shader is refracted, not the DOM). Principle: the fragment shader computes a rounded-rectangle SDF per panel, shifts the output UV along the edge normal (`uv += normal * pow(edge, 3.) * k`), adds a Fresnel rim and a specular. The text stays in the DOM on top, over a local veil. Recommendation: OPTION for the hero only (one or two panels), never for card grids.

## 4. Shader backgrounds (INCLUDE, with strict limits)

Techniques in order of increasing cost: mesh gradient (3-5 points + sines) < 4-octave fbm < domain warping (fbm of fbm, 2 levels max) < voronoi < metaballs (≤ 8 balls) < SDF raymarching (≥ 30-64 steps, very expensive). Dithering/halftone and grain add little post-processing cost (per-pixel hash).

Recommended architecture: ONE canvas `position: fixed; inset: 0; z-index: -1` in WebGL1 (coverage safety), rendered at reduced scale (`dpr = min(devicePixelRatio, 1.5)`, then 0.5-0.75 in degraded mode), `mediump` precision unless needed, loop paused by IntersectionObserver/`visibilitychange`, a single program, uniforms `uTime, uRes, uMouse, uScroll`. One-canvas-multi-element version: a shared canvas with `gl.scissor`/`gl.viewport` per rectangle (`getBoundingClientRect` coordinates) avoids multiple contexts; use only for project thumbnails; synchronizing with the DOM scroll causes a one-frame offset (NOT VERIFIED in source).

WebGL context limit: browsers close the oldest ones beyond ten to sixteen (Chrome ~16, NOT VERIFIED); rule: one context per page, never one per card. Context loss: listen to `webglcontextlost` and fall back to a CSS gradient.

OffscreenCanvas: Baseline “widely”; Chrome 69, Firefox 105, Safari 16.4. VERIFIED (source: https://api.webstatus.dev/v1/features/offscreen-canvas) for API availability; WebGL rendering in a worker is NOT VERIFIED for each browser. Real gain only if the main thread is loaded; complexity (no DOM access, messages for mouse/resize): OPTION, not the default.

WebGPU: Baseline “limited”; Chrome 144 (2026-01-13), Edge 144, Safari 26, Chrome Android 121; no Firefox data. VERIFIED (source: https://api.webstatus.dev/v1/features/webgpu). Secure context required (HTTPS). Recommendation: CUT for a “zero dependency” static-site generator: WGSL + WebGL fallback doubles the code for no visual gain on a background. Revisit when Firefox ships it everywhere.

Proposed budgets: 60 fps on an integrated-GPU laptop; < 4 ms GPU per background frame; ≤ 2 passes; any background measured > 8 ms drops a tier (see §9).

## 5. Scroll smoothing (OPTION, disabled by default)

Lenis: no dependency, a few KB, wraps native scroll so sticky and anchor links keep working; `respectReducedMotion` true by default; but no native CSS scroll-snap, 60 fps cap on Safari and 30 fps in power saving, no smoothing on iframes, anchor links disabled by default. VERIFIED (source: https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md). The README says nothing about interaction with `animation-timeline`.

Analysis: scroll-driven CSS is read from the real scroll position; Lenis drives that position with interpolation, so they combine (NOT VERIFIED, to be tested). Risks: perceived latency, conflict with scroll-snap, keyboard/trackpad scrolling regression. Recommendation: the generator does NOT include smoothing by default; a `--smooth` flag injects an in-house ~40-line implementation (lerp on `scrollTo`, disabled if reduced-motion, touch, or low fps). Zero dependencies forbids copying Lenis as is.

## 6. Pointer effects (INCLUDE under guard)

Universal guard: `@media (hover: hover) and (pointer: fine)` + `prefers-reduced-motion: no-preference`; listen to `pointermove` passively, update CSS variables inside a `requestAnimationFrame`, never interleave layout reads/writes.

Spotlight: `background: radial-gradient(400px circle at var(--mx) var(--my), rgb(255 255 255 / .12), transparent 60%)`; negligible cost. Tilt: `transform: perspective(800px) rotateX(calc(var(--py)*-6deg)) rotateY(calc(var(--px)*6deg))`, max 6-8°; low cost (compositor) if `will-change: transform` only during the effect. Magnetic button: displacement ≤ 8-10 px via `translate`, return by 300 ms transition; clickable area unchanged. Risks: dizziness (limit the amplitude), moving targets that make clicking hard (WCAG 2.5.8 minimum target: NOT VERIFIED in source), no touch equivalent (do not degrade: the effect is simply absent), keyboard focus must have the same visual state as hover.

Custom cursor: CUT. Hides the system cursor, breaks accessibility (zoom, enlarged cursors), latency, useless on touch. If required by the style: a simple follower ring in addition to the native cursor, never as a replacement.

## 7. 2026 CSS: support and usefulness

All rows below: source = `https://api.webstatus.dev/v1/features/<id>` unless noted. VERIFIED.

| Feature | Support (Baseline) | Generator usefulness |
|---|---|---|
| `text-wrap: balance` | Widely; Chrome 114, Firefox 121, Safari 17.5 | INCLUDE on all headings |
| `text-wrap: pretty` | Limited; Chrome 117, Safari 26, not Firefox | INCLUDE (harmless if ignored) |
| `@property` | Requested page returned 404 (id probably different): NOT VERIFIED | INCLUDE to animate gradients/angles (fallback: static value) |
| `@starting-style` | Newly 2024-08; Chrome 117, Firefox 129, Safari 17.5 | INCLUDE (popover/dialog entrances) |
| `light-dark()` | Widely; Chrome 123, Firefox 120, Safari 17.5 | INCLUDE (theme without JS, with `color-scheme`) |
| `color-mix()` | Widely; Chrome 111, Firefox 113, Safari 16.2 | INCLUDE (palette derivation) |
| `oklch()` | 404: NOT VERIFIED | INCLUDE with an sRGB fallback declared before (perceptual palette) |
| `:has()` | Widely; Chrome 105, Firefox 121, Safari 15.4 | INCLUDE (form/card states) |
| Container queries | Widely; Chrome 105, Firefox 110, Safari 16 | INCLUDE (responsive components) |
| `svh/dvh/lvh` | Widely; Chrome 108, Firefox 101, Safari 15.4 | INCLUDE: heroes at `100svh`, `100vh` fallback before |
| Popover | Newly 2025-01; Chrome 116, Firefox 125, Safari 17 (iOS 18.3) | INCLUDE (menus, overlays) |
| `field-sizing` | Newly 2026-06; Chrome 123, Firefox 152, Safari 26.2 | OPTION (auto textarea) |
| Anchor positioning | Limited; Chrome 157, Safari 27, no Firefox data | OPTION with fallback (tooltips); do not build navigation on it |
| `interpolate-size` | Limited; Chrome 129 only | OPTION (accordions: `grid-template-rows: 0fr -> 1fr` fallback, robust everywhere) |
| Variable fonts / `font-optical-sizing` | NOT VERIFIED | Zero dependencies: no Google Fonts; use variable system fonts or a single embedded woff2 file if the user supplies it; `wght`, `opsz`, `wdth` axes driven by `font-variation-settings` and animatable on scroll |

Font note: the “zero external dependency” constraint imposes a system `font-family` (`ui-serif`, `ui-sans-serif`, `system-ui`) or local fonts; the “premium” look then comes from fluid sizing (`clamp()`), negative letter-spacing on large headings and `text-wrap: balance`.

## 8. Design trends (limited confidence)

Web search only returned Awwwards listing pages without content; the only verified data: “Site Of The Year 2025” badges on Lando Norris (OFF+BRAND.) and Messenger by abeto (source: https://www.awwwards.com/websites/%23e2de00/?page=5 , reading of headings, not confirmed by the winners page). Everything else in this section is NOT VERIFIED (general market observation) and must be validated by a visual review of awarded sites.

Recurring patterns to integrate into the generator (in order of interest): full-screen heroes with giant typography (clamp 8-18vw) and a single focal point (shader or 3D); pinned sections with progress (storytelling); sticky stacked cards (`position: sticky; top: calc(var(--i)*1.5rem)`); bento grids with rounded cards and glass; mask reveals (`clip-path: inset()`) and per-line text reveals; scroll-velocity-driven marquee (CSS `animation-play-state` + a little JS, fallback: constant scrolling); kinetic typography (split by words/letters, `animation-timeline: view()`); grain + mesh gradient; dark palettes with one accent. Trend to avoid: overloading simultaneous effects; a winning site uses 2-3 of them coherently.

## 9. Performance and accessibility (INCLUDE, non-negotiable)

Measurement: INP < 200 ms, LCP < 2.5 s, CLS < 0.1 (Core Web Vitals thresholds, NOT VERIFIED this session but standard). Rules for the generator: a text hero as LCP (no mandatory image, the shader loads after `requestIdleCallback`); reserve the size of canvases/images (CLS); no synchronous work > 50 ms in handlers (INP).

Frame-time governor: a rolling average of `performance.now()` deltas over 60 frames; > 20 ms -> lower the canvas resolution (1 -> 0.75 -> 0.5), > 28 ms -> disable heavy backdrop-filter and refraction, > 40 ms -> replace the shader with a static CSS gradient; never go back up before 5 s of stability (avoid oscillation). Pause when the tab is hidden or the canvas is off-screen.

User media queries: `prefers-reduced-motion` (cut parallax, scroll animations, shader to a still image); `prefers-contrast: more` (Baseline “widely”, Chrome 96, Firefox 101, Safari 14.1, VERIFIED source: https://api.webstatus.dev/v1/features/prefers-contrast) -> sharp borders, opaque backgrounds; `prefers-reduced-transparency` (Chromium only, see §3) -> opaque background; `prefers-reduced-data`: Baseline “limited”, no browser version listed, WPT tests passed only in experimental Chromium. VERIFIED (source: https://api.webstatus.dev/v1/features/prefers-reduced-data) -> treat as a bonus, without counting on it to save data; by default download nothing heavy.

Always: text in the DOM (not in the canvas), `aria-hidden` on the decorative canvas, visible focus, contrast ≥ 4.5:1 measured on the worst frame of the background, a visible pause button if an animation lasts more than 5 s (WCAG 2.2.2, NOT VERIFIED in source).

## What to cut
WebGPU; custom cursor as a replacement; one WebGL canvas per card; JS scroll-jacking; reliance on `@supports` for SVG backdrop-filter; `interpolate-size` and anchor positioning as the only solution.
