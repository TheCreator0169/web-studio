// Composable sections. Each function: (ctx, opts) => { html, id?, label?, js? }.
// ctx = { t (theme), r (hex colors), c (content), rng, a1 / a2 (button anchors), shaderFor(i) }.
const e = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const NBSP = ' ';

/** Visual background of an area: shader region if the theme has shaders, CSS pattern otherwise. */
export function vis(ctx, i = 0, extra = '') {
  const { t, r } = ctx;
  if (!t.shaders.length) return { cls: `pat pat-${i % 4}`, at: '', p: null };
  const p = ctx.shaderFor(i), s = r.sh;
  const swap = [`--ws-c1:${s[1]};--ws-c2:${s[2]}`, `--ws-c1:${s[2]};--ws-c2:${s[1]}`, `--ws-c1:${s[1]};--ws-c2:${s[3]};--ws-c3:${s[2]}`][i % 3];
  return { cls: 'ws-region', p, at: `data-fx="shader" data-shader="${p}" style="--ws-speed:${(.7 + (i % 3) * .3).toFixed(2)};--ws-scale:${(.2 + (i % 4) * .12).toFixed(2)};${swap};${extra}"` };
}
/** Panel: refractive glass over a rich shader, solid surface otherwise (never glass over the dither). */
export function panel(ctx, v, extraCls = '', extraAt = '') {
  const { t } = ctx, glass = t.refract > 0 && v && v.p && v.p !== 'dither';
  return glass ? { open: `<div class="panel ws-glass ${extraCls}" data-glass data-glass-text="${t.glass}" ${extraAt}>`, glass: true } : { open: `<div class="panel ${extraCls}" ${extraAt}>`, glass: false };
}
const btns = (ctx) => `<a class="btn primary" data-fx="magnetic" href="${ctx.a1}">${e(ctx.c.cta1)}</a><a class="btn" data-fx="magnetic" href="${ctx.a2}">${e(ctx.c.cta2)}</a>`;
const head = (kicker, title, d = '') => `<p class="kicker" data-scroll="reveal">${e(kicker)}</p><h2 class="h2" data-scroll="reveal" style="--d:.1s${d}">${title}</h2>`;
/** Photo supplied by the brief (index i); empty if absent → the generative visual takes over. */
const photo = (ctx, i) => { const im = (ctx.c.images || [])[i]; return im ? `<img src="${e(im.src)}" alt="${e(im.alt || '')}" loading="lazy" decoding="async">` : ''; };
const splitAttr =(ctx) => (ctx.t.id === 'paper' || ctx.t.id === 'phosphor' ? '' : `data-split="${ctx.split}"`);

// ---------------------------------------------------------------- HEROES
export function heroType(ctx, o = {}) {
  const { c } = ctx, v = o.v || 'tight';
  return { id: 'top', html: `<section class="s hero hero-type v-${v}" id="top"><div class="wrap">
  <p class="kicker" data-scroll="reveal">${e(c.kicker)} · ${e(c.name)}</p>
  <h1 class="display" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1>
  <div class="hero-row"><p class="lead" data-scroll="reveal" style="--d:.3s">${e(c.lead)}</p><div class="cta" data-scroll="reveal" style="--d:.45s">${btns(ctx)}</div></div>
  <p class="kicker scrollhint" aria-hidden="true">Scroll ↓</p></div></section>` };
}
export function mockUI(ctx) {
  const bars = Array.from({ length: 9 }, () => 28 + Math.round(ctx.rng() * 62)), pts = bars.map((b, i) => `${i * 30},${110 - b}`).join(' ');
  return `<div class="mock" aria-hidden="true"><div class="mk-bar"><i></i><i></i><i></i><span></span></div><div class="mk-body"><div class="mk-side"><b></b><b></b><b></b><b></b></div>
  <div class="mk-main"><div class="mk-stats"><span><u></u></span><span><u></u></span><span><u></u></span></div>
  <svg viewBox="0 0 240 120" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>${bars.map((b, i) => `<rect x="${i * 30 - 6}" y="${118 - b / 2}" width="12" height="${b / 2}" fill="var(--muted)" opacity=".35"/>`).join('')}</svg>
  <div class="mk-rows"><b></b><b></b><b></b></div></div></div></div>`;
}
export function heroSplit(ctx, o = {}) {
  const { c } = ctx, v = vis(ctx, 0, '--ws-glass-refract:' + ctx.t.refract + ';--ws-glass-frost:' + ctx.t.frost);
  const g = ctx.t.refract > 0 && v.p && v.p !== 'dither';
  return { id: 'top', html: `<section class="s hero hero-split v-${o.v || 'r'}" id="top"><div class="wrap hs-grid">
  <div class="copy"><p class="kicker" data-scroll="reveal">${e(c.kicker)} · ${e(c.name)}</p><h1 class="display" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1><p class="lead" data-scroll="reveal" style="--d:.3s">${e(c.lead)}</p><div class="cta" data-scroll="reveal" style="--d:.45s">${btns(ctx)}</div></div>
  <div class="media ${v.cls}" ${v.at} data-fx="${v.p ? 'shader ' : ''}tilt" data-tilt="5"><div class="device ${g ? 'ws-glass' : ''}" ${g ? `data-glass data-glass-flat="0" data-glass-text="${ctx.t.glass}"` : ''}>${mockUI(ctx)}</div></div></div></section>` };
}
export function heroShader(ctx, o = {}) {
  const { c, t } = ctx, v = vis(ctx, 0, `--ws-glass-refract:${t.refract};--ws-glass-frost:${t.frost}`), p = panel(ctx, v);
  return { id: 'top', html: `<section class="s hero hero-shader pos-${o.pos || 'bl'} ${v.cls}" ${v.at} id="top"><div class="wrap">
  ${p.open}<p class="kicker" data-scroll="reveal">${e(c.kicker)} · ${e(c.name)}</p><h1 class="display md" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1><p class="lead" data-scroll="reveal" style="--d:.3s">${e(c.lead)}</p><div class="cta" data-scroll="reveal" style="--d:.45s">${btns(ctx)}</div></div>
  <p class="kicker scrollhint" aria-hidden="true">Scroll ↓</p></div></section>` };
}
export function heroMarquee(ctx) {
  const { c } = ctx, w = c.words.map((x) => `<span>${e(x)}</span>`).join('');
  return { id: 'top', html: `<section class="s hero hero-marquee" id="top"><div class="wrap"><p class="kicker" data-scroll="reveal">${e(c.kicker)} · ${e(c.name)}</p><h1 class="display md" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1>
  <div class="cta" data-scroll="reveal" style="--d:.3s">${btns(ctx)}</div></div>
  <div class="mqs" aria-hidden="true"><div class="mq ws-mq" data-scroll="marquee" data-speed="42"><div class="ws-mq-track">${w}</div></div><div class="mq out ws-mq" data-scroll="marquee" data-speed="34" data-dir="right"><div class="ws-mq-track">${w}</div></div></div></section>` };
}
export function heroCommand(ctx) {
  const { c } = ctx, list = ctx.nav.map((n) => `<li><a href="#${n.id}"><span class="k">↵</span>${e(n.label)}</a></li>`).join('');
  return { id: 'top', js: `(()=>{const q=document.getElementById('cmd-q');if(!q)return;const li=[...document.querySelectorAll('#cmd-list li')];q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();li.forEach(l=>l.hidden=v&&!l.textContent.toLowerCase().includes(v))});q.addEventListener('keydown',ev=>{if(ev.key==='Enter'){const a=li.find(l=>!l.hidden);if(a)a.querySelector('a').click()}});addEventListener('keydown',ev=>{if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();q.focus()}})})();`,
    html: `<section class="s hero hero-command" id="top"><div class="wrap"><p class="kicker" data-scroll="reveal">${e(c.kicker)} · ${e(c.name)}</p><h1 class="display md" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1><p class="lead" data-scroll="reveal">${e(c.lead)}</p>
  <div class="cmd panel" data-scroll="reveal" style="--d:.3s"><label class="cmd-in" for="cmd-q"><span aria-hidden="true">⌘K</span><input id="cmd-q" type="search" placeholder="Jump to a section…" autocomplete="off"></label><ul id="cmd-list">${list}</ul></div></div></section>` };
}
export function heroEditorial(ctx) {
  const { c } = ctx;
  return { id: 'top', html: `<section class="s hero hero-editorial" id="top"><div class="wrap"><div class="ed-top"><span class="kicker">${e(c.name)}</span><span class="kicker">${e(c.kicker)}</span></div>
  <h1 class="display giant" id="main" ${splitAttr(ctx)}>${e(c.headline)}</h1><div class="ed-rule" aria-hidden="true"></div><p class="lead dropcap" data-scroll="reveal">${e(c.lead)}</p></div></section>` };
}

// ---------------------------------------------------------------- STORY / SCROLL
export function pinStory(ctx) {
  const { c, t } = ctx, v = vis(ctx, 1, `--ws-glass-refract:${t.refract};--ws-glass-frost:${t.frost}`), p = panel(ctx, v), n = c.steps.length;
  return { id: 'story', label: 'Story', html: `<section class="s story ws-pin" data-scroll="pin" id="story" aria-labelledby="story-t"><div class="ws-pin-stage ${v.cls}" ${v.at}>
  ${p.open}<h2 class="sr" id="story-t">The story in ${n} steps</h2><div class="stepbox">${c.steps.map((s, i) => `<div class="ws-step"><span class="num">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span><h3 class="h2">${e(s.t)}</h3><p class="lead">${e(s.p)}</p></div>`).join('')}</div></div>
  <div class="ws-pin-bar" aria-hidden="true"></div></div></section>` };
}
export function manifesto(ctx) {
  return { id: 'manifesto', label: 'Manifesto', html: `<section class="s manifesto" id="manifesto"><div class="wrap"><p class="kicker" data-scroll="reveal">${e(ctx.c.kicker)}</p><p class="fill" data-scroll="fill">${e(ctx.c.manifesto)}</p></div></section>` };
}
export function statsBand(ctx, o = {}) {
  const { c } = ctx;
  return { id: 'stats', label: 'Numbers', html: `<section class="s stats" id="stats"><div class="wrap">${head(c.demo ? 'Sample values' : 'Numbers', 'A few numbers.')}
  <dl class="stat-grid">${c.stats.map((s, i) => `<div data-scroll="reveal" style="--d:${(i * .08).toFixed(2)}s"><dt>${e(s.l)}</dt><dd class="big" data-count="${e(s.v)}">${e(String(s.v))}</dd></div>`).join('')}</dl></div></section>` };
}
export function quote(ctx) {
  const q = ctx.c.quote;
  return { id: 'quote', label: 'Quote', html: `<section class="s quote" id="quote"><div class="wrap"><figure data-scroll="reveal" data-reveal="blur"><blockquote class="qt">${e(q.t)}</blockquote><figcaption class="kicker">${e(q.a)}</figcaption></figure></div></section>` };
}
export function featuresGrid(ctx, o = {}) {
  const { c } = ctx, n = o.n || 6;
  return { id: 'features', label: 'Features', html: `<section class="s features" id="features"><div class="wrap">${head('Features', 'What really matters.')}
  <ul class="fg">${c.items.slice(0, n).map((it, i) => `<li data-scroll="reveal" data-reveal="${i % 2 ? 'blur' : 'up'}" style="--d:${(i % 3 * .08).toFixed(2)}s"><span class="num">${e(it.k)}</span><h3>${e(it.t)}</h3><p>${e(it.p)}</p></li>`).join('')}</ul></div></section>` };
}
export function featuresBento(ctx) {
  const { c, t } = ctx, v = vis(ctx, 2), v2 = vis(ctx, 3);
  const T = (cls, inner, at = '') => `<div class="tile ${cls}" data-fx="spot" data-scroll="reveal" ${at}>${inner}</div>`;
  const flat = (txt) => `<div ${t.refract > 0 && v.p && v.p !== 'dither' ? `data-glass data-glass-flat="26" data-glass-text="${t.glass}"` : ''} class="tz">${txt}</div>`;
  return { id: 'features', label: 'Features', html: `<section class="s bento-s" id="features"><div class="wrap">${head('Features', 'Everything in one place.')}
  <div class="bento">${T('wide', `<p class="kicker">${e(c.items[0].t)}</p><div><span class="big" data-count="${e(c.stats[0].v)}">${e(c.stats[0].v)}</span><p>${e(c.items[0].p)}</p></div>`)}
  ${T(`${v.cls} ws-t`, flat(`<p class="kicker">${e(c.items[1].t)}</p><span class="big">${e(c.stats[1].v)}</span>`), v.at)}
  ${T('tall', `<p class="kicker">${e(c.items[2].t)}</p><div><span class="big" data-count="${e(c.stats[2].v)}">${e(String(c.stats[2].v))}</span><p>${e(c.items[2].p)}</p></div>`)}
  ${T('', `<p class="kicker">${e(c.items[3].t)}</p><p>${e(c.items[3].p)}</p>`)}
  ${T(`wide ${v2.cls} ws-t`, flat(`<p class="kicker">${e(c.items[4].t)}</p><p class="mid">${e(c.items[4].p)}</p>`), v2.at)}</div></div></section>` };
}
export function splitScroll(ctx) {
  const { c, t } = ctx;
  const cards = c.items.slice(0, 3).map((it, i) => { const v = vis(ctx, i + 1); return `<article class="vcard ${v.cls}" ${v.at} data-scroll="reveal" data-reveal="clip"><div class="cap ${t.refract > 0 && v.p && v.p !== 'dither' ? '' : 'solid'}" ${t.refract > 0 && v.p && v.p !== 'dither' ? `data-glass data-glass-flat="30" data-glass-text="${t.glass}"` : ''}><span class="num">${e(it.k)}</span><h3>${e(it.t)}</h3><p>${e(it.p)}</p></div></article>`; }).join('');
  return { id: 'detail', label: 'Detail', html: `<section class="s split" id="detail"><div class="wrap sp-grid"><div class="sp-left"><div class="sticky">${head('Detail', 'Designed down to the last detail.')}<p class="lead" data-scroll="reveal" style="--d:.2s">${e(c.lead)}</p></div></div><div class="sp-right">${cards}</div></div></section>` };
}
export function galleryRail(ctx) {
  const { c, t } = ctx, n = 6;
  const cards = c.items.slice(0, n).map((it, i) => { const ph = photo(ctx, i), v = ph ? { cls: 'photo', at: '', p: null } : vis(ctx, i); const g = t.refract > 0 && v.p && v.p !== 'dither'; return `<article class="card ${v.cls}" ${v.at} data-fx="${v.p ? 'shader ' : ''}tilt spot">${ph}<span class="tag">${e(it.k)}</span><div class="cap ${g ? '' : 'solid'}" ${g ? `data-glass data-glass-flat="34" data-glass-text="${t.glass}"` : ''}><h3>${e(it.t)}</h3><p>${e(it.p.split('.')[0])}.</p></div></article>`; }).join('');
  return { id: 'gallery', label: 'Gallery', html: `<section class="s gallery" id="gallery" style="padding-bottom:0"><div class="wrap gal-head">${head('Gallery', 'Scroll, and everything moves.')}</div>
  <div class="ws-hs" data-scroll="hscroll" aria-label="Gallery"><div class="ws-hs-stage"><div class="ws-hs-track">${cards}</div></div></div></section>` };
}
export function galleryStack(ctx) {
  const { c } = ctx, n = 4;
  return { id: 'method', label: 'Method', html: `<section class="s stack-s" id="method"><div class="wrap">${head('Method', 'Step by step.')}<div class="stack" data-scroll="stack">${c.steps.slice(0, n).map((s, i) => `<article class="sc sc-${i}"><span class="kicker">${String(i + 1).padStart(2, '0')}</span><div><h3>${e(s.t)}</h3><p>${e(s.p)}</p></div></article>`).join('')}</div></div></section>` };
}
export function galleryGrid(ctx) {
  const { c } = ctx, ar = ['4/5', '1/1', '3/2', '1/1', '4/5', '3/2'], sp = ['', 'wd', '', '', 'wd', ''];
  const tiles = c.items.map((it, i) => { const ph = photo(ctx, i), v = ph ? { cls: 'photo', at: '' } : i === 0 || i === 3 ? vis(ctx, i) : { cls: `pat pat-${i % 4}`, at: '' }; return `<figure class="gt ${sp[i]} ${v.cls}" ${v.at} style="aspect-ratio:${ar[i]}" data-scroll="reveal" data-reveal="${['up', 'scale', 'clip'][i % 3]}">${ph}<figcaption><span class="num">${e(it.k)}</span> ${e(it.t)}</figcaption></figure>`; }).join('');
  return { id: 'gallery', label: 'Gallery', html: `<section class="s ggrid" id="gallery"><div class="wrap">${head('Gallery', 'A grid that breathes.')}<div class="gg">${tiles}</div></div></section>` };
}
export function timeline(ctx) {
  const { c } = ctx, ev = [...c.steps, ...c.items.slice(0, 2).map((x) => ({ t: x.t, p: x.p }))];
  return { id: 'history', label: 'History', html: `<section class="s timeline" id="history"><div class="wrap">${head('Timeline', 'From idea to page.')}<ol class="tl">${ev.map((s, i) => `<li data-scroll="reveal" data-reveal="${i % 2 ? 'right' : 'left'}"><time>${String(i + 1).padStart(2, '0')}</time><h3>${e(s.t)}</h3><p>${e(s.p)}</p></li>`).join('')}</ol></div></section>` };
}
export function processRow(ctx) {
  const { c } = ctx;
  return { id: 'method', label: 'Method', html: `<section class="s process" id="method"><div class="wrap">${head('Method', 'Four moves.')}<ol class="pr">${c.steps.map((s, i) => `<li data-scroll="reveal" style="--d:${(i * .1).toFixed(2)}s"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${e(s.t)}</h3><p>${e(s.p)}</p></li>`).join('')}</ol></div></section>` };
}
export function faq(ctx) {
  return { id: 'faq', label: 'Questions', html: `<section class="s faq" id="faq"><div class="wrap fq-grid"><div>${head('Questions', 'Straight answers.')}</div><div class="fq">${ctx.c.faq.map((f, i) => `<details name="faq" data-scroll="reveal" style="--d:${(i * .06).toFixed(2)}s"><summary>${e(f.q)}</summary><p>${e(f.a)}</p></details>`).join('')}</div></div></section>` };
}

// ---------------------------------------------------------------- CALLS TO ACTION AND END
export function ctaBanner(ctx) {
  const { c, t } = ctx, v = vis(ctx, 4, `--ws-glass-refract:${t.refract};--ws-glass-frost:${t.frost}`), p = panel(ctx, v);
  return { id: 'contact', label: 'Contact', html: `<section class="s cta-s ${v.cls}" ${v.at} id="contact"><div class="wrap">${p.open}<p class="kicker">${e(c.kicker)}</p><h2 class="h2">${e(c.contact.title)}</h2><p class="lead">${e(c.contact.p)}</p><div class="cta"><a class="btn primary" data-fx="magnetic" href="mailto:${e(c.contact.mail)}">${e(c.cta2)}</a></div></div></div></section>` };
}
export function ctaForm(ctx) {
  const { c } = ctx;
  return { id: 'contact', label: 'Contact', js: `(()=>{const f=document.getElementById('cf');if(!f)return;f.addEventListener('submit',ev=>{ev.preventDefault();document.getElementById('cf-m').textContent='Demo: nothing was sent.'})})();`,
    html: `<section class="s cta-form" id="contact"><div class="wrap"><div class="panel">${head(c.kicker, e(c.contact.title))}<p class="lead">${e(c.contact.p)}</p><form id="cf" class="form" novalidate><label for="cf-e">Your email</label><div class="row"><input id="cf-e" type="email" required autocomplete="email" placeholder="name@example.com"><button class="btn primary" type="submit">${e(c.cta2)}</button></div><p id="cf-m" class="kicker" role="status" aria-live="polite"></p></form></div></div></section>` };
}
export function contact(ctx) {
  const { c } = ctx;
  return { id: 'contact', label: 'Contact', html: `<section class="s contact" id="contact"><div class="wrap ct-grid"><div>${head(c.kicker, e(c.contact.title))}</div><div data-scroll="reveal" style="--d:.2s"><p class="lead">${e(c.contact.p)}</p><p><a class="btn primary" data-fx="magnetic" href="mailto:${e(c.contact.mail)}">${e(c.cta2)}</a></p></div></div></section>` };
}
export function footer(ctx) {
  return { id: 'footer', html: `<footer class="foot"><div class="wrap"><span class="foot-name">${e(ctx.c.name)}</span><span>${e(ctx.c.footer)}</span><a href="#top">Back to top ↑</a></div></footer>` };
}

// ---------------------------------------------------------------- SECTIONS FOR SPECIAL STRUCTURES
export function chapters(ctx) {
  const { c } = ctx, ch = c.steps.slice(0, 3);
  return { id: 'chapters', label: 'Chapters', html: `<section class="s chapters" id="chapters"><div class="wrap">${ch.map((s, i) => `<article class="chap" data-scroll="reveal"><header><span class="kicker">Chapter ${i + 1}</span><h2 class="h2">${e(s.t)}</h2></header><div class="body"><p>${e(s.p)} ${e(c.items[i].p)}</p><p>${e(c.items[i + 3].p)}</p><aside class="note"><span class="kicker">Note</span> ${e(c.items[i].t)} — ${e(c.items[i + 3].t.toLowerCase())}.</aside></div></article>`).join('')}</div></section>` };
}
export function showreel(ctx) {
  const { c } = ctx, v = vis(ctx, 2);
  return { id: 'projects', label: 'Projects', js: `(()=>{const s=document.getElementById('projects');if(!s)return;const p=s.querySelector('.sr-prev');if(!p||matchMedia('(pointer:coarse)').matches)return;let x=0,y=0,tx=0,ty=0,on=0;s.addEventListener('pointermove',ev=>{const b=s.getBoundingClientRect();tx=ev.clientX-b.left;ty=ev.clientY-b.top;on=1;p.classList.add('on')});s.addEventListener('pointerleave',()=>{p.classList.remove('on')});const tick=()=>{x+=(tx-x)*.14;y+=(ty-y)*.14;p.style.transform='translate3d('+(x-140)+'px,'+(y-90)+'px,0)';requestAnimationFrame(tick)};if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tick()})();`,
    html: `<section class="s showreel" id="projects"><div class="wrap">${head('Projects', 'Hover the list.')}<ul class="sr-list">${c.items.map((it) => `<li data-scroll="reveal"><a href="${ctx.a2}"><span class="num">${e(it.k)}</span><span class="sr-t">${e(it.t)}</span><span class="sr-a" aria-hidden="true">→</span></a></li>`).join('')}</ul></div><div class="sr-prev ${v.cls}" ${v.at} aria-hidden="true"></div></section>` };
}
export function desktop(ctx) {
  const { c } = ctx, W = [['welcome', c.name, `<h1 class="win-h" id="main">${e(c.headline)}</h1><p>${e(c.lead)}</p><p><a class="btn primary" href="#win-list">${e(c.cta1)}</a></p>`], ['list', 'Features', `<ul>${c.items.slice(0, 4).map((i) => `<li><b>${e(i.t)}</b> — ${e(i.p)}</li>`).join('')}</ul>`], ['contact', 'Contact', `<p>${e(c.contact.p)}</p><p><a class="btn" href="mailto:${e(c.contact.mail)}">${e(c.cta2)}</a></p>`]];
  return { id: 'top', js: `(()=>{const ws=[...document.querySelectorAll('.win')];let z=10;ws.forEach(w=>{const bar=w.querySelector('.win-bar');w.addEventListener('pointerdown',()=>{w.style.zIndex=++z});bar.addEventListener('pointerdown',ev=>{if(ev.target.closest('button'))return;const b=w.getBoundingClientRect(),dx=ev.clientX-b.left,dy=ev.clientY-b.top;bar.setPointerCapture(ev.pointerId);const mv=e=>{w.style.left=Math.max(0,Math.min(innerWidth-80,e.clientX-dx))+'px';w.style.top=Math.max(0,Math.min(innerHeight-80,e.clientY-dy))+'px'};bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',()=>bar.removeEventListener('pointermove',mv),{once:true})});w.querySelector('.win-x').addEventListener('click',()=>{w.hidden=true;const t=document.querySelector('[data-win="'+w.id+'"]');if(t)t.classList.add('off')});w.addEventListener('keydown',ev=>{const st=ev.shiftKey?40:12,m={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[ev.key];if(m&&ev.target===bar){ev.preventDefault();const b=w.getBoundingClientRect();w.style.left=(b.left+m[0])+'px';w.style.top=(b.top+m[1])+'px'}})});document.querySelectorAll('[data-win]').forEach(t=>t.addEventListener('click',()=>{const w=document.getElementById(t.dataset.win);w.hidden=false;t.classList.remove('off');w.style.zIndex=++z}))})();`,
    html: `<main class="s desk" id="top" data-desktop>${W.map(([id, title, body], i) => `<section class="win" id="win-${id}" aria-label="${e(title)}" style="left:${[5, 40, 62][i]}%;top:${[8, 24, 46][i]}%;z-index:${i + 1}"><div class="win-bar" tabindex="0" aria-label="Move the window “${e(title)}” (arrow keys)"><span>${e(title)}</span><button class="win-x" type="button" aria-label="Close ${e(title)}">×</button></div><div class="win-body">${body}</div></section>`).join('')}
  <nav class="taskbar" aria-label="Windows"><span class="start">${e(c.name)}</span>${W.map(([id, title]) => `<button type="button" data-win="win-${id}">${e(title)}</button>`).join('')}</nav></main>` };
}
export function specTable(ctx) {
  const { c } = ctx, rows = c.items.map((it, i) => [it.k, it.t, c.specs[i % c.specs.length][1], c.stats[i % 4].v]);
  return { id: 'specs', label: 'Specs', js: `(()=>{const t=document.getElementById('spec');if(!t)return;t.querySelectorAll('th button').forEach((b,ci)=>b.addEventListener('click',()=>{const tb=t.tBodies[0],rs=[...tb.rows],d=b.dataset.d==='1'?-1:1;b.dataset.d=d===1?'1':'0';rs.sort((a,z)=>a.cells[ci].textContent.localeCompare(z.cells[ci].textContent,'en',{numeric:true})*d);rs.forEach(r=>tb.append(r));t.querySelectorAll('th').forEach(h=>h.removeAttribute('aria-sort'));b.parentElement.setAttribute('aria-sort',d===1?'ascending':'descending')}))})();`,
    html: `<section class="s spec" id="specs"><div class="wrap">${head('Spec sheet', 'Reference data.')}<div class="tbl" data-scroll="reveal"><table id="spec"><caption class="sr">Sortable table: click a header</caption><thead><tr>${['No.', 'Name', 'Value', 'Measure'].map((h) => `<th scope="col"><button type="button">${h}</button></th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><td>${e(r[0])}</td><td>${e(r[1])}</td><td>${e(r[2])}</td><td class="tn">${e(r[3])}</td></tr>`).join('')}</tbody></table></div></div></section>` };
}
// Four technical drawings for the plates (each figure is different). Content stays above y=196 so nothing touches the caption.
const DIM_H = (x1, x2, y) => `<path d="M${x1} ${y - 6}V${y + 6}M${x2} ${y - 6}V${y + 6}M${x1} ${y}H${x2}"/><path fill="currentColor" stroke="none" d="M${x1} ${y}l7-3v6zM${x2} ${y}l-7-3v6z"/>`;
const CL = 'stroke-dasharray="7 3 1 3" opacity=".6"';
const PLATE = [1, 2, 3, 4].map((n) => {
  const g = {
    1: `<rect x="70" y="26" width="260" height="128"/><rect x="82" y="38" width="236" height="104" opacity=".5"/><circle cx="200" cy="90" r="32"/><circle cx="200" cy="90" r="14"/><path d="M146 90H254M200 36V144" ${CL}/>${DIM_H(70, 330, 182)}`,
    2: `<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke-width=".8" opacity=".6"/></pattern></defs><path d="M80 150V84h70V44h100v40h70v66z" fill="url(#hatch)"/><path d="M356 44H370M356 150H370M363 44V150"/><path fill="currentColor" stroke="none" d="M363 44l-3 7h6zM363 150l-3-7h6z"/>${DIM_H(80, 150, 178)}`,
    3: `<circle cx="200" cy="92" r="64"/><circle cx="200" cy="92" r="44"/><circle cx="200" cy="92" r="16"/><path d="M118 92H282M200 10V174" ${CL}/><path d="M245 47L292 22H336"/>${DIM_H(136, 264, 188)}`,
    4: `<rect x="110" y="26" width="180" height="30"/><rect x="110" y="80" width="180" height="30"/><rect x="110" y="134" width="180" height="30"/><path d="M140 16V174M260 16V174" stroke-dasharray="4 4" opacity=".5"/><circle cx="140" cy="41" r="4"/><circle cx="260" cy="41" r="4"/><circle cx="140" cy="95" r="4"/><circle cx="260" cy="95" r="4"/><circle cx="140" cy="149" r="4"/><circle cx="260" cy="149" r="4"/>${DIM_H(110, 290, 190)}`,
  }[n];
  return `<svg viewBox="0 0 400 220" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2">${g}</g></svg>`;
});
export function plates(ctx) {
  const { c } = ctx, ps = c.items.slice(0, 4);
  return { id: 'plates', label: 'Plates', js: `(()=>{const l=[...document.querySelectorAll('.pl-idx a')],s=l.map(a=>document.querySelector(a.getAttribute('href')));if(!s.length||!('IntersectionObserver'in window))return;const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){l.forEach(a=>a.removeAttribute('aria-current'));l[s.indexOf(en.target)].setAttribute('aria-current','true')}}),{rootMargin:'-40% 0px -55% 0px'});s.forEach(x=>io.observe(x))})();`,
    html: `<section class="s plates" id="plates"><div class="wrap pl-grid"><nav class="pl-idx" aria-label="Plates">${ps.map((p, i) => `<a href="#fig-${i + 1}">Fig. ${String(i + 1).padStart(2, '0')}</a>`).join('')}</nav><div>${head('Plates', 'Numbered plates.')}${ps.map((p, i) => { const v = i === 1 ? vis(ctx, 2) : { cls: `pat pat-${i % 4}`, at: '' }; return `<figure class="pl ${v.cls}" ${v.at} id="fig-${i + 1}">${PLATE[i % 4]}<figcaption><span class="num">Fig. ${String(i + 1).padStart(2, '0')}</span> ${e(p.t)} — ${e(p.p)}</figcaption></figure>`; }).join('')}</div></div></section>` };
}
