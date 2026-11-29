---
name: choose-design-direction
description: Choose a design direction (brand references, mood, motion profile) suited to the project type before coding, from the awesome-design-md catalog. Use when the user starts a site, landing page or app without a DESIGN.md, hesitates over style, or asks "which style for my project?". Then leads to apply-design-md.
---

# Choose a design direction

Goal: go from “I don't know which style” to **a decided direction** (1 to 2 references + a motion profile), in 5 minutes, before writing any code.

## 1. Frame it (ask only what is missing)

- Product type and audience (developers, general public, finance, creatives…).
- Desired tone: serious, warm, premium, playful, technical.
- Density: lots of information (dashboard) or little (landing).
- Light, dark or both.
- Constraints: existing brand, accessibility, performance.

If the user has already answered some points, do not ask them again.

## 2. Propose 2 to 3 directions

Source: https://github.com/voltagent/awesome-design-md (catalog read at README level; check that a brand still exists before proposing it).

| Project type | References to explore | Motion profile |
|---|---|---|
| SaaS, developer tool | Linear, Vercel, Raycast, Supabase, Cursor | Sober |
| AI / LLM | Claude, Mistral AI, Ollama, Runway, ElevenLabs | Sober or Expressive |
| Fintech / crypto | Stripe, Wise, Revolut, Mercury, Coinbase | Sober |
| Productivity | Notion, Cal.com, Mintlify, Intercom | Sober |
| Creative / design | Framer, Figma, Webflow, Miro, Clay | Expressive |
| E-commerce / brand | Airbnb, Nike, Shopify, Starbucks | Light expressive |
| Media / editorial | The Verge, WIRED, Al Jazeera, Spotify | Light expressive |
| Luxury / automotive | Ferrari, BMW, Tesla, Bugatti, Lamborghini | Expressive |
| Retro / games | Nintendo.com, Dell (1996), PlayStation | depends on the period |

For each proposed direction, give in 3 lines: the mood, the palette in one sentence (role of the accent), the motion profile, and **one risk** (for example “dark: take care of contrast”).

## 3. Decide

- Recommend **one** direction, with the reason tied to the project.
- If mixing is useful: “colors from A, typography from B, motion from C”; never more than 2 sources, to avoid an incoherent identity.
- Write the choice as a 5-line block: references, mood, accent, motion profile, prohibitions.

## 4. Move on

1. Fetch the reference's `DESIGN.md` (or write a new one) via `apply-design-md`.
2. Add the Motion section via `motion-design`.
3. Copy neither logos, nor names, nor texts from the brand: take inspiration from the visual system, not the identity.

## Safeguards

- No direction unrelated to the audience: the style serves the product.
- No “modern and clean” without a figure behind it; point to colors, sizes and durations in the DESIGN.md.
- If the user has no opinion, propose the most sober direction: it ages better.
