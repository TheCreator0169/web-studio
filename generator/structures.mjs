// 12 structures de page : chacune est un moteur de défilement + une séquence de sections différente (pas un recolorage).
// seq(rng) renvoie la liste [fonctionSection, options]. Le premier élément est toujours un héros, le dernier le pied de page.
import * as S from './sections.mjs';
export const STRUCTURES = [
  { id: 'recit', name: 'Récit épinglé', nav: 'pill', engine: 'pin + marquee', needs: 'shader',
    seq: (r) => [[S.heroShader, { pos: r.pick(['bl', 'c']) }], [S.pinStory], [S.featuresGrid, { n: 6 }], [S.statsBand], [S.quote], [S.ctaBanner], [S.footer]] },
  { id: 'galerie', name: 'Galerie horizontale', nav: 'bar', engine: 'hscroll + fill',
    seq: (r) => [[S.heroType, { v: r.pick(['tight', 'mix']) }], [S.galleryRail], [S.manifesto], [S.processRow], [S.contact], [S.footer]] },
  { id: 'bento', name: 'Bento', nav: 'pill', engine: 'reveal + compteurs + verre',
    seq: () => [[S.heroSplit], [S.featuresBento], [S.quote], [S.faq], [S.statsBand], [S.ctaBanner], [S.footer]] },
  { id: 'scinde', name: 'Écran scindé', nav: 'bar', engine: 'sticky + clip',
    seq: () => [[S.heroType, { v: 'mix' }], [S.splitScroll], [S.galleryGrid], [S.statsBand], [S.contact], [S.footer]] },
  { id: 'cartes', name: 'Cartes empilées', nav: 'bar', engine: 'stack + marquee',
    seq: () => [[S.heroMarquee], [S.galleryStack], [S.statsBand], [S.faq], [S.ctaBanner], [S.footer]] },
  { id: 'chrono', name: 'Chronologie', nav: 'bar', engine: 'reveal alterné',
    seq: () => [[S.heroType, { v: 'caps' }], [S.timeline], [S.statsBand], [S.manifesto], [S.contact], [S.footer]] },
  { id: 'immersif', name: 'Immersif plein écran', nav: 'pill', engine: 'shader + scroll', needs: 'shader',
    seq: (r) => [[S.heroShader, { pos: 'c' }], [S.manifesto], [S.featuresGrid, { n: 3 }], [S.pinStory], [S.ctaBanner], [S.footer]] },
  { id: 'editorial', name: 'Éditorial long', nav: 'bar', engine: 'colonnes + lettrine',
    seq: () => [[S.heroEditorial], [S.chapters], [S.quote], [S.manifesto], [S.contact], [S.footer]] },
  { id: 'commande', name: 'Palette de commandes', nav: 'bar', engine: 'clavier ⌘K',
    seq: () => [[S.heroCommand], [S.featuresGrid, { n: 6 }], [S.processRow], [S.faq], [S.ctaForm], [S.footer]] },
  { id: 'showreel', name: 'Showreel', nav: 'bar', engine: 'aperçu qui suit le curseur',
    seq: () => [[S.heroMarquee], [S.showreel], [S.quote], [S.statsBand], [S.contact], [S.footer]] },
  { id: 'bureau', name: 'Bureau rétro', nav: 'none', engine: 'fenêtres déplaçables',
    seq: () => [[S.desktop]] },
  { id: 'catalogue', name: 'Catalogue technique', nav: 'bar', engine: 'scroll-spy + tableau triable',
    seq: () => [[S.heroType, { v: 'caps' }], [S.specTable], [S.plates], [S.processRow], [S.contact], [S.footer]] },
];
export const STRUCTURE_BY_ID = Object.fromEntries(STRUCTURES.map((s) => [s.id, s]));
