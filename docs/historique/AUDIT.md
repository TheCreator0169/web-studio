# AUDIT — web-studio

Synthèse des quatre agents (recherche, design/UI, UX/a11y/perf, format du plugin) + des limites repérées pendant la construction.
Rapports complets : `agent-research.md`, `agent-design.md`, `agent-ux.md` (le format du plugin est résumé plus bas).

## A. Limites de l'existant (les 12 vitrines, visual-effects, create-website)
| Gravité | Limite | Décision |
|---|---|---|
| Bloquant | Les 12 vitrines partagent un squelette unique (nav → héros panneau → 3 cartes → 3 items → contact) ; la consigne « garder la structure de la vitrine » le fige | Remplacer par des **sections composables** et 12 structures de page |
| Bloquant | Le « verre » = teinte 80–90 % sur aurore presque noire : c'est une carte opaque | **Verre réel dans le shader** (réfraction + givrage + liseré), contraste garanti par compression de luminance, repli CSS translucide |
| Bloquant | Aucune vraie image, que des aplats « Titre à remplacer » | Visuels **génératifs** (shaders, SVG, motifs) + emplacements d'image explicites |
| Bloquant | Polices système (`system-ui` pour 9 styles sur 12) | Piles système soignées + alternative OFL auto-hébergeable documentée |
| Bloquant | Aucune animation liée au scroll ; parallaxe interdite par les styles | Moteur de scroll : pin, galerie horizontale, révélations, marquee à vélocité, texte qui se remplit, pile de cartes |
| Important | Contraste « pire cas » calculé depuis les hex des tokens, pas les pixels | **Échantillonnage de pixels** (`getImageData` sur le canvas de région) |
| Important | Mouvement réduit seulement simulé par une classe | Tester aussi la vraie média-query (voir `agent-ux.md`, limites d'émulation à dire honnêtement) |
| Important | Pas de pause clavier/tactile (WCAG 2.2.2) | Bouton « Pause des animations » fourni par le runtime |
| Important | Une boucle rAF par effet ; un contexte WebGL par page de 2+ effets ; pas de plafond de pixels ni de `webglcontextlost` | Planificateur unique, **un contexte partagé**, plafond 1,3 Mpx, gestion de perte de contexte |
| Important | Si le JS plante après `.js`, tous les `.reveal` restent à `opacity:0` | `.ws-js` posée seulement après init réussie, retirée en cas d'erreur |
| Important | Tests passant à vide (effet hors écran, iframe masqué) | Chaque test a une **précondition prouvée** et un témoin négatif |
| Important | Carrousel 3D en boucle automatique, répète les cartes dessous ; maquettes en barres grises | Carrousel piloté par le scroll/pointeur ; maquettes remplacées par des scènes SVG/shader |
| Important | Règles contradictoires (« pas de dégradés » vs aurore ; « 3 animés max » vs page à 4) | Un **budget de performance** à la place des règles ad hoc |
| Mineur | Générateur et adaptation = remplacements de chaînes exactes, fragiles | Nouveau générateur par données (thème + structure + recettes + graine) |
| Mineur | CSS mort livré, valeurs en dur, grain plein écran fixe, majuscules espacées illisibles, questionnaire en 4 temps | Nettoyage dans le générateur ; questionnaire réduit |
| Mineur | Skills homonymes entre `~/.claude/skills` et le plugin | Voir section D |

## B. Techniques retenues (recherche) — support « vérifié » seulement
Source des versions : api.webstatus.dev (à recouper sur caniuse avant publication).
1. `animation-timeline: view()/scroll()` — Chrome 115, Firefox 159, Safari 26 (vérifié) ; repli IntersectionObserver.
2. `position: sticky` + scroll-snap pour pin / galerie ; sur mobile repli natif.
3. `backdrop-filter` (Baseline 2024) pour le repli du verre ; réfraction SVG `backdrop-filter:url()` = Chromium seulement, jamais requise.
4. Un canvas WebGL1, résolution réduite, pause hors écran, repli CSS.
5. Gouverneur de temps de trame, `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`.
6. Pointeur (projecteur, tilt, magnétique) seulement avec `(hover:hover) and (pointer:fine)` et sans mouvement réduit.
7. Socle CSS : `text-wrap:balance`, `light-dark()`, `color-mix()`, `:has()`, container queries, `svh`, `@starting-style`, popover (vérifiés).
8. Options : View Transitions (inter-documents sans Firefox), lissage du scroll maison désactivé par défaut.
**À couper** : WebGPU (pas de donnée Firefox), curseur système remplacé, un canvas WebGL par carte, détournement du scroll, dépendance à `@supports` pour `backdrop-filter:url()`, copie de Lenis.
**NON VÉRIFIÉ** (ne pas affirmer) : support de `@property` et `oklch()` (404 pendant la recherche — utilisés avec repli), Safari pour la réfraction SVG, limite exacte de contextes WebGL, tendances Awwwards.

## C. Budgets (UX/a11y/perf)
1 contexte WebGL ; ≤ 3 canvas ; ≤ 4 Mpx (2,1 sur mobile) ; DPR ≤ 2 (1,5 mobile, 1,5 pour les shaders) ; trame moyenne ≤ 17,5 ms, p95 ≤ 25 ms, pire cas ≤ 50 ms (valeurs de départ à calibrer) ; JS runtime ≤ 20 Ko gzip ; CLS ≤ 0,05.
Règles : scène épinglée → contenu empilé en mouvement réduit et sans JS ; galerie horizontale → `overflow-x:auto` + snap en mouvement réduit ; texte sur verre/shader = contraste mesuré en pixels ; bouton de pause visible ; cibles ≥ 44 px ; ordre DOM = ordre de lecture.

## D. Plugin (format vérifié dans la doc officielle + plugins installés)
- `.claude-plugin/plugin.json` (seul `name` obligatoire), `.claude-plugin/marketplace.json` (`source: "./"`), `skills/<nom>/SKILL.md`, `agents/<nom>.md`, assets librement nommés.
- Référencer les fichiers : `${CLAUDE_SKILL_DIR}` (skill) et `${CLAUDE_PLUGIN_ROOT}` (plugin) — à écrire dans le texte du SKILL.md ; à **tester** avec `claude --plugin-dir` avant publication.
- Validation : `claude plugin validate ./web-studio --strict` (non exécutée ici).
- Skills homonymes : un skill personnel `~/.claude/skills/x` et `web-studio:x` se chargent tous les deux → **le plugin est canonique** ; supprimer les originaux de `~/.claude/skills/` une fois le plugin installé (à faire par l'utilisateur).
- `version` seulement dans `plugin.json`. Ne jamais renommer `name` après publication.

## E. Statut
- [x] Agents terminés, synthèse écrite.
- Prochaine étape : voir `ROADMAP.md`.
