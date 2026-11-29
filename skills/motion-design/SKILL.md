---
name: motion-design
description: Define and implement the motion design of a web interface (durations, easings, enter/exit, micro-interactions, scroll, hover) and write the "Motion" section of a DESIGN.md. Use when building or improving a page, landing page or component and wanting consistent animations, sober or expressive, accessible and performant.
---

# Motion design

Completes a `DESIGN.md` (awesome-design-md format, 9 sections, no motion) with a 10th **Motion** section, then applies it to the code.

## Procedure

1. Read the project's `DESIGN.md` if it exists (mood, components). Otherwise ask for a reference brand.
2. Choose a profile: **Sober** (SaaS, tools, fintech: Linear, Stripe, Vercel) or **Expressive** (creative, media, luxury: Framer, Runway, Ferrari). Default: Sober.
3. Write the Motion section (template below) in the `DESIGN.md`.
4. Implement with CSS variables, never hard-coded values in components.
5. Run the checklist.

## Tokens

```css
:root {
  /* durations */
  --dur-instant: 80ms;   /* press feedback, toggle */
  --dur-fast:    150ms;  /* hover, focus, tooltip */
  --dur-base:    240ms;  /* menus, cards, modals */
  --dur-slow:    400ms;  /* section and page entrances */
  /* easings */
  --ease-out:    cubic-bezier(.22, 1, .36, 1);   /* enter: starts fast, brakes */
  --ease-in:     cubic-bezier(.64, 0, .78, 0);   /* exit */
  --ease-inout:  cubic-bezier(.65, 0, .35, 1);   /* on-screen movement */
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1);/* expressive only: slight bounce */
}
```

| Profile | Durations | Dominant easing | Translation distance | Stagger |
|---|---|---|---|---|
| Sober | 80–240 ms | ease-out | 4–8 px | 30 ms |
| Expressive | 240–700 ms | ease-spring / ease-inout | 16–48 px, scale 0.9→1 | 60–90 ms |

Rule: the bigger or farther the element, the longer the animation. An exit is ~30 % shorter than the entrance.

## Patterns

- **Button/card hover**: `transform: translateY(-1px)` or scale 1.02 (expressive) + shadow, `--dur-fast`, ease-out.
- **Press**: scale 0.97, `--dur-instant`.
- **Focus**: visible ring, `--dur-fast` transition (never remove it).
- **Scroll entrance**: opacity 0→1 + translateY, triggered by `IntersectionObserver`, once only, stagger on lists.
- **Modal / menu**: opacity + scale .96→1 entrance from its anchor point (`transform-origin`), faster exit.
- **Navigation / page**: short cross-fade; native `view-transition` if available.
- **Loading**: skeleton with a slow shimmer (1.5 s), no spinner > 1 s without text.
- **Numbers / charts**: counter or draw over `--dur-slow`, once.

## Non-negotiable rules

- Animate only `transform` and `opacity` (GPU). Never `width/height/top/left`; for an auto height, use `grid-template-rows: 0fr → 1fr`.
- `@media (prefers-reduced-motion: reduce)`: remove translation/scale/parallax, keep fades ≤ 100 ms or nothing.
- No infinite animation outside loaders; never an auto-play that blocks reading.
- Motion explains a state change or guides the eye; otherwise remove it.
- No `transition: all`.
- `will-change` only during the animation, not permanently.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Template: section 10 of the DESIGN.md

```md
## 10. Motion & Interaction
- **Profile**: Sober | Expressive — one sentence of intent.
- **Durations**: instant / fast / base / slow (values).
- **Easings**: out / in / in-out (+ spring) with cubic-bezier.
- **Hover / Press / Focus**: effect, duration, easing per component.
- **Entrances**: scroll reveal, stagger, distance.
- **Page / modal transitions**: behavior.
- **Reduced motion**: what is removed, what stays.
- **Don'ts**: 3 prohibitions specific to the brand.
```

## Checklist before delivering

- [ ] All values come from the tokens.
- [ ] Only transform/opacity are animated.
- [ ] `prefers-reduced-motion` handled and tested.
- [ ] Keyboard focus visible and animated without delay.
- [ ] No layout shift during animations.
- [ ] Same profile across the whole page.

Demo of the two profiles: `demo.html` in this folder.
