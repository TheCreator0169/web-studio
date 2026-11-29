---
name: review-design-md
description: Auditer une page ou un composant web par rapport à son DESIGN.md (couleurs, typographie, composants, espacements, ombres, responsive, motion, accessibilité) et lister les écarts classés par gravité avec la correction. À utiliser quand l'utilisateur demande de vérifier, relire ou auditer une interface contre son DESIGN.md, ou après avoir construit une page avec apply-design-md.
---

# Revue d'une interface contre son DESIGN.md

But : dire précisément **où le code s'écarte du DESIGN.md**, du plus grave au moins grave, avec la correction. On ne réécrit rien sans demande : on rapporte, puis on corrige si l'utilisateur le veut.

## 1. Entrées

- Le `DESIGN.md` du projet (à lire en entier). S'il n'existe pas : s'arrêter et proposer `choose-design-direction`.
- Les fichiers à auditer (HTML/CSS/JSX/Tailwind). Si non précisés, auditer les fichiers d'interface du projet.

## 2. Contrôles

Chaque contrôle compare une valeur du DESIGN.md à ce que le code fait réellement.

| Domaine | À vérifier | Comment |
|---|---|---|
| Tokens | Aucune couleur, taille, ombre ou durée en dur hors du bloc de tokens | rechercher les hex, `rgb(`, `px` de police, `ms` hors variables |
| Couleurs | Un rôle = un token ; accent utilisé comme le fichier le dit | comparer aux hex de la section Palette |
| Typo | Familles, échelle, graisses, interlignage | comparer à la section Typographie |
| Composants | Chaque état décrit existe : hover, focus, active, disabled, erreur | lire les règles de chaque composant |
| Layout | Échelle d'espacement, largeur max, gouttières, rayons | valeurs hors échelle = écart |
| Profondeur | Ombres limitées à celles décrites | |
| Do's/Don'ts | Chaque interdit est respecté | contrôle ligne par ligne, c'est le plus important |
| Responsive | Breakpoints, repli des colonnes, cibles tactiles ≥ valeur du fichier | |
| Motion | Durées/easings du fichier, seulement `transform` et `opacity`, pas de `transition: all`, `prefers-reduced-motion` géré | |
| Accessibilité | Contraste AA, focus visible, ordre du clavier, texte alternatif | calculer les contrastes des paires texte/fond |
| Effets visuels | effets permis par la section 11, un seul animé, texte sur effet dans un panneau (contraste calculé sur le pire cas), pause hors écran, mouvement réduit, repli sans WebGL | lire le code des effets, mesurer à deux largeurs, simuler le mouvement réduit |

Ne pas affirmer qu'un rendu est correct sans l'avoir vu : si la page n'a pas pu être rendue, le dire et limiter la revue à la lecture du code.

## 3. Gravité

- **Bloquant** : interdit du DESIGN.md enfreint, contraste sous AA, focus supprimé, animation sans gestion du mouvement réduit.
- **Important** : valeur en dur qui diverge du token, état manquant, breakpoint absent.
- **Mineur** : écart d'un cran dans l'échelle, nommage, doublon.

## 4. Format du rapport

```
## Verdict : conforme | écarts mineurs | non conforme
Vérifié : <fichiers, ce qui a été rendu ou seulement lu>

### Bloquants
1. <fichier:ligne> — attendu (DESIGN.md §N : valeur) / constaté (valeur) → correction

### Importants
...
### Mineurs
...

### Non vérifié
<ce qui n'a pas pu être contrôlé et pourquoi>
```

Chaque écart cite le fichier et la ligne, la section du DESIGN.md, la valeur attendue et la valeur constatée. Pas de remarque de goût sans règle du fichier derrière.

## 5. Après la revue

- Proposer de corriger, en commençant par les bloquants.
- Les écarts voulus par l'utilisateur ne sont pas des erreurs : proposer de mettre à jour le DESIGN.md plutôt que le code.
- Après correction, relancer les contrôles concernés et annoncer le nouveau verdict.
