// CSS of a generated page: theme tokens + components. No hard-coded color value outside tokens (except text on glass, measured separately).
import { rgbTriplet } from './color.mjs';
export function tokens(t, r) {
  const sh = { none: 'none', soft: '0 28px 60px -28px rgb(0 0 0/.45), 0 2px 6px rgb(0 0 0/.12)', hard: `6px 6px 0 ${r.fg}` }[t.shadow];
  return `:root{--bg:${r.bg};--fg:${r.fg};--fg-rgb:${r.fgRgb};--muted:${r.muted};--surface:${r.surface};--accent:${r.accent};--on-accent:${r.onAccent};--on-accent-rgb:${rgbTriplet(r.onAccent)};--bg-rgb:${rgbTriplet(r.bg)};
--inv-bg:${r.invBg};--inv-fg:${r.invFg};--inv-muted:${r.invMuted};--btn-bg:var(--accent);--btn-fg:var(--on-accent);--accent-text:${r.accentText};
--ws-c0:${r.sh[0]};--ws-c1:${r.sh[1]};--ws-c2:${r.sh[2]};--ws-c3:${r.sh[3]};--ws-accent:var(--accent);--ws-panel-solid:${r.surface};--ws-glass-refract:${t.refract};--ws-glass-frost:${t.frost};
--f-head:${t.head};--f-body:${t.body};--f-mono:${t.mono};--hw:${t.weight};--ht:${t.track};--hc:${t.caps ? 'uppercase' : 'none'};
--r:${t.r}px;--bw:${t.bw}px;--bc:${t.bw >= 2 ? 'var(--fg)' : 'rgb(var(--fg-rgb)/.16)'};--shadow:${sh};--density:${t.density};
--ws-ease:${t.ease};--ws-dur:${t.dur};--ws-stagger:${t.stagger};--pad:clamp(20px,4vw,56px);color-scheme:${t.mode}}`;
}
export const BASE = `
*{box-sizing:border-box}html{scroll-behavior:smooth;background:var(--bg)}
body{margin:0;overflow-x:clip;background:var(--bg);color:var(--fg);font:400 clamp(16px,1.05vw,18px)/1.6 var(--f-body);-webkit-font-smoothing:antialiased}
h1,h2,h3,p,figure,blockquote,dl,dd,ol,ul{margin:0}ul,ol{padding:0;list-style:none}a{color:inherit}
.wrap{max-width:1280px;margin:0 auto;padding-inline:var(--pad);width:100%}
.s{padding-block:calc(clamp(64px,11vw,150px)*var(--density));position:relative}
.bg-inv,.bg-acc{--accent-text:var(--fg)}.bg-0{background:var(--bg);color:var(--fg)}.bg-1{background:var(--surface);color:var(--fg)}
.bg-inv{--bg:var(--inv-bg);--fg:var(--inv-fg);--muted:var(--inv-muted);--fg-rgb:var(--bg-rgb);--surface:var(--inv-bg);background:var(--bg);color:var(--fg)}
.bg-acc{--bg:var(--accent);--fg:var(--on-accent);--muted:var(--on-accent);--fg-rgb:var(--on-accent-rgb);--surface:var(--accent);--btn-bg:var(--on-accent);--btn-fg:var(--accent);background:var(--bg);color:var(--fg)}
.kicker{font:600 12px/1.2 var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.display,.h2,h3,.qt,.big,.fill,.sr-t,.win-h{font-family:var(--f-head);font-weight:var(--hw);letter-spacing:var(--ht);text-transform:var(--hc);text-wrap:balance}
.display{font-size:clamp(2.8rem,9vw,8.5rem);line-height:.92;margin:.3em 0 .35em}.display.md{font-size:clamp(2.4rem,6.2vw,5.6rem)}.display.giant{font-size:clamp(3.2rem,12.5vw,11.5rem);line-height:.86}
.h2{font-size:clamp(2rem,5vw,4.4rem);line-height:1;margin:.3em 0 .6em}
.lead{font-size:clamp(1.05rem,1.5vw,1.3rem);color:var(--muted);max-width:54ch;text-wrap:pretty}
.btn{display:inline-flex;align-items:center;gap:.6em;min-height:48px;padding:0 26px;border-radius:calc(var(--r)*.7 + 4px);font:600 1rem var(--f-body);text-decoration:none;border:var(--bw) solid var(--bc);color:var(--fg);background:transparent;cursor:pointer;transition:transform .2s,background-color .2s}
.btn.primary{background:var(--btn-bg);color:var(--btn-fg);border-color:transparent;box-shadow:var(--shadow)}
.btn:hover{transform:translateY(-2px)}.btn:focus-visible,a:focus-visible,input:focus-visible,button:focus-visible,summary:focus-visible,.win-bar:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.bg-acc .btn:focus-visible,.bg-acc a:focus-visible{outline-color:var(--on-accent)}
.cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.panel{background:var(--surface);border:var(--bw) solid var(--bc);border-radius:var(--r);padding:clamp(22px,3vw,40px);box-shadow:var(--shadow)}
.panel.ws-glass{background:none}
.ws-glass[data-glass-text="light"]{--gf:#f4f6ff;--gm:#e2e4f0}.ws-glass[data-glass-text="dark"]{--gf:#0b0e14;--gm:#1a2030}
.ws-glass{color:var(--gf)}.ws-glass :is(.kicker,.lead,p,.num,time){color:var(--gm)}.ws-glass :is(h1,h2,h3){color:var(--gf)}
.ws-glass .btn{color:var(--gf);border-color:var(--gf)}.ws-glass .btn.primary{color:var(--on-accent);border-color:transparent}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.skip{position:absolute;left:12px;top:-60px;z-index:100;background:var(--accent);color:var(--on-accent);padding:12px 18px;border-radius:var(--r)}.skip:focus{top:12px}
/* fallback patterns (themes without shaders, or secondary areas) */
.pat{position:relative;overflow:hidden;isolation:isolate}
.pat-0{background:repeating-linear-gradient(135deg,var(--surface) 0 14px,rgb(var(--fg-rgb)/.08) 14px 15px)}
.pat-1{background:radial-gradient(circle at 1px 1px,rgb(var(--fg-rgb)/.22) 1.5px,transparent 0) 0 0/18px 18px,var(--surface)}
.pat-2{background:linear-gradient(rgb(var(--fg-rgb)/.1) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgb(var(--fg-rgb)/.1) 1px,transparent 1px) 0 0/28px 28px,var(--surface)}
.pat-3{background:linear-gradient(160deg,var(--surface),rgb(var(--fg-rgb)/.12) 55%,var(--surface))}
/* header */
.hdr{z-index:30;padding:14px var(--pad)}.hdr.pill{position:absolute;inset:0 0 auto}.hdr.bar{position:sticky;top:0;background:var(--bg);border-bottom:1px solid rgb(var(--fg-rgb)/.14)}
.nav{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:1100px;margin:0 auto}
.pill .nav{padding:8px 10px 8px 22px;border-radius:999px;max-width:960px}.pill .nav.solid{background:var(--surface);border:var(--bw) solid var(--bc)}
.nav b{font:var(--hw) 1.05rem var(--f-head);letter-spacing:var(--ht);text-transform:var(--hc)}.nav nav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.nav a{padding:0 14px;border-radius:999px;text-decoration:none;font-size:15px;min-height:44px;display:inline-flex;align-items:center;white-space:nowrap}.nav a:hover{background:rgb(var(--fg-rgb)/.1)}
.nav.ws-glass a{color:var(--gf)}.nav.ws-glass b{color:var(--gf)}
.menu>summary{display:none;list-style:none;cursor:pointer;min-height:44px;padding:0 16px;border-radius:999px;font-size:15px;align-items:center}.menu>summary::-webkit-details-marker{display:none}.nav.ws-glass summary{color:var(--gf)}
/* heroes */
.hero{min-height:92svh;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;padding-top:clamp(120px,18vh,200px)}.hero>*{min-width:0}
.scrollhint{position:absolute;left:var(--pad);bottom:var(--pad);display:none}@media(min-width:900px){.scrollhint{display:block}}
.hero-type .hero-row{display:grid;gap:20px;align-items:end}@media(min-width:900px){.hero-type .hero-row{grid-template-columns:1.2fr 1fr}.hero-type .cta{justify-content:flex-end;margin:0}}
.hero-type.v-caps .display{text-transform:uppercase}.hero-type.v-mix .display{font-style:italic}
.hero-shader{padding:clamp(120px,18vh,200px) 0 var(--pad);min-height:100svh}.hero-shader .panel{max-width:760px}.hero-shader.pos-bl{align-content:end}.hero-shader.pos-c .wrap{display:grid;justify-items:center;text-align:center}.hero-shader.pos-c .lead{margin-inline:auto}.hero-shader.pos-c .cta{justify-content:center}
.hs-grid{display:grid;gap:clamp(24px,4vw,64px);align-items:center}@media(min-width:900px){.hs-grid{grid-template-columns:1fr 1.1fr}.v-l .hs-grid>.media{order:-1}}
.media{border-radius:calc(var(--r) + 6px);padding:clamp(18px,3vw,44px);aspect-ratio:5/4;display:grid;place-items:center;position:relative;isolation:isolate;background:var(--surface);overflow:clip}
.device{width:100%;border-radius:var(--r);overflow:hidden;background:rgb(var(--bg-rgb)/.82);border:var(--bw) solid var(--bc)}.device.ws-glass{background:none}
.mock{display:grid}.mk-bar{display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid rgb(var(--fg-rgb)/.18)}.mk-bar i{width:9px;height:9px;border-radius:50%;background:rgb(var(--fg-rgb)/.3)}.mk-bar span{flex:1;height:8px;border-radius:4px;background:rgb(var(--fg-rgb)/.12);margin-left:10px}
.mk-body{display:grid;grid-template-columns:54px 1fr;min-height:220px}.mk-side{display:grid;align-content:start;gap:8px;padding:12px 10px;border-right:1px solid rgb(var(--fg-rgb)/.14)}.mk-side b,.mk-rows b{height:8px;border-radius:4px;background:rgb(var(--fg-rgb)/.2)}
.mk-main{padding:14px;display:grid;gap:12px}.mk-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mk-stats span{height:46px;border-radius:calc(var(--r)/2);background:rgb(var(--fg-rgb)/.1);display:grid;align-content:end;padding:8px}.mk-stats u{display:block;height:6px;width:60%;border-radius:3px;background:var(--accent)}
.mk-main svg{width:100%;height:100px}.mk-rows{display:grid;gap:8px}
.hero-marquee{padding-bottom:0}.mqs{margin-top:clamp(32px,6vw,72px);border-block:var(--bw) solid var(--bc)}.mq{font:var(--hw) clamp(3rem,10vw,9rem)/1.05 var(--f-head);letter-spacing:var(--ht);text-transform:var(--hc);padding:.08em 0;overflow:clip}.mq.out{border-top:var(--bw) solid var(--bc)}.mq.out span{color:transparent;-webkit-text-stroke:1.5px var(--fg)}.ws-mq-track span{padding-inline:.35em}
.hero-command .cmd{max-width:640px;margin-top:32px;padding:14px}.cmd-in{display:flex;align-items:center;gap:12px;padding:6px 8px 12px;border-bottom:1px solid rgb(var(--fg-rgb)/.16)}.cmd-in span{font:600 12px var(--f-mono);padding:4px 8px;border:1px solid rgb(var(--fg-rgb)/.3);border-radius:6px;color:var(--muted)}
.cmd-in input{flex:1;background:none;border:0;color:var(--fg);font:inherit;font-size:1.1rem;min-height:44px}.cmd-in input::placeholder{color:var(--muted);opacity:1}
#cmd-list{display:grid;padding-top:8px}#cmd-list a{display:flex;gap:14px;align-items:center;padding:12px 10px;border-radius:calc(var(--r)/2);text-decoration:none;min-height:44px}#cmd-list a:hover{background:rgb(var(--fg-rgb)/.1)}#cmd-list .k{font-family:var(--f-mono);color:var(--accent-text)}
.hero-editorial{min-height:auto;padding-top:clamp(100px,14vh,160px)}.ed-top{display:flex;justify-content:space-between;border-bottom:var(--bw) solid var(--bc);padding-bottom:14px}.ed-rule{height:var(--bw);background:var(--fg);margin:28px 0}.dropcap::first-letter{float:left;font:var(--hw) 4.6em/.8 var(--f-head);padding:.08em .12em 0 0;color:var(--accent-text)}
/* pinned story */
.story{padding:0}.story .ws-pin-stage{align-items:center;padding:0 var(--pad);background:var(--surface)}.story .panel{width:min(580px,100%)}.story .stepbox{display:grid}.story .ws-step{grid-area:1/1;align-self:start}
.num{font:600 13px/1 var(--f-mono);letter-spacing:.14em;color:var(--muted);display:block;margin-bottom:14px}
/* chiffres */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:clamp(24px,4vw,56px);margin-top:20px}.stat-grid>div{display:flex;flex-direction:column-reverse;border-top:var(--bw) solid var(--bc);padding-top:18px;justify-content:flex-end}.big{font-size:clamp(3rem,8vw,7rem);line-height:.95;font-variant-numeric:tabular-nums;color:var(--fg)}.stat-grid dt{color:var(--muted);font:600 12px var(--f-mono);letter-spacing:.1em;text-transform:uppercase}
.qt{font-size:clamp(1.7rem,4.2vw,3.6rem);line-height:1.12;max-width:26ch;margin-bottom:24px}
/* atouts */
.fg{display:grid;gap:clamp(24px,3vw,48px);grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.fg li{border-top:var(--bw) solid var(--bc);padding-top:20px}.fg h3{font-size:1.5rem;margin:6px 0 10px;line-height:1.1}.fg p{color:var(--muted)}
.bento{display:grid;gap:14px;grid-template-columns:repeat(2,1fr)}.tile{position:relative;border-radius:var(--r);border:var(--bw) solid var(--bc);background:rgb(var(--fg-rgb)/.04);padding:clamp(18px,2.4vw,30px);min-height:210px;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between}
.tile .big{font-size:clamp(2.6rem,6vw,5rem)}.tile p{color:var(--muted);max-width:34ch}.tile.wide{grid-column:span 2}.tile.tall{grid-row:span 2}.tile.ws-t{padding:0}.tile .tz{padding:clamp(18px,2.4vw,30px);flex:1;display:flex;flex-direction:column;justify-content:space-between}
.tile.ws-t .tz{background:rgb(var(--bg-rgb)/.78)}.tile.ws-glass-gl .tz,.tile.ws-t .tz[data-glass]{background:none}.tile .mid{font:var(--hw) 1.4rem/1.2 var(--f-head);color:var(--fg)}.tile.ws-t .tz :is(.kicker,p,.big){color:var(--fg)}
@media(min-width:900px){.bento{grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(210px,auto)}}
/* split screen */
.sp-grid{display:grid;gap:clamp(24px,5vw,80px)}@media(min-width:900px){.sp-grid{grid-template-columns:1fr 1.1fr}.sticky{position:sticky;top:15vh}}
.sp-right{display:grid;gap:clamp(16px,3vw,32px)}.vcard{aspect-ratio:4/3;border-radius:var(--r);overflow:hidden;position:relative;display:flex;flex-direction:column;justify-content:flex-end;border:var(--bw) solid var(--bc);isolation:isolate}
.cap{padding:24px;position:relative}.cap h3{font-size:1.5rem;margin-bottom:6px}.cap.solid{background:var(--bg);margin:0}.cap :is(p,.num){color:var(--muted)}.ws-glass-gl :is(p,.num),.cap[data-glass] :is(p,.num){color:var(--gm)}.cap[data-glass] h3{color:var(--gf)}.cap[data-glass]{--gf:#f4f6ff;--gm:#e2e4f0}
[data-glass-text="dark"].cap,.cap[data-glass-text="dark"]{--gf:#0b0e14;--gm:#1a2030}
/* gallery */
.card>img,.gt>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}.gt.photo{background:var(--surface)}.gal-head{padding-bottom:clamp(24px,4vw,48px)}.card{position:relative;aspect-ratio:4/5;border-radius:var(--r);overflow:hidden;border:var(--bw) solid var(--bc);display:flex;flex-direction:column;justify-content:flex-end;isolation:isolate}
.card .tag{position:absolute;top:16px;left:16px;font:600 11px/1 var(--f-mono);letter-spacing:.14em;padding:8px 12px;border-radius:99px;background:var(--bg);color:var(--fg)}.card .cap{margin:0}.card .cap p{font-size:15px}
.gg{display:grid;gap:14px;grid-template-columns:repeat(2,1fr)}.gt{margin:0;border-radius:var(--r);border:var(--bw) solid var(--bc);position:relative;overflow:hidden;display:flex;align-items:flex-end;isolation:isolate}.gt.wd{grid-column:span 2}.gt figcaption{margin:12px;padding:8px 14px;background:var(--bg);color:var(--fg);border-radius:calc(var(--r)/2 + 2px);font-size:14px}@media(min-width:900px){.gg{grid-template-columns:repeat(4,1fr)}}
.stack>.sc{border-radius:var(--r);padding:clamp(24px,4vw,56px);border:var(--bw) solid var(--bc);min-height:52svh;display:grid;align-content:space-between;background:var(--surface);box-shadow:var(--shadow)}
.sc-1{background:color-mix(in srgb,var(--accent) 16%,var(--surface))!important}.sc-2{background:color-mix(in srgb,var(--fg) 8%,var(--surface))!important}.sc-3{background:var(--accent)!important;--fg:var(--on-accent);color:var(--on-accent)}
.stack h3{font-size:clamp(1.8rem,4vw,3.4rem);max-width:16ch}.stack p,.stack .kicker{color:var(--fg)}.stack p{max-width:46ch;margin-top:12px}
/* timeline, method, faq */
.tl{position:relative;display:grid;gap:clamp(24px,4vw,56px);padding-left:34px}.tl::before{content:"";position:absolute;left:8px;top:0;bottom:0;width:var(--bw);background:rgb(var(--fg-rgb)/.25)}
.tl li{position:relative}.tl li::before{content:"";position:absolute;left:-33px;top:.55em;width:15px;height:15px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 5px var(--bg)}.tl time{font:600 13px var(--f-mono);color:var(--muted);letter-spacing:.1em}.tl h3{font-size:1.8rem;margin:6px 0 8px}.tl p{color:var(--muted);max-width:52ch}
@media(min-width:900px){.tl{padding-left:0}.tl::before{left:50%}.tl li{width:calc(50% - 40px)}.tl li:nth-child(even){margin-left:calc(50% + 40px)}.tl li::before{left:auto;right:-48px}.tl li:nth-child(even)::before{right:auto;left:-48px}}
.pr{display:grid;gap:clamp(20px,3vw,40px);grid-template-columns:repeat(auto-fit,minmax(220px,1fr));counter-reset:p}.pr li{border-top:var(--bw) solid var(--fg);padding-top:16px}.pr h3{font-size:1.5rem;margin:4px 0 8px}.pr p{color:var(--muted)}.pr .num{font-size:2rem;color:var(--accent-text)}.bg-acc .pr .num,.bg-inv .pr .num{color:var(--fg)}
.fq-grid{display:grid;gap:clamp(24px,5vw,80px)}@media(min-width:900px){.fq-grid{grid-template-columns:1fr 1.3fr}}.fq details{border-top:var(--bw) solid var(--bc);padding:18px 0}.fq summary{cursor:pointer;font:var(--hw) 1.25rem var(--f-head);letter-spacing:var(--ht);list-style:none;display:flex;justify-content:space-between;gap:16px;min-height:44px;align-items:center}.fq summary::after{content:"+";font-size:1.6rem;color:var(--accent-text)}.fq details[open] summary::after{content:"−"}.fq summary::-webkit-details-marker{display:none}.fq p{color:var(--muted);padding-top:10px;max-width:56ch}
.fill{font-size:clamp(1.8rem,4.6vw,4rem);line-height:1.12;max-width:24ch;margin-top:16px}
/* appels, contact, pied */
.cta-s{min-height:80svh;display:grid;align-items:center}.cta-s .panel{max-width:760px;margin-inline:auto;text-align:center;display:grid;justify-items:center;gap:18px}.cta-s .h2{margin:0}
.cta-form .panel{max-width:720px}.form label{display:block;font-weight:600;margin:20px 0 8px}.form .row{display:flex;gap:10px;flex-wrap:wrap}.form input{flex:1 1 240px;min-height:48px;padding:0 16px;border-radius:calc(var(--r)*.7 + 4px);border:var(--bw) solid var(--bc);background:var(--bg);color:var(--fg);font:inherit}
.ct-grid{display:grid;gap:clamp(24px,5vw,80px);align-items:end}@media(min-width:900px){.ct-grid{grid-template-columns:1.3fr 1fr}}
.foot{padding:36px 0;border-top:var(--bw) solid var(--bc);color:var(--muted);font-size:14px;background:var(--bg)}.foot .wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.foot a{min-height:44px;display:inline-flex;align-items:center}.foot-name{font:var(--hw) 1rem var(--f-head);color:var(--fg);text-transform:var(--hc)}
/* editorial */
.chap{display:grid;gap:20px;border-top:var(--bw) solid var(--bc);padding-block:clamp(32px,5vw,64px)}@media(min-width:900px){.chap{grid-template-columns:1fr 1.6fr}}.chap .body{display:grid;gap:1.2em;max-width:65ch}.chap .body p{font-size:1.15rem;line-height:1.7}.note{font-size:.95rem;color:var(--muted);border-left:var(--bw) solid var(--accent);padding-left:14px}
/* showreel */
.showreel{overflow:clip}.sr-list a{display:grid;grid-template-columns:auto 1fr auto;gap:20px;align-items:baseline;padding:22px 0;border-top:var(--bw) solid var(--bc);text-decoration:none;transition:padding .3s}.sr-list a:hover{padding-left:16px}.sr-t{font-size:clamp(2rem,6vw,5rem);line-height:1}.sr-a{font-size:2rem;color:var(--accent-text)}
.sr-prev{position:absolute;left:0;top:0;width:280px;height:180px;border-radius:var(--r);pointer-events:none;opacity:0;transition:opacity .25s;z-index:2;box-shadow:var(--shadow)}.sr-prev.on{opacity:1}@media(pointer:coarse){.sr-prev{display:none}}
/* retro desktop */
.desk{min-height:100svh;padding:0;overflow:hidden;background:repeating-linear-gradient(0deg,rgb(var(--fg-rgb)/.04) 0 2px,transparent 2px 4px),var(--bg)}.win{position:absolute;width:min(420px,88vw);background:var(--bg);border:var(--bw) solid var(--fg);box-shadow:var(--shadow)}.win[hidden]{display:none}
.win-bar{display:flex;justify-content:space-between;align-items:center;background:var(--fg);color:var(--bg);padding:6px 10px;cursor:grab;font:700 13px var(--f-mono);text-transform:uppercase;touch-action:none}.win-x{background:var(--bg);color:var(--fg);border:0;min-width:28px;min-height:28px;font:700 16px var(--f-mono);cursor:pointer}
.win-body{padding:18px;display:grid;gap:12px}.win-h{font-size:clamp(1.6rem,4vw,2.4rem);line-height:1}.win li{margin-bottom:8px}.win p{color:var(--muted)}
.taskbar{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;align-items:center;padding:8px;background:var(--fg);color:var(--bg);flex-wrap:wrap;z-index:9999}.taskbar .start{font:700 14px var(--f-mono);padding:6px 12px;background:var(--accent);color:var(--on-accent)}.taskbar button{font:600 13px var(--f-mono);min-height:36px;padding:0 14px;background:var(--bg);color:var(--fg);border:var(--bw) solid var(--bg);cursor:pointer}.taskbar button.off{opacity:.7;text-decoration:line-through}
@media(max-width:720px){.win{position:relative;left:auto!important;top:auto!important;margin:16px;width:auto}.desk{overflow:visible;padding-bottom:72px}}
/* catalog */
.tbl{overflow-x:auto;border:var(--bw) solid var(--bc)}table{width:100%;border-collapse:collapse;font-size:15px}th,td{text-align:left;padding:14px 16px;border-bottom:1px solid rgb(var(--fg-rgb)/.14)}th button{all:unset;cursor:pointer;min-width:44px;font:600 12px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);min-height:32px;display:inline-flex;align-items:center}th button::after{content:" ↕"}th[aria-sort] button{color:var(--accent-text)}.tn{font-family:var(--f-mono);font-variant-numeric:tabular-nums}
.pl-grid{display:grid;gap:clamp(24px,4vw,64px)}@media(min-width:900px){.pl-grid{grid-template-columns:140px 1fr}.pl-idx{position:sticky;top:96px;align-self:start}}.pl-idx{display:flex;gap:6px;flex-wrap:wrap}@media(min-width:900px){.pl-idx{flex-direction:column}}.pl-idx a{font:600 13px var(--f-mono);text-decoration:none;color:var(--muted);padding:10px 12px;border-left:var(--bw) solid transparent;min-height:44px;display:flex;align-items:center}.pl-idx a[aria-current]{color:var(--fg);border-left-color:var(--accent);background:rgb(var(--fg-rgb)/.06)}
.pl{margin:0 0 24px;border:var(--bw) solid var(--bc);border-radius:var(--r);overflow:hidden;position:relative;isolation:isolate;color:var(--fg)}.pl svg{width:100%;display:block;color:var(--fg);opacity:.7}.pl[data-fx~="shader"] svg{background:rgb(var(--bg-rgb)/.55);opacity:1}.pl figcaption{padding:14px 18px;background:var(--bg);border-top:var(--bw) solid var(--bc);font-size:15px}
/* grain (relevant themes): on hero flats only */
.grain .hero.bg-0::after,.grain .hero:not(.ws-region)::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.07;mix-blend-mode:multiply;background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
@media(max-width:640px){.hero-split .media{aspect-ratio:auto}.pill .nav b{display:none}
.menu.on{position:relative;margin-left:auto}.menu.on>summary{display:inline-flex}.menu.on nav{position:absolute;right:0;top:calc(100% + 8px);flex-direction:column;gap:2px;overflow:visible;min-width:200px;padding:8px;border-radius:20px;background:var(--surface);border:var(--bw) solid var(--bc);box-shadow:0 12px 32px rgb(0 0 0/.25);z-index:40}.nav .menu.on nav a{color:var(--fg)}}
`;
