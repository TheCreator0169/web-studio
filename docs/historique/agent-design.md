# Audit design et refonte 2026 du plugin create-website / visual-effects

Lus : SKILL.md des deux compétences, `luxe-noir` (md, tokens, index) et la structure/polices/WebGL des 12 vitrines. Non rendus (pas de navigateur), `demo.html` et `tout.html` non relus.

---

## 1. Critique impitoyable

### BLOQUANT

| # | Constat | Fichier / règle |
|---|---|---|
| B1 | **Un seul gabarit pour 12 sites.** Les 12 `index.html` ont exactement : `nav` > `section.hero` > `section#a` (3 cartes) > `section#b` (3 items) > `section#contact` > `footer`. Seuls les tokens changent. Un utilisateur qui en génère deux voit le même site recoloré. | `gen_showcases.py` (génération par gabarit), SKILL.md §3.4 « garder la structure » |
| B2 | **La règle « copier la vitrine, garder la structure » institutionnalise B1.** La consigne qui devait garantir la qualité garantit la monotonie. | create-website/SKILL.md §3.4 |
| B3 | **Pas de vrai verre.** `.panel{background:rgba(10,10,10,.8);backdrop-filter:blur(14px)}` sur un fond d'aurore `#0a0a0a→#4a3c22` : le panneau cache à 80 % un fond déjà presque noir. Résultat : une carte opaque. Aucun rim light, aucune réfraction, aucune ombre interne. Et la règle « opaque à 78 % au moins » (visual-effects §3) interdit par construction un verre visible. | luxe-noir/index.html l.34 ; visual-effects/SKILL.md §3 |
| B4 | **Aucune image, aucun média.** Les « images » sont des tuiles d'aplat « Projet 01 / Titre à remplacer ». Pour un portfolio ou un hôtel (les usages cités), le contenu principal est absent ; le site paraît un wireframe. | showcases/luxe-noir l.88-97 |
| B5 | **Polices système partout** (`system-ui`, Georgia, Times). 9 styles sur 12 ont `--font-head:system-ui`. Il n'y a donc aucune identité typographique : la police est le premier vecteur de style en 2026. | tous les `tokens.css`, §3 des styles |
| B6 | **Zéro animation liée au scroll.** Seul mouvement : `.reveal` (opacité + 24 px, une fois). Pas d'épinglage, pas de scrub, pas de parallaxe (explicitement interdite : motion §10 « À ne pas faire : parallaxe »). Le style « Cinématique » n'a rien de cinématique. | styles/*.md §10 ; luxe-noir/index.html l.71-73 |

### IMPORTANT

| # | Constat | Fichier / règle |
|---|---|---|
| I1 | **Effet et contenu déconnectés.** Le carrousel 3D tourne sous le héros à 48 s/tour avec `aria-hidden`, répète les 6 cartes du dessous (« Projet 01…06 ») : le même contenu deux fois, l'un décoratif, l'autre en liste. Le halftone champagne à 50 % derrière un panneau à 80 % est quasi invisible. | luxe-noir/index.html |
| I2 | **Aurore WebGL dans 3 vitrines sur 12** (bien-etre, ludique-app, luxe-noir) ; 9 vitrines « Spectaculaire/Soigné » n'ont ni shader ni 3D. L'écart entre catalogue promis et rendu est visible. | `grep webgl` |
| I3 | **Shader trop timide** : fbm 4 octaves sur trois teintes proches, à demi-résolution, vitesse 0,05 : un dégradé qui bouge à peine. Pas de souris, pas de scroll, pas de distorsion. Aucun preset (une seule fonction `aurora`). | luxe-noir l.135-152 |
| I4 | **Rythme vertical uniforme.** Chaque `.block` : `padding-bottom:96px`, titre H2 34 px, même `margin-bottom`. Aucune section pleine hauteur, aucune rupture d'échelle, aucun changement de fond (tout reste `--bg`). Hiérarchie plate : H1 64, H2 34, rapport 1,9 seulement ; pas de display > 120 px. | luxe-noir l.63 ; styles §3 |
| I5 | **Cartes interchangeables** : surface + bordure 1 px + rayon 2 px + titre + une ligne. « Tuiles `--surface` sur `--bg` invisibles » est dit dans visual-effects §1 puis recommis sur `.card` (`#141414` sur `#0a0a0a`, contraste 1,07:1). | luxe-noir l.65 ; visual-effects §1 |
| I6 | Maquettes `.mock` = barres grises « skeleton », téléphone = rectangle à 3 lignes ; ni reflet, ni ombre, ni contenu plausible. | clarte-saas l.49-62 |
| I7 | Carrousel 3D : tuiles plates « Titre à remplacer », aucune interaction (ni drag, ni clavier) : un manège, pas un carrousel. | luxe-noir l.52-62 |
| I8 | Règles contradictoires : « pas de dégradés/glow » vs aurore ; « 3 animés max » vs `tout` à 4 ; « parallaxe interdite » vs ambition 2026. | create-website SKILL.md ; luxe-noir §7, §11 |
| I10 | Nav : logo + 3 liens, pas de menu mobile (déborde probablement à 375 px), pas de nav collante. | luxe-noir l.20-25 |

### MINEUR

- Valeurs en dur (`font-size:48px`, `perspective:1100px`, `blur(14px)`) contre « tout passe par les tokens » (luxe-noir l.52-57).
- Grain `body::before` fixe plein écran, z-index 50 : coût de composition permanent pour 5 % d'effet (l.17).
- Majuscules + 0,12 em sur system-ui : illisible au-delà de 3 mots (styles/luxe-noir §4).
- Questionnaire en 4 temps avant le moindre pixel (SKILL.md §1-2) ; thème opposé fourni pour 1 style sur 12.

À conserver : contrastes calculés, tokens, `--play`, pause hors écran, replis, reduced-motion, skip-link, focus. L'infrastructure est saine ; le **design** est le problème.

---

## 2. Douze structures de page

Principe : chaque structure est un **moteur de scroll + une séquence de sections**, pas une variante de CSS. Le générateur choisit la structure d'après le brief, puis un thème (§3), sans lien fixe entre les deux (12 × 12 = 144 combinaisons ; en y ajoutant 6 héros et 3 densités, aucune page n'est répétée).

| # | Nom | Usage | Enchaînement | Héros | Scroll | Effet signature |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | **Récit épinglé** | produit, lancement | héros > 4 scènes épinglées (`position:sticky`, 300 vh) > preuves > tarifs > CTA | titre plein cadre, maquette qui apparaît | scrub CSS `animation-timeline:scroll()` ; le produit change d'état à chaque scène | maquette qui se transforme (écran A > B > C) |
| S2 | **Galerie horizontale** | portfolio, photo, architecte | intro > rail horizontal (5 à 8 panneaux 80 vw) > à propos > contact | image plein cadre + titre énorme | scroll vertical converti en translateX (sticky 100 vh, hauteur = N×100 vw) | parallaxe image/légende à vitesses différentes |
| S3 | **Bento** | SaaS, appli, IA | héros court > grille bento 12 colonnes (cases 2×1, 1×2, 2×2) > citation > tarifs | titre + mini-case vivante | cases qui s'animent au survol et au scroll (compteur, graphe, curseur) | cases à verre sur fond shader |
| S4 | **Écran scindé** | hôtel, agence, deux offres | moitié gauche fixe (texte), moitié droite défile (images) ; inversion à mi-page | 50/50, deux scènes | `position:sticky` gauche ; droite 300 vh ; à 50 % la colonne fixe passe à droite | rideau (clip-path) entre sections |
| S5 | **Cartes empilées** | services, étapes, équipe | héros > pile de 4 à 6 cartes `sticky` avec `top` croissant, chaque carte se réduit de 5 % quand la suivante recouvre | carte-titre | `animation-timeline:view()` : scale 1 > .94, opacité du fond | recouvrement de cartes en couleurs pleines |
| S6 | **Timeline verticale** | histoire, processus, roadmap | héros > axe vertical avec jalons alternés > chiffres > CTA | titre + année géante | l'axe se trace (`stroke-dashoffset` lié au scroll), jalons s'allument | trait SVG qui se dessine |
| S7 | **Immersif shader plein écran** | luxe, événement, musique | écran 1 : shader 100 vh + titre ; écran 2 : manifeste ; écran 3 : visuels ; contact | tout est l'effet | le shader réagit au scroll (uniform `u_scroll` : vitesse, zoom, teinte) et à la souris | fond WebGL fluide interactif |
| S8 | **Éditorial long** | magazine, étude de cas, marque | couverture > chapô > 5 chapitres (grille 12 col, colonne 65ch, notes en marge) > épilogue | typographie géante, image découpée | barre de progression, lettrine, citations qui sortent de la colonne | titre à chasse variable qui grossit au scroll |
| S9 | **Command palette** | outils dev, API | héros = champ `⌘K` central > résultats = sections (clic = scroll) > doc > tarifs | palette de commandes fonctionnelle (filtre les sections) | navigation par clavier ; sections en fenêtres | palette verre flottante |
| S10 | **Showreel** | studio, vidéo, mode | boucle plein écran > liste de projets (survol = aperçu qui suit le curseur) > à propos | vidéo/aperçu en boucle | liste plein cadre, aperçu 16:9 suit la souris (`transform` via rAF) | révélation par masque |
| S11 | **Bureau rétro** | perso, jeu, nostalgie | fond de bureau > fenêtres déplaçables (contenu des sections) > barre des tâches = nav | fenêtre « bienvenue » | pas de scroll : fenêtres `draggable` ; z-index à la sélection | CRT scanlines + curseur pixel |
| S12 | **Catalogue technique** | industrie, matériel, hôtel (chambres) | héros-fiche > tableau de specs triable > planches numérotées (figure 01…) > référence/commande | cote, trame millimétrée, titre en mono | l'index latéral surligne la planche courante (scroll-spy) | trame de plan + curseur de mesure |

Règle de génération : 1 structure + 6 à 9 sections (§4), thème tiré indépendamment (12 × 12 combinaisons, jamais deux pages consécutives avec la même séquence).

Scroll : `animation-timeline: scroll()/view()` d'abord (compositeur, zéro JS), repli `IntersectionObserver` via `@supports not`. Pas de Lenis/GSAP.

---

## 3. Douze directions de thème

Valeurs OKLCH `L C h`. Les hex sont les conversions sRGB calculées. Contrastes **calculés** (WCAG 2.1, formule de luminance relative) : texte / fond, atténué / fond, accent / fond, texte-sur-accent / accent. Tous ≥ 4,5:1. Pour que `--muted` reste ≥ 4,5:1 sur `--surface`, la surface ne doit pas dépasser +0,04 de L (sombre) ou -0,04 (clair) par rapport au fond.

Polices OFL : WOFF2 sous-ensemble latin, `font-display:swap`, `size-adjust` sur le repli, 90 Ko max par site.

### T1 Obsidienne (luxe, hôtel, horlogerie)
- Fond `0.14 0.005 80` #0a0907 · texte `0.97 0.01 85` #f8f5ee (18,3) · atténué `0.76 0.012 85` #b4b1a9 (9,3) · accent `0.78 0.10 82` #d7b16a (9,9) · sur-accent `0.17 0.02 80` #140e06 (9,5).
- Système : `ui-serif, Georgia, serif` titres / `system-ui` corps. OFL : Cormorant Garamond 300/500 + Inter 400.
- Rayon 2 px · densité aérée (section 160 px) · mouvement : 900-1400 ms, `cubic-bezier(.16,1,.3,1)`, sans rebond.
- Shader : `silk` (nappes lentes, 3 teintes champagne à ΔL ≤ 0,12, vitesse 0,15). Verre : fumé (§5, teinte noire 38 %, blur 28 px).
- Grain : bruit blanc 5 % plein écran. **Interdit** : or métallique, dégradé doré, majuscules en corps.

### T2 Papier (média, journal, essai)
- Fond `0.965 0.015 85` #f8f3e8 · texte `0.20 0.02 60` #1d140d (16,4) · atténué `0.45 0.02 60` #5e534a (6,8) · accent `0.45 0.17 28` #9e1614 (7,3) · sur-accent #fbf8f1 (7,7).
- Système : Georgia / system-ui. OFL : Newsreader (variable) + Source Sans 3.
- Rayon 0 · densité dense (colonne 65ch, lh 1,6) · mouvement 250-400 ms `ease-out`, uniquement fondus et révélation de texte.
- Shader : aucun (grain papier fixe, `feTurbulence` multiplié à 8 %). Verre : aucun. **Interdit** : cartes à ombre, dégradés, gris froid.

### T3 Givre (SaaS clair, verre lumineux)
- Fond `0.96 0.012 235` #eaf3f9 · texte `0.22 0.04 255` #0d1b2d (15,4) · atténué `0.46 0.04 255` #49596e (6,3) · accent `0.50 0.17 255` #0060c1 (5,4) · sur-accent #f3faff (5,7).
- Système : system-ui. OFL : Geist ou Inter Tight + Geist Mono.
- Rayon 16 px · densité moyenne · mouvement 300-500 ms `cubic-bezier(.2,.8,.2,1)`.
- Shader : `mesh` (4 taches bleu/cyan/lilas, `L .86-.94`, `C ≤ .08`). Verre : clair givré (blanc 22 %, blur 24 px). **Interdit** : violet-rose « IA » par défaut.

### T4 Console (outils développeur, API)
- Fond `0.15 0.015 255` #070b11 · texte `0.95 0.01 255` #eaeff5 (17,0) · atténué `0.74 0.02 255` #a3acb8 (8,5) · accent `0.86 0.20 145` #6ef278 (13,7) · sur-accent #041608 (13,0).
- Système : `ui-monospace` titres secondaires, system-ui corps. OFL : JetBrains Mono + Inter.
- Rayon 6 px · dense · mouvement 120-220 ms `steps` et `ease-out` (sec, instantané).
- Shader : `grid-pulse` (trame + impulsions, vitesse 0,3). Verre : sombre bleuté (blur 14 px, filet 1 px à 12 %). **Interdit** : vert Matrix pleine page ; l'accent vit sur ≤ 5 % de la surface.

### T5 Terre (artisan, boutique)
- Fond `0.94 0.025 70` #f6e9da · texte `0.25 0.03 45` #2e1d15 (13,5) · atténué `0.46 0.05 50` #6f503f (6,1) · accent `0.50 0.13 40` #9e4421 (5,3) · sur-accent #fcf4eb (5,8).
- Système : Georgia / system-ui. OFL : Fraunces (soft 100) + DM Sans.
- Rayon 20 px asymétrique (24/6) · aéré · mouvement 400-700 ms avec léger dépassement `cubic-bezier(.34,1.3,.64,1)`.
- Shader : `grain-flow` (bruit chaud très lent). Verre : crème (blanc cassé 55 %, blur 12 px). **Interdit** : beige sur beige sans contraste de masse ; icônes emoji.

### T6 Cobalt (studio audacieux, brutalisme)
- Fond `0.97 0.03 100` #f9f6df · texte `0.15 0.02 270` #080b14 (18,1) · atténué `0.38 0.03 270` #3c4253 (9,2) · accent `0.45 0.25 265` #0f35dc (7,5) · sur-accent #fbf9ea (7,7).
- Système : `Impact, Haettenschweiler, sans-serif` titres. OFL : Archivo (variable, wdth 125) ou Bricolage Grotesque.
- Rayon 0 · bordures 3 px noires, ombre dure 6 px · mouvement 150-250 ms `steps(3)`/linéaire.
- Shader : `halftone-warp` (points déformés par le curseur). Verre : aucun (un verre contredit le style). **Interdit** : ombre floue, dégradé, arrondis.

### T7 Menthe (fintech, assurance)
- Fond `0.975 0.008 165` #f2f9f5 · texte `0.22 0.04 175` #012019 (16,0) · atténué `0.45 0.05 175` #355f54 (6,8) · accent `0.46 0.10 165` #00694a (6,3) · sur-accent #f3fbf7 (6,4).
- Système : system-ui. OFL : Instrument Sans + IBM Plex Mono (chiffres).
- Rayon 12 px · moyenne · mouvement 250-400 ms `ease-in-out`, compteurs.
- Shader : `soft-wave` (lignes de niveau, très peu saturé). Verre : blanc opaque 70 %. **Interdit** : photos de poignées de main, vert « dollar » saturé.

### T8 Crépuscule (événement, musique, appli)
- Fond `0.16 0.04 300` #10091c · texte `0.96 0.015 320` #f6eff8 (17,3) · atténué `0.78 0.04 310` #bfb1cb (9,6) · accent `0.80 0.13 35` #ff9e84 (9,7) · sur-accent #191125 (9,1).
- Système : system-ui. OFL : Space Grotesk + Instrument Serif (italique d'accent).
- Rayon 28 px · moyenne · mouvement 500-900 ms `cubic-bezier(.22,1,.36,1)`.
- Shader : `aurora-dusk` (violet > corail, `u_scroll` décale la teinte de 40°). Verre : coloré (teinte accent 12 %, blur 32 px). **Interdit** : néon cyan/magenta cliché « cyberpunk ».

### T9 Phosphore (rétro, perso, jeu)
- Fond `0.12 0.02 150` #020703 · texte `0.88 0.12 145` #a5eda6 (14,7) · atténué `0.70 0.10 145` #76af77 (7,9) · accent `0.82 0.17 85` #f6b900 (11,5) · sur-accent #0e0b00 (11,1).
- Système : `ui-monospace, "Courier New"`. OFL : VT323 ou IBM Plex Mono + Silkscreen pour les titres.
- Rayon 0 · dense · mouvement 0-100 ms, `steps(4)`, clignotement ≤ 1 Hz.
- Shader : `crt` (courbure, scanlines à 8 %, bruit de rafraîchissement). Verre : aucun. **Interdit** : effet « glow » excessif réduisant le contraste ; vitesse > 3 Hz.

### T10 Pastel (grand public, éducation, enfants)
- Fond `0.97 0.02 310` #f9f2ff · texte `0.22 0.06 300` #1f1332 (16,0) · atténué `0.45 0.08 300` #5c4a7b (7,0) · accent `0.55 0.20 10` #ca2356 (4,9) · sur-accent #fdfbfe (5,3).
- Système : system-ui arrondi. OFL : Nunito (800) + Fredoka.
- Rayon 28 px · aéré · mouvement 350-600 ms avec rebond `cubic-bezier(.34,1.56,.64,1)`.
- Shader : `blobs` (formes organiques en `metaball`, 5 couleurs pastel `L .85-.9`). Verre : bonbon (blanc 40 %, blur 18 px). **Interdit** : saturation maximale, comic sans.

### T11 Sauge (bien-être, spa, thérapie)
- Fond `0.955 0.02 130` #ecf3e5 · texte `0.27 0.04 150` #172c1c (13,1) · atténué `0.47 0.05 140` #4c6247 (5,9) · accent `0.46 0.08 150` #346440 (6,0) · sur-accent #f6faf3 (6,5).
- Système : Georgia / system-ui. OFL : Lora + Mulish.
- Rayon 32 px · très aéré (section 180 px) · mouvement 800-1500 ms `ease-in-out`, respiration (scale 1 > 1,02).
- Shader : `breath` (flou radial lent, vitesse 0,08). Verre : brume (blanc 35 %, blur 40 px). **Interdit** : lotus, galets, sons, tout ce qui clignote.

### T12 Blueprint (catalogue technique, industrie)
- Fond `0.22 0.07 255` #011a3a · texte `0.95 0.02 230` #e2f1fa (15,1) · atténué `0.80 0.05 235` #9fc4da (9,4) · accent `0.85 0.12 205` #59e4f3 (11,4) · sur-accent #021630 (12,0).
- Système : `ui-monospace` + system-ui. OFL : IBM Plex Sans Condensed + IBM Plex Mono.
- Rayon 0 · dense · traits 1 px · mouvement 200-350 ms `linear`, tracés de traits.
- Shader : `contours` (courbes de niveau fines, bruit statique + dérive 0,05). Verre : bleu nuit 60 %, filet cyan 25 %. **Interdit** : ombres, remplissages pleins, 3D décorative.

Export en plus : `--density` (0,8 / 1 / 1,25 × `--s*`), `--glass-*`, `--shader`, `--ease`, `--dur-*`, `--grain`.

---

## 4. Types de sections composables (30)

Contrat : une section = `<section class="s s--<type> v-<variante>" data-reveal="<mode>">` + un `<h2>` (sauf héros) + éléments internes nommés. Espacement par `--sec-y: clamp(64px, 12vw, 160px) × --density`. Chaque section déclare son propre fond (`--bg`, `--surface`, `--accent`, `--ink`) : **on alterne obligatoirement au moins 3 fonds** par page (cf. I4/I5).

### Héros (6)
1. `hero-type` : `h1` display 8-14 vw, sous-titre, un lien. Variantes : serré, mot unique, majuscules, italique mixte.
2. `hero-split` : `.copy` + `.media` 50/50. Variantes : image à droite, maquette, vidéo.
3. `hero-fullshader` : `canvas` 100 vh + `h1` ; variantes : centré, bas-gauche, avec verre.
4. `hero-product` : maquette centrée qui se redresse au scroll (`rotateX(18deg)>0`) ; variantes : navigateur, téléphone.
5. `hero-marquee` : phrase géante défilante (2 lignes inverses) + CTA ; variantes : mots, logos.
6. `hero-command` : champ `⌘K` + suggestions ; variantes : recherche, chat, terminal.
Markup minimal : `<section class="s s--hero"><h1>…</h1><p class="lead">…</p><a class="btn">…</a><div class="fx" aria-hidden="true"></div></section>`.

### Autres types (24)
7. `proof-logos` : `ul > li > img/svg` ; bandeau défilant, grille, ligne unique.
8. `proof-quote` : `blockquote + figcaption` ; énorme, avec portrait, double colonne.
9. `proof-stats` : `dl > div > dt,dd` compteurs ; 3/4 colonnes, en ligne, géants.
10. `features-grid` : `ul > li(icône SVG,h3,p)` ; 2/3/4 col, en lignes alternées.
11. `features-bento` : `.cell--2x1`, `.cell--1x2` ; 12 col, cases vivantes.
12. `features-tabs` : `role=tablist` + panneaux avec maquette ; vertical, horizontal.
13. `features-sticky` : liste de textes à gauche, visuel qui change à droite (`sticky`) ; 3 à 5 étapes.
14. `pricing-cards` : 3 `article` dont une `data-featured` ; mensuel/annuel (`input` checkbox).
15. `pricing-table` : `table` comparative avec en-têtes `scope` ; compacte, collante.
16. `testimonials-wall` : `figure` en colonnes (masonry CSS `columns`) ; mur, curseur, citation unique.
17. `testimonials-carousel` : `scroll-snap-x` natif, boutons, clavier ; cartes, plein écran.
18. `faq` : `details > summary` ; accordéon exclusif (`name=`), 2 colonnes, avec recherche.
19. `gallery-rail` : rail horizontal sticky (S2) ; 5 à 8 `figure`.
20. `gallery-grid` : grille 12 col irrégulière avec `aspect-ratio` variés ; lightbox `<dialog>`.
21. `gallery-stack` : cartes `sticky` empilées (S5).
22. `timeline` : `ol > li(time,h3,p)` ; vertical, horizontal, tracé SVG.
23. `process` : étapes numérotées 01-04 reliées ; ligne, cercle.
24. `team` : `ul > li` portrait + rôle ; grille, liste au survol.
25. `showcase-device` : maquette navigateur/téléphone en verre avec contenu réel (§5 pour le cadre).
26. `cta-banner` : phrase + bouton + fond shader ; plein bord, carte flottante.
27. `cta-form` : `form` (e-mail + bouton), `label` visibles, erreurs `aria-live`.
28. `text-manifesto` : un paragraphe géant, mots qui s'allument au scroll (opacité .2 > 1 par `view()`).
29. `contact` : adresse, horaires, carte statique, formulaire ; deux colonnes, minimal.
30. `footer` : `nav` + mentions ; gros mot en bas (`font-size:20vw`), compact, newsletter.

Assemblage : ≤ 1 `hero-fullshader`, ≤ 2 shaders, jamais deux sections de même famille de suite, au moins 1 section « rupture » (`text-manifesto`, `proof-stats` géants, `cta-banner`), aucun contenu inventé.

Fichiers : `sections/<type>.{html,css}` (CSS ≤ 1,5 Ko) + `sections/index.json`. Le générateur concatène, ne réécrit pas.

---

## 5. Obtenir un vrai verre

Le défaut actuel (`rgba(10,10,10,.8)` + blur) échoue parce que **le fond derrière est uniforme** : il n'y a rien à flouter ni à réfracter. Un verre se voit si (a) le fond est riche, (b) la couche est peu opaque (12 à 40 %), (c) les bords sont lumineux.

**Recette CSS (5 couches)**

```css
.glass{
  position:relative; isolation:isolate; border-radius:var(--r-glass,20px);
  background:linear-gradient(135deg,rgb(255 255 255/.14),rgb(255 255 255/.04) 60%),
             color-mix(in oklab,var(--bg) 28%,transparent);   /* teinte 28 %, pas 80 % */
  backdrop-filter:blur(24px) saturate(1.6) brightness(1.08);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255/.35),            /* rim light haut */
    inset 0 -1px 0 rgb(0 0 0/.25),                  /* bord bas */
    inset 0 0 0 1px rgb(255 255 255/.10),           /* filet */
    0 1px 2px rgb(0 0 0/.20), 0 12px 32px -8px rgb(0 0 0/.35), 0 40px 80px -24px rgb(0 0 0/.35);
}
.glass::before{ /* reflet spéculaire qui suit la souris */
  content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:-1;
  background:radial-gradient(260px circle at var(--mx,30%) var(--my,0%),rgb(255 255 255/.18),transparent 60%);
}
```

**Rim light** : bordure dégradée avec masque (`mask-composite:exclude`) plus claire en haut à gauche (alpha .5) et quasi nulle en bas à droite (.05), jamais uniforme.

**Réfraction** : filtre SVG `feTurbulence` (baseFrequency .008) + `feDisplacementMap` (scale 18-30) appliqué par `backdrop-filter:url(#lens) blur(2px)`. Vrai en Chromium uniquement : à garder pour le héros `shader`, avec repli `blur(24px) saturate(1.6)` via `@supports not (backdrop-filter:url(#x))`. Un verre réfractif par écran maximum.

**Texte lisible** :
1. Contraste calculé sur le **pire fond** (pixel le plus clair sous le panneau) *après* teinte : on garantit ≥ 4,5:1 par une sous-couche `::before` `backdrop-filter:brightness(.55)` en thème sombre, `brightness(1.25)` en thème clair, et non par l'opacité.
2. Texte principal en `font-weight ≥ 500`, 17-18 px, `text-shadow:0 1px 12px rgb(0 0 0/.25)` sur fond sombre seulement.
3. Test : échantillonner 9 points sous chaque bloc de texte, min ≥ 4,5:1.
4. Repli `@supports not (backdrop-filter:blur(1px))` : fond opaque `color-mix(var(--bg) 92%, white 8%)`. Repli `prefers-reduced-transparency:reduce` : idem.

**Règle remplacée** : « panneau opaque à 78 % au moins » devient « le **contraste mesuré** décide, l'opacité n'est pas une règle ». Un test, pas un seuil.

**Fond** : le verre n'existe que devant un shader, une image ou un dégradé de ≥ 3 teintes ; sur fond uni, surface opaque.

---

## 6. Presets de shader (remplacer la fonction unique `aurora`)

Un seul fichier `fx/shader.js` (≈ 3 Ko) : `shader(canvas, {preset, colors:[--c1,--c2,--c3], speed, scroll:true, pointer:true})`. Uniforms : `u_time`, `u_res`, `u_scroll` (0-1, lissé), `u_mouse`, `u_c1..c3` (lus sur les tokens). Presets : `silk`, `mesh`, `grid-pulse`, `halftone-warp`, `soft-wave`, `aurora-dusk`, `crt`, `blobs`, `breath`, `contours`, `grain-flow`, `liquid` (domain-warping, distorsion pilotée par `u_scroll`).
Performance : rendu 0,5× (0,35× mobile), 1 passe, 30 fps si `hardwareConcurrency<=4`, suspendu hors écran / onglet caché / reduced-motion, repli `radial-gradient`. 1 canvas WebGL par page.

---

## 7. Ce qu'il faut couper ou simplifier

1. **Couper** `gen_showcases.py` comme moteur : il fabrique B1. Les 12 vitrines deviennent 12 **combinaisons structure × thème** générées à partir de `sections/` ; supprimer l'obligation « garder la structure de la vitrine » (SKILL.md §3.4).
2. **Couper** le questionnaire en 4 temps (m4) : une seule question (usage + 2 adjectifs) puis proposition d'une combinaison ; « autre » reste possible. Remplacer les 3 niveaux de richesse par un curseur par défaut « Soigné+ » (1 shader + scroll + verre).
3. **Couper** les règles contradictoires I8 : « pas de dégradés / glow », « parallaxe interdite », « 3 animés maximum ». Remplacer par un **budget** : ≤ 1 canvas WebGL actif, ≤ 2 animations CSS de scroll simultanées, ≤ 8 ms de tâche principale par image, mouvement réduit toujours respecté.
4. **Couper** le carrousel 3D automatique (manège) ; le garder seulement interactif (drag, clavier) dans `gallery-rail`.
5. **Couper** la maquette « skeleton » ; la remplacer par une UI plausible avec contenu réel dans le thème.
6. **Couper** le halftone derrière un panneau à 80 % ; en garder un seul, interactif, jamais masqué.
7. **Couper** `body::before` grain plein écran fixe (m2) ; grain sur les aplats concernés seulement (`::after` de section).
8. **Simplifier** les 12 DESIGN.md en 1 `theme.json` (palette OKLCH, polices, rayon, densité, motion, shader, verre, interdit) ; les contrastes deviennent un test. Fusionner `tout.html` et `demo.html`.
10. **Ajouter une phase de vérification visuelle automatique** (capture 375 / 1440, diff des structures : refuser deux pages consécutives avec la même séquence de types de sections) pour que B1 ne revienne pas.

## 8. Risques

Risques : `animation-timeline` et `backdrop-filter:url()` ne sont pas universels (prévoir les replis testés) ; polices OFL à vérifier au moment du téléchargement (licences et sous-ensembles) ; non testé ici : tous les rendus (aucun navigateur utilisé), les performances GPU mobiles réelles.
