---
name: export-design-tokens
description: Convertir un DESIGN.md en fichiers de tokens prêts à coder (tokens.css avec variables CSS, thème Tailwind, JSON de design tokens), avec le mode sombre et les breakpoints, puis vérifier que chaque valeur du DESIGN.md est bien exportée. À utiliser quand un DESIGN.md existe et qu'il faut passer au code, ou quand les tokens du code risquent de diverger du fichier.
---

# Exporter un DESIGN.md en tokens

But : une seule source de vérité. Le `DESIGN.md` décrit, `tokens.css` (ou le thème Tailwind, ou le JSON) en est la traduction fidèle, et le code n'utilise que ces tokens. S'inscrit entre `apply-design-md` (qui construit) et `review-design-md` (qui contrôle).

## 1. Choisir le format (demander seulement si le projet ne l'indique pas)

| Le projet utilise | Sortie |
|---|---|
| CSS ou HTML simple | `tokens.css` (variables sur `:root`) |
| Tailwind | `theme.extend` dans `tailwind.config` (v3) ou bloc `@theme` (v4), valeurs en variables CSS |
| Design tokens partagés (Figma, Style Dictionary) | `tokens.json` |

Par défaut : `tokens.css`, puis les autres sur demande.

## 2. Lire le DESIGN.md en entier

Relever, section par section :
- **Palette** : chaque ligne du tableau (rôle, token, hex). Garder les noms de token du fichier tels quels.
- **Typographie** : familles, tailles, interlignes, graisses, et les valeurs différentes selon la largeur.
- **Layout** : échelle d'espacement, largeur max, gouttière, rayons.
- **Profondeur** : ombres.
- **Composants** : valeurs répétées (padding de bouton, hauteur minimale, anneau de focus).
- **Responsive** : breakpoints et valeurs qui changent.
- **Motion** : durées, easings, distances, échelles, stagger.

## 3. Règles de traduction

- Un nom de token = un rôle, jamais une valeur (`--accent`, pas `--teal`).
- Nommage fixe : `--s1…` espacement, `--r1…` rayons, `--fs-*` / `--lh-*` tailles et interlignes, `--dur-*` durées, `--ease-*` courbes, `--shadow`, `--w-max`, `--tap`.
- Les valeurs responsive vont dans un `@media (min-width: …)` qui **redéfinit les mêmes variables** sur `:root`. Le code ne change pas.
- Mode sombre : si le DESIGN.md le décrit, un second jeu de couleurs sous `@media (prefers-color-scheme: dark)` et `:root[data-theme="dark"]`. Sinon ne rien inventer.
- Mouvement réduit : inclure la règle `@media (prefers-reduced-motion: reduce)` qui ramène les durées à `.01ms`.
- Aucune valeur n'est arrondie ni « améliorée » : on exporte ce qui est écrit. Une valeur manquante reste manquante et est listée.
- Un contraste annoncé dans le DESIGN.md est recalculé ; un écart est signalé, pas corrigé en silence.

## 4. Vérifier l'export

- [ ] Chaque couleur, taille, rayon, ombre, durée et easing du DESIGN.md existe dans les tokens, avec la même valeur.
- [ ] Aucun token n'existe sans correspondance dans le DESIGN.md (liste des orphelins à donner).
- [ ] Les valeurs responsive sont redéfinies au bon breakpoint.
- [ ] Comparer les noms et valeurs de variables entre le fichier exporté et le code (script de 15 lignes : regex `--nom: valeur`, différence d'ensembles). Ignorer les variables posées en `style=""` par élément (ex. `--i` d'un stagger) : ce ne sont pas des tokens.
- [ ] Le fichier se charge sans erreur (ouvrir une page qui l'utilise et lire `getComputedStyle(document.documentElement).getPropertyValue('--accent')`).
- [ ] Le code existant utilise ces tokens ; sinon lister les valeurs en dur à remplacer (proposer `review-design-md`).

## 5. Rapport

Donner : le format produit, le nombre de tokens exportés, les valeurs manquantes dans le DESIGN.md, les tokens orphelins, et ce qui n'a pas été vérifié.
