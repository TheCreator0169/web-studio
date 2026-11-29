---
name: review-design-md
description: Audit a web page or component against its DESIGN.md (colors, typography, components, spacing, shadows, responsive, motion, accessibility) and list the deviations ranked by severity with the fix. Use when the user asks to check, review or audit an interface against its DESIGN.md, or after building a page with apply-design-md.
---

# Review an interface against its DESIGN.md

Goal: say precisely **where the code deviates from the DESIGN.md**, from most to least serious, with the fix. Nothing is rewritten without a request: report first, then fix if the user wants.

## 1. Inputs

- The project's `DESIGN.md` (read it in full). If it does not exist: stop and suggest `choose-design-direction`.
- The files to audit (HTML/CSS/JSX/Tailwind). If not specified, audit the project's interface files.

## 2. Checks

Each check compares a DESIGN.md value with what the code actually does.

| Area | What to check | How |
|---|---|---|
| Tokens | No hard-coded color, size, shadow or duration outside the token block | search for hex, `rgb(`, font `px`, `ms` outside variables |
| Colors | One role = one token; accent used as the file says | compare with the Palette section's hex values |
| Type | Families, scale, weights, line height | compare with the Typography section |
| Components | Every described state exists: hover, focus, active, disabled, error | read each component's rules |
| Layout | Spacing scale, max width, gutters, radii | off-scale values = deviation |
| Depth | Shadows limited to those described | |
| Do's/Don'ts | Every prohibition is respected | line-by-line check, this is the most important |
| Responsive | Breakpoints, column fallback, touch targets ≥ the file's value | |
| Motion | The file's durations/easings, only `transform` and `opacity`, no `transition: all`, `prefers-reduced-motion` handled | |
| Accessibility | AA contrast, visible focus, keyboard order, alt text | compute the contrast of text/background pairs |
| Visual effects | effects allowed by section 11, only one animated, text over an effect inside a panel (contrast computed on the worst case), pause off-screen, reduced motion, fallback without WebGL | read the effects' code, measure at two widths, simulate reduced motion |

Do not claim a rendering is correct without having seen it: if the page could not be rendered, say so and limit the review to reading the code.

## 3. Severity

- **Blocking**: DESIGN.md prohibition violated, contrast below AA, focus removed, animation without reduced-motion handling.
- **Important**: hard-coded value that diverges from the token, missing state, absent breakpoint.
- **Minor**: one-step deviation in the scale, naming, duplicate.

## 4. Report format

```
## Verdict: compliant | minor deviations | non-compliant
Checked: <files, what was rendered or only read>

### Blocking
1. <file:line> — expected (DESIGN.md §N: value) / found (value) → fix

### Important
...
### Minor
...

### Not checked
<what could not be checked and why>
```

Each deviation cites the file and line, the DESIGN.md section, the expected value and the found value. No remark of taste without a rule from the file behind it.

## 5. After the review

- Offer to fix, starting with the blocking items.
- Deviations the user wants are not errors: suggest updating the DESIGN.md rather than the code.
- After fixing, re-run the relevant checks and announce the new verdict.
