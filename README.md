# web-studio

A Claude Code plugin that generates **unique websites**: each site is a combination of a theme, a page structure and a seed. Plain HTML, CSS and JavaScript, **zero dependencies**, a 15 KB gzipped runtime.

- **12 themes** in OKLCH, contrasts computed at build time (fails below 4.5:1): obsidian, paper, frost, console, earth, cobalt, mint, dusk, phosphor, pastel, sage, blueprint.
- **12 truly different structures**: pinned story, horizontal gallery, bento, split screen, stacked cards, timeline, full-screen immersive, long editorial, ⌘K command palette, showreel, retro desktop, technical catalog.
- **WebGL shader backgrounds** (aurora, mesh, liquid, ripples, dither, voronoi, 3D blobs) on **one shared WebGL context**.
- **Real glass**: refraction computed in the shader, luminance bounded under the text for contrast.
- **Motion**: pinned story, horizontal gallery, reveals, split text, bands tied to scroll speed, card stack, counters, magnetic buttons. Native scrolling is never hijacked.
- **Accessible**: content readable without JavaScript and with reduced motion, a “Pause animations” button, visible focus.

## Previews

**Live examples: https://thecreator0169.github.io/web-studio/** (four self-contained pages, rebuilt on every push to `main` by `.github/workflows/pages.yml`; locally: `node tests/build-pages.mjs`).

Top of the page for four generated combinations with the sample texts (1280 px, Chromium; static screenshots: motion and scrolling are not visible).

| | |
|---|---|
| ![Obsidian × immersive: 3D blobs shader background, refractive glass panel](docs/img/obsidian-immersive.jpg)<br>obsidian × immersive (seed 11) | ![Frost × bento: interface mockup over an aurora background](docs/img/frost-bento.jpg)<br>frost × bento (seed 5) |
| ![Earth × gallery: serif editorial title on a cream background](docs/img/earth-gallery.jpg)<br>earth × gallery (seed 4) | ![Blueprint × catalog: capitals title on a midnight blue background](docs/img/blueprint-catalog.jpg)<br>blueprint × catalog (seed 3) |

Reproduce: `node generator/build.mjs --out my-site --seed 11 --theme obsidian --structure immersive`.

## Install

From GitHub:

```
/plugin marketplace add TheCreator0169/web-studio
/plugin install web-studio@web-studio-local
```

Or locally:

```
claude plugin validate ./web-studio --strict
claude --plugin-dir ./web-studio
```

The skill is called `web-studio`; just ask “create a site for…”.

> If you already had the `motion-design`, `apply-design-md`, etc. skills in `~/.claude/skills`, delete the personal copies after installing: the plugin provides them (under `web-studio:`).

## Use without Claude

```
node generator/build.mjs --out my-site --seed 42 --theme frost --structure bento --single true
node generator/build.mjs --out my-site --seed 7 --brief brief.json      # multi-file version (serve over http)
node tests/run.mjs                                                       # browser-free tests
node generator/validate.mjs                                              # theme contrasts
```

`--single true` produces a self-contained `index.html`. Without it: `index.html` + `runtime/` (add `--audit true` to also copy `tests/audit.js`), to be served over http (ES modules are blocked on `file://`). Same seed, same site.

## Content

`brief.json` (every key is optional; `sector` picks sample texts for `studio`, `restaurant`, `shop`, `software` or `wellness`): `name, kicker, headline, lead, cta1, cta2, words, items, steps, stats, quote, manifesto, faq, specs, contact, footer, images, fonts`. Without a brief, the texts are **sample texts flagged as such**: nothing is invented (prices, addresses, reviews).

### Photos and fonts (yours)

```json
{ "images": [{ "src": "photos/vase.jpg", "alt": "Glazed stoneware vase" }],
  "fonts":  { "head": { "file": "fonts/Title.woff2", "family": "Title", "weight": "400" },
              "body": { "file": "fonts/Text.woff2", "family": "Text", "weight": "400 700" } } }
```

Paths are relative to `brief.json` (image formats: jpg, png, webp, avif, gif, svg, or an https URL; fonts: woff2, woff, ttf, otf). Photos replace the generative visuals in the horizontal gallery and the grid (in order; extra slots stay generative). Without `alt`, the image is treated as decorative and the build flags it. Fonts keep the theme stack as a fallback (`font-display: swap`). With `--single`, everything is inlined as base64; otherwise files are copied to `img/` and `fonts/`. For your own files you remain responsible for licenses. To use the bundled open-licence fonts instead, set `"fonts": "bundled"` in the brief: each theme gets the font matching its style (about 20–50 KB each, inlined with `--single`). Without it, pages use system fonts.

## Check a site

Build with `--audit true`, open the non-`single` version with `?audit` and run `await __audit.run(['cls','contrast','text','overflow','contexts','keyboard','size','pause'])`. Each test has a proven precondition, otherwise it is `invalid` (never a false pass). `cls` must be run before `text`.

## Known limits (honest)

- Tested **only in Chromium**. Firefox and Safari: unknown.
- Fonts and photos: bring your own (see above) or use the bundled fonts (`"fonts": "bundled"`); without either, system stacks and generative visuals. Photos only replace the horizontal gallery and the grid; tested with SVGs and a TTF font, not with real heavy photos (no resizing or multiple formats). Changing the font can shift the layout on load (`swap`).
- Reduced motion is emulated by an attribute in the audit; the real system preference has to be checked by hand.
- Performance measured on a single machine; no test on a real phone.
- All 142 theme × structure combinations were re-audited in the browser on 0.2.0 at 1000 px and at 375 px (Chromium; matrix: `node tests/matrix-build.mjs`, then `run.html`). At 1000 px: 0 failures, and 52 pages without continuous animation have no pause button (test not applicable). At 375 px: 1 transient layout-shift failure (`immersive × cobalt`, CLS 0.13) that passed 3 out of 3 re-runs, so it looks flaky rather than systematic. One seed per combination.
- `claude plugin validate --strict` passes (exit 0, no warnings) on 0.2.0.
- `--single` mode was verified over http (no resource request), not yet on a real `file://`.

## Testing on devices

See [docs/TESTING.md](docs/TESTING.md) for a checklist (phone, Firefox, Safari).

## License

MIT for all code and visuals, which are original. The only third-party files are the five fonts in `fonts/` (Inter, Source Serif 4, JetBrains Mono, Nunito, Barlow Condensed), under the SIL Open Font License 1.1; each licence text sits next to its font (`fonts/LICENSE-*.txt`).
