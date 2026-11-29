---
name: extract-design-md
description: Extraire un DESIGN.md (palette, typographie, espacements, rayons, ombres, composants, motion) à partir d'un site existant, d'une URL ou de fichiers CSS du projet, en mesurant les valeurs réelles au lieu de les deviner. À utiliser quand l'utilisateur veut documenter le design d'un site existant (le sien surtout), reprendre l'esprit d'un site, ou créer un DESIGN.md pour un projet qui n'en a pas.
---

# Extraire un DESIGN.md d'un site existant

But : produire un `DESIGN.md` (10 sections : voir `apply-design-md`) dont **chaque valeur est mesurée** sur le site ou le code source, jamais inventée.

## 0. Cadre à rappeler avant de commencer

- Priorité au **site de l'utilisateur** ou à du code du projet. Pour le site d'un tiers : on documente un système visuel public pour s'en inspirer, on ne copie ni logo, ni nom, ni texte, ni images, ni polices propriétaires.
- Ne jamais se connecter à un compte ni contourner un blocage pour lire une page : seulement ce qui est public.

## 1. Choisir la source

| Source | Méthode |
|---|---|
| CSS du projet | lire les variables `:root`, la config Tailwind, les feuilles de style ; c'est la source la plus fiable |
| URL publique | ouvrir la page dans le navigateur intégré, mesurer les styles calculés (étape 2) |
| Rien d'accessible | s'arrêter et passer par `choose-design-direction` |

## 2. Mesurer sur la page (navigateur intégré)

Exécuter du JavaScript dans la page pour lire `getComputedStyle`, sur des éléments représentatifs : `body`, `h1`, `h2`, `p`, `a`, boutons primaire et secondaire, champ de formulaire, carte, navigation. Relever :

- **Couleurs** : `color`, `background-color`, `border-color`, comptées par fréquence ; regrouper en rôles (fond, surface, bordure, texte, atténué, accent). Lire aussi les variables CSS déclarées sur `:root`.
- **Typo** : `font-family`, `font-size`, `line-height`, `font-weight`, `letter-spacing` de chaque niveau.
- **Espacement** : `padding`, `margin`, `gap` fréquents → déduire l'échelle (4/8/16… ou autre).
- **Rayons et ombres** : `border-radius` et `box-shadow` distincts, du plus fréquent au plus rare.
- **Composants** : état de repos de chaque composant ; pour hover et focus, lire les règles CSS (`document.styleSheets`) plutôt que d'imaginer.
- **Motion** : `transition-duration`, `transition-timing-function`, `animation-name` rencontrés ; en déduire un profil Sobre ou Expressif.
- **Layout** : largeur max du conteneur, breakpoints trouvés dans les `@media`.
- Faire un aperçu à 375 px et à bureau (`resize_window`) pour la section Responsive.

Pièges constatés au test (à appliquer systématiquement) :
- **Mesurer à deux largeurs** (375 px et ≥ 1024 px) : les variables lues sur `:root` donnent la valeur mobile, la valeur desktop se cache dans un `@media`. Comparer les styles calculés aux deux largeurs.
- **Pseudo-éléments** : `querySelectorAll('*::before')` ne marche pas. Lire `getComputedStyle(el, '::before')` sur chaque composant interactif et parcourir les règles CSS : ombres, anneaux de focus et soulignements y sont souvent animés.
- **Bruit dans le comptage des couleurs** : ignorer les éléments non rendus (`head`, `script`, `style`, `display:none`) et les bordures de largeur 0, qui renvoient du noir par défaut.

Si les polices sont propriétaires, noter la famille et proposer un repli système.

## 3. Rédiger

1. Remplir les 10 sections avec les valeurs mesurées, en chiffres (hex, px, ms, cubic-bezier).
2. Pour chaque rôle de couleur, calculer le contraste texte/fond ; marquer ce qui est sous AA.
3. Section Do's/Don'ts : déduire des régularités observées (« un seul accent », « pas d'ombre au repos », « rayons 8 et 12 seulement ») et les écrire comme règles.
4. Section Guide de prompts : 3 à 5 phrases réutilisables avec les valeurs clés.
5. Marquer `(déduit)` toute valeur non mesurée directement, et `(non trouvé)` ce qui manque, plutôt que combler avec une supposition.

## 4. Vérifier

- [ ] Chaque couleur du DESIGN.md existe réellement dans la source.
- [ ] Les échelles (typo, espacement, rayons) proviennent de valeurs répétées, pas d'une seule occurrence.
- [ ] Les contrastes sont calculés, pas estimés.
- [ ] Aucune donnée copiée du site tiers (logo, textes, images).
- [ ] La liste « mesuré / déduit / non trouvé » est donnée à l'utilisateur.

## 5. Suite

Proposer d'appliquer le fichier avec `apply-design-md`, puis de contrôler le résultat avec `review-design-md`.
