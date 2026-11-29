/* web-studio — tests/audit.js
 * Banc d'audit exécuté DANS la page : ouvrir la page avec ?audit puis appeler
 *   (lancer 'cls' AVANT 'text' : text bascule data-ws-reduce, ce qui provoque des décalages légitimes)
 *   await __audit.run(['contrast','anim','reduced','perf','contexts','keyboard','cls','size','pause'])
 * (et, sur la page ouverte avec ?nojs&audit : await __audit.run(['nojs'])).
 * Chaque test a une PRÉCONDITION prouvée ; sinon son statut est « invalid » (jamais un faux « pass »).
 * Les témoins négatifs prouvent que la mesure sait échouer.
 * Limite assumée : le mouvement réduit est émulé par l'attribut data-ws-reduce ; le chemin matchMedia réel
 * n'est pas exercé ici (à vérifier à la main dans les réglages du système). */
(function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const root = document.documentElement;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const Lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const ratio = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return (hi + 0.05) / (lo + 0.05); };
  const cx = (() => { const c = document.createElement('canvas'); c.width = c.height = 1; return c.getContext('2d', { willReadFrequently: true }); })();
  const rgba = (str) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = str; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return { c: [d[0], d[1], d[2]], a: d[3] / 255 }; }; // normalise oklch(), color-mix()… via le navigateur
  const out = [];
  const rec = (id, status, detail) => out.push({ id, status, detail });
  const scrollToEl = async (el, block = 'center') => { root.style.scrollBehavior = 'auto'; el.scrollIntoView({ block }); await sleep(700); };
  const regions = () => (window.__ws ? window.__ws.regions() : []);
  const isText = (e) => e.childNodes && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const textEls = (scope) => [...scope.querySelectorAll('*')].filter((e) => isText(e) && !e.closest('[aria-hidden="true"]') && getComputedStyle(e).visibility !== 'hidden');
  // lecture via un canvas de travail « willReadFrequently » (le contexte du canvas de région est créé par le runtime, sans cet indicateur)
  const readPx = (R, x, y, w, h) => { const c = readPx.c || (readPx.c = document.createElement('canvas')), x2 = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; x2.drawImage(R.canvas, x, y, w, h, 0, 0, w, h); return x2.getImageData(0, 0, w, h); };
  const hash = (R) => { try { const d = readPx(R, 0, 0, R.canvas.width, R.canvas.height).data; let h = 0; for (let i = 0; i < d.length; i += 53) h = (h * 31 + d[i]) % 1000003; return h; } catch (e) { return -1; } };

  /** Pixels du canvas de région sous un élément : luminances triées. */
  function pixelsUnder(R, el, over) {
    const rr = R.el.getBoundingClientRect(), b = el.getBoundingClientRect(), k = R.canvas.width / rr.width;
    const x = Math.max(0, Math.floor((b.left - rr.left) * k)), y = Math.max(0, Math.floor((b.top - rr.top) * k));
    const w = Math.min(R.canvas.width - x, Math.ceil(b.width * k)), h = Math.min(R.canvas.height - y, Math.ceil(b.height * k));
    if (w < 2 || h < 2) return null;
    const d = readPx(R, x, y, w, h).data, ls = []; let nonzero = 0;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], bl = d[i + 2]; if (r + g + bl > 0) nonzero++;
      if (over) { r = r * (1 - over.a) + over.c[0] * over.a; g = g * (1 - over.a) + over.c[1] * over.a; bl = bl * (1 - over.a) + over.c[2] * over.a; }
      ls.push(Lum(r, g, bl));
    }
    ls.sort((p, q) => p - q);
    return { ls, nonzero, n: ls.length };
  }
  const pct = (ls, p) => ls[Math.min(ls.length - 1, Math.max(0, Math.round(p * (ls.length - 1))))];
  function textContrast(R, el) {
    const s = getComputedStyle(el), tc = rgba(s.color).c, tL = Lum(...tc);
    const bg = rgba(s.backgroundColor); const px = pixelsUnder(R, el, bg.a > 0.01 ? bg : null);
    if (!px || px.nonzero < px.n * 0.5) return null;
    const worst = tL > 0.4 ? pct(px.ls, 0.99) : pct(px.ls, 0.01); // texte clair : fond le plus clair ; texte sombre : fond le plus sombre
    const size = parseFloat(s.fontSize), bold = parseInt(s.fontWeight, 10) >= 700;
    return { c: ratio(tL, worst), need: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, size };
  }

  const TESTS = {
    /* T1 — contraste du texte sur les pixels réellement rendus (verre, zones plates, texte posé sur shader) */
    async contrast() {
      const rs = regions().filter((R) => R.glass && R.glass.length);
      if (!rs.length) return rec('contrast', 'invalid', 'aucune région avec verre');
      const fails = [], seen = [];
      for (const R of rs) {
        await scrollToEl(R.glass[0]);
        for (const g of R.glass) {
          const els = textEls(g); if (!els.length) continue;
          for (const e of els) { const c = textContrast(R, e); if (!c) continue; seen.push(c.c); if (c.c < c.need) fails.push(`${R.name} « ${e.textContent.trim().slice(0, 24)} » ${c.c.toFixed(2)} < ${c.need}`); }
        }
      }
      // témoin négatif : le texte de POLARITÉ OPPOSÉE (noir sur panneau pour texte clair, blanc sinon) mesuré avec la même règle
      // « pire pixel » sur les mêmes pixels doit être illisible (< 3:1) ; sinon la mesure ne saurait pas échouer sur cette page
      let neg = 'non évalué';
      { const R0 = rs[0], g0 = R0.glass[0]; await scrollToEl(g0); const px = pixelsUnder(R0, g0), te = textEls(g0)[0];
        if (px && te) { const light = Lum(...rgba(getComputedStyle(te).color).c) > 0.4; neg = light ? ratio(0, pct(px.ls, 0.01)) : ratio(1, pct(px.ls, 0.99)); } }
      if (!seen.length) return rec('contrast', 'invalid', 'aucun texte mesurable (canvas vide ?)');
      if (typeof neg === 'number' && neg > 3) return rec('contrast', 'invalid', `témoin négatif non détecté (${neg.toFixed(2)}) : la mesure ne sait pas échouer`);
      rec('contrast', fails.length ? 'fail' : 'pass', { textes: seen.length, pire: Math.min(...seen).toFixed(2), echecs: fails, temoinNegatif: typeof neg === 'number' ? neg.toFixed(2) : neg });
    },

    /* T2 — les shaders bougent vraiment ; témoin : figés en mouvement réduit */
    async anim() {
      const names = new Set(), picks = [];
      for (const R of regions()) if (!names.has(R.name) && picks.length < 4) { names.add(R.name); picks.push(R); }
      if (!picks.length) return rec('anim', 'invalid', 'aucune région');
      const res = [];
      for (const R of picks) {
        await scrollToEl(R.el, 'center'); const d0 = R.draws || 0; const h1 = hash(R); await sleep(900); const h2 = hash(R); const d1 = R.draws || 0;
        res.push({ preset: R.name, dessins: d1 - d0, change: h1 !== h2 && h1 >= 0 });
      }
      const R0 = picks[0]; await scrollToEl(R0.el); root.setAttribute('data-ws-reduce', ''); await sleep(500);
      const dA = R0.draws || 0, hA = hash(R0); await sleep(800); const frozen = (R0.draws || 0) === dA && hash(R0) === hA; root.removeAttribute('data-ws-reduce'); await sleep(300);
      const pre = res.every((r) => r.dessins > 5);
      if (!pre) return rec('anim', 'invalid', { res, note: 'précondition : < 6 dessins en 0,9 s (page masquée ou canvas non visible)' });
      rec('anim', res.every((r) => r.change) && frozen ? 'pass' : 'fail', { res, gelEnMouvementReduit: frozen });
    },

    /* T3 — mouvement réduit (émulé) : contenu visible, scènes repliées, boucles arrêtées */
    async reduced() {
      root.setAttribute('data-ws-reduce', ''); await sleep(600);
      const pin = document.querySelector('[data-scroll~="pin"]'), steps = [...document.querySelectorAll('.ws-step')], revs = [...document.querySelectorAll('[data-scroll~="reveal"]')];
      const checks = {
        classe: root.classList.contains('ws-reduce'),
        pinReplie: pin ? getComputedStyle(pin).height === getComputedStyle(pin.querySelector('.ws-pin-stage')).height || parseFloat(getComputedStyle(pin).height) < innerHeight * 2 * (steps.length || 1) && getComputedStyle(pin.querySelector('.ws-pin-stage')).position !== 'sticky' : null,
        etapesVisibles: steps.length ? steps.every((s) => getComputedStyle(s).opacity === '1') : null,
        revelationsVisibles: revs.length ? revs.every((r) => getComputedStyle(r).opacity === '1') : null,
        marqueeFige: (() => { const t = document.querySelector('.ws-mq-track'); return t ? getComputedStyle(t).transform === 'none' || getComputedStyle(t).transform === 'matrix(1, 0, 0, 1, 0, 0)' : null; })(),
      };
      root.removeAttribute('data-ws-reduce'); await sleep(300);
      if (!steps.length || !revs.length) return rec('reduced', 'invalid', 'pas d\'étapes ou de révélations à tester');
      const bad = Object.entries(checks).filter(([, v]) => v === false).map(([k]) => k);
      rec('reduced', bad.length ? 'fail' : 'pass', { checks, echecs: bad, avertissement: 'émulé par data-ws-reduce ; le chemin matchMedia réel reste à vérifier à la main' });
    },

    /* T4 — temps de trame réel (rAF indépendant du runtime), trois positions de page */
    async perf() {
      const spots = [['hero', () => 0], ['récit', () => document.getElementById('story').offsetTop + innerHeight * 1.2], ['galerie', () => { const g = document.querySelector('.ws-hs'); return g.offsetTop + (g.offsetHeight - innerHeight) * 0.5; }]];
      const rows = [];
      for (const [name, y] of spots) {
        root.style.scrollBehavior = 'auto'; window.scrollTo(0, y()); await sleep(600);
        const dts = []; let last = performance.now(); await new Promise((res) => { const t0 = last; const f = (n) => { dts.push(n - last); last = n; if (n - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
        dts.shift(); dts.sort((a, b) => a - b); const mean = dts.reduce((a, b) => a + b, 0) / dts.length;
        rows.push({ page: name, trames: dts.length, moyenne: +mean.toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1), max: +dts[dts.length - 1].toFixed(1), niveauGouverneur: window.__ws.budget.level });
      }
      if (rows.some((r) => r.trames < 60)) return rec('perf', 'invalid', { rows, note: 'moins de 20 trames/s : page masquée ou machine saturée, mesure non fiable' });
      const ok = rows.every((r) => r.moyenne <= 17.5 && r.p95 <= 25 && r.max <= 50);
      rec('perf', ok ? 'pass' : 'fail', { rows, seuils: 'moyenne ≤ 17,5 ms, p95 ≤ 25 ms, max ≤ 50 ms (valeurs de départ, matériel de test = ce navigateur)' });
    },

    /* T5 — contextes WebGL, canvas et pixels */
    async contexts() {
      const info = window.__ws.glInfo(); const rs = regions();
      if (!info.ok) return rec('contexts', 'invalid', 'WebGL indisponible');
      const px = rs.filter((R) => R.visible).reduce((s, R) => s + R.canvas.width * R.canvas.height, 0);
      const total = rs.reduce((s, R) => s + R.canvas.width * R.canvas.height, 0);
      rec('contexts', info.contexts === 1 && px <= 4e6 ? 'pass' : 'fail', { contextes: info.contexts, regions: rs.length, pixelsVisibles: px, pixelsAlloues: total, budgetVisible: 4e6, programmes: info.programs.length });
    },

    /* T6 — clavier : cibles, ordre, focus visible */
    async keyboard() {
      const f = [...document.querySelectorAll('a[href],button,[tabindex]:not([tabindex="-1"]),input,select,textarea')].filter((e) => getComputedStyle(e).display !== 'none');
      if (f.length < 5) return rec('keyboard', 'invalid', 'moins de 5 éléments focalisables');
      const inHidden = f.filter((e) => e.closest('[aria-hidden="true"]')).map((e) => e.outerHTML.slice(0, 40));
      const small = f.filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && Math.min(b.width, b.height) < 24; }).map((e) => e.textContent.trim().slice(0, 20));
      let rule = false; for (const ss of document.styleSheets) { try { for (const r of ss.cssRules) if (r.selectorText && r.selectorText.includes(':focus-visible') && (r.style.outline || r.style.outlineStyle || r.style.boxShadow)) rule = true; } catch (e) { /* feuille externe */ } }
      rec('keyboard', !inHidden.length && !small.length && rule ? 'pass' : 'fail', { focalisables: f.length, dansAriaHidden: inHidden, ciblesSous24px: small, regleFocusVisible: rule });
    },

    /* T7 — CLS */
    async cls() {
      if (!('PerformanceObserver' in window) || !PerformanceObserver.supportedEntryTypes.includes('layout-shift')) return rec('cls', 'invalid', 'layout-shift non supporté');
      let sum = 0, n = 0; const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) { sum += e.value; n++; } })); po.observe({ type: 'layout-shift', buffered: true });
      await sleep(400); po.disconnect();
      rec('cls', sum <= 0.05 ? 'pass' : 'fail', { cls: +sum.toFixed(4), decalages: n, seuil: 0.05 });
    },

    /* T8 — poids du runtime (gzip) */
    async size() {
      if (!('CompressionStream' in window)) return rec('size', 'invalid', 'CompressionStream indisponible');
      const cand = ['runtime/', '../../runtime/'].map((p) => new URL(p, document.baseURI).href); let base = cand[0]; try { if (!(await fetch(cand[0] + 'ws.js')).ok) base = cand[1]; } catch (e) { base = cand[1]; }
      const files = ['scheduler.js', 'presets.js', 'gl.js', 'scroll.js', 'pointer.js', 'text.js', 'ws.js', 'ws.css'];
      let js = 0, css = 0; const rows = {};
      for (const f of files) { const r = await fetch(base + f); if (!r.ok) return rec('size', 'invalid', 'fichier introuvable ' + f); const buf = await r.arrayBuffer(); const cs = new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))); const z = (await cs.arrayBuffer()).byteLength; rows[f] = z; f.endsWith('.js') ? (js += z) : (css += z); }
      rec('size', js <= 20480 ? 'pass' : 'fail', { jsGzip: js, cssGzip: css, budgetJs: 20480, fichiers: rows });
    },

    /* T9 — bouton de pause (WCAG 2.2.2) */
    async pause() {
      const b = document.querySelector('[data-ws-pause]'); if (!b) return rec('pause', 'invalid', 'bouton absent');
      const before = root.hasAttribute('data-ws-reduce'); b.click(); await sleep(150); const on = root.hasAttribute('data-ws-reduce') && b.getAttribute('aria-pressed') === 'true'; b.click(); await sleep(150); const off = !root.hasAttribute('data-ws-reduce') && b.getAttribute('aria-pressed') === 'false';
      try { localStorage.removeItem('ws-pause'); } catch (e) { /* ignore */ }
      rec('pause', !before && on && off ? 'pass' : 'fail', { avant: before, actif: on, repris: off, cible: Math.round(b.getBoundingClientRect().height) });
    },

    /* T11 — contraste statique de TOUT le texte visible (hors verre shader, couvert par T1), contre le fond opaque effectif.
       Le texte posé directement sur un shader sans panneau est signalé « sansPanneau » : non mesurable ici, donc échec. */
    async text() {
      root.setAttribute('data-ws-reduce', ''); await sleep(600);
      const fails = [], bare = []; let seen = 0, min = 99;
      for (const e of textEls(document.body)) {
        const b = e.getBoundingClientRect(); if (!b.width || !b.height || e.closest('.sr,[hidden],.skip,[data-ws-pause],[data-glass]')) continue;
        const s = getComputedStyle(e); if (s.opacity === '0') continue;
        const layers = []; let el = e, shader = false;
        while (el && el !== document.documentElement) { if (el.classList.contains('ws-region') && el.querySelector(':scope > .ws-gl')) { shader = true; break; } const c = rgba(getComputedStyle(el).backgroundColor); if (c.a > 0) { layers.push(c); if (c.a >= 0.99) break; } el = el.parentElement; }
        if (shader) { bare.push(e.textContent.trim().slice(0, 28)); continue; }
        let base = layers.length && layers[layers.length - 1].a >= 0.99 ? layers.pop().c : [255, 255, 255];
        for (const l of layers.reverse()) base = base.map((v, i) => v * (1 - l.a) + l.c[i] * l.a);
        const t = rgba(s.color), fg = t.c.map((v, i) => v * t.a + base[i] * (1 - t.a)), size = parseFloat(s.fontSize), need = size >= 24 || (size >= 18.66 && parseInt(s.fontWeight, 10) >= 700) ? 3 : 4.5;
        const c = ratio(Lum(...fg), Lum(...base)); seen++; min = Math.min(min, c);
        if (c < need) fails.push(`« ${e.textContent.trim().slice(0, 28)} » ${c.toFixed(2)} < ${need} (${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]})`);
      }
      root.removeAttribute('data-ws-reduce');
      if (seen < 5) return rec('text', 'invalid', `seulement ${seen} textes mesurés`);
      rec('text', fails.length || bare.length ? 'fail' : 'pass', { mesures: seen, pire: +min.toFixed(2), echecs: fails.slice(0, 8), sansPanneau: bare.slice(0, 8) });
    },
    /* T12 — pas de défilement horizontal */
    async overflow() { rec('overflow', root.scrollWidth <= root.clientWidth + 1 ? 'pass' : 'fail', { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth }); },

    /* T10 — sans JavaScript (page ouverte avec ?nojs&audit) */
    async nojs() {
      if (root.classList.contains('ws-js') || document.querySelector('.ws-gl')) return rec('nojs', 'invalid', 'le runtime s\'est exécuté : ouvrir la page avec ?nojs');
      const steps = [...document.querySelectorAll('.ws-step')], revs = [...document.querySelectorAll('[data-scroll~="reveal"]')], h1 = document.querySelector('h1'), pin = document.querySelector('[data-scroll~="pin"]');
      const checks = { h1Lisible: !!h1 && h1.textContent.trim().length > 10 && getComputedStyle(h1).opacity === '1', etapesVisibles: steps.every((s) => getComputedStyle(s).opacity === '1'), revelationsVisibles: revs.every((r) => getComputedStyle(r).opacity === '1'), pinStatique: pin ? getComputedStyle(pin.querySelector('.ws-pin-stage')).position !== 'sticky' : null, pasDeDebordement: root.scrollWidth <= root.clientWidth + 1 };
      const bad = Object.entries(checks).filter(([, v]) => v === false).map(([k]) => k);
      rec('nojs', bad.length ? 'fail' : 'pass', { checks, echecs: bad, etapes: steps.length, revelations: revs.length });
    },
  };

  window.__audit = {
    async run(names) {
      out.length = 0; for (const n of names || Object.keys(TESTS)) { try { await TESTS[n](); } catch (e) { rec(n, 'invalid', 'exception : ' + e.message); } }
      return { pass: out.filter((r) => r.status === 'pass').length, fail: out.filter((r) => r.status === 'fail').length, invalid: out.filter((r) => r.status === 'invalid').length, results: out.slice() };
    },
    tests: Object.keys(TESTS),
  };
})();
