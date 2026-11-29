# web-studio : audit UX / accessibilité / performance, règles du runtime, protocole de test

Lu : `tout.html`, `all.html`, `expected.json`, les 4 SKILL.md concernés, sondage (grep) des 11 vitrines. Rien exécuté dans un navigateur : les points « à vérifier » demandent un rendu.

## 1. Audit de l'existant

| Domaine | Constat | Gravité |
|---|---|---|
| Mouvement réduit | `reduced()` = `matchMedia(...).matches \|\| .force-reduce`. Le banc ne pose que la classe : ni le chemin `matchMedia`, ni le `@media (prefers-reduced-motion)` CSS ne sont exercés. Règles CSS dupliquées à la main (`.force-reduce.js .reveal`) : divergence possible sans alerte. | Grave |
| Pause (WCAG 2.2.2) | Bandeau : pause au survol seulement (pas clavier, pas tactile). Carrousel 3D et aurore : aucun bouton. | Grave (AA) |
| Contraste | Calculé sur les jetons + `worst` saisi à la main + mélange alpha théorique. Ignorés : l'aurore plus claire que `worst`, le grain `mix-blend-mode` (`body::before`, z-index 50), le flou du `backdrop-filter`. | Grave |
| JS partiel | `.js` posé dans `<head>` si `IntersectionObserver` existe ; si le script plante ensuite (ex. `aurora()` avant `io.observe`), tous les `.reveal` restent à `opacity:0`. Pas de `<noscript>`. Sans JS pur : lisible (repli `--hero-fill`). | Grave |
| Clavier / focus | Anneau en `::before` d'opacité 0→1 ; le test force `.is-focus`, pas `:focus-visible`. Ordre de tabulation, lien d'évitement, anneau coupé par `overflow:hidden` (hero, `.stage`, `.mq`) : non testés. | Moyen |
| Lecteur d'écran | Canvas `aria-hidden` : correct. `.mq` et `.stage` entièrement `aria-hidden` : correct seulement si purement décoratif (les tuiles « Identité », « Affiche » sont du contenu). DOM dans l'ordre visuel : bon. | Moyen |
| Tactile | Survol utilisé pour pause, élévation des boutons, soulignement ; aucun `@media (hover:hover)`. Test de cibles limité aux `a`. | Moyen |
| Performance | `tout.html` : 1 WebGL + 1 canvas 2D ; `luxe-noir` : 2 `getContext`. Une boucle `rAF` par effet (pas de maître). Pause hors écran + `visibilitychange` : bien. DPR ≤ 2 et shader 0,5× : bien, mais pas de plafond en pixels (4K : ~8 Mpx), ni `webglcontextlost`, ni `resize` (grep). Grain SVG `feTurbulence` plein écran `fixed` + blend : coût continu non mesuré. | Moyen/grave |
| CLS | Canvas en `position:absolute` : pas de décalage ; polices (`font-display`, métriques de repli) non vérifiées. Aucun test. | Faible, non mesuré |
| `vh` | Aucune occurrence dans les vitrines (héros au padding) : OK ; risque futur avec l'épinglage. | OK |
| CSS mort | Classes de test (`.is-hover`, `.is-focus`, `.force-reduce`) dans le CSS de production ; styles de tous les effets présents même absents d'une page. Aucune détection automatique. | Faible |

## 2. Limites des skills et de la méthode de test

### Critiques
1. **Tests à vide hors écran.** Les boucles se pausent hors écran ; le banc a été rustiné par `scrollIntoView` manuel sur 4 effets. Correctif : tout test « actif » prouve d'abord la visibilité ET un changement mesuré entre deux instants (T2/T4) ; chaque test a un **témoin négatif** (fixture cassée qui doit échouer) ; un test non prouvé = `invalid` = échec.
2. **Mouvement réduit seulement simulé par classe.** Émuler la vraie préférence (T4) ; supprimer `force-reduce` du code de production.
3. **Contraste sur jetons, pas sur pixels** : échantillonnage rendu (T1).
4. **Pas de contrat pour épinglage / galerie horizontale** dans les skills : §3 à intégrer avant tout code.
5. **Pas de pause globale** (WCAG 2.2.2) : un bouton `aria-pressed` pilotant `--play` et toutes les boucles.
6. **Contenu masqué si le JS échoue en cours de route** : `window.onerror` retire `.js` ; `<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>`.

### Hautes
7. **Banc en `<iframe>` `opacity:0`, z-index -1** : onglet ou panneau en arrière-plan = `rAF` à ~1 Hz, mesures fausses. Exiger `visibilityState==='visible'` et ≥ 150 trames en 3 s, sinon `invalid`.
8. **Aucune mesure de performance** (trame, contextes, poids) : T2, T3, T9.
9. **Pas de gestion de perte de contexte WebGL** (~16 contextes max par navigateur) : règle 1 contexte (§3.8).
10. **Texte sur verre** : « panneau ≥ 78 % » vérifié sur la valeur du jeton ; sans `backdrop-filter` (transparence réduite) le motif traverse. Repli opaque (§3.5).
11. **Cibles** : tester `a, button, input, select, textarea, summary, [role=button]`, 44×44 px recommandé, 24×24 minimum (2.5.8).

### Moyennes
12. Ordre de tab, lien d'évitement, focus masqué sous en-tête collant (2.4.11) non testés (T6).
13. Reflow 320 px (1.4.10) non testé : tests à 375 et 1024 seulement.
14. Espacement du texte (1.4.12) non testé.
15. `prefers-contrast`, `forced-colors`, `prefers-reduced-transparency` ignorés.
16. `expected.json` recopie les jetons à la main : le générer depuis les `DESIGN.md` (`build_styles.py`).
17. Seuils incohérents (`h1` à 7:1, le reste 4,5:1) : politique documentée, 4,5 texte ; 3 pour texte ≥ 24 px (ou ≥ 18,66 px gras) et composants UI.

### Faibles
18. Classes d'état de test dans la production. 19. Le grain (z-index 50) entre dans la capture de pixels : mesurer avec et sans. 20. Pas de test d'impression ni d'unicité de `title`.

## 3. Règles du futur runtime

### 3.1 Principes
1. Le HTML + CSS seul est l'état final statique, lisible sans JS ; l'état caché est posé par `.js`, jamais dans le CSS de base.
2. **Un seul contexte WebGL**, un seul `rAF` maître.
3. Tout mouvement a trois portes : `prefers-reduced-motion`, bouton de pause, visibilité (écran, onglet).
4. Hauteurs : `min-height:100vh; min-height:100svh;`. Distance d'épinglage en `svh` ou pixels relus au `resize`. `dvh` interdit pour une zone épinglée (saccades), permis pour un menu plein écran.

### 3.2 Sections épinglées
Structure : `<section aria-labelledby>` > piste (N × `svh`, N ≤ 5) > scène `position:sticky; top:0; height:100svh`. Chaque étape est un vrai bloc de texte dans le DOM, dans l'ordre de lecture.
- **Clavier** : aucun contenu réservé à la molette. Étapes hors vue en `inert`. Jamais de `preventDefault` sur `wheel`/`keydown`/`touchmove`, jamais `overflow:hidden` sur `html`/`body`. `focusin` dans une étape masquée → `scrollTo` à son offset. `scroll-padding-top` = hauteur de l'en-tête + 8 px.
- **Lecteur d'écran** : toutes les étapes dans le DOM (pas `display:none`). Pas d'`aria-live` au défilement. Au plus un `role="status"` poli « Étape 2 sur 4 », antirebond 300 ms, seulement si le focus est dans la section.
- **`prefers-reduced-motion`** : épinglage désactivé (`position:static`), étapes empilées, ni parallaxe ni transformation, fondus ≤ 100 ms, shader rendu une fois.
- **Zoom 200 % / petits écrans** : épinglage désactivé si `(max-height:520px), (max-width:640px)` (un 1280×800 à 200 % = 640×400 px CSS) ou si une étape dépasse `100svh - 2rem` (`scrollHeight > clientHeight`), revérifié au `resize`.
- **Sans JS** : `position:sticky` en CSS autorisé, sinon empilement.

### 3.3 Galerie horizontale
- **Recommandé : défilement natif** : `overflow-x:auto; scroll-snap-type:x proximity; overscroll-behavior-x:contain`, `role="region"` + `aria-label` + `tabindex="0"`, focus visible ; flèches natives ; vignettes en `<li>` (avec `role="list"` explicite) ; `focusin` fait défiler la vignette dans la vue.
- **Vertical converti en horizontal (épinglé)** : seulement avec le repli de 3.2 (mouvement réduit, zoom, sans JS = liste verticale ou bande native). Jamais de capture de molette hors zone.
- Boutons précédent/suivant : `<button aria-label aria-controls>`, `disabled` aux extrémités. Aucune annonce au défilement ; `aria-label="Galerie, 12 éléments"` suffit.
- Tactile : défilement natif au doigt, cibles ≥ 44 px, aucune action exigeant un glisser sans alternative (2.5.7).

### 3.4 Effets pointeur
Derrière `@media (hover:hover) and (pointer:fine)` ET `prefers-reduced-motion: no-preference`. Rien d'accessible seulement au survol. Le focus clavier a son propre état (anneau ≥ 3:1, ≥ 2 px, non coupé). Déplacement magnétique ≤ 8 px, on déplace le contenu, pas la cible.

### 3.5 Préférences système
| Média | Comportement |
|---|---|
| `prefers-reduced-motion: reduce` | Aucune boucle `rAF`, pas d'épinglage, parallaxe, auto-défilement ; fondus ≤ 100 ms ; shader fixe. |
| `prefers-reduced-transparency: reduce` | `backdrop-filter:none`, panneaux 100 % opaques, grain et halftone retirés (support partiel : doubler par l'interrupteur). |
| `prefers-contrast: more` | Texte et bordures ≥ 7:1, effets décoratifs retirés, bordures 2 px, liens soulignés. |
| `forced-colors: active` | Pas d'information portée par fond ou ombre seuls ; canvas `display:none`. |
| `prefers-color-scheme` | Les deux thèmes passent les mêmes tests. |
| `hover:none` | Aucune interaction au survol. |

Interrupteur global `<button aria-pressed>` « Réduire animations et transparence » : pose `data-calm` sur `<html>` (mémorisé en `localStorage`, `try/catch`). Règles écrites une fois : `@media (prefers-reduced-motion:reduce), :root[data-calm]`.

### 3.6 Texte sur verre / shader
Surface ≥ 85 % opaque (relevé de 78), ou surface pleine. Contraste ≥ 4,5:1 mesuré au rendu sur le pire pixel (p5) du rectangle, à 3 instants, grain inclus. Ni texte directement sur shader mobile, ni `mix-blend-mode` sur du texte ; `text-shadow` ne compte pas.

### 3.7 Cibles et tabulation
Cibles ≥ 44×44 px (min. 24×24 + espacement ; liens en ligne exemptés). Ordre de tab = ordre du DOM, aucun `tabindex` positif, lien d'évitement en premier, modales en `<dialog>`. Focus jamais entièrement masqué par un en-tête collant. Canvas : `aria-hidden="true"`, jamais focalisable ; s'il porte une information, texte équivalent adjacent.

### 3.8 Performance
- WebGL : `antialias:false`, `powerPreference:'low-power'`, perte de contexte gérée (`preventDefault`, reconstruction, repli image/couleur).
- Un `rAF` maître, scènes enregistrées avec `visible()` ; boucle annulée (pas rendue à vide) si rien de visible, onglet masqué, mouvement réduit ou pause.
- Résolution adaptative : trame moyenne (30 trames) > 20 ms → échelle −0,25 (plancher 0,5) ; > 33 ms au plancher → image fixe ; jamais de remontée.
- `ResizeObserver` regroupé par `rAF` ; un écouteur `scroll` passif, lecture une fois par trame, seulement `transform`/`opacity`. `content-visibility:auto` hors épinglage ; `will-change` pendant l'animation seulement. `font-display:swap` + `size-adjust`.

## 4. Protocole de test (sans dépendance)

Fichiers : `harness.html` + `harness.js` (navigateur intégré, onglet au premier plan, serveur `python -m http.server`) et `check.py` (Python 3 standard). Chaque test renvoie `pass | fail | invalid`. **Règle anti-vide** : (a) précondition prouvée (objet existant, visible, taille ≥ 1 px) ; (b) **témoin** : le test lancé sur une fixture défectueuse (`fixtures/bad-*.html`) doit échouer, sinon il est invalide. `invalid` compte comme échec en intégration.

**T1 Contraste réel.** Méthode : iframe de même origine. Canvas : `drawImage` vers un canvas 2D puis `getImageData` (lire dans le même tick que le rendu ou `preserveDrawingBuffer:true` en mode test). Autre fond : rendre le texte transparent (`color:transparent;text-shadow:none`), capturer la zone, échantillonner une grille 8×8 (≥ 64 points) dans `getBoundingClientRect()` ; couleur du texte via `getComputedStyle` ; luminance WCAG ; à t = 0, 1,5, 3 s ; deux thèmes. Seuil : p5 ≥ 4,5:1 (3:1 grand texte, composants). Faux positifs : canvas noir faute de `preserveDrawingBuffer` → exiger ≥ 2 couleurs distinctes, sinon `invalid` ; canvas « tainted » (exception) = `invalid`, jamais `pass` ; texte non masqué mesuré lui-même → écart-type de luminance du fond < 0,15 ; `backdrop-filter` absent de `drawImage` → capture d'écran réelle pour le verre. Témoin : texte clair sur aurore forcée en #fff = `fail`.

**T2 Temps de trame (3 s).** Faire défiler l'effet à l'écran, attendre 500 ms, vérifier `visibilityState==='visible'`, relever `performance.now()` à chaque `rAF` pendant 3000 ms : moyenne, p95, maximum, trames > 33 et > 50 ms. Seuils (GPU intégré de dev) : moyenne ≤ 17,5 ms, p95 ≤ 25, pire ≤ 50, ≤ 2 trames > 33 ms ; mobile réel : moyenne ≤ 22. Faux positifs : onglet masqué → exiger ≥ 150 trames sinon `invalid` ; effet en pause = coût nul → prouver l'activité par différence de pixels entre deux trames ; compilation du shader fausse le maximum → écarter les 10 premières trames, les compter à part (≤ 150 ms). Témoin : boucle bloquante de 40 ms par trame = `fail`.

**T3 Contextes et boucles.** Avant tout script de la page, remplacer `HTMLCanvasElement.prototype.getContext` et `window.requestAnimationFrame` par des espions (comptage par type, taille, nombre de `rAF` par trame sur 1 s). Seuils : WebGL ≤ 1 ; canvas ≤ 3 ; pixels totaux ≤ 4 Mpx ; 1 chaîne `rAF`. Faux positifs : contextes paresseux → compter après défilement complet ; inclure les iframes. Témoin : fixture à 3 contextes = `fail`.

**T4 Mouvement réduit réel.** Trois niveaux d'honnêteté, étiquetés dans le rapport : (1) **réel** : émulation DevTools (`Emulation.setEmulatedMedia` ou option de l'outil de navigation) ou réglage OS (Windows : « Effets d'animation » désactivé) ; (2) **simulé JS** : espion `matchMedia` posé avant le script de la page, avec vérification que la page l'interroge (compteur > 0 sur `(prefers-reduced-motion: reduce)`) ; (3) **simulé CSS** : copie des feuilles où `@media (prefers-reduced-motion:reduce)` devient `@media all`. Seuils : 0 `rAF` actif sur 1 s ; `document.getAnimations()` sans animation `running` (hors transitions ≤ 100 ms) ; positions inchangées entre deux instants sans défilement ; 0 différence de pixels du shader entre deux trames. Anti-vide : **test apparié**, mêmes mesures sans réduction (≥ 1 animation active) puis avec (arrêtée). Témoin : `animation:spin 1s infinite` sans règle de réduction = `fail`.

**T5 Sans JS.** Charger la page dans un `iframe sandbox="allow-same-origin"` (sans `allow-scripts` : le JS est réellement bloqué). Mesurer : texte visible ≥ 90 % du texte avec JS ; aucun texte à `opacity:0`/`visibility:hidden` permanent ; contraste (T1) sur la couleur de repli ; `href` valides. Faux positifs : `contentDocument` nul → `invalid`. Témoin : `.reveal{opacity:0}` sans `.js` = `fail`. Test complémentaire « JS qui plante » : injecter `throw` avant `io.observe` ; le texte doit rester visible.

**T6 Clavier et focus.** Lister les éléments focalisables ; 0 `tabindex>0` ; ordre géométrique vs ordre du DOM (inversion > 1 ligne = avertissement) ; pour chacun, `.focus({focusVisible:true})`, comparer les pixels avant/après (anneau ≥ 3:1, ≥ 2 px, contenu dans l'ancêtre `overflow:hidden`) ; après `scrollIntoView`, le rectangle n'est pas sous l'en-tête collant. Seuils : 0 sans indicateur ; 0 focalisable dans `inert`/`aria-hidden` ; 0 piège. Faux positifs : `.focus()` ne déclenche pas toujours `:focus-visible` → `focusVisible:true` si pris en charge, sinon `invalid` ; vérifier l'existence des règles `:focus-visible` dans `styleSheets`. Témoin : bouton `outline:none` = `fail`.

**T7 CLS.** `PerformanceObserver({type:'layout-shift',buffered:true})` avant le chargement ; page défilée en 12 pas de 100 ms, 1 s d'attente ; somme des `value` sans `hadRecentInput` ; à 375 et 1280 px, cache froid (`?v=timestamp`). Seuil : ≤ 0,05. Faux positifs : API absente (Safari) → `invalid` ; iframe ≠ page de premier niveau ; page courte → précondition `scrollHeight > 2×innerHeight`. Témoin : image sans dimensions insérée à 500 ms = `fail`.

**T8 `vh`.** `check.py` : `\d+(\.\d+)?vh` hors `svh|dvh|lvh` (commentaires CSS retirés) doit être suivi d'un `svh`. Exécution : iframe redimensionnée de 800 à 640 px de haut, le contenu épinglé reste accessible ou le repli est actif. Témoin : `min-height:100vh` seul = `fail`.

**T9 Poids.** `check.py` : octets bruts et gzip (niveau 6) de HTML/CSS/JS/images/polices, `data:` URI décodés inclus ; aucune requête externe (`http(s)://` hors `<a href>`). Navigateur : `getEntriesByType('resource')` en confirmation. Faux positifs : `transferSize` = 0 (cache, cross-origin) → préférer `decodedBodySize` et l'analyse Python ; `data:` invisibles de Resource Timing. Témoin : JS de 300 Ko = `fail`.

**T10 Cibles et reflow.** Éléments interactifs visibles : < 24 px = échec, 24 à 43 px = avertissement (liens en ligne exemptés), voisin à ≥ 8 px si < 44 px ; à 320 px `scrollWidth <= 320` ; injection de l'espacement de texte (1.4.12) : aucun `overflow:hidden` avec `scrollHeight > clientHeight + 1`. Faux positifs : `display:none`, hors viewport, `inert`. Témoin : bouton de 20 px = `fail`.

**T11 CSS mort.** `check.py` : sélecteurs de classe de `<style>` (sans pseudos) vs classes du HTML et chaînes du JS. Seuil : ≤ 5 % sans correspondance ; classes `.is-*` listées à part. Faux positifs : classes concaténées (`'is-'+x`), états non atteints → « suspect », jamais échec automatique.

**T12 Statique.** `canvas` sans `aria-hidden`, `html[lang]` absent, `h1` ≠ 1, `img` sans `alt`, ids dupliqués, `button` sans nom = échec ; contenu informatif sous `aria-hidden` = avertissement pour revue humaine. Témoin : `<canvas>` nu.

**Ordre** : `check.py` (T5 statique, T8, T9, T11, T12) ; harness T1 à T4, T6, T7, T10 (témoins d'abord) ; T2 en dernier, onglet seul actif, 3 exécutions, médiane ; rapport JSON unique.

## 5. Budgets chiffrés

| Ressource | Budget |
|---|---|
| HTML | ≤ 60 Ko |
| CSS | ≤ 40 Ko brut, ≤ 10 Ko gzip |
| JS | ≤ 60 Ko brut, ≤ 20 Ko gzip ; aucune bibliothèque externe par défaut |
| Page entière hors vidéo | ≤ 400 Ko transféré, ≤ 250 Ko hors image héros |
| Image d'effet | ≤ 200 Ko ; textures ≤ 2048² (1024² mobile), ≤ 4 |
| Polices | ≤ 2 `woff2`, ≤ 60 Ko chacune |
| Canvas | WebGL 1 (2 avec exception) ; 2D animés ≤ 1 ; total ≤ 3 |
| Pixels de canvas | ≤ 4 Mpx ordinateur, ≤ 2,1 Mpx mobile |
| DPR de rendu | ≤ 2 ordinateur, ≤ 1,5 mobile ; shader à 0,5× |
| `rAF` | 1 maître ; 0 hors écran, onglet masqué, mouvement réduit |
| Trame (3 s, visible) | moyenne ≤ 17,5 ms ; p95 ≤ 25 ; pire ≤ 50 ; ≤ 2 trames > 33 ms |
| Shader | compilation ≤ 150 ms ; ≤ 120 lignes ; ≤ 4 octaves de bruit |
| Effets animés | ≤ 3 par page ; 1 scène épinglée active à la fois |
| Épinglage | ≤ 3 sections, ≤ 5 étapes, ≤ 5 × `svh` |
| DOM | ≤ 1 500 éléments, profondeur ≤ 20 |
| CLS / LCP / INP | ≤ 0,05 / ≤ 2,5 s (4G émulée) / ≤ 200 ms |
| Contraste mesuré (p5) | ≥ 4,5:1 texte ; ≥ 3:1 grand texte et composants |
| Cibles | ≥ 44×44 px (absolu 24×24 + espacement) |

## 6. Ordre de mise en œuvre
1. Retirer `force-reduce` de la production ; unifier `prefers-reduced-motion` + `data-calm`.
2. Bouton de pause global ; repli `window.onerror` + `<noscript>`.
3. `harness.js` : T1 à T4 avec témoins, branchés dans `all.html` à la place des contrôles sur jetons.
4. Générer `expected.json` depuis les `DESIGN.md`.
5. Écrire les contrats §3.2 et §3.3 dans `visual-effects/SKILL.md` avant le premier code d'épinglage.

**Non vérifié** : aucun rendu réel (focus coupé par `overflow:hidden`, CLS des polices, couleurs forcées, `focus({focusVisible})`). Les seuils de trame sont des valeurs de départ à calibrer sur le matériel cible.
