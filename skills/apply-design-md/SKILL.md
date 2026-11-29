---
name: apply-design-md
description: Build or fix a web interface while respecting a DESIGN.md (awesome-design-md format, 9 sections + Motion). Use when a DESIGN.md is at the project root, when the user says "in the style of <brand>", or to create/adapt a DESIGN.md and then generate pages and components faithful to its colors, typography, components, shadows and responsive rules.
---

# Apply a DESIGN.md

A `DESIGN.md` is a markdown file that describes how a site should **look** (as opposed to `AGENTS.md`, which describes how to build it). Template source: https://github.com/voltagent/awesome-design-md (one folder per brand, `DESIGN.md` + `preview.html`).

## 1. Find or obtain the DESIGN.md

1. Look for `DESIGN.md` at the project root. If it exists, read it in full: it is the law.
2. Otherwise, if the user names a brand: fetch its `DESIGN.md` from the repository above and copy it to the root. Say that these files are extracted from the sites' public CSS and imply no right over their identity: do not reuse the brand's logos, names or texts.
3. Otherwise, propose 2–3 references suited to the project type and wait for the choice. If the user wants a mix, write a new one (see §4).

## 2. Translate into tokens before coding

First create a tokens file (CSS variables or Tailwind config) from the DESIGN.md:

- **Colors**: one token per semantic role (`--bg`, `--surface`, `--text`, `--accent`, `--border`…), never a hard-coded hex in a component. Plan for dark mode if the file describes it.
- **Type**: families, scale, weights, line height; fallback fonts if the brand font is proprietary.
- **Spacing, radii, shadows**: values from the file's scale.
- **Motion**: if a Motion section exists, follow it; otherwise use the `motion-design` skill.

## 3. Build

- Components in order: buttons, fields, cards, navigation, then pages.
- Every described state (hover, focus, disabled, error) must exist.
- Follow the **Do's and Don'ts** section to the letter; it outranks personal taste.
- Responsive: apply the file's breakpoints, touch targets and fallback rules.
- Accessibility: AA contrast at minimum; if the DESIGN.md violates it, keep the spirit and flag the gap.
- Use the **Agent Prompt Guide** section for key phrasings and quick color references.

## 4. Write or adapt a DESIGN.md

Sections, in order: 1 Mood · 2 Palette and roles · 3 Typography · 4 Components · 5 Layout · 6 Depth · 7 Do's/Don'ts · 8 Responsive · 9 Prompt guide · 10 Motion (template in `motion-design`). Every value is concrete (hex, px, ms); no adjectives without a number.

## 5. Check

- [ ] No hard-coded color, size or shadow outside tokens.
- [ ] Every Don't in the file is respected.
- [ ] Mobile, tablet, desktop checked; dark mode if planned.
- [ ] Rendering compared with the brand's `preview.html` when it exists.
- [ ] Deliberate deviations from the DESIGN.md are listed in the answer.
