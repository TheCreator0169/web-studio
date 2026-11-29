// Valide les 12 thèmes : contrastes WCAG calculés. Code de sortie ≠ 0 si un seuil n'est pas tenu.
import { THEMES } from './themes.mjs';
import { resolve } from './resolve.mjs';
import { contrast } from './color.mjs';
export function check() {
  const out = [];
  for (const t of THEMES) {
    const r = resolve(t);
    const rows = [['texte/fond', contrast(r.fg, r.bg), 4.5], ['texte/surface', contrast(r.fg, r.surface), 4.5], ['muted/fond', contrast(r.muted, r.bg), 4.5], ['muted/surface', contrast(r.muted, r.surface), 4.5],
      ['accent/fond', contrast(r.accent, r.bg), 3], ['surAccent/accent', contrast(r.onAccent, r.accent), 4.5], ['inverse', contrast(r.invMuted, r.invBg), 4.5], ['accentTexte/fond', contrast(r.accentText, r.bg), 4.5], ['accentTexte/surface', contrast(r.accentText, r.surface), 4.5]];
    out.push({ id: t.id, rows });
  }
  return out;
}
if (process.argv[1] && import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  let bad = 0;
  for (const { id, rows } of check()) {
    console.log(id.padEnd(11), rows.map(([n, v]) => `${n} ${v.toFixed(1)}`).join(' · '));
    for (const [n, v, min] of rows) if (v < min) { bad++; console.log('   ✗', n, v.toFixed(2), '<', min); }
  }
  console.log(bad ? `ÉCHEC : ${bad} contraste(s)` : 'OK : 12 thèmes valides');
  process.exit(bad ? 1 : 0);
}
