---
name: apply-design-md
description: Construire ou corriger une interface web en respectant un DESIGN.md (format awesome-design-md, 9 sections + Motion). À utiliser quand un DESIGN.md est à la racine du projet, quand l'utilisateur dit "dans le style de <marque>", ou pour fabriquer/adapter un DESIGN.md puis générer des pages et composants fidèles à ses couleurs, typographie, composants, ombres et responsive.
---

# Appliquer un DESIGN.md

Un `DESIGN.md` est un fichier markdown qui décrit comment un site doit **ressembler** (par opposition à `AGENTS.md`, qui décrit comment le construire). Source de modèles : https://github.com/voltagent/awesome-design-md (un dossier par marque, `DESIGN.md` + `preview.html`).

## 1. Trouver ou obtenir le DESIGN.md

1. Chercher `DESIGN.md` à la racine du projet. S'il existe, le lire en entier : c'est la loi.
2. Sinon, si l'utilisateur cite une marque : récupérer son `DESIGN.md` depuis le dépôt ci-dessus et le copier à la racine. Dire que ces fichiers sont extraits des CSS publics des sites et n'impliquent aucun droit sur leur identité : ne pas reprendre logos, noms ni textes de la marque.
3. Sinon, proposer 2–3 références adaptées au type de projet et attendre le choix. Si l'utilisateur veut un mélange, en écrire un nouveau (voir §4).

## 2. Traduire en tokens avant de coder

Créer d'abord un fichier de tokens (CSS variables ou config Tailwind) à partir du DESIGN.md :

- **Couleurs** : un token par rôle sémantique (`--bg`, `--surface`, `--text`, `--accent`, `--border`…), jamais un hex en dur dans un composant. Prévoir le mode sombre si le fichier le décrit.
- **Typo** : familles, échelle, graisses, interlignage ; polices de repli si la police de la marque est propriétaire.
- **Espacement, rayons, ombres** : valeurs de l'échelle du fichier.
- **Motion** : si la section Motion existe, la suivre ; sinon utiliser le skill `motion-design`.

## 3. Construire

- Composants dans l'ordre : boutons, champs, cartes, navigation, puis pages.
- Chaque état décrit (hover, focus, disabled, erreur) doit exister.
- Respecter la section **Do's and Don'ts** à la lettre ; elle prime sur le goût personnel.
- Responsive : appliquer les breakpoints, cibles tactiles et règles de repli du fichier.
- Accessibilité : contraste AA minimum ; si le DESIGN.md l'enfreint, garder l'esprit et signaler l'écart.
- Utiliser la section **Agent Prompt Guide** pour les formulations clés et les références de couleur rapides.

## 4. Écrire ou adapter un DESIGN.md

Sections, dans l'ordre : 1 Ambiance · 2 Palette et rôles · 3 Typographie · 4 Composants · 5 Layout · 6 Profondeur · 7 Do's/Don'ts · 8 Responsive · 9 Guide de prompts · 10 Motion (gabarit dans `motion-design`). Chaque valeur est concrète (hex, px, ms) ; pas d'adjectifs sans chiffre.

## 5. Vérifier

- [ ] Aucune couleur, taille ou ombre en dur hors tokens.
- [ ] Chaque Don't du fichier est respecté.
- [ ] Mobile, tablette, desktop contrôlés ; mode sombre si prévu.
- [ ] Rendu comparé à `preview.html` de la marque quand il existe.
- [ ] Les écarts volontaires avec le DESIGN.md sont listés dans la réponse.
