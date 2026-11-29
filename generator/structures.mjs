// 12 page structures: each is a scrolling engine + a different section sequence (not a recolor).
// seq(rng) returns the list [sectionFunction, options]. The first item is always a hero, the last the footer.
import * as S from './sections.mjs';
export const STRUCTURES = [
  { id: 'story', name: 'Pinned story', nav: 'pill', engine: 'pin + marquee', needs: 'shader',
    seq: (r) => [[S.heroShader, { pos: r.pick(['bl', 'c']) }], [S.pinStory], [S.featuresGrid, { n: 6 }], [S.statsBand], [S.quote], [S.ctaBanner], [S.footer]] },
  { id: 'gallery', name: 'Horizontal gallery', nav: 'bar', engine: 'hscroll + fill',
    seq: (r) => [[S.heroType, { v: r.pick(['tight', 'mix']) }], [S.galleryRail], [S.manifesto], [S.processRow], [S.contact], [S.footer]] },
  { id: 'bento', name: 'Bento', nav: 'pill', engine: 'reveal + counters + glass',
    seq: () => [[S.heroSplit], [S.featuresBento], [S.quote], [S.faq], [S.statsBand], [S.ctaBanner], [S.footer]] },
  { id: 'split', name: 'Split screen', nav: 'bar', engine: 'sticky + clip',
    seq: () => [[S.heroType, { v: 'mix' }], [S.splitScroll], [S.galleryGrid], [S.statsBand], [S.contact], [S.footer]] },
  { id: 'cards', name: 'Stacked cards', nav: 'bar', engine: 'stack + marquee',
    seq: () => [[S.heroMarquee], [S.galleryStack], [S.statsBand], [S.faq], [S.ctaBanner], [S.footer]] },
  { id: 'timeline', name: 'Timeline', nav: 'bar', engine: 'alternating reveal',
    seq: () => [[S.heroType, { v: 'caps' }], [S.timeline], [S.statsBand], [S.manifesto], [S.contact], [S.footer]] },
  { id: 'immersive', name: 'Full-screen immersive', nav: 'pill', engine: 'shader + scroll', needs: 'shader',
    seq: (r) => [[S.heroShader, { pos: 'c' }], [S.manifesto], [S.featuresGrid, { n: 3 }], [S.pinStory], [S.ctaBanner], [S.footer]] },
  { id: 'editorial', name: 'Long editorial', nav: 'bar', engine: 'columns + drop cap',
    seq: () => [[S.heroEditorial], [S.chapters], [S.quote], [S.manifesto], [S.contact], [S.footer]] },
  { id: 'command', name: 'Command palette', nav: 'bar', engine: 'keyboard ⌘K',
    seq: () => [[S.heroCommand], [S.featuresGrid, { n: 6 }], [S.processRow], [S.faq], [S.ctaForm], [S.footer]] },
  { id: 'showreel', name: 'Showreel', nav: 'bar', engine: 'preview following the cursor',
    seq: () => [[S.heroMarquee], [S.showreel], [S.quote], [S.statsBand], [S.contact], [S.footer]] },
  { id: 'desktop', name: 'Retro desktop', nav: 'none', engine: 'draggable windows',
    seq: () => [[S.desktop]] },
  { id: 'catalog', name: 'Technical catalog', nav: 'bar', engine: 'scroll-spy + sortable table',
    seq: () => [[S.heroType, { v: 'caps' }], [S.specTable], [S.plates], [S.processRow], [S.contact], [S.footer]] },
];
export const STRUCTURE_BY_ID = Object.fromEntries(STRUCTURES.map((s) => [s.id, s]));
