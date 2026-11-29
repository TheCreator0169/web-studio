/* web-studio runtime — presets.js
 * Chaque preset fournit `vec3 scene(vec2 uv)` (uv 0..1 sur la région). Le verre réel (gl.js) appelle scene()
 * plusieurs fois avec des coordonnées déplacées : la fonction doit donc rester pure et sans état.
 * Uniforms : uRes, uTime, uProg (progression au scroll 0..1), uMouse (uv), uC0..uC3 (couleurs du thème),
 * uP = (vitesse, échelle, intensité, graine). Code GLSL ES 1.00 (WebGL1) : boucles à bornes constantes. */
export const COMMON = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*vnoise(p); p=p*2.02+vec2(17.1,9.2); a*=.5; } return v; }
vec2 aspect(vec2 uv){ return (uv-.5)*vec2(uRes.x/uRes.y,1.); }
`;

export const PRESETS = {
  /** Aurore : bruit fractal déformé, quatre couleurs, dérive lente. */
  aurora: { res: 0.6, glsl: /* glsl */ `
vec3 scene(vec2 uv){
  vec2 p=aspect(uv)*(1.2+uP.y)+uP.w; float t=uTime*.06*uP.x;
  float q=fbm(p+t); float r=fbm(p+q*2.+vec2(t*.8,-t*.6)+uProg*1.5);
  vec3 c=mix(uC0,uC1,smoothstep(.2,.8,r));
  c=mix(c,uC2,smoothstep(.45,.95,q)*.8);
  c=mix(c,uC3,smoothstep(.7,1.,r*q*1.6)*.6);
  return c*(.85+.3*uP.z*r);
}` },

  /** Dégradé maillé : trois nappes de couleur qui se croisent. Très léger. */
  mesh: { res: 0.5, glsl: /* glsl */ `
vec3 scene(vec2 uv){
  vec2 p=aspect(uv); float t=uTime*.25*uP.x+uProg; float s=.6+uP.y*.4;
  vec2 a=vec2(sin(t*.9),cos(t*1.1))*.5, b=vec2(cos(t*.7+2.),sin(t*.6+1.))*.6, d=vec2(sin(t*.5+4.),cos(t*.8+3.))*.55;
  vec3 c=uC0;
  c=mix(c,uC1,exp(-dot(p-a,p-a)*2.2/s));
  c=mix(c,uC2,exp(-dot(p-b,p-b)*2.0/s));
  c=mix(c,uC3,exp(-dot(p-d,p-d)*2.6/s));
  return c;
}` },

  /** Liquide : métaballs avec bandes d'iso-valeurs et reflet. */
  liquid: { res: 0.6, glsl: /* glsl */ `
float field(vec2 p,float t){
  float f=0.;
  for(int i=0;i<5;i++){ float fi=float(i);
    vec2 c=vec2(sin(t*(.4+fi*.13)+fi*2.1),cos(t*(.5+fi*.11)+fi*1.7))*(.55+.1*fi);
    f+=.12/(.02+dot(p-c,p-c)); }
  return f;
}
vec3 scene(vec2 uv){
  vec2 p=aspect(uv)*(1.4+uP.y); float t=uTime*.35*uP.x+uProg*2.; float f=field(p,t);
  float band=smoothstep(.9,1.1,f)+.5*smoothstep(1.8,2.,f);
  vec3 c=mix(uC0,uC1,clamp(f*.15,0.,1.));
  c=mix(c,uC2,band*.55);
  c+=uC3*pow(clamp(f*.12,0.,1.),4.)*.4;
  return c;
}` },

  /** Ondes : anneaux d'interférence qui suivent le pointeur. */
  ripples: { res: 0.6, glsl: /* glsl */ `
vec3 scene(vec2 uv){
  vec2 p=aspect(uv), m=aspect(uMouse); float t=uTime*.8*uP.x; float d=length(p-m);
  float w=sin(d*(14.-uP.y*3.)-t*3.)*exp(-d*2.5);
  float w2=sin(length(p-vec2(.4*sin(t*.2),.2))*10.-t*2.)*.15;
  float h=w+w2+uProg*.2;
  vec3 c=mix(uC0,uC1,.5+.5*h);
  c=mix(c,uC2,smoothstep(.3,.9,h+.3)*.5);
  c+=uC3*smoothstep(.2,.9,h)*.25;
  return c;
}` },

  /** Tramage : dégradé animé quantifié en deux tons (esthétique pixel / risographie). */
  dither: { res: 1.0, glsl: /* glsl */ `
vec3 scene(vec2 uv){
  float cell=3.+uP.y*2.; vec2 g=floor(uv*uRes/cell); vec2 uc=(g*cell+cell*.5)/uRes;
  vec2 p=aspect(uc)*1.4; float t=uTime*.08*uP.x+uProg;
  float v=fbm(p+vec2(t,-t*.7))*.8+.35*(1.-length(aspect(uc)-vec2(0.,.1)));
  float th=fract(dot(g,vec2(.754877666,.569840296)));
  float bit=step(th,v);
  return mix(uC0,uC1,bit)+uC2*step(.985,hash(g+floor(t*3.)))*.8;
}` },

  /** Blobs 3D : métaballs raymarchées avec Fresnel et reflet spéculaire. Coûteux : résolution réduite. */
  blobs3d: { res: 0.75, fastGlass: true, glsl: /* glsl */ `
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float mapB(vec3 p,float t){
  float d=1e5;
  for(int i=0;i<4;i++){ float fi=float(i);
    vec3 c=vec3(sin(t*(.6+fi*.17)+fi*2.3)*1.1,cos(t*(.5+fi*.21)+fi*1.9)*.7,sin(t*(.4+fi*.13)+fi)*.6);
    d=smin(d,length(p-c)-(.55+.12*sin(fi*3.+t)),.7); }
  return d;
}
vec3 nrmB(vec3 p,float t){ vec2 e=vec2(.003,0.);
  return normalize(vec3(mapB(p+e.xyy,t)-mapB(p-e.xyy,t),mapB(p+e.yxy,t)-mapB(p-e.yxy,t),mapB(p+e.yyx,t)-mapB(p-e.yyx,t))); }
vec3 scene(vec2 uv){
  vec2 p=aspect(uv); float t=uTime*.5*uP.x+uProg*3.;
  vec3 ro=vec3((uMouse-.5)*.6,-3.4+uP.y*.6); vec3 rd=normalize(vec3(p,1.7));
  float d=0.; float hit=0.; float hmin=1e3; vec3 pos=ro;
  for(int i=0;i<44;i++){ pos=ro+rd*d; float h=mapB(pos,t); hmin=min(hmin,h); if(h<.003){ hit=1.; break; } d+=h; if(d>8.) break; }
  vec3 bg=mix(uC0,uC1,smoothstep(-.8,.8,p.y+.2*sin(p.x*2.+t)));
  float halo=smoothstep(.22,0.,hmin)*(1.-hit)*.35;      // lueur douce autour des blobs (aussi un bord sans crénelage)
  if(hit<.5){ vec3 rim=uC2*.9+mix(uC2,uC3,.5)*.8; return mix(bg+uC2*halo,rim,smoothstep(.025,.003,hmin)); } // couverture partielle au bord : pas de saut
  vec3 n=nrmB(pos,t), l=normalize(vec3(-.5,.8,-.6));
  float dif=max(dot(n,l),0.), fre=pow(1.-max(dot(n,-rd),0.),3.);
  vec3 c=mix(uC2,uC3,dif)*.9+mix(uC2,uC3,.5+.5*n.y)*fre*.8+vec3(pow(max(dot(reflect(-l,n),-rd),0.),40.))*.6;
  return c;
}` },

  /** Voronoï : cellules mouvantes à arêtes lumineuses. */
  voronoi: { res: 0.6, glsl: /* glsl */ `
vec3 scene(vec2 uv){
  vec2 p=aspect(uv)*(3.+uP.y*2.); float t=uTime*.3*uP.x+uProg*2.;
  vec2 i=floor(p), f=fract(p); float md=8., md2=8.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y)); vec2 o=vec2(hash(i+g),hash(i+g+7.7)); o=.5+.5*sin(t+6.2831*o);
    vec2 r=g+o-f; float d=dot(r,r);
    if(d<md){ md2=md; md=d; } else if(d<md2){ md2=d; } }
  float e=sqrt(md2)-sqrt(md);
  vec3 c=mix(uC0,uC1,sqrt(md));
  c=mix(uC2,c,smoothstep(0.,.12,e));
  c+=uC3*smoothstep(.15,0.,e)*.3;
  return c;
}` },
};
