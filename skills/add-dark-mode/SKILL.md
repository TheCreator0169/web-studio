---
name: add-dark-mode
description: Ajouter un mode sombre (ou clair) à un DESIGN.md qui n'en décrit qu'un, en dérivant la palette opposée rôle par rôle avec des contrastes calculés, puis mettre à jour le DESIGN.md, les tokens et le code (prefers-color-scheme + bouton de bascule optionnel). À utiliser quand l'utilisateur demande un dark mode, un thème clair, ou que la page doit suivre le thème du système.
---

# Ajouter un mode sombre à un DESIGN.md

But : un second jeu de couleurs **calculé, pas deviné**. Mêmes noms de tokens, mêmes rôles, mêmes composants : seules les valeurs de couleur changent. Les tailles, rayons, espacements et motion ne bougent pas.

## 1. Cadrer

- Lire le `DESIGN.md` : palette (section 2), Do's/Don'ts, ombres (section 6).
- Demander seulement si absent : la bascule manuelle est-elle voulue (par défaut : suivre le système, `prefers-color-scheme`, et ajouter un bouton seulement sur demande) ?

## 2. Dériver la palette, rôle par rôle

Ne jamais simplement inverser les couleurs. Procédure :

| Rôle | Règle de dérivation |
|---|---|
| Fond | très sombre, teinte héritée du thème clair (teinte conservée, luminosité ≈ 6–10 %) ; jamais `#000` pur |
| Surface | un cran plus claire que le fond (+4 à +6 % de luminosité) : en sombre, la profondeur vient de la clarté, pas de l'ombre |
| Bordure | un cran plus claire que la surface |
| Bordure de contrôle | assez claire pour **≥ 3:1** contre le fond |
| Texte | clair, **≥ 12:1** contre le fond, un peu moins que le blanc pur |
| Texte atténué | **≥ 4,5:1** contre le fond **et** contre la surface |
| Accent | même teinte, plus claire et un peu moins saturée ; **≥ 4,5:1** s'il sert de texte, **≥ 3:1** s'il sert d'anneau ou de contour |
| Texte sur accent | choisir clair ou foncé selon le contraste, **≥ 4,5:1** contre l'accent |
| Aplats décoratifs | même teinte, luminosité réduite, rester distincts du fond |

Calculer chaque contraste (WCAG) au lieu de l'estimer :

```js
const lin = c => (c /= 255) <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
const lum = h => { const [r, g, b] = h.match(/\w\w/g).map(x => lin(parseInt(x, 16))); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + .05) / (y + .05)).toFixed(2); };
```

Ajuster une valeur tant qu'un seuil n'est pas atteint ; garder le tableau final avec le contraste de chaque paire.

## 3. Ombres et effets

- Ombre claire (ex. `rgba(brun,.18)`) : en sombre, la remplacer par une ombre plus dense (`rgba(0,0,0,.5)`) **et** compter sur la surface plus claire pour la profondeur.
- Retirer toute valeur qui ne marche que sur fond clair (ex. soulignement ou anneau en couleur du fond).
- Respecter les Don'ts : pas de glow ni de dégradé ajoutés « pour faire sombre ».

## 4. Mettre à jour les fichiers

1. **DESIGN.md** : section Palette en deux colonnes (clair / sombre) avec les contrastes ; une ligne dans l'ambiance ; une ligne dans le Guide de prompts.
2. **tokens.css** (`export-design-tokens`) : un seul jeu de noms. Mettre le thème choisi par défaut sur `:root`, le second sous `@media (prefers-color-scheme: dark)` avec `:root:not([data-theme="light"])`, et un bloc `:root[data-theme="dark"]` si une bascule manuelle existe.
3. **Code** : déclarer `color-scheme: light dark;` sur `:root` et `<meta name="color-scheme" content="light dark">` pour les contrôles natifs et la barre de défilement. Aucune couleur en dur ne doit rester dans les composants.
4. **Bascule manuelle (seulement si demandée)** : un bouton réel, `aria-pressed`, valeur mémorisée dans `localStorage` entourée d'un `try/catch`, appliquée avant le premier affichage pour éviter le flash.

## 5. Vérifier

- [ ] Tous les contrastes du tableau atteignent leur seuil, calculés.
- [ ] Rendu contrôlé dans le navigateur dans les **deux** thèmes (`resize_window` avec `colorScheme` light puis dark), à 375 px et à bureau.
- [ ] Images, ombres, bordures et anneaux de focus restent visibles en sombre.
- [ ] Aucune couleur en dur dans le code (recherche des hex hors blocs de tokens).
- [ ] Le thème se change en direct quand le système bascule (si pas de bascule manuelle).
- [ ] `review-design-md` relancé : verdict donné pour chaque thème.

## 6. Rapport

Donner : le tableau clair / sombre avec contrastes, les fichiers modifiés, les paires qui ont dû être ajustées, et ce qui n'a pas été vérifié (vrai appareil, autres navigateurs).
