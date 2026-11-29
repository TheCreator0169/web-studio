/* web-studio runtime — gl.js
 * UN contexte WebGL partagé (hors DOM) dessine toutes les régions shader ; chaque région est un <canvas> 2D
 * posé dans son propre élément (position:absolute; inset:0). Avantages : pas de limite de contextes,
 * aucun décalage au défilement (le canvas défile avec la page), contraste mesurable (getImageData).
 * Verre réel : les panneaux [data-glass] de la région sont passés au shader en uniforms ; la réfraction,
 * le givrage et la compression de luminance (contraste garanti) sont calculés dans le shader. */
import { subscribe, budget, prefs, observeVisible, onPrefsChange } from './scheduler.js';
import { COMMON, PRESETS } from './presets.js';

const HEAD = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uProg; uniform vec2 uMouse;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec4 uP;
uniform vec4 uPanels[6]; uniform vec4 uPanelP[6]; uniform vec4 uGlass; uniform float uN;
`;
const FOOT = `
float sdRR(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float linL(vec3 c){ return dot(pow(c,vec3(2.2)),vec3(.2126,.7152,.0722)); }
vec3 fitLum(vec3 c,float lo,float hi){
  float L=linL(c);
  if(L>hi){ c*=pow(hi/L,1./2.2); }
  else if(L<lo){ float a=pow(max(L,1e-4),1./2.2), b=pow(lo,1./2.2); c=mix(c,vec3(1.),clamp((b-a)/(1.-a),0.,1.)); }
  return c;
}
void main(){
  vec2 frag=gl_FragCoord.xy; vec2 uv=frag/uRes; vec3 col=scene(uv);
  for(int i=0;i<6;i++){
    if(float(i)>=uN) break;
    vec4 r=uPanels[i]; vec2 hs=r.zw*.5; vec2 q=frag-(r.xy+hs); float rad=min(uPanelP[i].x,min(hs.x,hs.y)); // rayon borné : une pilule (999px) reste un SDF valide
    float d=sdRR(q,hs,rad);
    if(uPanelP[i].w>.5){                               // zone de texte plate : luminance bornée, bords fondus, sans réfraction
      float m=smoothstep(uPanelP[i].w*.15,-uPanelP[i].w,d);
      vec3 sm=vec3(0.); float rr=uPanelP[i].w*.28;       // lissage 3x3 : supprime les détails haute fréquence sous le texte
      for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++) sm+=scene((frag+vec2(float(a),float(b))*rr)/uRes);
      col=mix(col,fitLum(sm/9.,uPanelP[i].y,uPanelP[i].y>.1?uPanelP[i].z:min(uPanelP[i].z,.07)),m); // texte clair : plafond bas ; texte sombre : plancher haut
      continue;
    }
    vec3 shade=col*(1.-exp(-max(d,0.)/(rad+10.))*.2);   // ombre portée douce
    if(d<1.){                                             // 1 px de marge : le bord est anti-crénelé (couverture ci-dessous)
      vec2 n=normalize(vec2(sdRR(q+vec2(2.,0.),hs,rad)-sdRR(q-vec2(2.,0.),hs,rad),sdRR(q+vec2(0.,2.),hs,rad)-sdRR(q-vec2(0.,2.),hs,rad))+1e-5);
      float edge=clamp(-d/max(uGlass.x*3.,1.),0.,1.);
      float bend=pow(1.-edge,2.)*uGlass.x;
      vec2 sp=(frag+n*bend)/uRes;
      float fr=uGlass.y/uRes.y;
      #ifdef FAST_GLASS
      vec3 g=scene(sp);
      #else
      vec3 g=scene(sp)*.4+scene(sp+vec2(fr,0.))*.15+scene(sp-vec2(fr,0.))*.15+scene(sp+vec2(0.,fr))*.15+scene(sp-vec2(0.,fr))*.15;
      #endif
      g=fitLum(g,uPanelP[i].y,uPanelP[i].z);
      float lit=dot(n,normalize(vec2(-.6,.8)))*.5+.5;
      g+=smoothstep(3.,0.,-d)*(.18+.5*lit);          // liseré spéculaire (3 px au bord, hors zone de texte)
      g+=smoothstep(16.,0.,-d)*.05*lit;              // lueur interne discrète
      col=mix(shade,g,clamp(.5-d,0.,1.));
    } else col=shade;
  }
  gl_FragColor=vec4(col,1.);
}`;

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const toRGB = (() => { let c, x; return (css) => { c = c || document.createElement('canvas'); c.width = c.height = 1; x = x || c.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; }; })();

let gl, glCanvas, ok = false, tried = false;
const programs = new Map();
const regions = new Set();
let unsub = null, seq = 0;

function init() {
  if (tried) return ok; tried = true;
  glCanvas = document.createElement('canvas'); glCanvas.width = glCanvas.height = 2;
  gl = glCanvas.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return (ok = false);
  glCanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ok = false; regions.forEach((r) => r.el.classList.add('ws-nogl')); });
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  return (ok = true);
}
function program(name) {
  if (programs.has(name)) return programs.get(name);
  const pr = PRESETS[name]; if (!pr) return null;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[ws] shader', name, gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, (pr.fastGlass ? '#define FAST_GLASS\n' : '') + HEAD + COMMON + pr.glsl + FOOT);
  if (!vs || !fs) { programs.set(name, null); return null; }
  const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('[ws] link', name); programs.set(name, null); return null; }
  const u = {}; ['uRes', 'uTime', 'uProg', 'uMouse', 'uC0', 'uC1', 'uC2', 'uC3', 'uP', 'uPanels', 'uPanelP', 'uGlass', 'uN'].forEach((k) => (u[k] = gl.getUniformLocation(p, k)));
  const o = { p, u, res: pr.res }; programs.set(name, o); return o;
}

/** Enregistre une région shader sur un élément. Options lues des attributs data-* et variables CSS --ws-*. */
export function shaderRegion(el, opts = {}) {
  if (el.__wsRegion) return el.__wsRegion;
  const name = opts.preset || el.dataset.shader || 'aurora';
  const canvas = document.createElement('canvas');
  canvas.className = 'ws-gl'; canvas.setAttribute('aria-hidden', 'true'); canvas.setAttribute('role', 'presentation');
  el.classList.add('ws-region'); el.prepend(canvas);
  const pinEl = el.closest('[data-scroll~="pin"],[data-scroll~="hscroll"]');
  const R = { el, canvas, ctx: canvas.getContext('2d'), name, visible: false, mouse: [.5, .5], target: [.5, .5], seed: Math.random() * 50, pinEl, t0: 0, w: 0, h: 0, dirty: true, glass: [] };
  el.__wsRegion = R;
  if (!init()) { el.classList.add('ws-nogl'); return R; }
  const prog = program(name); if (!prog) { el.classList.add('ws-nogl'); return R; }
  R.prog = prog; regions.add(R);
  // hors écran : après 4 s on libère le bitmap (1 px) ; il est redessiné au retour (dirty)
  R.unVis = observeVisible(el, (v) => { R.visible = v; clearTimeout(R.rel); if (v) { R.dirty = true; ensure(); } else R.rel = setTimeout(() => { if (!R.visible) { canvas.width = canvas.height = 1; R.w = R.h = 0; } }, 4000); });
  const ro = new ResizeObserver(() => { R.dirty = true; ensure(); }); ro.observe(el); R.ro = ro;
  el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); R.target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }, { passive: true });
  collectGlass(R);
  ensure();
  return R;
}
function collectGlass(R) {
  R.glass = [...R.el.querySelectorAll('[data-glass]')].slice(0, 6);
  R.glass.forEach((g) => g.classList.add('ws-glass-gl'));
}
const needLoop = () => [...regions].some((r) => r.visible) && !prefs.reducedMotion;
function ensure() {
  if (!ok) return;
  if (needLoop()) { if (!unsub) unsub = subscribe(frame, 1); }
  else { if (unsub) { unsub(); unsub = null; } requestAnimationFrame(() => regions.forEach((r) => r.visible && draw(r, 0, true))); }
}
onPrefsChange(() => { regions.forEach((r) => (r.dirty = true)); ensure(); });
function frame(now, dt) {
  for (const R of regions) { if (!R.visible) continue; R.mouse[0] += (R.target[0] - R.mouse[0]) * Math.min(1, dt * 0.006); R.mouse[1] += (R.target[1] - R.mouse[1]) * Math.min(1, dt * 0.006); draw(R, now, false); }
  if (!needLoop() && unsub) { unsub(); unsub = null; }
}
const cssVar = (el, n, d) => { const v = getComputedStyle(el).getPropertyValue(n).trim(); return v || d; };
function draw(R, now, still) {
  const { el, canvas, ctx, prog } = R; const rect = el.getBoundingClientRect();
  const vh = innerHeight; if (rect.bottom < -50 || rect.top > vh + 50 || rect.width < 2 || rect.height < 2) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.5), s = Math.max(.25, Math.min(1, prog.res * budget.scale)) * dpr;
  let w = Math.round(rect.width * s), h = Math.round(rect.height * s);
  const cap = 1.3e6; if (w * h > cap) { const k = Math.sqrt(cap / (w * h)); w = Math.round(w * k); h = Math.round(h * k); }
  const k = w / rect.width; // px de canvas par px CSS
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  if (glCanvas.width < w || glCanvas.height < h) { glCanvas.width = Math.max(glCanvas.width, w); glCanvas.height = Math.max(glCanvas.height, h); }
  gl.viewport(0, 0, w, h); gl.useProgram(prog.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = prog.u;
  const col = (n, d) => toRGB(cssVar(el, n, d));
  R.cols = R.cols || [col('--ws-c0', '#101820'), col('--ws-c1', '#2a4d69'), col('--ws-c2', '#4b86b4'), col('--ws-c3', '#adcbe3')].map((x) => x);
  if (R.dirty) { R.cols = [col('--ws-c0', '#101820'), col('--ws-c1', '#2a4d69'), col('--ws-c2', '#4b86b4'), col('--ws-c3', '#adcbe3')]; R.speed = parseFloat(cssVar(el, '--ws-speed', '1')); R.scale = parseFloat(cssVar(el, '--ws-scale', '0')); R.inten = parseFloat(cssVar(el, '--ws-intensity', '1')); R.glassStrength = parseFloat(cssVar(el, '--ws-glass-refract', '26')); R.glassFrost = parseFloat(cssVar(el, '--ws-glass-frost', '10')); R.dirty = false; }
  gl.uniform2f(u.uRes, w, h);
  gl.uniform1f(u.uTime, still ? R.seed : R.seed + now / 1000);
  const pin = R.pinEl ? parseFloat(R.pinEl.style.getPropertyValue('--p')) : NaN; // progression d'une scène épinglée / galerie parente
  gl.uniform1f(u.uProg, Number.isNaN(pin) ? Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height))) : pin);
  gl.uniform2f(u.uMouse, R.mouse[0], R.mouse[1]);
  gl.uniform3fv(u.uC0, R.cols[0]); gl.uniform3fv(u.uC1, R.cols[1]); gl.uniform3fv(u.uC2, R.cols[2]); gl.uniform3fv(u.uC3, R.cols[3]);
  gl.uniform4f(u.uP, R.speed, R.scale, R.inten, R.seed % 7);
  // verre : rects en px de canvas, origine bas-gauche
  const P = new Float32Array(24), Q = new Float32Array(24); let n = 0;
  const glassOK = !prefs.reducedTransparency;
  if (glassOK) for (const g of R.glass) {
    const b = g.getBoundingClientRect(); if (b.width < 4) continue;
    const light = (g.dataset.glassText || 'light') === 'light';
    P.set([(b.left - rect.left) * k, (rect.bottom - b.bottom) * k, b.width * k, b.height * k], n * 4);
    const flat = g.hasAttribute('data-glass-flat'); Q.set([parseFloat(getComputedStyle(g).borderTopLeftRadius) * k || 24 * k, light ? 0 : 0.24, light ? 0.09 : 1, flat ? (parseFloat(g.dataset.glassFlat) || 30) * k : 0], n * 4); n++;
  }
  gl.uniform4fv(u.uPanels, P); gl.uniform4fv(u.uPanelP, Q); gl.uniform1f(u.uN, n);
  gl.uniform4f(u.uGlass, R.glassStrength * k, R.glassFrost * k, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.drawImage(glCanvas, 0, glCanvas.height - h, w, h, 0, 0, w, h);
  R.w = w; R.h = h; R.glassCount = n; R.draws = (R.draws || 0) + 1;
}

/** Initialise toutes les régions [data-fx~="shader"] de la page. */
export function initShaders(scope = document) {
  scope.querySelectorAll('[data-fx~="shader"]').forEach((el) => shaderRegion(el));
}
export const glInfo = () => ({ ok, contexts: ok ? 1 : 0, regions: regions.size, programs: [...programs.keys()], size: glCanvas ? [glCanvas.width, glCanvas.height] : null });
export const regionList = () => [...regions];
