# Recherche front-end 2026 pour le plugin web-studio

Date : 2026-11-29. Convention : VÉRIFIÉ (source : URL) = lu dans la source citée pendant cette recherche ; NON VÉRIFIÉ = connaissance générale, à confirmer avant de s'y fier.

Source de support principale (API Baseline/web-platform-dx) : `https://api.webstatus.dev/v1/features/<id>`. Les pages MDN fetchées ne contenaient pas leurs tableaux de compatibilité ; seul le statut Baseline y apparaît. Limite de méthode : les réponses de WebFetch sont résumées par un petit modèle, donc recouper les versions critiques sur caniuse/MDN avant publication.

## Classement par priorité

| # | Sujet | Reco |
|---|---|---|
| 1 | Animations CSS pilotées par le scroll + repli | INCLURE |
| 2 | Fonctionnalités CSS modernes (socle) | INCLURE |
| 3 | Une couche de verre « honnête » (blur + contraste) | INCLURE |
| 4 | Fond shader WebGL1 unique, plein écran, gouverné | INCLURE |
| 5 | Gouverneur de temps de trame + media queries utilisateur | INCLURE |
| 6 | Effets pointeur légers (spotlight, tilt, magnétique) | INCLURE (fine pointer seulement) |
| 7 | View Transitions | OPTION |
| 8 | Lissage du scroll (Lenis-like) | OPTION, désactivé par défaut |
| 9 | Réfraction SVG feDisplacementMap dans backdrop-filter | OPTION Chromium uniquement |
| 10 | Réfraction en shader WebGL | OPTION (hero uniquement) |
| 11 | Raymarching SDF | OPTION (1 scène, quality-tiered) |
| 12 | WebGPU | COUPER |
| 13 | Curseur personnalisé, multi-canvas WebGL, scroll-jacking | COUPER |

## 1. Animations pilotées par le scroll (INCLURE)

Technique : `animation-timeline: view()` (progression d'un élément dans le viewport) ou `scroll()` (progression d'un conteneur), `animation-range: entry 0% cover 40%`, `scroll-timeline`/`view-timeline` nommées pour lier un autre élément. Les keyframes sont écrites en CSS, exécutées hors thread principal pour opacity/transform.

```css
@keyframes rise { from { opacity:0; translate:0 40px } to { opacity:1; translate:0 0 } }
@supports (animation-timeline: view()) {
  .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
}
```

Support : Baseline « newly » depuis le 2026-10-27 ; Chrome/Edge 115, Firefox 159, Safari 26. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/scroll-driven-animations). Le parc non mis à jour reste donc à couvrir : repli obligatoire.

Repli : `@supports not (animation-timeline: view())` + IntersectionObserver qui ajoute une classe `.in` (transition CSS simple). Les deux chemins doivent donner le même état final. Le contenu doit être visible sans JS et sans support (état initial caché uniquement dans `@supports`).

Coût : très faible (compositor) si on n'anime que transform/opacity/clip-path ; couteux si on anime width/height/filter. Risque a11y : mouvement parallaxe ; couper sous `prefers-reduced-motion: reduce` (animation: none, état final visible). Ne jamais cacher du texte derrière une animation dont la fin dépend du scroll sur un viewport trop haut.

Sections épinglées : `position: sticky; top: 0` dans un conteneur de hauteur `300svh`, progression via `animation-timeline: view()` sur le conteneur ou `scroll()`. Plus robuste que JS scroll-jacking, natif, accessible au clavier. NON VÉRIFIÉ en source cette session (technique de connaissance générale, très répandue).

Galerie horizontale pilotée par le scroll : conteneur haut (`height: calc(var(--n) * 100svh)`), enfant sticky, piste `translate` animée de 0 à `-(n-1)*100vw+...` via `animation-timeline: view()`. Repli mobile : `overflow-x: auto; scroll-snap-type: x mandatory` (natif, tactile). Recommandation : INCLURE sticky + horizontal avec repli scroll-snap sous 768 px.

## 2. View Transitions (OPTION)

Même document : `document.startViewTransition(() => update())`. Inter-documents : `@view-transition { navigation: auto; }` dans les deux pages, plus `pageswap`/`pagereveal` pour du contrôle fin. VÉRIFIÉ (source : https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) pour la syntaxe.

Support même document : Baseline « newly » ; Chrome 111, Firefox 144, Safari 18. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/view-transitions). Inter-documents : Baseline « limited » ; Chrome 126, Safari 18.2, pas d'entrée Firefox. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/cross-document-view-transitions).

Coût : captures bitmap des états ; correct sur pages légères, mauvais avec des canvas WebGL pleine page (le canvas est figé ou clignote). Risque a11y : animer sous `prefers-reduced-motion` désactivé (`::view-transition-group(*) { animation: none }`). Reco : progressive enhancement pour un site multi-pages (fondu doux, 200-300 ms) ; ne pas bâtir une architecture dessus. Sites mono-page : inutile.

## 3. Verre « liquid glass » (INCLURE la version honnête, OPTIONS pour la réfraction)

Base : `backdrop-filter: blur(16px) saturate(1.4)` ; Baseline « newly » depuis 2024-09-16, Chrome 76, Firefox 103, Safari 18 (le préfixe `-webkit-` reste conseillé pour Safari plus ancien, NON VÉRIFIÉ). VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/backdrop-filter).

Rim lighting + spéculaire, sans JS, très peu cher :
```css
.glass{
  background: linear-gradient(135deg, rgb(255 255 255 / .14), rgb(255 255 255 / .04));
  backdrop-filter: blur(18px) saturate(1.5);
  border: 1px solid rgb(255 255 255 / .18);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .35), inset 0 -1px 0 rgb(0 0 0 / .2), 0 20px 50px rgb(0 0 0 / .25);
}
.glass::before{ /* spéculaire qui suit la souris */
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none;
  background: radial-gradient(240px circle at var(--mx,30%) var(--my,0%), rgb(255 255 255 / .25), transparent 60%);
}
```

Contraste du texte : le piège principal. Règles : (a) voile sombre/clair d'au moins 0,35-0,55 d'opacité sous le texte, (b) mesurer le contraste contre le pire fond possible du shader, pas sa moyenne, (c) texte du verre en taille ≥ 16 px, poids ≥ 500, (d) `prefers-reduced-transparency: reduce` et `prefers-contrast: more` → fond opaque. Un fond animé fort et du verre fin sont incompatibles : si le fond bouge beaucoup, augmenter le blur (≥ 24 px) plutôt que baisser l'opacité.

`prefers-reduced-transparency` : Baseline « limited » ; seulement Chrome/Edge 119, aucune entrée Firefox/Safari. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/prefers-reduced-transparency). Donc ajouter aussi un repli via `prefers-contrast` et un bouton/réglage du site.

Réfraction réelle `backdrop-filter: url(#svgfilter)` avec feDisplacementMap : fonctionne de façon fiable seulement sous Chromium ; Firefox ne supporte pas les filtres SVG dans backdrop-filter (bug ouvert) ; Safari : sources contradictoires, `@supports` donne des faux positifs. VÉRIFIÉ au niveau « résultats de recherche » (sources : https://connect.mozilla.org/t5/ideas/support-svg-filters-in-backdrop-filter-for-advanced-glass/idi-p/98453 , https://dev.to/dimonb19a/liquid-glass-needs-a-ladder-394j , https://frontendmasters.com/blog/?p=6644) ; le contenu complet de ces pages n'a pas été lu. Recommandation : OPTION activée seulement après détection Chromium, avec repli blur + rim lighting partout ailleurs ; ne pas dépendre de `@supports`. Coût : élevé sur grandes surfaces (le filtre SVG s'exécute à chaque frame sur la zone), le limiter aux petites cartes/boutons (< 400x300 px). La map de déplacement se génère en JS (canvas -> dataURL ou SVG feImage).

Réfraction en shader : seule méthode cross-navigateur pour une vraie réfraction, mais elle exige que le fond soit lui-même le canvas (on réfracte le shader, pas le DOM). Principe : le fragment shader calcule une SDF de rectangle arrondi par panneau, décale l'UV de sortie selon la normale du bord (`uv += normal * pow(edge, 3.) * k`), ajoute du rim fresnel et un spéculaire. Le texte reste en DOM par-dessus, sur un voile local. Reco : OPTION pour le héros uniquement (un ou deux panneaux), jamais pour des grilles de cartes.

## 4. Fonds shader (INCLURE, avec limites strictes)

Techniques par ordre de coût croissant : gradient mesh (3-5 points + sinus) < fbm 4 octaves < domain warping (fbm de fbm, 2 niveaux max) < voronoi < metaballs (≤ 8 balles) < raymarching SDF (≥ 30-64 pas, très cher) . Dithering/halftone et grain ajoutent peu de coût en post-traitement (hash par pixel).

Architecture recommandée : UN seul canvas `position: fixed; inset: 0; z-index: -1` en WebGL1 (sécurité de couverture), rendu à échelle réduite (`dpr = min(devicePixelRatio, 1.5)`, puis 0,5-0,75 en mode dégradé), précision `mediump` sauf besoin, boucle pausée par IntersectionObserver/`visibilitychange`, un seul programme, uniforms `uTime, uRes, uMouse, uScroll`. Version un-canvas-multi-éléments : un canvas partagé avec `gl.scissor`/`gl.viewport` par rectangle (coordonnées `getBoundingClientRect`) évite les contextes multiples ; à n'utiliser que pour des vignettes de projets ; la synchronisation avec le scroll DOM provoque un décalage d'une frame (NON VÉRIFIÉ en source).

Limite de contextes WebGL : les navigateurs en ferment les plus anciens au-delà d'une dizaine à une seizaine (Chrome ~16, NON VÉRIFIÉ) ; règle : un contexte par page, jamais un par carte. Perte de contexte : écouter `webglcontextlost` et retomber sur un dégradé CSS.

OffscreenCanvas : Baseline « widely » ; Chrome 69, Firefox 105, Safari 16.4. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/offscreen-canvas) pour la disponibilité de l'API ; le rendu WebGL dans un worker est NON VÉRIFIÉ pour chaque navigateur. Gain réel seulement si le thread principal est chargé ; complexité (pas d'accès DOM, messages pour la souris/le resize) : OPTION, pas par défaut.

WebGPU : Baseline « limited » ; Chrome 144 (2026-01-13), Edge 144, Safari 26, Chrome Android 121 ; pas de donnée Firefox. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/webgpu). Contexte sécurisé obligatoire (HTTPS). Reco : COUPER pour un générateur de sites statiques « zéro dépendance » : WGSL + repli WebGL double le code pour aucun gain visuel sur un fond. Revoir quand Firefox sera livré partout.

Budgets proposés : 60 fps sur laptop intégré ; < 4 ms GPU par frame de fond ; ≤ 2 passes ; tout fond > 8 ms mesuré descend d'un palier (voir §9).

## 5. Lissage du scroll (OPTION, désactivé par défaut)

Lenis : sans dépendance, quelques Ko, enveloppe le scroll natif donc sticky et liens d'ancre continuent de fonctionner ; `respectReducedMotion` vrai par défaut ; mais pas de CSS scroll-snap natif, plafond 60 fps sur Safari et 30 fps en économie d'énergie, pas de lissage sur iframes, liens d'ancre désactivés par défaut. VÉRIFIÉ (source : https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md). Le README ne dit rien de l'interaction avec `animation-timeline`.

Analyse : le scroll-driven CSS est lu depuis la position de scroll réelle ; Lenis pilote cette position avec interpolation, donc ça se combine (NON VÉRIFIÉ, à tester). Risques : latence ressentie, conflit avec scroll-snap, régression du défilement clavier/trackpad. Reco : le générateur n'inclut PAS de lissage par défaut ; flag `--smooth` qui injecte une implémentation maison de ~40 lignes (lerp sur `scrollTo`, désactivée si reduced-motion, tactile, ou fps bas). Zéro dépendance interdit de copier Lenis tel quel.

## 6. Effets pointeur (INCLURE sous garde)

Garde universelle : `@media (hover: hover) and (pointer: fine)` + `prefers-reduced-motion: no-preference` ; écouter `pointermove` en passif, mettre à jour des variables CSS dans un `requestAnimationFrame`, jamais de lecture/écriture de layout croisée.

Projecteur : `background: radial-gradient(400px circle at var(--mx) var(--my), rgb(255 255 255 / .12), transparent 60%)` ; coût négligeable. Tilt : `transform: perspective(800px) rotateX(calc(var(--py)*-6deg)) rotateY(calc(var(--px)*6deg))`, max 6-8° ; coût faible (compositor) si `will-change: transform` seulement pendant l'effet. Bouton magnétique : déplacement ≤ 8-10 px par `translate`, retour par transition 300 ms ; zone cliquable inchangée. Risques : vertiges (limiter l'amplitude), cibles mobiles qui rendent le clic difficile (WCAG 2.5.8 cible minimale : NON VÉRIFIÉ en source), aucun équivalent tactile (ne pas dégrader : l'effet est simplement absent), le focus clavier doit avoir le même état visuel que le survol.

Curseur personnalisé : COUPER. Masque le curseur système, casse l'accessibilité (zoom, curseurs agrandis), latence, inutile au tactile. Si exigé par le style : un simple anneau suiveur en plus du curseur natif, jamais en remplacement.

## 7. CSS 2026 : support et utilité

Toutes les lignes ci-dessous : source = `https://api.webstatus.dev/v1/features/<id>` sauf indication. VÉRIFIÉ.

| Fonction | Support (Baseline) | Utilité générateur |
|---|---|---|
| `text-wrap: balance` | Widely ; Chrome 114, Firefox 121, Safari 17.5 | INCLURE sur tous les titres |
| `text-wrap: pretty` | Limited ; Chrome 117, Safari 26, pas Firefox | INCLURE (inoffensif si ignoré) |
| `@property` | Page demandée en 404 (id probablement différent) : NON VÉRIFIÉ | INCLURE pour animer des dégradés/angles (repli : valeur statique) |
| `@starting-style` | Newly 2024-08 ; Chrome 117, Firefox 129, Safari 17.5 | INCLURE (entrées de popover/dialog) |
| `light-dark()` | Widely ; Chrome 123, Firefox 120, Safari 17.5 | INCLURE (thème sans JS, avec `color-scheme`) |
| `color-mix()` | Widely ; Chrome 111, Firefox 113, Safari 16.2 | INCLURE (dérivation de palette) |
| `oklch()` | 404 : NON VÉRIFIÉ | INCLURE avec repli sRGB déclaré avant (palette perceptuelle) |
| `:has()` | Widely ; Chrome 105, Firefox 121, Safari 15.4 | INCLURE (états de formulaire/cartes) |
| Container queries | Widely ; Chrome 105, Firefox 110, Safari 16 | INCLURE (composants responsives) |
| `svh/dvh/lvh` | Widely ; Chrome 108, Firefox 101, Safari 15.4 | INCLURE : héros en `100svh`, repli `100vh` avant |
| Popover | Newly 2025-01 ; Chrome 116, Firefox 125, Safari 17 (iOS 18.3) | INCLURE (menus, overlays) |
| `field-sizing` | Newly 2026-06 ; Chrome 123, Firefox 152, Safari 26.2 | OPTION (textarea auto) |
| Anchor positioning | Limited ; Chrome 157, Safari 27, pas de donnée Firefox | OPTION avec repli (tooltips) ; ne pas bâtir de navigation dessus |
| `interpolate-size` | Limited ; Chrome 129 seulement | OPTION (accordéons : repli `grid-template-rows: 0fr -> 1fr`, robuste partout) |
| Polices variables / `font-optical-sizing` | NON VÉRIFIÉ | Zéro dépendance : pas de Google Fonts ; utiliser des polices système variables ou un seul fichier woff2 embarqué si l'utilisateur le fournit ; axes `wght`, `opsz`, `wdth` pilotés par `font-variation-settings` et animables au scroll |

Remarque polices : la contrainte « zéro dépendance externe » impose `font-family` système (`ui-serif`, `ui-sans-serif`, `system-ui`) ou des polices locales ; le rendu « premium » vient alors du dimensionnement fluide (`clamp()`), de l'interlettrage négatif sur les grands titres et de `text-wrap: balance`.

## 8. Tendances design (confiance limitée)

La recherche web n'a donné que des pages de listing Awwwards sans contenu ; seule donnée vérifiée : badges « Site Of The Year 2025 » sur Lando Norris (OFF+BRAND.) et Messenger par abeto (source : https://www.awwwards.com/websites/%23e2de00/?page=5 , lecture des intitulés, non confirmée par la page des lauréats). Tout le reste de cette section est NON VÉRIFIÉ (observation générale du marché) et doit être validé par une revue visuelle des sites primés.

Motifs récurrents à intégrer au générateur (par ordre d'intérêt) : héros plein écran à typographie géante (clamp 8-18vw) avec un seul point focal (shader ou 3D) ; sections épinglées avec progression (storytelling) ; cartes empilées sticky (`position: sticky; top: calc(var(--i)*1.5rem)`) ; bento grids avec cartes à rayons et verre ; révélations par masque (`clip-path: inset()`) et par ligne de texte ; marquee piloté par la vélocité du scroll (CSS `animation-play-state` + petit JS, repli : défilement constant) ; typographie cinétique (split par mots/lettres, `animation-timeline: view()`) ; grain + dégradé mesh ; palettes sombres à un accent. Tendance à éviter : surcharge d'effets simultanés ; un site gagnant en utilise 2-3 de façon cohérente.

## 9. Performance et accessibilité (INCLURE, non négociable)

Mesure : INP < 200 ms, LCP < 2,5 s, CLS < 0,1 (seuils Core Web Vitals, NON VÉRIFIÉ cette session mais standards). Règles pour le générateur : héros textuel comme LCP (pas d'image obligatoire, le shader se charge après `requestIdleCallback`) ; réserver la taille des canvas/images (CLS) ; aucun travail synchrone > 50 ms dans les handlers (INP).

Gouverneur de temps de trame : moyenne glissante de `performance.now()` deltas sur 60 frames ; > 20 ms -> baisser la résolution du canvas (1 -> 0,75 -> 0,5), > 28 ms -> désactiver backdrop-filter lourd et la réfraction, > 40 ms -> remplacer le shader par un dégradé CSS statique ; ne jamais remonter avant 5 s de stabilité (éviter l'oscillation). Pause quand l'onglet est caché ou le canvas hors écran.

Media queries utilisateur : `prefers-reduced-motion` (couper parallaxe, animations de scroll, shader en image fixe) ; `prefers-contrast: more` (Baseline « widely », Chrome 96, Firefox 101, Safari 14.1, VÉRIFIÉ source : https://api.webstatus.dev/v1/features/prefers-contrast) -> bordures nettes, fonds opaques ; `prefers-reduced-transparency` (Chromium seulement, voir §3) -> fond opaque ; `prefers-reduced-data` : Baseline « limited », sans version de navigateur listée, tests WPT passés en Chromium expérimental seulement. VÉRIFIÉ (source : https://api.webstatus.dev/v1/features/prefers-reduced-data) -> traiter comme bonus, sans compter dessus pour l'économie de données ; par défaut ne rien télécharger de lourd.

Toujours : texte en DOM (pas dans le canvas), `aria-hidden` sur le canvas décoratif, focus visible, contraste ≥ 4,5:1 mesuré sur le pire cadre du fond, bouton pause visible si une animation dure plus de 5 s (WCAG 2.2.2, NON VÉRIFIÉ en source).

## Ce qu'il faut couper
WebGPU ; curseur personnalisé en remplacement ; un canvas WebGL par carte ; scroll-jacking JS ; dépendance à `@supports` pour le backdrop-filter SVG ; `interpolate-size` et anchor positioning comme seule solution.
