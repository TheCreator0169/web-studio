// Génère .claude-plugin/icon.png (1024×1024) : blobs fusionnés + panneau de verre. Code original, aucune dépendance.
// node tests/make-icon.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const N = 1024, SS = 2, OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '.claude-plugin', 'icon.png');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const rr = (x, y, cx, cy, hw, hh, r) => { const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r; return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - r; };
const cov = (d) => clamp(.5 - d); // couverture d'un bord (d en px, <0 = dedans)

function shade(x, y) {
  let c = mixc([13, 11, 18], [30, 21, 40], y / N); // fond
  const d1 = Math.hypot(x - 380, y - 400) - 250, d2 = Math.hypot(x - 660, y - 600) - 190, d3 = Math.hypot(x - 700, y - 330) - 120;
  const f = smin(smin(d1, d2, 150), d3, 120);
  if (f < 1) {
    const t = clamp(-f / 170), lx = (x - 300) / 600, ly = (y - 280) / 600, lit = clamp(1 - Math.hypot(lx, ly) * 1.6);
    let b = mixc([150, 90, 32], [243, 201, 105], clamp(t * .6 + lit * .7));
    b = mixc(b, [255, 244, 214], Math.pow(lit, 3) * .55);
    c = mixc(c, b, cov(f));
  }
  // panneau de verre : voile givré + liseré
  const p = rr(x, y, 512, 760, 330, 150, 80);
  if (p < 1) {
    const a = cov(p), fr = mixc(c, [255, 255, 255], .16);
    c = mixc(c, [fr[0] * .8 + 20, fr[1] * .8 + 18, fr[2] * .8 + 24], a);
    const rim = clamp(1 - Math.abs(p + 3) / 3) * (.35 + .5 * clamp(((512 - x) + (760 - y)) / 500 + .5));
    c = mixc(c, [255, 255, 255], rim);
    for (const [bx, bw] of [[0, 330], [0, 220]]) { // deux lignes de texte
      const by = bx === 0 && bw === 330 ? 725 : 790, d = rr(x, y, 300 + bw / 2, by, bw / 2, 13, 13);
      c = mixc(c, [255, 255, 255], cov(d) * .88 * a);
    }
  }
  return c;
}

const raw = Buffer.alloc((N * 4 + 1) * N);
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0;
  for (let x = 0; x < N; x++) {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) { const c = shade(x + (sx + .5) / SS, y + (sy + .5) / SS); r += c[0]; g += c[1]; b += c[2]; }
    const o = y * (N * 4 + 1) + 1 + x * 4, k = SS * SS;
    raw[o] = Math.round(r / k); raw[o + 1] = Math.round(g / k); raw[o + 2] = Math.round(b / k); raw[o + 3] = 255;
  }
}
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xFFFFFFFF; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const chunk = (type, data) => { const t = Buffer.from(type), len = Buffer.alloc(4), cr = Buffer.alloc(4); len.writeUInt32BE(data.length); cr.writeUInt32BE(crc(Buffer.concat([t, data]))); return Buffer.concat([len, t, data, cr]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
console.log('icône →', OUT);
