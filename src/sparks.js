// Pháo hoa (quỹ đạo giải tích: lực cản + trọng lực), chữ ghép từ tia lửa, đèn trời.
(() => {
const { gl, V, W, H, rng, PVS, PFS, prog, use, vao, mkCanvas, ctx, clamp, sstep } = E;
const NS = 520, NK = 22, NF = NS*NK, fw = (() => { const r = rng(8), D = new Float32Array(NF*4), S = new Float32Array(NF*3); for (let i = 0; i < NS; i++) { const z = 1-2*(i+.5)/NS, a = i*2.39996, q = Math.sqrt(1-z*z), j = .90+.16*r(), s = r(), u = r(); for (let k = 0; k < NK; k++) { D.set([Math.cos(a)*q*j, z*j, Math.sin(a)*q*j, k/NK], (i*NK+k)*4); S.set([s, u, i/NS], (i*NK+k)*3); } } return vao({ 0: [D, 4], 1: [S, 3] }); })();
const pFw = prog(PFS, `#version 300 es
precision highp float; layout(location=0) in vec4 aD; layout(location=1) in vec3 aS; uniform vec3 uC,uA,uB; uniform float uAge,uSz,uSeed,uG; uniform int uK; ${PVS}
mat3 rr(float s){ float a=s*6.28,b=s*17.3; return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b)); }
void main(){ float L=uK==1?4.2:uK==3?2.6:2.1; float tl=uK==1?1.15:uK==3?.85:.42; float a=uAge-aD.w*tl*min(1.,uAge*1.4); vec3 d=rr(uSeed)*aD.xyz; float on=step(0.,a);
 if(uK==2){ d=aS.z<.72?normalize(vec3(aD.x,aD.y*.03,aD.z)):d*.45; d=rr(uSeed+.13)*d; } if(uK==3){ float q=floor(aS.z*14.); float x=q*2.39996,z=1.-1.5*(q+.5)/14.; d=vec3(cos(x)*sqrt(1.-z*z),z,sin(x)*sqrt(1.-z*z))*(.93+.12*aS.x); }
 float dr=uK==1?1.15:1.9; vec3 P=uC+d*uSz*5.2*(1.-exp(-a*dr))*(uK==1?1.05:1.); P.y-=(uK==1?.95:.62)*a*a*(1.-.10*a);
 float f=a/L; float g=exp(-f*f*3.2)*(1.-smoothstep(.75,1.,uAge/L))*pow(1.-aD.w,1.5)*on; float tw=uK==4?step(.5,fract(sin(floor(uT*26.)*12.9+aS.x*431.)*438.5))*2.4*smoothstep(.25,.5,f)+1.-smoothstep(.2,.45,f):1.+.9*smoothstep(.45,.8,f)*(sin(uT*40.+aS.y*90.)); if(uK==1) tw*=.7+.5*sin(uT*31.+aS.x*80.);
 vec3 c=mix(vec3(1.,.95,.85)*1.9,mix(uA,uB,smoothstep(.15,.75,f)),smoothstep(0.,.13,a)); if(uK==1) c=mix(vec3(1.,.9,.7)*2.,vec3(1.,.55,.16),smoothstep(0.,.35,a)); emit(P,(.115+.075*aS.y)*(uK==3?1.5:1.)*(1.-.45*aD.w),c*g*max(tw,0.)*uG); }`);
const rise = (() => { const r = rng(4), D = new Float32Array(300*4); for (let i = 0; i < 300; i++) D.set([r(), r(), r(), r()], i*4); return vao({ 0: [D, 4] }); })();
const pRise = prog(PFS, `#version 300 es
precision highp float; layout(location=0) in vec4 aD; uniform vec3 uC; uniform float uAge,uG; ${PVS}
void main(){ float k=uAge-aD.x*aD.x*.38; float e=1.-pow(1.-clamp(k,0.,1.),2.2); vec3 P=vec3(uC.x*(.82+.18*e)+.10*sin(k*22.),uC.y*e,uC.z)+(aD.yzw-.5)*.34*aD.x; P.y-=aD.x*.3; emit(P,.15,vec3(1.,.62,.25)*2.2*pow(1.-aD.x,2.)*step(0.,k)*(.5+aD.y)*uG*(1.-smoothstep(.9,1.,uAge))); }`);
const cu = (cam, t, dep, soft) => ({ uRo: cam.ro, uCam: cam.m, uF: cam.f, uT: t, uR: [W, H], uJ: ctx.J, uDepth: dep, uSoft: soft });
const add = () => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); };
function fireworks(cam, dep, t, gain = 1) { add();
  for (const s of SHELLS) { const a = t-s.t; if (a > -1 && a < 0) { use(pRise, { ...cu(cam, t, dep, 2), uC: s.p, uAge: a+1, uG: gain }); gl.bindVertexArray(rise); gl.drawArrays(gl.POINTS, 0, 300); }
    else if (a >= 0 && a < 4.2) { use(pFw, { ...cu(cam, t, dep, 2), uC: s.p, uA: s.a, uB: s.b, uK: s.k, uAge: a, uSz: s.s, uSeed: s.seed, uG: gain*1.15 }); gl.bindVertexArray(fw); gl.drawArrays(gl.POINTS, 0, NF); } }
  gl.disable(gl.BLEND); }
function flash(t) { let c = [0, 0, 0], p = [0, 0, 0], w = 1e-4; for (const s of SHELLS) { const a = t-s.t; if (a < 0 || a > 2.5) continue; const k = (Math.exp(-a*9)*2.2+Math.exp(-a*1.7)*.8)*s.s; for (let i = 0; i < 3; i++) { c[i] += k*(s.a[i]*.75+.25); p[i] += s.p[i]*k; } w += k; } c = c.map(x => x/(1+x*.30)); return { c, p: p.map(x => x/w) }; }
// chữ ghép từ hạt: lấy mẫu điểm ảnh, ưu tiên viền để chữ sắc nét
function textPts(lines, n, font, cap = 620) { const w = 1600, lh = 820, c = mkCanvas(w, lh*lines.length+80), g = c.getContext('2d', { willReadFrequently: true }); let fs = 340; g.font = font(fs); const m = Math.max(...lines.map(l => g.measureText(l).width)); fs = Math.min(cap, fs*1500/m); g.font = font(fs); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; const st = fs*1.32, h = Math.ceil(st*lines.length+fs*.3); lines.forEach((l, i) => g.fillText(l, w/2, fs*1.08+st*i));
  const d = g.getImageData(0, 0, w, c.height).data, A = (x, y) => d[(y*w+x)*4+3], ed = [], fi = []; let y0 = 1e9, y1 = 0; for (let y = 3; y < c.height-3; y++) for (let x = 3; x < w-3; x++) if (A(x, y) > 128) { (A(x-3, y) < 128 || A(x+3, y) < 128 || A(x, y-3) < 128 || A(x, y+3) < 128 ? ed : fi).push(x, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const r = rng(6), P = new Float32Array(n*2), S = new Float32Array(n*4); for (let i = 0; i < n; i++) { const a = r() < .58 ? ed : fi, j = Math.floor(r()*a.length/2); P.set([(a[j*2]+r()-w/2)/w, -(a[j*2+1]+r()-(y0+y1)/2)/w], i*2); S.set([r(), r(), r(), r()], i*4); } return { v: vao({ 0: [P, 2], 1: [S, 4] }), n, asp: (y1-y0)/w }; }
const pTxt = prog(PFS, `#version 300 es
precision highp float; layout(location=0) in vec2 aP; layout(location=1) in vec4 aS; uniform vec3 uC,uX,uY,uC0,uA,uB; uniform float uK,uO,uW,uG,uPs,uGr; ${PVS}
void main(){ float k=clamp((uK-aS.x*.30)/.70,0.,1.); float e=1.-pow(1.-k,4.); vec3 T=uC+uX*aP.x*uW+uY*aP.y*uW; float z=aS.y*2.-1.,a=aS.z*6.283; vec3 d=vec3(cos(a)*sqrt(1.-z*z),z,sin(a)*sqrt(1.-z*z)); vec3 P=mix(uC0+d*uW*.02,T,e)+d*uW*.16*sin(k*3.1416)*(1.-k); P+=uY*.05*uW*sin(k*3.1416);
 P+=(d*.20+(aP.x*uX+aP.y*uY)*.55)*uW*(1.-exp(-uO*1.8)); P.y-=uGr*uW*uO*uO*(.10+.08*aS.w); float fl=.62+.75*pow(.5+.5*sin(uT*(7.+9.*aS.y)+aS.z*60.),5.); float g=step(.0001,uK)*mix(1.5,1.,k)*fl*exp(-uO*1.15)*(1.-smoothstep(1.6,2.8,uO)); emit(P,uPs*uW*(.75+.6*aS.w),mix(uA,uB,aS.w*aS.w)*uG*g); }`);
function text(T, cam, dep, t, o) { if (o.k <= 0) return; add(); use(pTxt, { ...cu(cam, t, dep, 1), uC: o.c, uX: o.x || [1, 0, 0], uY: o.y || [0, 1, 0], uC0: o.c0 || o.c, uA: o.a || [1, .62, .20], uB: o.b || [1, .80, .44], uK: o.k, uO: o.o || 0, uW: o.w, uG: (o.g || 1), uPs: o.ps || .0042, uGr: o.gr ?? 1 }); gl.bindVertexArray(T.v); gl.drawArrays(gl.POINTS, 0, T.n); gl.disable(gl.BLEND); }
// đèn trời
if (!E.portrait) for (const s of SHELLS) s.p[0] *= 1.7;
const NL = E.portrait ? 1100 : 1900, lan = (() => { const r = rng(21), A = new Float32Array(NL*4), B = new Float32Array(NL*4); for (let i = 0; i < NL*4; i++) { A[i] = r(); B[i] = r(); } return vao({ 0: [new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], 1: [A, 4, 1], 2: [B, 4, 1] }); })();
const pLan = prog(`#version 300 es
precision highp float; in vec2 vQ; in vec4 vD; in float vZ,vG; uniform sampler2D uDepth; uniform vec2 uR; uniform float uT; out vec4 o;
void main(){ float z=texture(uDepth,gl_FragCoord.xy/uR).a; if(z>0.&&vZ>z) discard; vec2 q=vQ*1.5; float y=q.y; float w=mix(.52,.86,smoothstep(-1.,.35,y)); w*=sqrt(clamp(1.-pow(max(y-.35,0.)/.75,2.4),0.,1.)); float d=max(abs(q.x)-w,-1.-y); float aa=fwidth(q.y)*.9+.01; float m=smoothstep(aa,-aa,d)*step(y,1.1); float fl=.85+.15*sin(uT*(6.+vD.x*5.)+vD.y*40.); float hot=exp(-dot(vec2(q.x*1.1,(y+.72)*.9),vec2(q.x*1.1,(y+.72)*.9))*1.7); float rib=1.-.16*smoothstep(.06,.0,abs(abs(q.x)-w*.48)); float side=sqrt(max(1.-q.x*q.x/(w*w+.001),0.)); vec3 c=mix(vec3(.72,.13,.022),vec3(2.6,1.15,.28),hot)*fl*rib*(.5+.5*side)*.82; float halo=exp(-dot(vQ,vQ)*3.6)*.045*max(0.,1.-dot(vQ,vQ)*.5); o=vec4((c*m+vec3(1.,.38,.09)*halo)*vG,0.); }`, `#version 300 es
precision highp float; layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform vec3 uRo; uniform mat3 uCam; uniform float uF,uT,uT0,uG,uSp; uniform vec2 uR,uJ; out vec2 vQ; out vec4 vD; out float vZ,vG;
void main(){ float born=uT0+a.w*a.w*9.-2.5; float s=uT-born; float z=mix(7.,62.,pow(a.y,.72)); float sp=.62+.5*b.y; vec3 P=vec3((a.x-.5)*z*uSp+.5*sin(uT*.35+b.z*9.)+.10*s,-1.2+sp*max(s,0.)*(.75+z*.018),z); float sw=.10*sin(uT*.9+b.w*20.); float S=.34+.10*b.x; vec3 d=P-uRo; vec3 v=vec3(dot(d,uCam[0]),dot(d,uCam[1]),dot(d,uCam[2])); vec2 e=q*S*1.5; e=vec2(e.x*cos(sw)-e.y*sin(sw),e.x*sin(sw)+e.y*cos(sw)); v.xy+=e; vQ=q; vD=b; vZ=v.z; vG=uG*smoothstep(0.,1.5,s)*step(0.,P.y-.3)*mix(1.,.55,z/62.); vec2 p=v.xy*uF/v.z; p.x*=uR.y/uR.x; p-=2.*uJ/uR; gl_Position=v.z>.3&&vG>0.?vec4(p,0.,1.):vec4(9.,9.,0.,1.); }`);
function lanterns(cam, dep, t, t0, g) { if (g <= 0) return; add(); use(pLan, { uRo: cam.ro, uCam: cam.m, uF: cam.f, uT: t, uT0: t0, uG: g, uSp: E.portrait ? 1.5 : 2.9, uR: [W, H], uJ: ctx.J, uDepth: dep }); gl.bindVertexArray(lan); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NL); gl.disable(gl.BLEND); }
E.sparks = { fireworks, flash, textPts, text, lanterns };
})();
