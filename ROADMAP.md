# ROADMAP — web-studio (plugin Claude Code de création de sites 2026)

Ce fichier est la mémoire du projet : cocher les phases au fur et à mesure.

## Décisions d'architecture (avis advisor, accepté)
- Nouveau projet, pas un correctif des 12 vitrines : un runtime sans dépendance + des thèmes comme données + des sections composables + des recettes d'effets, combinés par une graine (seed).
- Runtime ES modules : un seul planificateur rAF (visibilité, IntersectionObserver, mouvement réduit, onglet caché), un gouverneur de temps de trame, API déclarative `data-fx` / `data-scroll`.
- UN canvas WebGL partagé, régions par élément (viewport/scissor) : pas un contexte par effet.
- Vrai verre : réfraction dans le shader (rects de panneaux en uniforms, lentille SDF de rectangle arrondi) + liseré spéculaire CSS ; repli `backdrop-filter`. Contraste mesuré en pixels (`readPixels`).
- Défilement : CSS d'abord (`animation-timeline`), repli IntersectionObserver ; jamais de détournement du défilement natif par défaut ; en mouvement réduit les scènes épinglées deviennent du contenu empilé.
- Couche pointeur : boutons magnétiques, inclinaison, projecteur, shader réactif.
- Aucun asset tiers. Chromium-only à signaler honnêtement.

## Phases
- [x] 0. Dépôt + ROADMAP + AUDIT
- [x] 1. Agents (recherche, design/UI, UX/a11y/perf, format plugin) → docs/historique/AUDIT.md
- [x] 2. Runtime : scheduler, shader partagé (4+ presets dont SDF raymarché), verre réel, défilement, pointeur
- [x] 3. Page phare + banc de test (contraste par pixels, temps de trame 3 s, nb de contextes WebGL, sans JS, mouvement réduit)
- [x] 4. Thèmes (OKLCH validés), sections, générateur à graine — 12 thèmes, 12 structures, ~28 sections ; `node generator/build.mjs --out <dir> --seed N [--theme id] [--structure id] [--brief f.json]` ; `node generator/validate.mjs`
- [ ] 5. Plugin : packaging, README, licence MIT, tests

## Limites connues au départ (à corriger)
1. Le verre = teinte 80–90 % sur fond plat : ce n'est pas du verre.
2. Contraste « pire cas » calculé à partir des hex des tokens, pas des pixels rendus.
3. Mouvement réduit seulement simulé par une classe.
4. Performances non mesurées.
5. CSS mort (carrousel) livré dans des pages qui ne l'utilisent pas.
6. Générateur et adaptation de sites = remplacements de chaînes exactes, fragiles.
7. Aucune vraie image, que des aplats.
8. Tous les héros = « panneau à gauche, effet à droite » ; les 11 vitrines partagent le même squelette.
9. Skills homonymes : `~/.claude/skills` et le plugin se feraient concurrence (décider lequel est canonique).

## Journal
- Runtime écrit (scheduler, presets, gl, scroll, pointer, text, ws.js, ws.css) — pas encore testé dans le navigateur.
- Phase 2+3 terminées (flagship `examples/flagship/index.html`, audit `tests/audit.js`) : 10 tests sur 10 au vert dans le navigateur de l'app (contraste 25 textes ≥ 5,16:1 sur pixels, 1 contexte WebGL / 10 régions, trame 16,7 ms, JS 14,8 Ko gzip, CLS 0, sans JS, pause, clavier, mouvement réduit ÉMULÉ).
- Bugs trouvés par l'audit et corrigés : SDF de pilule (rayon > demi-hauteur) ; plafond de luminance du texte sombre ; texte atténué trop sombre sur verre ; marquee sans clip ; pile de cartes sans classe ; contenu masqué sans JS.
- Reste : phase 4 (thèmes OKLCH, sections composables, générateur à graine, 12 structures) et phase 5 (plugin, skills migrés, README, licence).
- Phase 4 : audit ajouté `text` (contraste statique de tout le texte) et `overflow`. Défauts trouvés et corrigés par ces tests : accent utilisé comme texte < 4,5:1 (jeton `--accent-text`), cartes empilées teinte-sur-teinte, marquee qui élargissait la grille du héros (scrollWidth 5202), cible tactile du pied de page, chemin runtime du test `size`. 20 sites générés audités à 1009 px (0 échec) ; 8 à 375 px (0 échec). Non fait : polices OFL embarquées (piles système seulement), images réelles (visuels génératifs), bundle non-module pour file://.
- Phase 5 : `claude plugin validate --strict` OK (exit 0). Matrice 142 combinaisons : 375 px = 0 échec ; 1000 px = 17 anomalies corrigées (cible tactile « N° » du tableau, témoin négatif d'audit non générique → polarité opposée). Reste : icône, polices, photos, défauts visuels, Firefox/Safari/téléphone réel.

## Phase 6 — photos et polices fournies ✔ (partiel)
- `generator/assets.mjs` : `brief.images` (galerie horizontale, grille) et `brief.fonts` (@font-face, repli sur la pile du thème), inline en `--single`.
- Reste : photos dans les héros/showreel, srcset/redimensionnement, pools de textes par secteur, menu mobile, i18n.

## Phase 7 — défauts visuels ✔ (partiel)
- Verre : bord anti-crénelé (couverture sur 1 px). Blobs 3D : bord en couverture partielle (plus de saut halo → surface).
- Canvas de région libérés (1 px) après 4 s hors écran, redessinés au retour. Avertissement `willReadFrequently` : venait du banc d'audit (lecture via canvas de travail), pas du runtime.
- Reste : esthétique de la zone de texte sur tramage, aucune mesure de fluidité sur autre matériel.
