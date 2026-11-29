---
name: extract-design-md
description: Extract a DESIGN.md (palette, typography, spacing, radii, shadows, components, motion) from an existing site, a URL or the project's CSS files, measuring the real values instead of guessing them. Use when the user wants to document the design of an existing site (especially their own), take the spirit of a site, or create a DESIGN.md for a project that has none.
---

# Extract a DESIGN.md from an existing site

Goal: produce a `DESIGN.md` (10 sections: see `apply-design-md`) in which **every value is measured** on the site or the source code, never invented.

## 0. Framing to restate before starting

- Priority goes to the **user's own site** or the project's code. For a third party's site: document a public visual system to draw inspiration from it, never copy the logo, name, text, images or proprietary fonts.
- Never log in to an account or bypass a block to read a page: public content only.

## 1. Choose the source

| Source | Method |
|---|---|
| Project CSS | read the `:root` variables, the Tailwind config, the stylesheets; this is the most reliable source |
| Public URL | open the page in the built-in browser, measure the computed styles (step 2) |
| Nothing accessible | stop and go through `choose-design-direction` |

## 2. Measure on the page (built-in browser)

Run JavaScript in the page to read `getComputedStyle`, on representative elements: `body`, `h1`, `h2`, `p`, `a`, primary and secondary buttons, a form field, a card, the navigation. Collect:

- **Colors**: `color`, `background-color`, `border-color`, counted by frequency; group into roles (background, surface, border, text, muted, accent). Also read the CSS variables declared on `:root`.
- **Type**: `font-family`, `font-size`, `line-height`, `font-weight`, `letter-spacing` of each level.
- **Spacing**: frequent `padding`, `margin`, `gap` → deduce the scale (4/8/16… or other).
- **Radii and shadows**: distinct `border-radius` and `box-shadow`, from most to least frequent.
- **Components**: resting state of each component; for hover and focus, read the CSS rules (`document.styleSheets`) rather than imagine.
- **Motion**: `transition-duration`, `transition-timing-function`, `animation-name` encountered; deduce a Sober or Expressive profile.
- **Layout**: container max width, breakpoints found in the `@media` rules.
- Take a preview at 375 px and on desktop (`resize_window`) for the Responsive section.

Pitfalls found in testing (apply systematically):
- **Measure at two widths** (375 px and ≥ 1024 px): variables read on `:root` give the mobile value, the desktop value hides in a `@media`. Compare the computed styles at both widths.
- **Pseudo-elements**: `querySelectorAll('*::before')` does not work. Read `getComputedStyle(el, '::before')` on each interactive component and walk the CSS rules: shadows, focus rings and underlines are often animated there.
- **Noise in the color count**: ignore non-rendered elements (`head`, `script`, `style`, `display:none`) and zero-width borders, which return black by default.

If the fonts are proprietary, note the family and propose a system fallback.

## 3. Write

1. Fill the 10 sections with the measured values, in numbers (hex, px, ms, cubic-bezier).
2. For each color role, compute the text/background contrast; mark what is below AA.
3. Do's/Don'ts section: deduce from observed regularities (“a single accent”, “no shadow at rest”, “radii 8 and 12 only”) and write them as rules.
4. Prompt guide section: 3 to 5 reusable sentences with the key values.
5. Mark `(inferred)` any value not measured directly, and `(not found)` what is missing, rather than filling in with a guess.

## 4. Check

- [ ] Every color in the DESIGN.md really exists in the source.
- [ ] The scales (type, spacing, radii) come from repeated values, not a single occurrence.
- [ ] Contrasts are computed, not estimated.
- [ ] No data copied from the third-party site (logo, texts, images).
- [ ] The “measured / inferred / not found” list is given to the user.

## 5. Next

Offer to apply the file with `apply-design-md`, then to check the result with `review-design-md`.
