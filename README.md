# web-studio

Plugin Claude Code qui génère des **sites web uniques** : chaque site est la combinaison d'un thème, d'une structure de page et d'une graine. HTML, CSS et JavaScript purs, **zéro dépendance**, runtime de 15 Ko compressés.

- **12 thèmes** en OKLCH, contrastes calculés au build (échec sous 4,5:1) : obsidienne, papier, givre, console, terre, cobalt, menthe, crépuscule, phosphore, pastel, sauge, blueprint.
- **12 structures** réellement différentes : récit épinglé, galerie horizontale, bento, écran scindé, cartes empilées, chronologie, immersif plein écran, éditorial long, palette de commandes ⌘K, showreel, bureau rétro, catalogue technique.
- **Fonds shader WebGL** (aurore, maillage, liquide, ondes, tramage, voronoï, blobs 3D) sur **un seul contexte WebGL** partagé.
- **Vrai verre** : réfraction calculée dans le shader, luminance bornée sous le texte pour le contraste.
- **Mouvement** : récit épinglé, galerie horizontale, révélations, texte découpé, bandeaux liés à la vitesse de scroll, pile de cartes, compteurs, boutons magnétiques. Le scroll natif n'est jamais détourné.
- **Accessible** : contenu lisible sans JavaScript et en mouvement réduit, bouton « Pause des animations », focus visible.

## Aperçus

**Exemples en ligne : https://thecreator0169.github.io/web-studio/** (quatre pages autonomes, reconstruites à chaque envoi sur `main` par `.github/workflows/pages.yml` ; en local : `node tests/build-pages.mjs`).

Début de page de quatre combinaisons générées avec les textes d'exemple (1280 px, Chromium ; captures statiques : le mouvement et le défilement ne s'y voient pas).

| | |
|---|---|
| ![Obsidienne × immersif : fond shader blobs 3D, panneau de verre réfractif](docs/img/obsidienne-immersif.jpg)<br>obsidienne × immersif (graine 11) | ![Givre × bento : maquette d'interface sur fond aurore](docs/img/givre-bento.jpg)<br>givre × bento (graine 5) |
| ![Terre × galerie : titre éditorial serif sur fond crème](docs/img/terre-galerie.jpg)<br>terre × galerie (graine 4) | ![Blueprint × catalogue : titre en capitales sur fond bleu nuit](docs/img/blueprint-catalogue.jpg)<br>blueprint × catalogue (graine 3) |

Reproduire : `node generator/build.mjs --out mon-site --seed 11 --theme obsidienne --structure immersif`.

## Installer (local)

```
claude plugin validate ./web-studio --strict
claude --plugin-dir ./web-studio
```

ou via la marketplace locale incluse : `/plugin marketplace add ./web-studio` puis `/plugin install web-studio@web-studio-local`.
Le skill s'appelle `web-studio` ; demandez simplement « crée-moi un site pour… ».

> Si vous aviez déjà les skills `motion-design`, `apply-design-md`, etc. dans `~/.claude/skills`, supprimez les copies personnelles après installation : le plugin les fournit (sous `web-studio:`).

## Utiliser sans Claude

```
node generator/build.mjs --out mon-site --seed 42 --theme givre --structure bento --single true
node generator/build.mjs --out mon-site --seed 7 --brief brief.json      # version multi-fichiers (à servir en http)
node tests/run.mjs                                                       # tests sans navigateur
node generator/validate.mjs                                              # contrastes des thèmes
```

`--single true` produit un `index.html` autonome. Sans lui : `index.html` + `runtime/` + `tests/audit.js`, à servir en http (les modules ES sont bloqués en `file://`). Même graine, même site.

## Contenu

`brief.json` (toutes les clés sont optionnelles) : `name, kicker, headline, lead, cta1, cta2, words, items, steps, stats, quote, manifesto, faq, specs, contact, footer, images, fonts`. Sans brief, les textes sont des **exemples signalés comme tels** : rien n'est inventé (prix, adresses, avis).

### Photos et polices (les vôtres)

```json
{ "images": [{ "src": "photos/vase.jpg", "alt": "Vase en grès émaillé" }],
  "fonts":  { "head": { "file": "polices/Titre.woff2", "family": "Titre", "weight": "400" },
              "body": { "file": "polices/Texte.woff2", "family": "Texte", "weight": "400 700" } } }
```

Chemins relatifs au `brief.json` (formats images : jpg, png, webp, avif, gif, svg, ou URL https ; polices : woff2, woff, ttf, otf). Les photos remplacent les visuels génératifs dans la galerie horizontale et la grille (dans l'ordre ; les cases en trop restent génératives). Sans `alt`, l'image est traitée comme décorative et le build le signale. Les polices gardent la pile du thème en repli (`font-display: swap`). Avec `--single`, tout est inliné en base64 ; sinon fichiers copiés dans `img/` et `fonts/`. Rien n'est téléchargé ni embarqué : vous gardez la responsabilité des licences.

## Vérifier un site

Ouvrir la version non-`single` avec `?audit` et lancer `await __audit.run(['cls','contrast','text','overflow','contexts','keyboard','size','pause'])`. Chaque test a une précondition prouvée, sinon il est `invalid` (jamais un faux succès). `cls` doit être lancé avant `text`.

## Limites connues (honnêtes)

- Testé **uniquement dans Chromium**. Firefox et Safari : inconnu.
- Polices et photos : à fournir par vous (voir ci-dessus) ; sans elles, piles système et visuels génératifs. Les photos ne remplacent que la galerie horizontale et la grille ; testé avec des SVG et une police TTF, pas avec de vraies photos lourdes (pas de redimensionnement ni de formats multiples). Changer de police peut décaler la mise en page au chargement (`swap`).
- Le mouvement réduit est émulé par attribut dans l'audit ; la vraie préférence système est à vérifier à la main.
- Performance mesurée sur une seule machine ; pas de test sur téléphone réel.
- Les 142 combinaisons thème × structure ont passé l'audit navigateur à 375 px (cls, contraste, texte, débordement, contextes, clavier ; passe complète refaite après les dernières corrections) ; à 1000 px, une passe complète après les dernières corrections (8 tests, 0 échec ; 52 pages sans animation continue n'ont pas de bouton de pause, test non applicable) (matrice : `node tests/matrix-build.mjs`, puis `run.html`). Une seule graine par combinaison.
- `claude plugin validate --strict` passe (code 0) ; seul avertissement : pas d'icône (facultative, utile pour l'annuaire).
- Le mode `--single` a été vérifié via http (aucune requête de ressource), pas encore en `file://` réel.

## Licence

MIT. Aucun asset tiers : tout le code et tous les visuels sont originaux.
