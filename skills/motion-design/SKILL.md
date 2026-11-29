---
name: motion-design
description: Définir et implémenter le motion design d'une interface web (durées, easings, entrées/sorties, micro-interactions, scroll, hover) et rédiger la section "Motion" d'un DESIGN.md. À utiliser quand on construit ou améliore une page, landing page ou composant et qu'on veut des animations cohérentes, sobres ou expressives, accessibles et performantes.
---

# Motion design

Complète un `DESIGN.md` (format awesome-design-md, 9 sections, sans motion) avec une 10e section **Motion**, puis applique-la au code.

## Procédure

1. Lire le `DESIGN.md` du projet s'il existe (ambiance, composants). Sinon demander une marque de référence.
2. Choisir un profil : **Sobre** (SaaS, outils, fintech : Linear, Stripe, Vercel) ou **Expressif** (créatif, média, luxe : Framer, Runway, Ferrari). Par défaut : Sobre.
3. Écrire la section Motion (gabarit ci-dessous) dans le `DESIGN.md`.
4. Implémenter avec des variables CSS, jamais des valeurs en dur dans les composants.
5. Passer la checklist.

## Tokens

```css
:root {
  /* durées */
  --dur-instant: 80ms;   /* feedback pressé, toggle */
  --dur-fast:    150ms;  /* hover, focus, tooltip */
  --dur-base:    240ms;  /* menus, cartes, modales */
  --dur-slow:    400ms;  /* entrées de section, page */
  /* easings */
  --ease-out:    cubic-bezier(.22, 1, .36, 1);   /* entrée : démarre vite, freine */
  --ease-in:     cubic-bezier(.64, 0, .78, 0);   /* sortie */
  --ease-inout:  cubic-bezier(.65, 0, .35, 1);   /* déplacement à l'écran */
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1);/* expressif seulement : léger rebond */
}
```

| Profil | Durées | Easing dominant | Distance de translation | Stagger |
|---|---|---|---|---|
| Sobre | 80–240 ms | ease-out | 4–8 px | 30 ms |
| Expressif | 240–700 ms | ease-spring / ease-inout | 16–48 px, scale 0.9→1 | 60–90 ms |

Règle : plus l'élément est grand ou loin, plus l'animation est longue. Une sortie est ~30 % plus courte que l'entrée.

## Patterns

- **Hover bouton/carte** : `transform: translateY(-1px)` ou scale 1.02 (expressif) + ombre, `--dur-fast`, ease-out.
- **Press** : scale 0.97, `--dur-instant`.
- **Focus** : anneau visible, transition `--dur-fast` (ne jamais le supprimer).
- **Entrée au scroll** : opacity 0→1 + translateY, déclenchée par `IntersectionObserver`, une seule fois, stagger sur les listes.
- **Modale / menu** : entrée opacity + scale .96→1 depuis son point d'ancrage (`transform-origin`), sortie plus rapide.
- **Navigation / page** : fondu croisé court ; `view-transition` natif si dispo.
- **Chargement** : skeleton avec shimmer lent (1.5 s), pas de spinner > 1 s sans texte.
- **Nombres / graphiques** : compteur ou tracé sur `--dur-slow`, une fois.

## Règles non négociables

- N'animer que `transform` et `opacity` (GPU). Jamais `width/height/top/left` ; pour une hauteur auto, utiliser `grid-template-rows: 0fr → 1fr`.
- `@media (prefers-reduced-motion: reduce)` : supprimer translation/scale/parallaxe, garder des fondus ≤ 100 ms ou rien.
- Pas d'animation infinie hors loaders ; jamais d'auto-play qui bloque la lecture.
- Le motion explique un changement d'état ou guide l'œil ; sinon on l'enlève.
- Pas de `transition: all`.
- `will-change` seulement pendant l'animation, pas en permanence.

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

## Gabarit : section 10 du DESIGN.md

```md
## 10. Motion & Interaction
- **Profil** : Sobre | Expressif — une phrase d'intention.
- **Durées** : instant / fast / base / slow (valeurs).
- **Easings** : out / in / in-out (+ spring) avec cubic-bezier.
- **Hover / Press / Focus** : effet, durée, easing par composant.
- **Entrées** : scroll reveal, stagger, distance.
- **Transitions de page / modale** : comportement.
- **Reduced motion** : ce qui est retiré, ce qui reste.
- **À ne pas faire** : 3 interdits propres à la marque.
```

## Checklist avant de livrer

- [ ] Toutes les valeurs viennent des tokens.
- [ ] Seuls transform/opacity sont animés.
- [ ] `prefers-reduced-motion` géré et testé.
- [ ] Focus clavier visible et animé sans retard.
- [ ] Aucun layout shift pendant les animations.
- [ ] Même profil sur toute la page.

Démo des deux profils : `demo.html` dans ce dossier.
