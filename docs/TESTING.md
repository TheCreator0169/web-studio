# Testing on real devices

Everything so far was measured in Chromium on one desktop machine. This list covers what is still untested. It takes about 15 minutes per device.

Live examples: https://thecreator0169.github.io/web-studio/

## What to open

Open each of the four demos from the index page. They cover the main effects: obsidian × immersive (3D shader and glass), frost × bento (aurora), earth × gallery (horizontal gallery), blueprint × catalog (table, no shader).

## What to check, on every device

1. **Loads without errors.** The page appears, the text is readable, nothing is cut off sideways. If the background is plain, note it: WebGL may have failed (that is allowed, the text must still be readable).
2. **Scrolling stays native.** It does not jump, lock or lag. The horizontal gallery moves as you scroll down.
3. **Animations.** Text reveals, counters, the sticky story. Tap **Pause animations**: motion stops, the page stays usable.
4. **Glass panel.** Text on the glass is readable. Note any flicker while scrolling.
5. **Menu (phone widths).** A **Menu** button replaces the links. It opens, each link scrolls to its section and closes the menu, and Escape closes it with a keyboard.
6. **Keyboard.** Tab reaches every link and button with a visible focus ring (desktop browsers).
7. **Reduced motion.** Turn on the system setting (Windows: Settings → Accessibility → Visual effects → Animation effects off; macOS: Accessibility → Display → Reduce motion; iOS and Android have the same switch). Reload: content is visible and static.

## Devices

| Device | Notes |
|---|---|
| Phone, iOS Safari | Most likely to differ: WebGL limits, `100vh` and scroll behaviour. |
| Phone, Android Chrome | Check frame smoothness on a mid-range phone. |
| Firefox (desktop) | Check the glass panel and `animation-timeline` fallbacks. |
| Safari (macOS) | Same, plus backdrop blur. |

## Report

For each failure, send the demo name, the device and browser, and a screenshot or a short description. Each report maps to one fix.

To audit a site you generated yourself, build the multi-file version with `--audit true`, serve it over http, open it with `?audit` and run `await __audit.run(['cls','contrast','text','overflow','contexts','keyboard','size','pause'])`.
