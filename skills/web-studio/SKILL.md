---
name: web-studio
description: Crée un site web ou une landing page unique (thème, structure de page, fond shader WebGL, verre réfractif, animations au scroll) avec le générateur du plugin, puis le teste (contraste mesuré, mobile, mouvement réduit). À utiliser dès que l'utilisateur veut créer, refaire ou démarrer un site, une page d'accueil ou une interface web, même sans parler de style.
---

# web-studio : créer un site unique

Le générateur et le runtime sont dans `${CLAUDE_PLUGIN_ROOT}` (Node ≥ 18, aucune dépendance à installer).

## Principe
Un site = **un thème** (12 : obsidienne, papier, givre, console, terre, cobalt, menthe, crépuscule, phosphore, pastel, sauge, blueprint) × **une structure** (12 : recit, galerie, bento, scinde, cartes, chrono, immersif, editorial, commande, showreel, bureau, catalogue) × une graine (shader, révélations, rythme). Jamais deux sites identiques : changer la graine suffit.

## Procédure
1. **Une seule question** (outil de question) : usage du site + 2 adjectifs. En déduire un thème et une structure ; proposer la combinaison et laisser « Autre » ouvert. Correspondances : voir `${CLAUDE_PLUGIN_ROOT}/docs/historique/agent-design.md` §2–3. Ne pas poser de questionnaire en plusieurs temps.
2. **Brief minimal** (seulement ce qui manque) : nom, objectif, langue, textes et contact disponibles. **Ne rien inventer** (prix, adresses, avis, chiffres) : sans contenu, laisser les textes d'exemple, qui sont signalés comme tels, et le dire.
3. **Écrire `brief.json`** dans le dossier du projet choisi par l'utilisateur (jamais un dossier temporaire). Clés possibles : `name, kicker, headline, lead, cta1, cta2, words[], items[{k,t,p}], steps[{t,p}], stats[{v,l}], quote{t,a}, manifesto, faq[{q,a}], specs[[a,b]], contact{title,p,mail}, footer, demo, images[{src,alt}], fonts{head|body:{file,family,weight}}`. Photos/polices : seulement si l'utilisateur les fournit (chemins relatifs au brief, `alt` obligatoire) ; ne jamais en télécharger ni en inventer.
4. **Générer** :
   ```
   node "${CLAUDE_PLUGIN_ROOT}/generator/build.mjs" --out <dossier>/site --seed <N> --theme <id> --structure <id> --brief <dossier>/brief.json --single true
   ```
   `--single true` : un seul `index.html` autonome, ouvrable par double-clic. Sans cette option : `index.html` + `runtime/` + `tests/`, à servir en http (nécessaire pour l'audit).
   Sans `--theme`/`--structure`, la graine les tire. Un thème sans shader (papier) exclut les structures qui en exigent.
5. **Tester** (version non-`single`, servie en http, ouverte avec `?audit`) : `await __audit.run(['cls','contrast','text','overflow','contexts','keyboard','size','pause'])`, à 375 px et en bureau. Lancer `cls` avant `text`. Un test `invalid` n'est pas un succès : dire pourquoi. Corriger puis relancer.
6. **Résumer** : thème, structure, graine (pour reproduire), fichiers, ce qui a été mesuré et ce qui ne l'a pas été.

## Règles
- Les textes d'exemple restent visibles comme tels tant que l'utilisateur n'a pas fourni les siens.
- Jamais de texte posé sur un shader sans panneau (verre ou surface pleine) : le test `text` le refuse.
- Contenu entièrement lisible sans JavaScript et en mouvement réduit ; bouton « Pause des animations » conservé.
- Aucun asset tiers, aucune image ou police copiée d'un autre site.
- Modifier le design : éditer `generator/themes.mjs` (puis `node generator/validate.mjs`) ou les sections, pas la sortie générée.

## Limites à annoncer
Sans fichiers fournis : piles système et visuels génératifs ; photos limitées à la galerie horizontale et à la grille ; mouvement réduit émulé par attribut dans l'audit (à vérifier dans les réglages système) ; testé dans Chromium seulement ; performances mesurées sur une machine.

Skills complémentaires du plugin : `motion-design`, `apply-design-md`, `choose-design-direction`, `review-design-md`, `extract-design-md`, `export-design-tokens`, `add-dark-mode`.
