# Design audit and 2026 overhaul of the create-website / visual-effects plugin

Read: the SKILL.md files of both skills, `luxe-noir` (md, tokens, index) and the structure/fonts/WebGL of the 12 showcases. Not rendered (no browser); `demo.html` and `tout.html` not re-read.

---

## 1. Ruthless critique

### BLOCKING

| # | Finding | File / rule |
|---|---|---|
| B1 | **One template for 12 sites.** The 12 `index.html` files have exactly: `nav` > `section.hero` > `section#a` (3 cards) > `section#b` (3 items) > `section#contact` > `footer`. Only the tokens change. A user who generates two sees the same site recolored. | `gen_showcases.py` (template generation), SKILL.md §3.4 “keep the structure” |
| B2 | **The rule “copy the showcase, keep the structure” institutionalizes B1.** The instruction meant to guarantee quality guarantees monotony. | create-website/SKILL.md §3.4 |
| B3 | **No real glass.** `.panel{background:rgba(10,10,10,.8);backdrop-filter:blur(14px)}` over an aurora background `#0a0a0a→#4a3c22`: the panel hides 80 % of an already nearly black background. Result: an opaque card. No rim light, no refraction, no inner shadow. And the rule “at least 78 % opaque” (visual-effects §3) forbids visible glass by construction. | luxe-noir/index.html l.34; visual-effects/SKILL.md §3 |
| B4 | **No image, no media.** The “images” are flat tiles “Project 01 / Title to replace”. For a portfolio or a hotel (the cited uses), the main content is missing; the site looks like a wireframe. | showcases/luxe-noir l.88-97 |
| B5 | **System fonts everywhere** (`system-ui`, Georgia, Times). 9 styles out of 12 have `--font-head:system-ui`. So there is no typographic identity: the typeface is the first vector of style in 2026. | all `tokens.css`, §3 of the styles |
| B6 | **Zero scroll-linked animation.** The only motion: `.reveal` (opacity + 24 px, once). No pinning, no scrub, no parallax (explicitly forbidden: motion §10 “Don'ts: parallax”). The “Cinematic” style has nothing cinematic. | styles/*.md §10; luxe-noir/index.html l.71-73 |

### IMPORTANT

| # | Finding | File / rule |
|---|---|---|
| I1 | **Effect and content disconnected.** The 3D carousel turns under the hero at 48 s/turn with `aria-hidden`, repeating the 6 cards below (“Project 01…06”): the same content twice, one decorative, one as a list. The champagne halftone at 50 % behind an 80 % panel is almost invisible. | luxe-noir/index.html |
| I2 | **WebGL aurora in 3 showcases out of 12** (bien-etre, ludique-app, luxe-noir); 9 “Spectacular/Polished” showcases have neither shader nor 3D. The gap between the promised catalog and the rendering is visible. | `grep webgl` |
| I3 | **Shader too timid**: 4-octave fbm over three close hues, at half resolution, speed 0.05: a gradient that barely moves. No mouse, no scroll, no distortion. No preset (a single `aurora` function). | luxe-noir l.135-152 |
| I4 | **Uniform vertical rhythm.** Every `.block`: `padding-bottom:96px`, H2 title 34 px, same `margin-bottom`. No full-height section, no break in scale, no background change (everything stays `--bg`). Flat hierarchy: H1 64, H2 34, ratio only 1.9; no display > 120 px. | luxe-noir l.63; styles §3 |
| I5 | **Interchangeable cards**: surface + 1 px border + 2 px radius + title + one line. “`--surface` tiles on `--bg` are invisible” is stated in visual-effects §1 and then committed again on `.card` (`#141414` on `#0a0a0a`, contrast 1.07:1). | luxe-noir l.65; visual-effects §1 |
| I6 | `.mock` mockups = gray “skeleton” bars, phone = a 3-line rectangle; no reflection, no shadow, no plausible content. | clarte-saas l.49-62 |
| I7 | 3D carousel: flat “Title to replace” tiles, no interaction (no drag, no keyboard): a merry-go-round, not a carousel. | luxe-noir l.52-62 |
| I8 | Contradictory rules: “no gradients/glow” vs aurora; “3 animated max” vs `tout` at 4; “parallax forbidden” vs the 2026 ambition. | create-website SKILL.md; luxe-noir §7, §11 |
| I10 | Nav: logo + 3 links, no mobile menu (probably overflows at 375 px), no sticky nav. | luxe-noir l.20-25 |

### MINOR

- Hard-coded values (`font-size:48px`, `perspective:1100px`, `blur(14px)`) against “everything goes through tokens” (luxe-noir l.52-57).
- Fixed full-screen `body::before` grain, z-index 50: a permanent compositing cost for 5 % of effect (l.17).
- Capitals + 0.12 em on system-ui: unreadable beyond 3 words (styles/luxe-noir §4).
- A 4-step questionnaire before the first pixel (SKILL.md §1-2); opposite theme provided for 1 style out of 12.

To keep: computed contrasts, tokens, `--play`, off-screen pause, fallbacks, reduced-motion, skip-link, focus. The infrastructure is sound; the **design** is the problem.

---

## 2. Twelve page structures

Principle: each structure is a **scroll engine + a section sequence**, not a CSS variant. The generator picks the structure from the brief, then a theme (§3), with no fixed link between the two (12 × 12 = 144 combinations; adding 6 heroes and 3 densities, no page is repeated).

| # | Name | Use | Sequence | Hero | Scroll | Signature effect |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | **Pinned story** | product, launch | hero > 4 pinned scenes (`position:sticky`, 300 vh) > proof > pricing > CTA | full-frame title, mockup that appears | CSS scrub `animation-timeline:scroll()`; the product changes state at each scene | mockup that transforms (screen A > B > C) |
| S2 | **Horizontal gallery** | portfolio, photo, architect | intro > horizontal rail (5 to 8 panels 80 vw) > about > contact | full-frame image + huge title | vertical scroll converted to translateX (sticky 100 vh, height = N×100 vw) | image/caption parallax at different speeds |
| S3 | **Bento** | SaaS, app, AI | short hero > 12-column bento grid (2×1, 1×2, 2×2 cells) > quote > pricing | title + a living mini-cell | cells that animate on hover and scroll (counter, graph, cursor) | glass cells over a shader background |
| S4 | **Split screen** | hotel, agency, two offers | left half fixed (text), right half scrolls (images); swap at mid-page | 50/50, two scenes | `position:sticky` left; right 300 vh; at 50 % the fixed column moves to the right | curtain (clip-path) between sections |
| S5 | **Stacked cards** | services, steps, team | hero > stack of 4 to 6 `sticky` cards with increasing `top`, each card shrinks 5 % when the next covers it | title card | `animation-timeline:view()`: scale 1 > .94, background opacity | overlapping solid-color cards |
| S6 | **Vertical timeline** | history, process, roadmap | hero > vertical axis with alternating milestones > numbers > CTA | title + giant year | the axis draws itself (`stroke-dashoffset` tied to scroll), milestones light up | SVG line that draws itself |
| S7 | **Full-screen shader immersive** | luxury, event, music | screen 1: shader 100 vh + title; screen 2: manifesto; screen 3: visuals; contact | everything is the effect | the shader reacts to scroll (uniform `u_scroll`: speed, zoom, hue) and to the mouse | interactive fluid WebGL background |
| S8 | **Long editorial** | magazine, case study, brand | cover > standfirst > 5 chapters (12-col grid, 65ch column, margin notes) > epilogue | giant typography, cut-out image | progress bar, drop cap, quotes breaking out of the column | variable-width title that grows on scroll |
| S9 | **Command palette** | dev tools, API | hero = central `⌘K` field > results = sections (click = scroll) > docs > pricing | working command palette (filters the sections) | keyboard navigation; sections as windows | floating glass palette |
| S10 | **Showreel** | studio, video, fashion | full-screen loop > project list (hover = preview following the cursor) > about | looping video/preview | full-frame list, 16:9 preview follows the mouse (`transform` via rAF) | mask reveal |
| S11 | **Retro desktop** | personal, game, nostalgia | desktop background > draggable windows (section content) > taskbar = nav | “welcome” window | no scroll: `draggable` windows; z-index on selection | CRT scanlines + pixel cursor |
| S12 | **Technical catalog** | industry, hardware, hotel (rooms) | spec-sheet hero > sortable spec table > numbered plates (figure 01…) > reference/order | dimension, millimeter grid, mono title | the side index highlights the current plate (scroll-spy) | blueprint grid + measurement cursor |

Generation rule: 1 structure + 6 to 9 sections (§4), theme drawn independently (12 × 12 combinations, never two consecutive pages with the same sequence).

Scroll: `animation-timeline: scroll()/view()` first (compositor, zero JS), `IntersectionObserver` fallback via `@supports not`. No Lenis/GSAP.

---

## 3. Twelve theme directions

OKLCH values `L C h`. The hex values are the computed sRGB conversions. Contrasts **computed** (WCAG 2.1, relative luminance formula): text / background, muted / background, accent / background, text-on-accent / accent. All ≥ 4.5:1. For `--muted` to stay ≥ 4.5:1 on `--surface`, the surface must not exceed +0.04 L (dark) or -0.04 (light) relative to the background.

OFL fonts: Latin-subset WOFF2, `font-display:swap`, `size-adjust` on the fallback, 90 KB max per site.

### T1 Obsidian (luxury, hotel, watchmaking)
- Background `0.14 0.005 80` #0a0907 · text `0.97 0.01 85` #f8f5ee (18.3) · muted `0.76 0.012 85` #b4b1a9 (9.3) · accent `0.78 0.10 82` #d7b16a (9.9) · on-accent `0.17 0.02 80` #140e06 (9.5).
- System: `ui-serif, Georgia, serif` headings / `system-ui` body. OFL: Cormorant Garamond 300/500 + Inter 400.
- Radius 2 px · airy density (section 160 px) · motion: 900-1400 ms, `cubic-bezier(.16,1,.3,1)`, no bounce.
- Shader: `silk` (slow sheets, 3 champagne hues at ΔL ≤ 0.12, speed 0.15). Glass: smoked (§5, black tint 38 %, blur 28 px).
- Grain: white noise 5 % full screen. **Forbidden**: metallic gold, golden gradient, capitals in body text.

### T2 Paper (media, newspaper, essay)
- Background `0.965 0.015 85` #f8f3e8 · text `0.20 0.02 60` #1d140d (16.4) · muted `0.45 0.02 60` #5e534a (6.8) · accent `0.45 0.17 28` #9e1614 (7.3) · on-accent #fbf8f1 (7.7).
- System: Georgia / system-ui. OFL: Newsreader (variable) + Source Sans 3.
- Radius 0 · dense (65ch column, lh 1.6) · motion 250-400 ms `ease-out`, only fades and text reveal.
- Shader: none (fixed paper grain, `feTurbulence` multiplied at 8 %). Glass: none. **Forbidden**: shadowed cards, gradients, cold grays.

### T3 Frost (light SaaS, luminous glass)
- Background `0.96 0.012 235` #eaf3f9 · text `0.22 0.04 255` #0d1b2d (15.4) · muted `0.46 0.04 255` #49596e (6.3) · accent `0.50 0.17 255` #0060c1 (5.4) · on-accent #f3faff (5.7).
- System: system-ui. OFL: Geist or Inter Tight + Geist Mono.
- Radius 16 px · medium density · motion 300-500 ms `cubic-bezier(.2,.8,.2,1)`.
- Shader: `mesh` (4 blue/cyan/lilac blobs, `L .86-.94`, `C ≤ .08`). Glass: frosted light (white 22 %, blur 24 px). **Forbidden**: default “AI” violet-pink.

### T4 Console (developer tools, API)
- Background `0.15 0.015 255` #070b11 · text `0.95 0.01 255` #eaeff5 (17.0) · muted `0.74 0.02 255` #a3acb8 (8.5) · accent `0.86 0.20 145` #6ef278 (13.7) · on-accent #041608 (13.0).
- System: `ui-monospace` secondary headings, system-ui body. OFL: JetBrains Mono + Inter.
- Radius 6 px · dense · motion 120-220 ms `steps` and `ease-out` (dry, instant).
- Shader: `grid-pulse` (grid + pulses, speed 0.3). Glass: bluish dark (blur 14 px, 1 px hairline at 12 %). **Forbidden**: full-page Matrix green; the accent lives on ≤ 5 % of the surface.

### T5 Earth (craft, shop)
- Background `0.94 0.025 70` #f6e9da · text `0.25 0.03 45` #2e1d15 (13.5) · muted `0.46 0.05 50` #6f503f (6.1) · accent `0.50 0.13 40` #9e4421 (5.3) · on-accent #fcf4eb (5.8).
- System: Georgia / system-ui. OFL: Fraunces (soft 100) + DM Sans.
- Asymmetric 20 px radius (24/6) · airy · motion 400-700 ms with slight overshoot `cubic-bezier(.34,1.3,.64,1)`.
- Shader: `grain-flow` (very slow warm noise). Glass: cream (off-white 55 %, blur 12 px). **Forbidden**: beige on beige without mass contrast; emoji icons.

### T6 Cobalt (bold studio, brutalism)
- Background `0.97 0.03 100` #f9f6df · text `0.15 0.02 270` #080b14 (18.1) · muted `0.38 0.03 270` #3c4253 (9.2) · accent `0.45 0.25 265` #0f35dc (7.5) · on-accent #fbf9ea (7.7).
- System: `Impact, Haettenschweiler, sans-serif` headings. OFL: Archivo (variable, wdth 125) or Bricolage Grotesque.
- Radius 0 · 3 px black borders, 6 px hard shadow · motion 150-250 ms `steps(3)`/linear.
- Shader: `halftone-warp` (dots warped by the cursor). Glass: none (glass contradicts the style). **Forbidden**: blurred shadow, gradient, rounded corners.

### T7 Mint (fintech, insurance)
- Background `0.975 0.008 165` #f2f9f5 · text `0.22 0.04 175` #012019 (16.0) · muted `0.45 0.05 175` #355f54 (6.8) · accent `0.46 0.10 165` #00694a (6.3) · on-accent #f3fbf7 (6.4).
- System: system-ui. OFL: Instrument Sans + IBM Plex Mono (numbers).
- Radius 12 px · medium · motion 250-400 ms `ease-in-out`, counters.
- Shader: `soft-wave` (contour lines, very low saturation). Glass: opaque white 70 %. **Forbidden**: handshake photos, saturated “dollar” green.

### T8 Dusk (event, music, app)
- Background `0.16 0.04 300` #10091c · text `0.96 0.015 320` #f6eff8 (17.3) · muted `0.78 0.04 310` #bfb1cb (9.6) · accent `0.80 0.13 35` #ff9e84 (9.7) · on-accent #191125 (9.1).
- System: system-ui. OFL: Space Grotesk + Instrument Serif (accent italic).
- Radius 28 px · medium · motion 500-900 ms `cubic-bezier(.22,1,.36,1)`.
- Shader: `aurora-dusk` (violet > coral, `u_scroll` shifts the hue by 40°). Glass: colored (accent tint 12 %, blur 32 px). **Forbidden**: cliché cyan/magenta “cyberpunk” neon.

### T9 Phosphor (retro, personal, game)
- Background `0.12 0.02 150` #020703 · text `0.88 0.12 145` #a5eda6 (14.7) · muted `0.70 0.10 145` #76af77 (7.9) · accent `0.82 0.17 85` #f6b900 (11.5) · on-accent #0e0b00 (11.1).
- System: `ui-monospace, "Courier New"`. OFL: VT323 or IBM Plex Mono + Silkscreen for headings.
- Radius 0 · dense · motion 0-100 ms, `steps(4)`, blinking ≤ 1 Hz.
- Shader: `crt` (curvature, scanlines at 8 %, refresh noise). Glass: none. **Forbidden**: excessive “glow” reducing contrast; speed > 3 Hz.

### T10 Pastel (consumer, education, kids)
- Background `0.97 0.02 310` #f9f2ff · text `0.22 0.06 300` #1f1332 (16.0) · muted `0.45 0.08 300` #5c4a7b (7.0) · accent `0.55 0.20 10` #ca2356 (4.9) · on-accent #fdfbfe (5.3).
- System: rounded system-ui. OFL: Nunito (800) + Fredoka.
- Radius 28 px · airy · motion 350-600 ms with bounce `cubic-bezier(.34,1.56,.64,1)`.
- Shader: `blobs` (organic `metaball` shapes, 5 pastel colors `L .85-.9`). Glass: candy (white 40 %, blur 18 px). **Forbidden**: maximum saturation, comic sans.

### T11 Sage (wellness, spa, therapy)
- Background `0.955 0.02 130` #ecf3e5 · text `0.27 0.04 150` #172c1c (13.1) · muted `0.47 0.05 140` #4c6247 (5.9) · accent `0.46 0.08 150` #346440 (6.0) · on-accent #f6faf3 (6.5).
- System: Georgia / system-ui. OFL: Lora + Mulish.
- Radius 32 px · very airy (section 180 px) · motion 800-1500 ms `ease-in-out`, breathing (scale 1 > 1.02).
- Shader: `breath` (slow radial blur, speed 0.08). Glass: mist (white 35 %, blur 40 px). **Forbidden**: lotus, pebbles, sounds, anything that blinks.

### T12 Blueprint (technical catalog, industry)
- Background `0.22 0.07 255` #011a3a · text `0.95 0.02 230` #e2f1fa (15.1) · muted `0.80 0.05 235` #9fc4da (9.4) · accent `0.85 0.12 205` #59e4f3 (11.4) · on-accent #021630 (12.0).
- System: `ui-monospace` + system-ui. OFL: IBM Plex Sans Condensed + IBM Plex Mono.
- Radius 0 · dense · 1 px strokes · motion 200-350 ms `linear`, stroke drawing.
- Shader: `contours` (thin level curves, static noise + drift 0.05). Glass: midnight blue 60 %, cyan hairline 25 %. **Forbidden**: shadows, solid fills, decorative 3D.

Also exported: `--density` (0.8 / 1 / 1.25 × `--s*`), `--glass-*`, `--shader`, `--ease`, `--dur-*`, `--grain`.

---

## 4. Composable section types (30)

Contract: a section = `<section class="s s--<type> v-<variant>" data-reveal="<mode>">` + an `<h2>` (except heroes) + named inner elements. Spacing by `--sec-y: clamp(64px, 12vw, 160px) × --density`. Each section declares its own background (`--bg`, `--surface`, `--accent`, `--ink`): **at least 3 backgrounds must alternate** per page (cf. I4/I5).

### Heroes (6)
1. `hero-type`: display `h1` 8-14 vw, subtitle, one link. Variants: tight, single word, capitals, mixed italic.
2. `hero-split`: `.copy` + `.media` 50/50. Variants: image on the right, mockup, video.
3. `hero-fullshader`: `canvas` 100 vh + `h1`; variants: centered, bottom-left, with glass.
4. `hero-product`: centered mockup that straightens on scroll (`rotateX(18deg)>0`); variants: browser, phone.
5. `hero-marquee`: giant scrolling phrase (2 opposite lines) + CTA; variants: words, logos.
6. `hero-command`: `⌘K` field + suggestions; variants: search, chat, terminal.
Minimal markup: `<section class="s s--hero"><h1>…</h1><p class="lead">…</p><a class="btn">…</a><div class="fx" aria-hidden="true"></div></section>`.

### Other types (24)
7. `proof-logos`: `ul > li > img/svg`; scrolling band, grid, single line.
8. `proof-quote`: `blockquote + figcaption`; huge, with portrait, two columns.
9. `proof-stats`: `dl > div > dt,dd` counters; 3/4 columns, inline, giant.
10. `features-grid`: `ul > li(SVG icon,h3,p)`; 2/3/4 columns, alternating rows.
11. `features-bento`: `.cell--2x1`, `.cell--1x2`; 12 columns, living cells.
12. `features-tabs`: `role=tablist` + panels with a mockup; vertical, horizontal.
13. `features-sticky`: text list on the left, visual that changes on the right (`sticky`); 3 to 5 steps.
14. `pricing-cards`: 3 `article`s, one `data-featured`; monthly/yearly (`input` checkbox).
15. `pricing-table`: comparison `table` with `scope` headers; compact, sticky.
16. `testimonials-wall`: `figure`s in columns (CSS `columns` masonry); wall, slider, single quote.
17. `testimonials-carousel`: native `scroll-snap-x`, buttons, keyboard; cards, full screen.
18. `faq`: `details > summary`; exclusive accordion (`name=`), 2 columns, with search.
19. `gallery-rail`: sticky horizontal rail (S2); 5 to 8 `figure`s.
20. `gallery-grid`: irregular 12-column grid with varied `aspect-ratio`s; `<dialog>` lightbox.
21. `gallery-stack`: stacked `sticky` cards (S5).
22. `timeline`: `ol > li(time,h3,p)`; vertical, horizontal, SVG line.
23. `process`: numbered steps 01-04 connected; line, circle.
24. `team`: `ul > li` portrait + role; grid, list on hover.
25. `showcase-device`: browser/phone glass mockup with real content (§5 for the frame).
26. `cta-banner`: phrase + button + shader background; full bleed, floating card.
27. `cta-form`: `form` (email + button), visible `label`s, `aria-live` errors.
28. `text-manifesto`: a giant paragraph, words that light up on scroll (opacity .2 > 1 by `view()`).
29. `contact`: address, hours, static map, form; two columns, minimal.
30. `footer`: `nav` + legal notices; big word at the bottom (`font-size:20vw`), compact, newsletter.

Assembly: ≤ 1 `hero-fullshader`, ≤ 2 shaders, never two sections of the same family in a row, at least 1 “break” section (`text-manifesto`, giant `proof-stats`, `cta-banner`), no invented content.

Files: `sections/<type>.{html,css}` (CSS ≤ 1.5 KB) + `sections/index.json`. The generator concatenates, it does not rewrite.

---

## 5. Getting real glass

The current default (`rgba(10,10,10,.8)` + blur) fails because **the background behind is uniform**: there is nothing to blur or refract. Glass shows if (a) the background is rich, (b) the layer is barely opaque (12 to 40 %), (c) the edges are bright.

**CSS recipe (5 layers)**

```css
.glass{
  position:relative; isolation:isolate; border-radius:var(--r-glass,20px);
  background:linear-gradient(135deg,rgb(255 255 255/.14),rgb(255 255 255/.04) 60%),
             color-mix(in oklab,var(--bg) 28%,transparent);   /* 28 % tint, not 80 % */
  backdrop-filter:blur(24px) saturate(1.6) brightness(1.08);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255/.35),            /* top rim light */
    inset 0 -1px 0 rgb(0 0 0/.25),                  /* bottom edge */
    inset 0 0 0 1px rgb(255 255 255/.10),           /* hairline */
    0 1px 2px rgb(0 0 0/.20), 0 12px 32px -8px rgb(0 0 0/.35), 0 40px 80px -24px rgb(0 0 0/.35);
}
.glass::before{ /* specular highlight following the mouse */
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:-1;
  background:radial-gradient(260px circle at var(--mx,30%) var(--my,0%),rgb(255 255 255/.18),transparent 60%);
}
```

**Rim light**: gradient border with a mask (`mask-composite:exclude`) lighter at the top left (alpha .5) and almost nil at the bottom right (.05), never uniform.

**Refraction**: SVG `feTurbulence` filter (baseFrequency .008) + `feDisplacementMap` (scale 18-30) applied by `backdrop-filter:url(#lens) blur(2px)`. True in Chromium only: keep for the `shader` hero, with a `blur(24px) saturate(1.6)` fallback via `@supports not (backdrop-filter:url(#x))`. One refractive glass per screen at most.

**Readable text**:
1. Contrast computed on the **worst background** (the lightest pixel under the panel) *after* tinting: ≥ 4.5:1 is guaranteed by a `::before` underlay `backdrop-filter:brightness(.55)` in dark theme, `brightness(1.25)` in light theme, and not by opacity.
2. Main text at `font-weight ≥ 500`, 17-18 px, `text-shadow:0 1px 12px rgb(0 0 0/.25)` on dark backgrounds only.
3. Test: sample 9 points under each text block, min ≥ 4.5:1.
4. `@supports not (backdrop-filter:blur(1px))` fallback: opaque background `color-mix(var(--bg) 92%, white 8%)`. `prefers-reduced-transparency:reduce` fallback: same.

**Replaced rule**: “panel at least 78 % opaque” becomes “the **measured contrast** decides, opacity is not a rule”. A test, not a threshold.

**Background**: glass exists only in front of a shader, an image or a gradient of ≥ 3 hues; on a flat background, an opaque surface.

---

## 6. Shader presets (replacing the single `aurora` function)

A single file `fx/shader.js` (≈ 3 KB): `shader(canvas, {preset, colors:[--c1,--c2,--c3], speed, scroll:true, pointer:true})`. Uniforms: `u_time`, `u_res`, `u_scroll` (0-1, smoothed), `u_mouse`, `u_c1..c3` (read from the tokens). Presets: `silk`, `mesh`, `grid-pulse`, `halftone-warp`, `soft-wave`, `aurora-dusk`, `crt`, `blobs`, `breath`, `contours`, `grain-flow`, `liquid` (domain warping, distortion driven by `u_scroll`).
Performance: rendering at 0.5× (0.35× mobile), 1 pass, 30 fps if `hardwareConcurrency<=4`, suspended off-screen / hidden tab / reduced-motion, `radial-gradient` fallback. 1 WebGL canvas per page.

---

## 7. What to cut or simplify

1. **Cut** `gen_showcases.py` as an engine: it manufactures B1. The 12 showcases become 12 **structure × theme combinations** generated from `sections/`; remove the obligation “keep the showcase's structure” (SKILL.md §3.4).
2. **Cut** the 4-step questionnaire (m4): a single question (use + 2 adjectives) then a proposed combination; “other” stays possible. Replace the 3 richness levels with a default “Polished+” slider (1 shader + scroll + glass).
3. **Cut** the contradictory rules I8: “no gradients / glow”, “parallax forbidden”, “3 animated maximum”. Replace with a **budget**: ≤ 1 active WebGL canvas, ≤ 2 simultaneous CSS scroll animations, ≤ 8 ms of main-thread work per frame, reduced motion always respected.
4. **Cut** the automatic 3D carousel (merry-go-round); keep it only interactive (drag, keyboard) in `gallery-rail`.
5. **Cut** the “skeleton” mockup; replace it with a plausible UI with real content in the theme.
6. **Cut** the halftone behind an 80 % panel; keep a single one, interactive, never masked.
7. **Cut** the fixed full-screen `body::before` grain (m2); grain on the relevant flats only (section `::after`).
8. **Simplify** the 12 DESIGN.md files into 1 `theme.json` (OKLCH palette, fonts, radius, density, motion, shader, glass, forbidden); contrasts become a test. Merge `tout.html` and `demo.html`.
10. **Add an automatic visual verification phase** (capture at 375 / 1440, structure diff: refuse two consecutive pages with the same sequence of section types) so that B1 does not come back.

## 8. Risks

Risks: `animation-timeline` and `backdrop-filter:url()` are not universal (plan tested fallbacks); OFL fonts to check at download time (licenses and subsets); not tested here: all renderings (no browser used), real mobile GPU performance.
