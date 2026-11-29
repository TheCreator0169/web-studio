// 12 original themes. Colors in OKLCH [L, C, h]. Contrasts are recomputed by validate.mjs (fails below 4.5:1).
// sh = the shader's 4 colors (c0..c3). shaders = allowed presets. glass = color of the text set on the glass.
const SERIF = '"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
const SANS = 'system-ui,"Segoe UI Variable Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const MONO = 'ui-monospace,"JetBrains Mono","SFMono-Regular",Menlo,Consolas,monospace';
const COND = '"Arial Narrow","Franklin Gothic Medium",Impact,Haettenschweiler,sans-serif';
const ROUND = 'ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN",Quicksand,"Segoe UI",system-ui,sans-serif';
// Bundled OFL fonts (fonts/), one per stack. Used when a brief sets `fonts: "bundled"`.
export const BUNDLED = new Map([[SERIF, ['SourceSerif4.woff2', 'Source Serif 4', '200 900']], [SANS, ['Inter.woff2', 'Inter', '100 900']], [MONO, ['JetBrainsMono.woff2', 'JetBrains Mono', '100 800']], [COND, ['BarlowCondensed-700.woff2', 'Barlow Condensed', '700']], [ROUND, ['Nunito.woff2', 'Nunito', '200 1000']]]);
export const THEMES = [
  { id: 'obsidian', name: 'Obsidian', mode: 'dark', use: 'luxury, hotel, watchmaking',
    bg: [.14, .005, 80], fg: [.97, .01, 85], muted: [.76, .012, 85], accent: [.78, .10, 82], onAccent: [.17, .02, 80],
    head: SERIF, body: SANS, mono: MONO, weight: 300, track: '-.02em', caps: false, r: 2, bw: 1, shadow: 'soft', density: 1.25, ease: 'cubic-bezier(.16,1,.3,1)', dur: '1.1s', stagger: '32ms',
    shaders: ['mesh', 'aurora', 'blobs3d'], sh: [[.14, .01, 80], [.22, .04, 80], [.46, .08, 82], [.78, .10, 82]], glass: 'light', refract: 30, frost: 10, grain: true },
  { id: 'paper', name: 'Paper', mode: 'light', use: 'media, newspaper, essay',
    bg: [.965, .015, 85], fg: [.20, .02, 60], muted: [.45, .02, 60], accent: [.45, .17, 28], onAccent: [.97, .01, 85],
    head: SERIF, body: SERIF, mono: MONO, weight: 600, track: '-.025em', caps: false, r: 0, bw: 1, shadow: 'none', density: .9, ease: 'cubic-bezier(.2,.7,.2,1)', dur: '.5s', stagger: '18ms',
    shaders: [], sh: [[.965, .015, 85], [.92, .03, 85], [.88, .05, 60], [.84, .06, 28]], glass: 'dark', refract: 0, frost: 0, grain: true },
  { id: 'frost', name: 'Frost', mode: 'light', use: 'light SaaS, luminous glass',
    bg: [.96, .012, 235], fg: [.22, .04, 255], muted: [.46, .04, 255], accent: [.50, .17, 255], onAccent: [.97, .015, 235],
    head: SANS, body: SANS, mono: MONO, weight: 650, track: '-.04em', caps: false, r: 16, bw: 1, shadow: 'soft', density: 1, ease: 'cubic-bezier(.2,.8,.2,1)', dur: '.8s', stagger: '24ms',
    shaders: ['mesh', 'aurora', 'liquid'], sh: [[.94, .03, 230], [.88, .07, 245], [.84, .10, 215], [.86, .09, 290]], glass: 'dark', refract: 26, frost: 12, grain: false },
  { id: 'console', name: 'Console', mode: 'dark', use: 'developer tools, API',
    bg: [.15, .015, 255], fg: [.95, .01, 255], muted: [.74, .02, 255], accent: [.86, .20, 145], onAccent: [.20, .05, 150],
    head: MONO, body: SANS, mono: MONO, weight: 600, track: '-.03em', caps: false, r: 6, bw: 1, shadow: 'none', density: .85, ease: 'cubic-bezier(.3,0,.2,1)', dur: '.35s', stagger: '12ms',
    shaders: ['voronoi', 'ripples', 'dither'], sh: [[.13, .02, 255], [.24, .05, 255], [.45, .09, 195], [.86, .20, 145]], glass: 'light', refract: 16, frost: 6, grain: false },
  { id: 'earth', name: 'Earth', mode: 'light', use: 'craft, shop',
    bg: [.94, .025, 70], fg: [.25, .03, 45], muted: [.46, .05, 50], accent: [.50, .13, 40], onAccent: [.97, .015, 75],
    head: SERIF, body: SANS, mono: MONO, weight: 650, track: '-.02em', caps: false, r: 22, bw: 1, shadow: 'soft', density: 1.1, ease: 'cubic-bezier(.34,1.3,.64,1)', dur: '.9s', stagger: '40ms',
    shaders: ['aurora', 'liquid', 'mesh'], sh: [[.92, .04, 75], [.86, .08, 60], [.80, .11, 45], [.88, .07, 90]], glass: 'dark', refract: 22, frost: 10, grain: true },
  { id: 'cobalt', name: 'Cobalt', mode: 'light', use: 'bold studio, brutalism',
    bg: [.97, .03, 100], fg: [.15, .02, 270], muted: [.38, .03, 270], accent: [.45, .25, 265], onAccent: [.97, .03, 100],
    head: COND, body: SANS, mono: MONO, weight: 800, track: '-.01em', caps: true, r: 0, bw: 3, shadow: 'hard', density: .95, ease: 'steps(4,end)', dur: '.4s', stagger: '50ms',
    shaders: ['dither'], sh: [[.97, .03, 100], [.45, .25, 265], [.15, .02, 270], [.80, .17, 100]], glass: 'dark', refract: 0, frost: 0, grain: false },
  { id: 'mint', name: 'Mint', mode: 'light', use: 'fintech, insurance',
    bg: [.975, .008, 165], fg: [.22, .04, 175], muted: [.45, .05, 175], accent: [.46, .10, 165], onAccent: [.975, .015, 165],
    head: SANS, body: SANS, mono: MONO, weight: 620, track: '-.03em', caps: false, r: 12, bw: 1, shadow: 'soft', density: 1, ease: 'cubic-bezier(.65,0,.35,1)', dur: '.7s', stagger: '28ms',
    shaders: ['mesh', 'aurora'], sh: [[.96, .02, 165], [.90, .05, 170], [.86, .07, 190], [.90, .06, 140]], glass: 'dark', refract: 20, frost: 12, grain: false },
  { id: 'dusk', name: 'Dusk', mode: 'dark', use: 'event, music, app',
    bg: [.16, .04, 300], fg: [.96, .015, 320], muted: [.78, .04, 310], accent: [.80, .13, 35], onAccent: [.20, .04, 300],
    head: SANS, body: SANS, mono: MONO, weight: 700, track: '-.045em', caps: false, r: 28, bw: 1, shadow: 'soft', density: 1.05, ease: 'cubic-bezier(.22,1,.36,1)', dur: '1s', stagger: '30ms',
    shaders: ['aurora', 'blobs3d', 'liquid'], sh: [[.14, .04, 300], [.30, .14, 295], [.55, .20, 320], [.80, .13, 35]], glass: 'light', refract: 34, frost: 8, grain: false },
  { id: 'phosphor', name: 'Phosphor', mode: 'dark', use: 'retro, personal, game',
    bg: [.12, .02, 150], fg: [.88, .12, 145], muted: [.70, .10, 145], accent: [.82, .17, 85], onAccent: [.16, .03, 85],
    head: MONO, body: MONO, mono: MONO, weight: 700, track: '0', caps: true, r: 0, bw: 2, shadow: 'none', density: .8, ease: 'steps(5,end)', dur: '.3s', stagger: '40ms',
    shaders: ['dither'], sh: [[.12, .02, 150], [.50, .14, 145], [.88, .12, 145], [.82, .17, 85]], glass: 'light', refract: 0, frost: 0, grain: false },
  { id: 'pastel', name: 'Pastel', mode: 'light', use: 'consumer, education',
    bg: [.97, .02, 310], fg: [.22, .06, 300], muted: [.45, .08, 300], accent: [.55, .20, 10], onAccent: [.98, .01, 310],
    head: ROUND, body: ROUND, mono: MONO, weight: 800, track: '-.03em', caps: false, r: 28, bw: 2, shadow: 'soft', density: 1.1, ease: 'cubic-bezier(.34,1.56,.64,1)', dur: '.7s', stagger: '45ms',
    shaders: ['liquid', 'blobs3d', 'mesh'], sh: [[.94, .04, 320], [.88, .08, 350], [.86, .10, 200], [.90, .09, 95]], glass: 'dark', refract: 28, frost: 8, grain: false },
  { id: 'sage', name: 'Sage', mode: 'light', use: 'wellness, spa, therapy',
    bg: [.955, .02, 130], fg: [.27, .04, 150], muted: [.47, .05, 140], accent: [.46, .08, 150], onAccent: [.97, .02, 130],
    head: SERIF, body: SANS, mono: MONO, weight: 500, track: '-.015em', caps: false, r: 32, bw: 1, shadow: 'soft', density: 1.35, ease: 'cubic-bezier(.45,0,.2,1)', dur: '1.3s', stagger: '60ms',
    shaders: ['aurora', 'mesh'], sh: [[.94, .03, 130], [.89, .05, 145], [.85, .06, 165], [.91, .05, 100]], glass: 'dark', refract: 18, frost: 16, grain: true },
  { id: 'blueprint', name: 'Blueprint', mode: 'dark', use: 'technical catalog, industry',
    bg: [.22, .07, 255], fg: [.95, .02, 230], muted: [.80, .05, 235], accent: [.85, .12, 205], onAccent: [.22, .07, 255],
    head: COND, body: SANS, mono: MONO, weight: 600, track: '.01em', caps: true, r: 0, bw: 1, shadow: 'none', density: .85, ease: 'linear', dur: '.5s', stagger: '20ms',
    shaders: ['voronoi', 'ripples'], sh: [[.20, .07, 255], [.30, .09, 250], [.50, .11, 230], [.85, .12, 205]], glass: 'light', refract: 14, frost: 6, grain: false },
];
export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));
