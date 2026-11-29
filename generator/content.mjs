// Default content = SAMPLE TEXTS, flagged as such in the page (footer + "sample").
// Nothing is invented as fact: no price, address, real review or figure presented as true.
// A brief (brief.json) overrides any key.
const HEADLINES = ['A page with character.', 'Made to be noticed, built to last.', 'The detail makes the difference.', 'Your story, set in motion.', 'Easy to read, hard to forget.', 'A site that tells its story as you scroll.'];
const KICKERS = ['Demo site', 'Sample text', 'Generated preview'];
// brief.sector swaps the generic headline, words, strengths and steps for ones that fit a business type. Still sample texts: no fact, price or claim.
const S = (headlines, words, items, steps) => ({ headlines, words, items: items.map(([t, p], i) => ({ k: String(i + 1).padStart(2, '0'), t, p: `Sample text: ${p}` })), steps: steps.map(([t, p]) => ({ t, p })) });
export const SECTORS = {
  studio: S(['Work that speaks for itself.', 'Ideas, shaped with care.', 'Design with a point of view.'], ['Studio', 'Concept', 'Craft', 'Identity', 'Print', 'Motion'],
    [['Brand identity', 'name the services in one plain line.'], ['Websites', 'say what the client gets, not how it is built.'], ['Art direction', 'describe the kind of project you take on.'], ['Packaging', 'one concrete example, to be replaced.'], ['Motion', 'what moves, and why it helps.'], ['Workshops', 'who they are for, to be replaced.']],
    [['Brief', 'Listen to the need and the audience.'], ['Concept', 'Explore directions and pick one.'], ['Design', 'Build the pieces and test them together.'], ['Delivery', 'Hand over files and guidelines.']]),
  restaurant: S(['A table worth coming back to.', 'Cooked with care, served with ease.', 'Good food, no fuss.'], ['Kitchen', 'Season', 'Table', 'Fire', 'Bread', 'Wine'],
    [['The menu', 'describe how the menu is built, to be replaced.'], ['Ingredients', 'say where they come from only if it is true.'], ['The room', 'describe the place in one sentence.'], ['Drinks', 'what you pour, to be replaced.'], ['Groups', 'how groups can book, to be replaced.'], ['Takeaway', 'how ordering works, to be replaced.']],
    [['Choose', 'Pick the dishes or the set menu.'], ['Book', 'Reserve a table or order ahead.'], ['Come', 'Arrive and settle in.'], ['Return', 'Tell us what you liked.']]),
  shop: S(['Made well, made to last.', 'Small batches, careful details.', 'Things you will actually keep.'], ['Craft', 'Material', 'Detail', 'Batch', 'Gift', 'Care'],
    [['New arrivals', 'what is new this season, to be replaced.'], ['Materials', 'name the materials only if accurate.'], ['Made by hand', 'say who makes it, to be replaced.'], ['Gifting', 'how gifts are wrapped, to be replaced.'], ['Care guide', 'how to look after the product.'], ['Returns', 'your real returns policy goes here.']],
    [['Browse', 'Find what suits you.'], ['Order', 'Check out in a few steps.'], ['Receive', 'Get it delivered or collect it.'], ['Enjoy', 'Use it, and tell us how it went.']]),
  software: S(['Ship faster, break less.', 'The tool your team opens first.', 'Less setup, more work done.'], ['Product', 'Speed', 'Security', 'Teams', 'API', 'Uptime'],
    [['Fast to start', 'what a first session looks like.'], ['Built for teams', 'how people share work, to be replaced.'], ['Integrations', 'name real integrations only.'], ['Security', 'state your real practices only.'], ['Reporting', 'what can be measured, to be replaced.'], ['Support', 'how to reach you, to be replaced.']],
    [['Sign up', 'Create an account.'], ['Connect', 'Link your tools and data.'], ['Work', 'Use it with your team.'], ['Improve', 'Review results and adjust.']]),
  wellness: S(['Room to breathe.', 'Slow down, start again.', 'Care that takes its time.'], ['Calm', 'Body', 'Breath', 'Rest', 'Balance', 'Care'],
    [['First visit', 'what happens at a first session.'], ['Sessions', 'name the sessions you offer.'], ['Practitioners', 'real qualifications only.'], ['The space', 'describe the place in one sentence.'], ['Packages', 'real offers go here.'], ['Booking', 'how to book, to be replaced.']],
    [['Arrive', 'Settle in and share how you feel.'], ['Begin', 'Start with a simple session.'], ['Continue', 'Adjust the plan together.'], ['Maintain', 'Keep a routine that fits.']]),
};
export const DEFAULTS = (rng, sector) => {
  if (sector && !SECTORS[sector]) throw new Error(`unknown sector "${sector}"; valid: ${Object.keys(SECTORS).join(', ')}`);
  const s = SECTORS[sector] || {};
  return base(rng, s);
};
const base = (rng, s) => ({
  demo: true,
  name: 'Your brand',
  kicker: rng.pick(KICKERS),
  headline: rng.pick(s.headlines || HEADLINES),
  lead: 'This is sample text: replace it with your own message. The theme, structure, animated background and motion were composed for this page.',
  cta1: 'Discover', cta2: 'Contact us',
  words: s.words || ['Studio', 'Creation', 'Precision', 'Material', 'Motion', 'Light'],
  items: s.items || [
    { k: '01', t: 'First strength', p: 'A short sentence explaining what this concretely changes for the person reading.' },
    { k: '02', t: 'Second strength', p: 'Replace this text with a verifiable benefit, with no superlative or vague promise.' },
    { k: '03', t: 'Third strength', p: 'Each block answers a question the visitor asks before taking action.' },
    { k: '04', t: 'Fourth strength', p: 'Keep sentences short; the animation guides the eye, the text carries the meaning.' },
    { k: '05', t: 'Fifth strength', p: 'Sample text, to be replaced with your real content before publishing.' },
    { k: '06', t: 'Sixth strength', p: 'One last argument, presented with the same restraint as the others.' },
  ],
  steps: s.steps || [
    { t: 'Listen', p: 'Understand the need before drawing anything.' },
    { t: 'Compose', p: 'Choose a direction, a rhythm and a visual material.' },
    { t: 'Build', p: 'Assemble clean, light and accessible sections.' },
    { t: 'Measure', p: 'Check contrast, smoothness and reduced motion.' },
  ],
  stats: [{ v: 12, l: 'sample value' }, { v: 98, l: 'sample value' }, { v: 4.5, l: 'sample value' }, { v: 24, l: 'sample value' }],
  quote: { t: 'Sample text for a quote: replace it with a real, authorized testimonial.', a: '[Author to be defined]' },
  manifesto: 'A website is not just another storefront: it is a place where every word, every color and every movement has a reason to exist.',
  faq: [
    { q: 'Sample question number one?', a: 'Sample answer. Replace it with a precise, verifiable answer.' },
    { q: 'Sample question number two?', a: 'Sample answer. A short answer beats a long paragraph.' },
    { q: 'Sample question number three?', a: 'Sample answer, to be replaced with your real content.' },
    { q: 'Sample question number four?', a: 'Sample answer, to be replaced with your real content.' },
  ],
  specs: [['Reference', 'To be defined'], ['Dimensions', 'To be defined'], ['Material', 'To be defined'], ['Capacity', 'To be defined'], ['Tolerance', 'To be defined']],
  contact: { title: 'Let’s talk.', p: '[Contact details to be defined] No address or number was invented.', mail: 'contact@example.invalid' },
  footer: 'Page generated by web-studio · sample texts',
});
// A brief that supplies fewer entries than the template expects (items, steps…) is padded with the sample texts, never a crash.
const pad = (d, b) => { const r = { ...b }; for (const k of ['items', 'steps', 'stats', 'specs', 'faq', 'words']) if (Array.isArray(b[k])) r[k] = [...b[k], ...d[k].slice(b[k].length)]; else delete r[k]; return r; };
export const mergeBrief = (d, b0 = {}) => { const b = { ...b0, ...pad(d, b0) }; return { ...d, ...b, quote: { ...d.quote, ...(b.quote || {}) }, contact: { ...d.contact, ...(b.contact || {}) }, demo: b.name ? !!b.demo : true }; };
