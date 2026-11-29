---
name: add-dark-mode
description: Add a dark (or light) mode to a DESIGN.md that describes only one, deriving the opposite palette role by role with computed contrasts, then update the DESIGN.md, the tokens and the code (prefers-color-scheme + optional toggle button). Use when the user asks for a dark mode, a light theme, or when the page must follow the system theme.
---

# Add a dark mode to a DESIGN.md

Goal: a second set of colors that is **computed, not guessed**. Same token names, same roles, same components: only the color values change. Sizes, radii, spacing and motion do not move.

## 1. Frame it

- Read the `DESIGN.md`: palette (section 2), Do's/Don'ts, shadows (section 6).
- Ask only if absent: is a manual toggle wanted (default: follow the system, `prefers-color-scheme`, and add a button only on request)?

## 2. Derive the palette, role by role

Never simply invert the colors. Procedure:

| Role | Derivation rule |
|---|---|
| Background | very dark, hue inherited from the light theme (hue kept, lightness ≈ 6–10 %); never pure `#000` |
| Surface | one step lighter than the background (+4 to +6 % lightness): in dark mode, depth comes from lightness, not shadow |
| Border | one step lighter than the surface |
| Control border | light enough for **≥ 3:1** against the background |
| Text | light, **≥ 12:1** against the background, slightly less than pure white |
| Muted text | **≥ 4.5:1** against the background **and** against the surface |
| Accent | same hue, lighter and slightly less saturated; **≥ 4.5:1** if used as text, **≥ 3:1** if used as a ring or outline |
| Text on accent | pick light or dark by contrast, **≥ 4.5:1** against the accent |
| Decorative flats | same hue, reduced lightness, stay distinct from the background |

Compute every contrast (WCAG) instead of estimating it:

```js
const lin = c => (c /= 255) <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const lum = h => { const [r, g, b] = h.match(/\w\w/g).map(x => lin(parseInt(x, 16))); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + .05) / (y + .05)).toFixed(2); };
```

Adjust a value until a threshold is met; keep the final table with each pair's contrast.

## 3. Shadows and effects

- Light shadow (e.g. `rgba(brown,.18)`): in dark mode, replace it with a denser shadow (`rgba(0,0,0,.5)`) **and** rely on the lighter surface for depth.
- Remove any value that only works on a light background (e.g. an underline or ring in the background color).
- Respect the Don'ts: no glow or gradient added “to look dark”.

## 4. Update the files

1. **DESIGN.md**: Palette section in two columns (light / dark) with the contrasts; one line in the mood; one line in the Prompt guide.
2. **tokens.css** (`export-design-tokens`): a single set of names. Put the chosen default theme on `:root`, the second under `@media (prefers-color-scheme: dark)` with `:root:not([data-theme="light"])`, and a `:root[data-theme="dark"]` block if a manual toggle exists.
3. **Code**: declare `color-scheme: light dark;` on `:root` and `<meta name="color-scheme" content="light dark">` for native controls and the scrollbar. No hard-coded color may remain in components.
4. **Manual toggle (only if requested)**: a real button, `aria-pressed`, value remembered in `localStorage` wrapped in a `try/catch`, applied before first paint to avoid a flash.

## 5. Check

- [ ] All contrasts in the table reach their threshold, computed.
- [ ] Rendering checked in the browser in **both** themes (`resize_window` with `colorScheme` light then dark), at 375 px and on desktop.
- [ ] Images, shadows, borders and focus rings stay visible in dark mode.
- [ ] No hard-coded color in the code (search for hex outside token blocks).
- [ ] The theme changes live when the system switches (if there is no manual toggle).
- [ ] `review-design-md` re-run: verdict given for each theme.

## 6. Report

Give: the light / dark table with contrasts, the files modified, the pairs that had to be adjusted, and what was not checked (real device, other browsers).
