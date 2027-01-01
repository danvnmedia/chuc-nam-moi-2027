// Cây đào mọc bằng đệ quy; cành là dải hướng máy quay, mỗi bông hoa là một ô vẽ cánh bằng toạ độ cực.
(() => {
const { gl, V, rng, mix, clamp, prog, use, vao, noise3, W, H, ctx } = E;
function makeTree(seed, o) {
  const ngẫu = rng(seed), g = () => (ngẫu()+ngẫu()+ngẫu()-1.5)*.8, seg = [], hoa = []; const maxT = o.levels;
  const lệch = (d, a) => V.norm(V.add(d, [g()*a, g()*a, g()*a*(o.flat ?? 1)]));
  function mọc(gốc, hướng, dài, tầng, r0 = o.r, sinh = 0, quãng = 0) {
    const n = tầng < 2 ? 9 : 6, r1 = r0*(tầng === maxT ? .35 : .70); let p = gốc, d = hướng; const nhịp = o.dur*Math.pow(.86, tầng), cong = [g()*.10, 0, g()*.08*(o.flat ?? 1)];
    for (let i = 0; i < n; i++) {
      d = V.norm(V.add(V.add(lệch(d, .13+.03*tầng), cong), [0, o.up*(tầng > 2 ? 1.2 : .5), 0])); const q = V.add(p, V.mul(d, dài/n)), b = sinh+nhịp*i/n;
      seg.push([...p, mix(r0, r1, i/n), ...q, mix(r0, r1, (i+1)/n), b, nhịp/n, quãng, quãng+dài/n]); quãng += dài/n;
      if (o.hoa && tầng >= maxT-2) for (let k = 0; k < (tầng === maxT ? o.hoa : o.hoa*.5); k++) { const nn = V.norm([g(), g()+.35, g()-.35]); hoa.push([...V.add(mix3(p, q, ngẫu()), V.mul(nn, .02+ngẫu()*.085*o.sz)), (.055+.05*ngẫu())*o.sz, ...nn, b+nhịp+.25+ngẫu()*1.5, ngẫu(), ngẫu(), ngẫu()*6.283, ngẫu()]); }
      p = q;
    }
    if (tầng >= maxT) return; const ngọn = p, nhánh = tầng === 0 ? o.first : (ngẫu() < .42 ? 3 : 2), pha = ngẫu()*6.283;
    for (let i = 0; i < nhánh; i++) { const a = pha+i*6.283/nhánh+g()*.5, xoè = o.spread*(.75+.5*ngẫu()), t1 = V.norm(V.cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), t2 = V.cross(d, t1);
      const hướng_mới = V.norm(V.add(V.mul(d, Math.cos(xoè)), V.add(V.mul(t1, Math.cos(a)*Math.sin(xoè)), V.mul(t2, Math.sin(a)*Math.sin(xoè)*(o.flat ?? 1)))));
      mọc(ngọn, hướng_mới, dài * .8, tầng + 1, r1*(i ? .82 : .95), sinh+nhịp, quãng); }
  }
  const mix3 = (a, b, k) => a.map((x, i) => x+(b[i]-x)*k);
  for (const s of o.starts) mọc(s.p, V.norm(s.d), s.len, s.lv || 0, s.r || o.r, s.t || 0, 0);
  const F = (a, i0, n) => { const f = new Float32Array(a.length*n); a.forEach((s, i) => { for (let k = 0; k < n; k++) f[i*n+k] = s[i0+k]; }); return f; };
  const quad = new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]);
  return { seg: vao({ 0: [quad, 2], 1: [F(seg, 0, 4), 4, 1], 2: [F(seg, 4, 4), 4, 1], 3: [F(seg, 8, 4), 4, 1] }), nSeg: seg.length,
    hoa: hoa.length ? vao({ 0: [new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], 1: [F(hoa, 0, 4), 4, 1], 2: [F(hoa, 4, 4), 4, 1], 3: [F(hoa, 8, 4), 4, 1] }) : null, nHoa: hoa.length, tips: hoa };
}
const CLIP = `uniform vec3 uRo; uniform mat3 uCam; uniform float uF,uT,uS,uGrow,uWind; uniform vec2 uR,uJ; uniform vec3 uO; out float vZ;
vec3 wind(vec3 p){ float h=max(p.y,0.); return p+vec3(sin(uT*1.1+p.y*.8+p.x*.5)+.4*sin(uT*2.7+p.x*2.),0.,.5*sin(uT*.9+p.z))*uWind*h*h*.004; }
vec4 clip(vec3 P){ vec3 d=P-uRo; vec3 v=vec3(dot(d,uCam[0]),dot(d,uCam[1]),dot(d,uCam[2])); vZ=v.z; return vec4(v.x*uF*uR.y/uR.x-2.*uJ.x/uR.x*v.z,v.y*uF-2.*uJ.y/uR.y*v.z,(v.z*100.05-10.)/99.95,v.z); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler3D; `;
const LIT = `uniform vec3 uL,uLc,uAmb,uPl,uPlc,uBird; uniform sampler2D uDepth; uniform vec2 uR; in float vZ; in vec3 vP; out vec4 o; void occ(){ float z=texture(uDepth,gl_FragCoord.xy/uR).a; if(z>0.&&vZ>z+.03) discard; }
vec3 pl(vec3 n,float w){ vec3 d=uPl-vP; float r=dot(d,d); vec3 e=uBird-vP; float q=dot(e,e); return uPlc*(w+(1.-w)*max(dot(n,normalize(d)),0.))/(r+.3)+vec3(1.,.6,.22)*.5*(w+(1.-w)*max(dot(n,normalize(e)),0.))/(q+.12); }`;
const pSeg = prog(HEAD+LIT+`in vec2 vU; in float vS,vR; uniform sampler3D uN3; uniform float uT,uGlow,uWave; uniform vec3 uSide; uniform mat3 uCam; in vec3 vSd;
void main(){ occ(); float u=vU.x; vec3 f=-uCam[2]; vec3 n=normalize(vSd*u+f*sqrt(max(1.-u*u,0.))); float b=texture(uN3,vP*vec3(.20,.05,.20)*1.6).r*.6+texture(uN3,vP*vec3(.7,.14,.7)).r*.4; vec3 alb=mix(vec3(.035,.020,.014),vec3(.20,.125,.085),b);
 vec3 c=alb*(uLc*max(dot(n,uL)*.8+.2,0.)+uAmb*(.6+.4*n.y)+pl(n,.15)); float w=exp(-pow((vS-uWave)*1.1,2.)); float pulse=.55+.45*sin(vS*9.-uT*7.); float vein=smoothstep(.45,.75,b);
 c+=vec3(1.,.56,.16)*(uGlow*(.35+.65*vein)*(.55+.45*pulse)*1.5+w*2.6*(.3+.7*vein)*step(.0001,uWave)); o=vec4(c,1.); }`,
HEAD+`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 t; out vec2 vU; out vec3 vP,vSd; out float vS,vR; ${CLIP}
void main(){ float g=clamp((uGrow-t.x)/t.y,0.,1.); float age=clamp((uGrow-t.x)*.55+.12,0.,1.); vec3 A=wind(a.xyz)*uS+uO,B=wind(b.xyz)*uS+uO; vec3 P=mix(A,B,q.y*g*1.02); float r=mix(a.w,b.w,q.y)*uS*mix(.25,1.,age)*step(.0001,g);
 vec3 sd=normalize(cross(B-A,P-uRo)+1e-6); P+=sd*q.x*r; vP=P; vSd=sd; vU=q; vS=mix(t.z,t.w,q.y); vR=r; gl_Position=clip(P); }`);
const PETAL = `float flower(vec2 q,out float r,out float a){ r=length(q); a=atan(q.y,q.x); float k=abs(cos(a*2.5)); float e=.52+.44*pow(k,.45)-.07*smoothstep(.90,1.,k); return e-r; }`;
const pHoa = prog(HEAD+LIT+PETAL+`in vec2 vQ; in vec4 vD; in vec3 vN; uniform vec3 uTone;
void main(){ float r,a; float d=flower(vQ,r,a); if(d<0.) discard; occ(); vec3 rim=mix(vec3(1.,.60,.66),vec3(1.,.80,.82),vD.x),inn=mix(vec3(.90,.16,.30),vec3(.97,.36,.48),vD.y); vec3 alb=mix(inn,rim,smoothstep(.05,.62,r)); alb*=.90+.10*cos(a*5.)-.10*pow(abs(sin(a*12.)),8.)*smoothstep(.15,.5,r); alb*=uTone;
 vec3 n=vN; float nl=dot(n,uL); vec3 c=alb*(uLc*(max(nl,0.)*.75+max(-nl,0.)*.55+.12)+uAmb*(.65+.35*n.y)+pl(n,.4)); c*=.72+.28*smoothstep(0.,.25,r);
 float st=step(r,.34)*step(.80,cos(a*16.+vD.z))*smoothstep(.05,.12,r); c=mix(c,vec3(1.,.72,.25)*(uLc*.5+uAmb+pl(n,.5)),max(st*.8,step(r,.085))); o=vec4(c,1.); }`,
HEAD+`layout(location=0) in vec2 q; layout(location=1) in vec4 p; layout(location=2) in vec4 n; layout(location=3) in vec4 d; out vec2 vQ; out vec4 vD; out vec3 vP,vN; uniform float uBloomT; ${CLIP}
void main(){ float k=clamp((uGrow-n.w)/.8,0.,1.); float s=k*k*(3.-2.*k)*(1.+.25*sin(k*3.14)); vec3 N=normalize(n.xyz); vec3 f=normalize(uRo-(p.xyz*uS+uO)); N=normalize(N+f*.55); vec3 u=normalize(cross(abs(N.y)<.95?vec3(0,1,0):vec3(1,0,0),N)),v=cross(N,u); float c=cos(d.z),z=sin(d.z); vec2 e=mat2(c,-z,z,c)*q; 
 vec3 P=wind(p.xyz)*uS+uO+(u*e.x+v*e.y+N*.35*(dot(q,q)-.5)*.5)*p.w*s*uS*1.25; vP=P; vN=N; vQ=q; vD=d; gl_Position=s>0.?clip(P):vec4(9.,9.,9.,1.); }`);
// cánh hoa rơi
const petals = (() => { const r = rng(31), n = 2600, a = new Float32Array(n*4), b = new Float32Array(n*4); for (let i = 0; i < n*4; i++) { a[i] = r(); b[i] = r(); } return { v: vao({ 0: [new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], 1: [a, 4, 1], 2: [b, 4, 1] }), n }; })();
const pPetal = prog(HEAD+LIT+`in vec2 vQ; in vec4 vD; in vec3 vN; in float vA;
void main(){ vec2 q=vQ; q.y+=.15; float d=length(q*vec2(1.25,.92))-.72+.18*smoothstep(.25,0.,abs(q.x))*step(.4,q.y); if(d>0.) discard; occ(); vec3 alb=mix(vec3(1.,.42,.52),vec3(1.,.78,.80),vD.x*.6+.4*smoothstep(-.6,.7,q.y)); float nl=dot(vN,uL); o=vec4(alb*(uLc*(abs(nl)*.7+.15)+uAmb+pl(vN,.5)),1.); }`,
HEAD+`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; out vec2 vQ; out vec4 vD; out vec3 vP,vN; out float vA; uniform vec3 uBox,uBoxO; uniform float uSz,uRate; ${CLIP}
void main(){ float life=6.+4.*b.x; float ph=a.w+uT/life; float k=fract(ph),c=floor(ph); vec3 h=fract(a.xyz+c*vec3(.618,.755,.57)); vec3 P=uBoxO+vec3((h.x-.5)*uBox.x,uBox.y*(1.-k),(h.z-.5)*uBox.z); P.x+=.45*sin(uT*.9+b.y*6.3+k*9.)+uWind*.25*k; P.z+=.3*cos(uT*.8+b.z*6.3); P.y+=.12*sin(uT*2.1+b.w*6.3);
 float r1=uT*(1.5+2.*b.y)+b.z*6.3,r2=uT*(1.1+1.7*b.x)+b.w*6.3; vec3 u=vec3(cos(r1),sin(r1)*cos(r2),sin(r1)*sin(r2)),v=vec3(-sin(r1)*cos(r2*.7),cos(r1),sin(r2*.7)); v=normalize(v-u*dot(u,v)); vN=cross(u,v); float on=step(a.y*.999,uRate)*smoothstep(0.,.04,k); P+=(u*q.x+v*q.y)*uSz*(.7+.6*b.w)*on; vP=P; vQ=q; vD=b; vA=on; gl_Position=on>0.?clip(P):vec4(9.,9.,9.,1.); }`);
function light(cam, o) { return { uRo: cam.ro, uCam: cam.m, uF: cam.f, uR: [W, H], uJ: ctx.J, uDepth: E.A.tex, uL: o.L, uLc: o.Lc, uAmb: o.amb, uPl: o.pl || [0, 0, 0], uPlc: o.plc || [0, 0, 0], uBird: o.bird || [0, -99, 0], uT: o.t, uWind: o.wind || 0, uS: o.s || 1, uO: o.o || [0, 0, 0], uN3: noise3 }; }
function mesh(fn) { gl.bindFramebuffer(gl.FRAMEBUFFER, E.C.fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); fn(); gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, E.A.fb); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); use(pOver, { a: E.C.tex, uR: [W, H] }); E.tri(); gl.disable(gl.BLEND); }
const pOver = prog(E.HDR+'uniform sampler2D a; void main(){o=texture(a,gl_FragCoord.xy/uR);}');
const inst = (v, n) => { gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
E.tree = { makeTree, mesh, drawSeg: (T, cam, o) => { use(pSeg, { ...light(cam, o), uGrow: o.grow, uGlow: o.glow || 0, uWave: o.wave || 0 }); inst(T.seg, T.nSeg); },
  drawHoa: (T, cam, o) => { use(pHoa, { ...light(cam, o), uGrow: o.grow, uTone: o.tone || [1, 1, 1] }); inst(T.hoa, T.nHoa); },
  drawPetals: (cam, o) => { use(pPetal, { ...light(cam, o), uBox: o.box, uBoxO: o.boxO, uSz: o.sz, uRate: o.rate }); inst(petals.v, petals.n); } };
})();
