// Cảnh 8 và 9: giao thừa bên hồ, Tháp Rùa, pháo hoa soi bóng nước, rồi ngàn chiếc đèn trời.
(() => {
const { gl, COMMON, prog, use, bind, clear, tri, std, camera, bird, path, sstep, clamp, mix, portrait, V, sparks } = E;
const P = prog(COMMON+`out vec4 o; uniform sampler2D uFw; uniform vec3 uFc,uFp; uniform float uLan; const vec3 TP=vec3(0.,.30,15.5);
float bx(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float arch(vec2 p,float w,float h){ p.x=abs(p.x); float d=max(p.x-w,p.y-h); d=max(d,-p.y); vec2 c=vec2(-w*.55,h); float r=w*1.55; float a=p.y>h?length(p-c)-r:1e3; a=max(a,h-p.y); return min(d,a); }
float tier(vec3 p,vec3 b,int nx,int nz,float aw,float ah){ float d=bx(p-vec3(0,b.y,0),b); float px=p.x,pz=p.z; float sx=2.*b.x/float(nx),sz=2.*b.z/float(nz); float u=nx==1?px:px-sx*(clamp(floor(px/sx+(nx==3?.5:0.)),nx==3?-1.:-1.,nx==3?1.:0.)+(nx==3?0.:.5)); float v=nz==1?pz:pz-sz*(clamp(floor(pz/sz),-1.,0.)+.5); d=max(d,-arch(vec2(u,p.y-.05),aw,ah)); d=max(d,-arch(vec2(v,p.y-.05),aw*.95,ah)); d=min(d,bx(p-vec3(0,b.y*2.,0),vec3(b.x+.07,.035,b.z+.07))-.008); d=min(d,bx(p-vec3(0,b.y*2.-.085,0),vec3(b.x+.035,.02,b.z+.035))); d=min(d,bx(p-vec3(0,.02,0),vec3(b.x+.05,.045,b.z+.05))); return d; }
vec2 map(vec3 p){ vec3 q=p-TP; float isl=(length(q*vec3(.42,1.5,.60)+vec3(0,.42,0))-1.12+.10*(n3(p*2.3)-.5)+.05*(n3(p*7.)-.5))*.55; vec2 r=vec2(isl,1.); float B=bx(q-vec3(0,1.6,0),vec3(1.2,1.8,1.)); if(B>.5){ if(B<r.x) r=vec2(B,2.); return r; } q.y-=.16;
 float d=tier(q,vec3(1.02,.50,.74),3,2,.185,.44); vec3 a=q-vec3(0,1.04,0); d=min(d,tier(a,vec3(.78,.39,.58),3,2,.145,.32)); a.y-=.82; d=min(d,tier(a,vec3(.48,.32,.33),1,1,.14,.26)); a.y-=.68; float rf=bx(a-vec3(0,.10,0),vec3(.40-.55*max(a.y,0.),.14,.27-.35*max(a.y,0.)))*.7; vec3 e=vec3(abs(a.x)-.44,a.y-.03-.10*smoothstep(.0,.12,abs(a.x)-.34),abs(a.z)-.30); rf=min(rf,bx(vec3(a.x,a.y-.01-.22*pow(abs(a.x)/.5,4.),a.z),vec3(.52,.022,.37))); d=min(d,rf); vec3 f=a-vec3(0,.30,0); d=min(d,max(length(f.xz)-.030,abs(f.y)-.12)); if(d<r.x) r=vec2(d,2.);
 return r; }
vec3 nor(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
vec3 fw(vec3 d,float l){ float z=dot(d,uCam[2]); if(z<=.05) return vec3(0); vec2 s=vec2(dot(d,uCam[0]),dot(d,uCam[1]))*uF/z; s.x*=uR.y/uR.x; s=s*.5+.5; vec2 e=smoothstep(vec2(0),vec2(.02),s)*smoothstep(vec2(1),vec2(.98),s); return textureLod(uFw,s,l).rgb*e.x*e.y; }
vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.075,.050,.085),vec3(.012,.016,.045),smoothstep(0.,.40,y)); vec3 fd=normalize(uFp-uRo); float g=sat(dot(d,fd)); float sm=fbm(d.xy*vec2(5.,7.)/max(d.z,.2)+vec2(uT*.05,0.)); c+=uFc*vec3(.95,.78,1.)*(.010+.060*pow(g,10.)*(.2+1.5*sm*sm)); c+=vec3(.16,.060,.018)*uLan*exp(-y*3.2);
 vec2 u=vec2(atan(d.x,d.z),asin(d.y))*62.; vec2 i=floor(u),f=fract(u)-.5,r=h22(i); f-=(r-.5)*.7; float b=h21(i+7.); c+=vec3(.8,.9,1.1)*step(.84,r.x)*exp(-dot(f,f)*130.)*(.15+1.0*b*b*b)*smoothstep(.1,.5,y)*(.7+.3*sin(uT*3.+b*50.));
 float a=atan(d.x,d.z)*9.; float H=.030+.030*fbm(vec2(a*1.3,1.))+.020*vn(vec2(a*7.,3.)); float bl=.022+.055*step(.45,h21(vec2(floor(a*2.6),2.)))*h21(vec2(floor(a*2.6),5.)); float far=step(y,bl); vec2 w=vec2(a*30.,y*330.); float wi=step(.58,h21(floor(w)))*step(.25,fract(w.x))*step(.3,fract(w.y)); vec3 bc=vec3(.014,.014,.028)+vec3(1.,.66,.30)*wi*.50*(.4+.8*h21(floor(w)+3.)); c=mix(c,bc+uFc*.02,far*.95); c=mix(c,vec3(.006,.010,.010)+uFc*vec3(.014,.018,.012)*(.5+vn(vec2(a*40.,y*300.))),smoothstep(H+.002,H-.002,y)); 
 vec2 l=vec2(fract(a*3.1)-.5,(y-.010)*60.); float id=h21(vec2(floor(a*3.1),9.)); c+=mix(vec3(1.,.62,.25),vec3(1.,.25,.12),step(.72,id))*exp(-dot(l*vec2(1.,1.)*5.,l*5.))*1.5*step(.25,id); return c; }
vec3 shade(vec3 p,vec3 n,vec3 rd,float id){ vec3 a=id<1.5?mix(vec3(.030,.055,.018),vec3(.10,.12,.035),n3(p*9.)):mix(vec3(.34,.29,.21),vec3(.55,.49,.38),n3(p*5.))*(.62+.5*n3(p*vec3(14.,3.,14.))); vec3 fl=normalize(uFp-p); vec3 c=a*(vec3(.030,.035,.060)+uFc*(.34*sat(dot(n,fl)*.8+.2)+.05)); vec3 q=p-TP; float hz=q.y; 
 if(id>1.5){ vec3 l1=vec3(0.,.10,-1.9)-q; float fu=sat(dot(n,normalize(l1))*.7+.3); c+=a*vec3(1.,.60,.24)*fu*1.45*exp(-hz*.55); float ins=step(abs(q.x),.95)*step(abs(q.z),.60)*step(n.z,.2)*0.; c+=ins; vec3 qi=q; float deep=smoothstep(.74,.60,abs(q.z))*smoothstep(1.02,.9,abs(q.x)); c+=a*vec3(1.,.42,.12)*deep*1.9; } else c+=a*vec3(1.,.60,.24)*.55*exp(-dot(q.xz,q.xz)*.5); return c+a*vec3(1.,.42,.12)*uLan*.35; }
float march(vec3 ro,vec3 rd,float t,int n,out float id){ id=0.; for(int i=0;i<n;i++){ vec3 p=ro+rd*t; vec2 d=map(p); if(d.x<.0009*t){id=d.y;return t;} t+=d.x; if(t>32.) break; } return -1.; }
void main(){ vec3 rd=rayDir(),ro=uRo; float id; float tw=rd.y<0.?-ro.y/rd.y:1e3; float t=march(ro,rd,1.,110,id); vec3 c; float zz=0.; if(t>tw) t=-1.;
 if(t>0.){ zz=t; vec3 p=ro+rd*t; c=shade(p,nor(p,.0007*t),rd,id); }
 else if(rd.y<-.0008){ zz=tw; vec3 p=ro+rd*tw; vec2 w=p.xz; float ff=1./(1.+tw*.045); vec2 g=vec2(vn(w*vec2(1.1,3.2)+uT*.5)-.5,vn(w*vec2(1.0,2.9)+17.-uT*.45)-.5)*.060+vec2(vn(w*vec2(4.,11.)+uT*1.2)-.5,vn(w*vec2(4.,11.)+9.-uT*1.1)-.5)*.060; vec3 n=normalize(vec3(g.x*ff*.8,1.,g.y*ff)); vec3 r=reflect(rd,n); r.y=abs(r.y)+.001; r=normalize(r); float i2; float t2=march(p,r,.05,60,i2); vec3 rc; if(t2>0.) { vec3 q=p+r*t2; rc=shade(q,nor(q,.01),r,i2); } else rc=sky(r)+fw(r,0.)*1.0; 
  float fr=.03+.97*pow(1.-sat(dot(-rd,n)),5.); fr=mix(fr,1.,.35); c=mix(vec3(.006,.014,.018)+uFc*.006,rc,fr); c=mix(c,sky(vec3(rd.x,.004,rd.z))*.8,(1.-exp(-tw*.006))); }
 else c=sky(rd); 
 o=vec4(c,zz); }`);
let T27, TCM; E.ready.push(async () => { T27 = sparks.textPts(['2027'], 30000, s => `800 ${s}px "BV"`); TCM = sparks.textPts(portrait ? ['CHÚC MỪNG', 'NĂM MỚI'] : ['CHÚC MỪNG NĂM MỚI'], 46000, s => `800 ${s}px "BV"`); });
const cp = path([[65.5, 0, 1.15, -2.6], [70, .25, 1.35, -1.6], [76, -.25, 1.6, -.3], [81, 0, 1.9, .6], [88, .5, 2.5, 1.2], [99.5, 1.0, 3.6, 1.0]]);
const pitch = path([[65.5, .30], [68, .345], [76, .36], [81, .34], [86, .33], [93, .42], [99.5, .50]]);
const pos = path([[81.5, 8, 8.5, 20], [83.5, 4.4, 5.0, 16], [85.2, 1.2, 4.4, 12.6], [87, -2.2, 4.9, 14], [88.6, -2.0, 6.0, 17.5], [90.2, 1.2, 7.2, 17.8], [91.8, 2.6, 9.0, 15], [93.6, .6, 12.5, 13], [96, -.5, 17, 13]]);
function draw(t, L) {
  const ro = cp(t), a = pitch(t)[0]*(portrait ? 1 : .62), cam = camera(ro, [ro[0]*.4, ro[1]+Math.tan(a)*10, ro[2]+10], portrait ? 1.35 : 1.5), D = 30, b = pos(t);
  const wide = portrait ? .5625/1.35*2*D*.90 : 1.7778/1.5*2*D*.60, at = el => [ro[0]*.4, ro[1]+Math.tan(el)*D, ro[2]+D], el = portrait ? .70 : .60, lan = sstep(80.2, 84, t), F = sparks.flash(t);
  const lights = (dep, g) => {
    sparks.fireworks(cam, dep, t, g);
    sparks.text(T27, cam, dep, t, { c: at(el), w: wide*(portrait ? .98 : .5), k: clamp((t-67.35)/1.1), o: Math.max(0, t-71.3), g: .40*g, ps: .0040, c0: at(el-.05) });
    sparks.text(TCM, cam, dep, t, { c: at(el-.02), w: wide, k: clamp((t-72.6)/1.3), o: Math.max(0, t-79.9), g: .46*g, ps: .0034, a: [1, .46, .13], c0: at(el-.2) });
    sparks.lanterns(cam, dep, t, 80.6, lan*g*(1-.45*sstep(92.4, 93.4, t)));
  };
  bind(E.C); clear(); lights(E.rtNone.tex, 1);
  bind(E.A); use(P, { ...std(t, L, cam, b), uFw: E.C, uFc: F.c, uFp: F.p, uLan: lan }); tri();
  bind(E.B); lights(E.A.tex, 1);
  if (t > 81.6 && t < 95) bird(cam, E.A.tex, t, pos, { scale: .95, gain: .8*sstep(81.8, 82.6, t), flap: t*4.6, life: 2.4, soft: 2, dis: sstep(91.6, 94.6, t)*1.25, glide: sstep(85.2, 86, t)*(1-sstep(87.6, 88.4, t)) });
}
E.scenes.push({ id: 'phao', draw, flash: t => { const k = Math.exp(-(t-66)*3.4); return [k*1.9, k*1.25, k*.65]; } });
E.scenes.push({ id: 'den', draw });
})();
