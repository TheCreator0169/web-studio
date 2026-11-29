---
name: export-design-tokens
description: Convert a DESIGN.md into ready-to-code token files (tokens.css with CSS variables, Tailwind theme, design-token JSON), with dark mode and breakpoints, then check that every DESIGN.md value is actually exported. Use when a DESIGN.md exists and it is time to move to code, or when the code's tokens risk drifting from the file.
---

# Export a DESIGN.md as tokens

Goal: a single source of truth. The `DESIGN.md` describes, `tokens.css` (or the Tailwind theme, or the JSON) is its faithful translation, and the code uses only those tokens. Sits between `apply-design-md` (which builds) and `review-design-md` (which checks).

## 1. Choose the format (ask only if the project does not indicate it)

| The project uses | Output |
|---|---|
| Plain CSS or HTML | `tokens.css` (variables on `:root`) |
| Tailwind | `theme.extend` in `tailwind.config` (v3) or an `@theme` block (v4), values as CSS variables |
| Shared design tokens (Figma, Style Dictionary) | `tokens.json` |

Default: `tokens.css`, then the others on request.

## 2. Read the whole DESIGN.md

Collect, section by section:
- **Palette**: every row of the table (role, token, hex). Keep the file's token names as they are.
- **Typography**: families, sizes, line heights, weights, and the values that differ by width.
- **Layout**: spacing scale, max width, gutter, radii.
- **Depth**: shadows.
- **Components**: repeated values (button padding, minimum height, focus ring).
- **Responsive**: breakpoints and the values that change.
- **Motion**: durations, easings, distances, scales, stagger.

## 3. Translation rules

- A token name = a role, never a value (`--accent`, not `--teal`).
- Fixed naming: `--s1…` spacing, `--r1…` radii, `--fs-*` / `--lh-*` sizes and line heights, `--dur-*` durations, `--ease-*` curves, `--shadow`, `--w-max`, `--tap`.
- Responsive values go in a `@media (min-width: …)` that **redefines the same variables** on `:root`. The code does not change.
- Dark mode: if the DESIGN.md describes it, a second set of colors under `@media (prefers-color-scheme: dark)` and `:root[data-theme="dark"]`. Otherwise invent nothing.
- Reduced motion: include the `@media (prefers-reduced-motion: reduce)` rule that brings durations down to `.01ms`.
- No value is rounded or “improved”: export what is written. A missing value stays missing and is listed.
- A contrast stated in the DESIGN.md is recomputed; a gap is flagged, not silently fixed.

## 4. Check the export

- [ ] Every color, size, radius, shadow, duration and easing of the DESIGN.md exists in the tokens, with the same value.
- [ ] No token exists without a match in the DESIGN.md (give the list of orphans).
- [ ] Responsive values are redefined at the right breakpoint.
- [ ] Compare variable names and values between the exported file and the code (15-line script: `--name: value` regex, set difference). Ignore variables set in `style=""` per element (e.g. a stagger's `--i`): they are not tokens.
- [ ] The file loads without error (open a page that uses it and read `getComputedStyle(document.documentElement).getPropertyValue('--accent')`).
- [ ] The existing code uses these tokens; otherwise list the hard-coded values to replace (suggest `review-design-md`).

## 5. Report

Give: the format produced, the number of tokens exported, the values missing from the DESIGN.md, the orphan tokens, and what was not checked.
