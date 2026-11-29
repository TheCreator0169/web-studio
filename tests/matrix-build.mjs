// Génère les 142 combinaisons thème × structure dans out/matrix/ (un seul runtime partagé) + la page pilote run.html.
// Ensuite : servir test-claude en http, ouvrir /web-studio/out/matrix/run.html, lire window.__matrix.
import { mkdirSync, writeFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from '../generator/themes.mjs';
import { STRUCTURES } from '../generator/structures.mjs';
import { compose } from '../generator/build.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'out', 'matrix');
mkdirSync(join(OUT, 'tests'), { recursive: true }); cpSync(join(ROOT, 'runtime'), join(OUT, 'runtime'), { recursive: true }); cpSync(join(ROOT, 'tests', 'audit.js'), join(OUT, 'tests', 'audit.js'));
const list = [];
for (const st of STRUCTURES) for (const t of THEMES) {
  if (st.needs === 'shader' && !t.shaders.length) continue;
  const name = `${st.id}__${t.id}`; writeFileSync(join(OUT, name + '.html'), compose({ seed: 11, theme: t.id, structure: st.id }).html); list.push(name);
}
writeFileSync(join(OUT, 'list.json'), JSON.stringify(list));
writeFileSync(join(OUT, 'run.html'), `<!doctype html><meta charset=utf-8><title>matrix</title><body style="margin:0"><pre id=o>idle</pre><iframe id=f style="border:0;width:var(--w,1000px);height:760px"></iframe><script>
window.__matrix={done:false,n:0,total:0,results:[]};
window.runMatrix=async(w,tests,from=0,to=1e9)=>{let list=(await (await fetch('list.json')).json());list=Array.isArray(from)?list.filter(n=>from.some(k=>n.includes(k))):list.slice(from,to);const f=document.getElementById('f');f.style.width=w+'px';__matrix.done=false;__matrix.total=list.length;__matrix.n=0;__matrix.results=[];
for(const name of list){await new Promise(r=>{f.onload=r;f.src=name+'.html?audit'});await new Promise(r=>setTimeout(r,1800));let res;try{const W=f.contentWindow;if(!W.__audit){await new Promise(r=>{const s=W.document.createElement('script');s.src='tests/audit.js';s.onload=r;W.document.head.append(s)})}res=await W.__audit.run(tests);}catch(e){res={results:[{id:'harness',status:'fail',detail:String(e)}]}}
const bad=res.results.filter(x=>x.status==='fail'||(x.status==='invalid'&&!/aucune région|WebGL indisponible/.test(JSON.stringify(x.detail))));__matrix.results.push({name,bad:bad.map(x=>[x.id,x.status,JSON.stringify(x.detail).slice(0,260)]),ok:res.results.filter(x=>x.status==='pass').length});__matrix.n++;document.getElementById('o').textContent=__matrix.n+'/'+list.length+' '+name}
__matrix.done=true}</script>`);
console.log(list.length, 'pages ->', OUT);
