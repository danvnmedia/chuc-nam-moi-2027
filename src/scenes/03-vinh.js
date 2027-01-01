// Cảnh 4: vịnh đá vôi lúc mặt trời lên, thuyền buồm, chim bay sát mặt nước.
(() => {
const { gl, COMMON, prog, use, bind, tri, std, camera, bird, path, sstep, clamp, portrait, V } = E;
const P = prog(COMMON+`out vec4 o;
const vec3 L=normalize(vec3(.030,.165,1.));
const int NK=17; const vec4 K[NK]=vec4[NK](vec4(-4.9,11.5,1.55,5.2),vec4(5.3,13.5,1.9,6.6),vec4(-7.6,17.,2.3,7.6),vec4(8.6,21.,2.5,8.2),vec4(2.9,24.5,1.35,5.0),vec4(-4.4,27.,1.75,8.4),vec4(-11.,30.,3.,9.5),vec4(5.9,34.,2.4,9.6),vec4(1.5,42.,1.8,5.4),vec4(-8.,45.,3.2,11.5),vec4(13.,40.,3.4,12.),vec4(-3.4,56.,2.3,8.2),vec4(8.,60.,3.6,13.),vec4(-15.,62.,4.4,14.),vec4(19.,66.,4.6,15.),vec4(3.,80.,4.,10.),vec4(-9.,86.,5.,14.));
uniform vec4 uBt[3]; 
float karst(vec3 p,vec4 k){ vec2 q=p.xz-k.xy; float b=length(q)-k.z*1.45; if(b>.9) return b*.9; float y=p.y/k.w; float sd=k.x*3.1;
 float n=(n3(p*.75+sd)-.5)*1.0+(n3(p*vec3(2.1,.55,2.1)+sd)-.5)*.62+(n3(p*vec3(4.6,1.3,4.6))-.5)*.26+(n3(p*9.)-.5)*.09;
 float pr=k.z*(1.-.16*y+.13*sin(p.y*.8+sd))*sqrt(sat(1.-pow(max(y,0.),3.2)))-.24*exp(-abs(p.y-.12)*5.); float d=length(q)-pr-n*k.z*.42; return max(d,p.y-k.w*(1.02+.1*n))*.52; }
mat2 bR(float a){return rot(a);}
float sail(vec3 q,vec2 o,float h,float w,float lean){ q.xy-=o; q.x-=lean*q.y; float y=q.y/h; float l=-w*(.42+.10*sin(y*3.1)),r=w*(.60-.42*y*y+.16*sin(y*3.)); float d=max(max(l-q.x,q.x-r),max(-q.y,q.y-h-.16*(q.x-l)));
 float u=sat((q.x-l)/(r-l)); float z=q.z-.16*w*sin(PI*u)*(.6+.4*sin(y*PI)); return max(d,abs(z)-.008-.006*abs(sin(y*22.)))*.7; }
vec2 boat(vec3 p,vec4 b){ vec3 q=p-vec3(b.x,0.,b.y); q.xz=bR(b.z)*q.xz; q/=b.w; float B=length(q-vec3(0,.9,0))-1.75; if(B>.6) return vec2(B*b.w,0.); q.y+=.03*sin(uT*1.3+b.x); q.xy=rot(.03*sin(uT*1.1+b.y))*q.xy;
 float sh=.10*q.x*q.x; float hw=.25*sqrt(sat(1.-pow(abs(q.x)/1.08,2.6))); float hull=max(abs(q.z)-hw*smoothstep(-.25,.18,q.y),max(q.y-.17-sh,-q.y-.2)); hull=max(hull,abs(q.x)-1.08)*.7;
 vec3 c=abs(q-vec3(-.28,.30,0))-vec3(.36,.11,.155); float cab=max(c.x,max(c.y,c.z)); vec3 c2=abs(q-vec3(-.28,.43,0))-vec3(.42,.018,.20); cab=min(cab,max(c2.x,max(c2.y,c2.z)));
 float ms=min(min(length(q.xz-vec2(.18,0.))-.016,length(q.xz-vec2(-.55,0.))-.014),length(q.xz-vec2(.78,0.))-.012); ms=max(ms,q.y-1.85+.7*abs(q.x-.18));
 float s=min(sail(q,vec2(.18,.46),1.28,.72,0.),min(sail(q,vec2(-.62,.56),.92,.50,-.06),sail(q,vec2(.80,.36),.84,.44,.10))); float d=min(min(hull,cab),ms); vec2 r=d<s?vec2(d,d==cab?2.:1.):vec2(s,3.); r.x*=b.w; return r; }
vec2 map(vec3 p){ vec2 r=vec2(1e3,0.); for(int i=0;i<NK;i++){ float d=karst(p,K[i]); if(d<r.x) r=vec2(d,9.);} for(int i=0;i<3;i++){ vec2 b=boat(p,uBt[i]); if(b.x<r.x) r=b; } return r; }
vec3 nor(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
vec3 sky(vec3 d){ float y=max(d.y,0.); float g=sat(dot(d,L)); vec3 c=mix(vec3(1.30,.70,.42),vec3(.72,.52,.56),smoothstep(0.,.18,y)); c=mix(c,vec3(.20,.33,.55),smoothstep(.10,.75,y)); 
 vec2 q=d.xz/(y+.16); float cl=smoothstep(.45,.85,fbm(q*vec2(.5,1.1)+2.+uT*.008)); c=mix(c,vec3(1.35,.70,.52),cl*.55*smoothstep(.03,.2,y)*(1.-.6*smoothstep(.3,.8,y))); c+=vec3(1.5,.66,.24)*(.5*pow(g,9.)+1.1*pow(g,70.)); float a=acos(min(dot(d,L),1.)); c+=vec3(9.,5.2,2.4)*smoothstep(.052,.049,a); return c; }
vec3 fogc(vec3 rd){ float g=sat(dot(normalize(vec3(rd.x,.05,rd.z)),L)); return mix(vec3(.66,.55,.60),vec3(1.50,.84,.46),pow(g,6.)); }
vec3 shade(vec3 p,vec3 rd,float t,float id,float lo){ vec3 n=nor(p,.0015*t+.002); float dif=sat(dot(n,L)),am=.5+.5*n.y; vec3 c; float sh=1.; if(lo<.5){ float s=.1; for(int i=0;i<16;i++){ float d=map(p+L*s).x; sh=min(sh,sat(8.*d/s)); s+=clamp(d,.06,.9); if(sh<.01) break; } }
 if(id>8.){ float v=n3(p*vec3(3.,.7,3.)); vec3 rock=mix(vec3(.24,.21,.19),vec3(.50,.45,.40),v); rock*=.6+.6*n3(p*vec3(7.,1.2,7.)); float gr=smoothstep(.10,.50,n.y+.55*(n3(p*2.3)-.5)+.25*(n3(p*8.)-.5)); vec3 tr=mix(vec3(.028,.060,.020),vec3(.11,.15,.035),n3(p*11.)); vec3 a=mix(rock,tr,gr*.92); a=mix(a,vec3(.07,.06,.05),smoothstep(.35,.10,p.y)); c=a*(vec3(3.2,1.8,1.)*dif*sh+vec3(.34,.38,.52)*am+vec3(.5,.3,.2)*.35*sat(-n.y+.2)); }
 else if(id>2.5){ vec3 a=vec3(.60,.13,.035); float tl=pow(sat(dot(rd,L)),3.); c=a*(vec3(3.,1.7,.95)*(abs(dot(n,L))*.55*sh+.60*tl)+vec3(.34,.36,.48)*am*.8); }
 else { vec3 a=id>1.5?vec3(.36,.17,.07):vec3(.17,.075,.035); c=a*(vec3(3.,1.7,.95)*dif*sh+vec3(.34,.38,.5)*am); if(id>1.5) c+=vec3(2.6,1.3,.45)*.5*step(.5,fract(p.x*5.))*step(abs(n.y),.3)*step(p.y,.9); }
 vec3 bq=p-uBird; c+=GOLD*.16/(.2+dot(bq,bq)); return c; }
float fogA(float t,float y){ return 1.-exp(-t*.027*exp(-max(y,0.)*.11)); }
float march(vec3 ro,vec3 rd,float t,float mx,int n,out float id){ id=0.; for(int i=0;i<n;i++){ vec3 p=ro+rd*t; vec2 d=map(p); if(d.x<.0012*t){id=d.y;return t;} t+=d.x; if(t>mx||p.y>15.5&&rd.y>0.) break; } return -1.; }
void main(){ vec3 rd=rayDir(),ro=uRo; float id; float tw=rd.y<0.?-ro.y/rd.y:1e3; float t=march(ro,rd,.1+.02*dith(),min(tw,110.),150,id); vec3 c; float zz=0.; vec3 P,N=vec3(0,1,0); float TT;
 if(t>0.){ P=ro+rd*t; c=mix(shade(P,rd,t,id,0.),fogc(rd),fogA(t,P.y)); zz=t; TT=t; N=vec3(1,0,0); }
 else if(rd.y<-.0005&&tw<400.){ t=tw; P=ro+rd*t; zz=t; TT=t; float ff=1./(1.+t*.10); vec2 w=P.xz; vec2 g=vec2(vn(w*vec2(1.6,3.4)+uT*.55)-.5,vn(w*vec2(1.5,3.1)+17.-uT*.5)-.5)*.075+vec2(vn(w*vec2(6.,12.)+uT*1.3)-.5,vn(w*vec2(6.,12.)+9.-uT*1.2)-.5)*.055;
  vec2 bq=P.xz-uBird.xz; float bl=length(bq); g+=normalize(bq+1e-3)*.05*sin(bl*17.-uT*9.)*exp(-bl*1.7)*exp(-uBird.y*1.3); vec3 n=normalize(vec3(g.x*ff,1.,g.y*ff)); N=n; vec3 r=reflect(rd,n); r.y=abs(r.y)+.002; r=normalize(r); float i2; float t2=march(P+vec3(0,.01,0),r,.05,80.,56,i2); vec3 rc; if(t2>0.){ vec3 q=P+r*t2; rc=mix(shade(q,r,t+t2,i2,1.),fogc(r),fogA(t+t2,q.y)); } else rc=min(sky(r),vec3(7.));
  float fr=.04+.96*pow(1.-sat(dot(-rd,n)),5.); fr=mix(fr,1.,.22); vec3 deep=vec3(.030,.085,.095); c=mix(deep,rc,fr); c=mix(c,fogc(rd),fogA(t,0.)*.72); }
 else { P=ro+rd*300.; TT=300.; c=sky(rd); float hz=exp(-max(rd.y,0.)*14.); c=mix(c,fogc(rd),hz*.75); }
 if(zz>0.) c=mix(build(c,P,N,TT,.95),c,smoothstep(50.,105.,uBuild)*smoothstep(85.,140.,TT)); else { float a=atan(rd.x,rd.z); vec3 w=vec3(.006,.014,.036)+vec3(.12,.35,.7)*max(line(rd.y,.07,px(1.)*1.2),line(a,.12,px(1.)*1.2))*.16; c=mix(c,w,smoothstep(80.,40.,uBuild)); }
 o=vec4(c,zz); }`);
const pos = path([[26, 2.6, 3.4, -3.5], [27.2, 1.9, 2.3, .6], [28.6, .7, 1.15, 4.0], [30, -.5, .62, 7.0], [31.4, -.25, .62, 10.0], [32.9, .9, .95, 13.2], [34.4, .8, 1.9, 17.2], [36.6, -1.0, 4.4, 25]]);
const cp = path([[26.6, .7, 2.9, -2.6], [29, .25, 1.75, .4], [32, -.15, 1.35, 3.3], [36.4, .0, 2.1, 7.8]]);
const none = E.rt(2, 2); 
E.scenes.push({ id: 'vinh', fadeIn: .7, fadeOut: .7, draw(t, L) {
  const ro = cp(t), b = pos(t), cam = camera(ro, [ro[0]*.4+b[0]*.12, ro[1]-.35+(portrait ? .55 : .2), ro[2]+8], portrait ? 1.35 : 1.5, .025*Math.sin(t*.7));
  const bt = [-1.5, 11.5+.05*L, .55, .95, 2.1, 17.0-.06*L, 2.75, 1.05, -.9, 27.0, .35, 1.2];
  bind(E.A); use(P, { ...std(t, L, cam, b), uBt: bt, uBuild: .2+110*Math.pow(clamp((t-27.35)/2.6, 0, 4), 2.3), uBC: [ro[0], 0, ro[2]+1.2] }); tri();
  bind(E.B); const o = { scale: .50, gain: .8, flap: t*5.6, glide: sstep(29.6, 30.4, t)*(1-sstep(32, 32.8, t)), life: 2.0, soft: .5 }; bird(cam, E.A.tex, t, pos, o);
  const e = .05, v0 = V.sub(pos(t+e), pos(t-e)), w = V.norm(v0), u = V.norm(V.cross([0, 1, 0], w)), v = V.cross(w, u), m = a => [a[0], -a[1], a[2]];
  bird(cam, none.tex, t, s => m(pos(s)), { ...o, gain: .22, trail: .25, basis: [...m(u), ...m(v), ...m(w)] });
} });
})();
