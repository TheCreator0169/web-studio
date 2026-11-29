// Contenu par défaut = TEXTES D'EXEMPLE, signalés comme tels dans la page (pied de page + « exemple »).
// Rien n'est inventé comme fait : pas de prix, d'adresse, d'avis réel ni de chiffre présenté comme vrai.
// Un brief (brief.json) remplace n'importe quelle clé.
const HEADLINES = ['Une page qui a du caractère.', 'Pensé pour être remarqué, conçu pour durer.', 'Le détail fait la différence.', 'Votre histoire, mise en mouvement.', 'Simple à lire, difficile à oublier.', 'Un site qui se raconte en défilant.'];
const KICKERS = ['Site de démonstration', 'Texte d’exemple', 'Aperçu généré'];
export const DEFAULTS = (rng) => ({
  demo: true,
  name: 'Votre marque',
  kicker: rng.pick(KICKERS),
  headline: rng.pick(HEADLINES),
  lead: 'Ceci est un texte d’exemple : remplacez-le par votre propre message. Le thème, la structure, le fond animé et les mouvements ont été composés pour cette page.',
  cta1: 'Découvrir', cta2: 'Nous contacter',
  words: ['Atelier', 'Création', 'Précision', 'Matière', 'Mouvement', 'Lumière'],
  items: [
    { k: '01', t: 'Premier atout', p: 'Une phrase courte qui explique ce que cela change concrètement pour la personne qui lit.' },
    { k: '02', t: 'Deuxième atout', p: 'Remplacez ce texte par un bénéfice vérifiable, sans superlatif ni promesse floue.' },
    { k: '03', t: 'Troisième atout', p: 'Chaque bloc répond à une question que se pose le visiteur avant de passer à l’action.' },
    { k: '04', t: 'Quatrième atout', p: 'Gardez des phrases courtes ; l’animation guide l’œil, le texte porte le sens.' },
    { k: '05', t: 'Cinquième atout', p: 'Texte d’exemple, à remplacer par votre contenu réel avant toute publication.' },
    { k: '06', t: 'Sixième atout', p: 'Un dernier argument, présenté avec la même sobriété que les précédents.' },
  ],
  steps: [
    { t: 'Écouter', p: 'Comprendre le besoin avant de dessiner quoi que ce soit.' },
    { t: 'Composer', p: 'Choisir une direction, un rythme et une matière visuelle.' },
    { t: 'Construire', p: 'Assembler des sections nettes, légères et accessibles.' },
    { t: 'Mesurer', p: 'Vérifier le contraste, la fluidité et le mouvement réduit.' },
  ],
  stats: [{ v: 12, l: 'valeur d’exemple' }, { v: 98, l: 'valeur d’exemple' }, { v: 4.5, l: 'valeur d’exemple' }, { v: 24, l: 'valeur d’exemple' }],
  quote: { t: 'Un texte d’exemple pour une citation : remplacez-le par un témoignage réel et autorisé.', a: '[Auteur à définir]' },
  manifesto: 'Un site n’est pas une vitrine de plus : c’est un lieu où chaque mot, chaque couleur et chaque mouvement a une raison d’être.',
  faq: [
    { q: 'Question d’exemple numéro un ?', a: 'Réponse d’exemple. Remplacez-la par une réponse précise et vérifiable.' },
    { q: 'Question d’exemple numéro deux ?', a: 'Réponse d’exemple. Une réponse courte vaut mieux qu’un long paragraphe.' },
    { q: 'Question d’exemple numéro trois ?', a: 'Réponse d’exemple, à remplacer par votre contenu réel.' },
    { q: 'Question d’exemple numéro quatre ?', a: 'Réponse d’exemple, à remplacer par votre contenu réel.' },
  ],
  specs: [['Référence', 'À définir'], ['Dimensions', 'À définir'], ['Matériau', 'À définir'], ['Capacité', 'À définir'], ['Tolérance', 'À définir']],
  contact: { title: 'Parlons-en.', p: '[Coordonnées à définir] Aucune adresse ni numéro n’a été inventé.', mail: 'contact@exemple.invalid' },
  footer: 'Page générée par web-studio · textes d’exemple',
});
// Un brief qui fournit moins d'éléments que le gabarit n'en attend (items, steps…) est complété par les textes d'exemple, jamais de plantage.
const pad = (d, b) => { const r = { ...b }; for (const k of ['items', 'steps', 'stats', 'specs', 'faq', 'words']) if (Array.isArray(b[k])) r[k] = [...b[k], ...d[k].slice(b[k].length)]; else delete r[k]; return r; };
export const mergeBrief = (d, b0 = {}) => { const b = { ...b0, ...pad(d, b0) }; return { ...d, ...b, quote: { ...d.quote, ...(b.quote || {}) }, contact: { ...d.contact, ...(b.contact || {}) }, demo: b.name ? !!b.demo : true }; };
