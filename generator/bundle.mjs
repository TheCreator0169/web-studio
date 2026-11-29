// Assemble les modules du runtime en UN script classique : la page s'ouvre alors par double-clic (file://),
// là où les modules ES sont bloqués par le navigateur. Chaque module devient une fonction (portée propre),
// ses exports sont renvoyés dans un objet, ses imports deviennent une déstructuration. Zéro dépendance.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RT = join(dirname(fileURLToPath(import.meta.url)), '..', 'runtime');
const ORDER = ['scheduler', 'presets', 'gl', 'scroll', 'pointer', 'text', 'ws'];
export function bundleJs() {
  const parts = ORDER.map((n) => {
    let src = readFileSync(join(RT, n + '.js'), 'utf8').replace(/^\s*\/\*[\s\S]*?\*\//, ''); // commentaire d'en-tête seulement
    src = src.replace(/^import\s*\{([^}]*)\}\s*from\s*['"]\.\/(\w+)\.js['"];?\s*$/gm, (_, names, dep) => `const {${names}} = M_${dep};`);
    const ex = [...src.matchAll(/^export\s+(?:async\s+)?(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]);
    src = src.replace(/^export\s+(?=(const|let|function|class|async))/gm, '');
    if (/^export\s/m.test(src) || /^import\s/m.test(src)) throw new Error(`forme import/export non gérée dans ${n}.js`);
    return `const M_${n} = (() => {\n${src}\nreturn {${ex.join(', ')}};\n})();`;
  });
  return `(function(){'use strict';\n${parts.join('\n')}\n})();`;
}
export const runtimeCss = () => readFileSync(join(RT, 'ws.css'), 'utf8');
