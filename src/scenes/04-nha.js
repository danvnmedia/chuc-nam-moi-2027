// Cảnh 5: nhà ba gian đêm cuối năm. Sân gạch ướt mưa xuân, đèn lồng, câu đối, nồi bánh chưng; chim bay tới đâu đèn sáng tới đó.
(() => {
const { gl, COMMON, prog, use, bind, tri, std, camera, bird, glows, path, sstep, clamp, portrait, V, rng, mkCanvas, canvasTex, tree } = E;
let banner, grove;
const P = prog(COMMON+`out vec4 o; uniform sampler2D uBan,uGro; uniform float uOn,uFire;
const vec3 FP=vec3(-1.36,.26,-3.75); 
float bx(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float cy(vec3 p,float r,float h){ vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float gate(float x){ return smoothstep(0.,1.,uOn*1.6-abs(x)*.17); }
vec3 lanP(int i){ float x=i==0?-2.25:i==1?2.25:i==2?-3.95:3.95; return vec3(x+.03*sin(uT*1.2+x),i<2?2.02:2.10,-.42); }
float roofTop(float x,float u){ return 4.25-1.72*pow(u,.86)+.30*pow(abs(x)/4.3,7.)*u; }
vec2 map(vec3 p){ vec2 r=vec2(p.y,1.); float d;
 d=bx(p-vec3(0,.16,1.7),vec3(4.1,.16,2.25))-.02; if(d<r.x) r=vec2(d,2.); d=bx(p-vec3(0,.07,-.85),vec3(1.3,.07,.34))-.015; if(d<r.x) r=vec2(d,2.);
 d=bx(p-vec3(0,1.6,2.45),vec3(3.75,1.35,1.45)); if(d<r.x) r=vec2(d,3.);
 vec3 q=p; q.x=abs(abs(q.x)-2.25)-1.12; q.z+=.22; d=cy(q-vec3(0,1.45,0),.105,1.2); if(d<r.x) r=vec2(d,4.); d=cy(q-vec3(0,.37,0),.17,.06)-.02; if(d<r.x) r=vec2(d,2.);
 d=bx(p-vec3(0,2.52,-.22),vec3(3.75,.10,.07)); if(d<r.x) r=vec2(d,4.);
 { float x=p.x,uu=abs(p.z-1.62)/2.35; float u=uu; if(abs(x)<5.&&u<1.3&&p.y>1.8){ float y=roofTop(x,min(u,1.)); y+=.05*abs(sin(x*13.))+.035*fract(u*13.); float h=(p.y-y)*.74; d=max(max(h,-h-.17),max(abs(x)-4.28,(u-1.)*2.35))*.72; } else d=max(bx(p-vec3(0,3.2,1.62),vec3(4.4,1.2,2.5)),.1); if(d<r.x) r=vec2(d,5.); }
 { vec3 b=p-vec3(0,4.34+.20*pow(abs(p.x)/4.2,6.),1.62); d=bx(b,vec3(4.22,.13,.10))-.03; vec3 e=vec3(abs(p.x)-4.10,p.y-4.72,p.z-1.62); d=min(d,bx(e,vec3(.10,.20,.06))-.05); if(d<r.x) r=vec2(d*.8,6.); }
 for(int i=0;i<4;i++){ vec3 l=p-lanP(i); float e=(length(l*vec3(1.,1.18,1.))-.225-.006*cos(atan(l.x,l.z)*14.))*.8; e=min(e,cy(l-vec3(0,.215,0),.085,.03)); e=min(e,cy(l+vec3(0,.215,0),.085,.03)); if(e<r.x) r=vec2(e,7.); e=min(cy(l+vec3(0,.38,0),.026,.13),cy(l-vec3(0,.36,0),.006,.14)); if(e<r.x) r=vec2(e,8.); }
 { vec3 b=p-vec3(2.35,0,-2.35); float h=b.y; float rr=.30+.12*sin(clamp(h*3.6+.25,0.,3.)); d=max(length(b.xz)-rr,abs(h-.33)-.33)*.8; if(d<r.x) r=vec2(d,9.); }
 { vec3 b=p-vec3(-2.05,0,-.95); float rr=.24+.07*h21(vec2(1)); d=max(length(b.xz)-rr-.10*b.y,abs(b.y-.22)-.22)*.9; if(d<r.x) r=vec2(d,9.); vec3 f=b-vec3(0,1.02,0); float w=length(f*vec3(1.,.72,1.))-.50; if(w<.4) w=(w+.16*(n3(f*9.)-.5)+.07*(n3(f*21.)-.5))*.6; if(w<r.x) r=vec2(w,10.); }
 { vec3 b=p-FP; d=min(cy(b-vec3(0,.44,0),.30,.27)-.03,cy(b-vec3(0,.75,0),.335,.022)-.01); d=min(d,bx(b-vec3(0,.81,0),vec3(.06,.035,.02))); if(d<r.x) r=vec2(d,11.); vec3 c=b; float a=atan(c.x,c.z); a=mod(a+.4,2.094)-1.047; c.xz=length(c.xz)*vec2(sin(a),cos(a)); d=bx(c-vec3(0,-.04,.30),vec3(.13,.21,.07))-.02; if(d<r.x) r=vec2(d,12.);
   for(int i=0;i<3;i++){ float f=float(i)*2.2+.5; vec3 g=b+vec3(0,.22,0); g.xz=rot(f)*g.xz; g.z-=.36; d=cy(g.xzy,.042,.32); if(d<r.x) r=vec2(d,13.); } }
 return r; }
vec3 nor(vec3 p,float e){ vec2 k=vec2(1,-1); return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x); }
vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.36,.19,.17),vec3(.085,.115,.24),smoothstep(0.,.24,y)); c=mix(c,vec3(.010,.020,.062),smoothstep(.15,.85,y)); vec2 u=vec2(atan(d.x,d.z),asin(d.y))*62.; vec2 i=floor(u),f=fract(u)-.5,r=h22(i); f-=(r-.5)*.7; float b=h21(i+7.); c+=vec3(.8,.9,1.1)*step(.84,r.x)*exp(-dot(f,f)*120.)*(.2+1.3*b*b*b)*smoothstep(.12,.5,y)*(.7+.3*sin(uT*3.*(.5+b)+b*50.));
 float cl=smoothstep(.45,.8,fbm(d.xz/(y+.2)*vec2(.7,1.3)+uT*.01)); return mix(c,vec3(.17,.12,.17),cl*.5*smoothstep(.02,.2,y)); }
vec3 back(vec3 ro,vec3 rd){ vec3 c=sky(rd); for(int i=1;i>=0;i--){ float z=i==1?13.:6.2; float t=(z-ro.z)/rd.z; if(t<0.) continue; vec3 p=ro+rd*t; p.x+=.05*sin(uT*.8+p.y*.5)*max(p.y-1.,0.)*.5; float W=i==1?32.:22.; vec2 u=vec2((p.x+(i==1?3.:0.))/W+.5,p.y/(W*.5)); if(u.y<0.||u.y>1.) continue; u.x=1.-abs(1.-mod(u.x,2.)); float a=i==1?texture(uGro,u).g:texture(uGro,u).r; vec3 f=i==1?vec3(.045,.050,.085):vec3(.012,.017,.022); f+=vec3(.11,.045,.015)*uOn*exp(-max(p.y-2.,0.)*.5)*(i==1?.3:.7)*exp(-abs(p.x)*.2); c=mix(c,f,a); } return c; }
float soft(vec3 p,vec3 l,float k){ vec3 d=l-p; float L=length(d); d/=L; float s=.06,r=1.; for(int i=0;i<20;i++){ float h=map(p+d*s).x; r=min(r,k*h/s); s+=clamp(h,.05,.5); if(r<.01||s>L-.25) break; } return sat(r); }
vec3 lights(vec3 p,vec3 n,float hi){ vec3 c=vec3(0); 
 for(int i=-1;i<2;i++){ vec3 l=vec3(float(i)*2.25,1.35,-.15)-p; float d=dot(l,l); float g=gate(float(i)*2.25); c+=vec3(1.,.52,.18)*g*(i==0?2.5:1.1)*max(dot(n,normalize(l))*.85+.15,0.)/(d+.5); }
 for(int i=0;i<4;i++){ vec3 L=lanP(i); vec3 l=L-p; float d=dot(l,l); c+=vec3(1.,.16,.055)*gate(L.x)*1.0*max(dot(n,normalize(l))*.8+.2,0.)/(d+.14); }
 vec3 l=FP+vec3(0,.05,-.28)-p; float d=dot(l,l); float fs=hi>.5?soft(p+n*.02,FP+vec3(0,.1,-.45),5.)*.8+.2:1.; c+=vec3(1.,.40,.10)*uFire*1.9*max(dot(n,normalize(l))*.85+.15,0.)/(d+.25)*fs; 
 vec3 b=uBird-p; d=dot(b,b); c+=GOLD*.8*max(dot(n,normalize(b))*.7+.3,0.)/(d+.25); return c; }
vec3 wall(vec3 p,inout vec3 em){ float x=p.x+3.375; float bay=floor(x/2.25); float u=fract(x/2.25); float cx=(bay-1.)*2.25; float y=p.y-.33; vec3 wood=mix(vec3(.105,.040,.018),vec3(.19,.078,.032),n3(vec3(p.x*14.,p.y*1.6,1.))); float on=gate(cx); 
 if(abs(bay-1.)<.5){ float a=abs(u-.5); if(a<.30&&y<1.98){ vec2 q=vec2((u-.5)*2.25,y); float g=exp(-q.x*q.x*.9)*(.55+.45*smoothstep(0.,1.6,y)); em+=vec3(1.9,.86,.28)*g*on*.85; 
   float al=step(abs(q.x),.52)*step(q.y,.78); al=max(al,step(abs(q.x),.60)*step(abs(q.y-.79),.035)); em*=1.-.80*al; em+=vec3(1.,.14,.04)*.5*on*step(abs(q.x),.50)*step(abs(q.y-.38),.24)*al; for(int i=-1;i<2;i+=2){ vec2 c=q-vec2(float(i)*.34,1.02); em+=vec3(2.6,1.25,.35)*on*exp(-dot(c*vec2(1.5,1.),c*vec2(1.5,1.))*260.)*(1.+.3*sin(uT*9.+float(i)*3.)); em*=1.-.7*step(abs(c.x),.022)*step(abs(c.y+.13),.10); }
   vec2 h=q-vec2(0.,1.48); float fr=step(max(abs(h.x)-.52,abs(h.y)-.22),0.); em=mix(em,vec3(.55,.045,.015)*on,fr); vec2 uv=vec2((h.x/1.04+.5)*.5+.5,(h.y/.44+.5)*.25+.0); em+=vec3(1.5,.85,.25)*texture(uBan,uv).r*fr*on; return wood*.3; } }
 float pn=fract(u*4.); float fr=step(.07,pn)*step(pn,.93); float top=step(.86,y)*step(y,1.92)*fr; float bars=step(.24,fract((u*4.)*5.))*step(.10,fract(y*3.8)); em+=vec3(1.35,.60,.19)*top*bars*on*(.55+.45*n3(vec3(p.xy*1.6,2.)))*.75; float pan=step(.16,y)*step(y,.74)*step(.16,pn)*step(pn,.84); return wood*(1.-.35*pan)*mix(.55,1.,fr); }
vec3 shade(vec3 p,vec3 n,vec3 rd,float id,float t,float hi){ vec3 em=vec3(0),a=vec3(.2); float sp=0.;
 if(id<1.5){ vec2 g=p.xz*2.9; vec2 i=floor(g),f=fract(g); float j=step(.045,f.x)*step(.045,f.y); a=mix(vec3(.05,.035,.03),mix(vec3(.20,.065,.035),vec3(.29,.11,.055),h21(i)),j)*(.7+.5*vn(p.xz*5.)); if(p.z>4.||abs(p.x)>7.) a=vec3(.02,.035,.015); }
 else if(id<2.5) a=vec3(.23,.19,.16)*(.7+.5*n3(p*7.)); else if(id<3.5){ a=abs(n.z)>.6&&p.z<1.2?wall(p,em):vec3(.42,.34,.22)*(.6+.5*n3(p*3.)); }
 else if(id<4.5){ a=mix(vec3(.13,.050,.022),vec3(.20,.085,.035),n3(p*vec3(12.,1.5,12.))); float sx=sign(p.x); vec2 b=vec2(p.x-sx*1.13,p.y-1.42); if(p.z<-.28&&abs(b.x)<.105*1.0&&abs(b.y)<.83&&abs(p.x)<1.4){ vec2 uv=vec2((b.x/.21+.5)*.25+(sx>0.?0.25:0.),(b.y/1.66+.5)); float tx=texture(uBan,uv).g; a=mix(vec3(.50,.022,.016),vec3(1.,.66,.20),tx); em+=a*.16*uOn; } }
 else if(id<5.5){ float u=fract(abs(p.z-1.62)/2.35*13.); a=mix(vec3(.17,.060,.035),vec3(.25,.105,.060),h21(floor(vec2(p.x*4.138,abs(p.z-1.62)/2.35*13.)))); a*=.55+.6*n3(p*6.); a=mix(a,vec3(.05,.06,.03),.45*smoothstep(.5,.8,n3(p*2.1))); sp=.25; }
 else if(id<6.5) a=vec3(.30,.27,.23)*(.5+.6*n3(p*5.)); else if(id<7.5){ float g=gate(p.x); float fz=pow(sat(-dot(n,rd)),1.3); em+=mix(vec3(.75,.030,.012),vec3(2.6,.42,.10),fz)*g*(.85+.15*sin(uT*2.+p.x)); a=vec3(.35,.02,.015); if(abs(p.y-2.05)>.20){a=vec3(.5,.3,.06);em*=.25;} }
 else if(id<8.5){ a=vec3(.8,.5,.1)*.5; em+=vec3(.3,.1,.02)*uOn*.5; } else if(id<9.5){ a=mix(vec3(.10,.055,.035),vec3(.20,.12,.07),n3(p*5.)); sp=.5; }
 else if(id<10.5){ vec3 f=p*11.; vec3 i=floor(f); vec3 q=fract(f)-.5-(h33(i)-.5)*.35; float or_=step(.60,h33(i+5.).x)*smoothstep(.36,.27,length(q)); a=mix(vec3(.018,.055,.012)*(.5+1.1*n3(p*26.)),vec3(.95,.36,.02),or_); em+=vec3(.20,.06,.004)*or_*uOn; }
 else if(id<11.5){ a=vec3(.20,.195,.19)*(.7+.5*n3(p*vec3(5.,30.,5.))); sp=1.; } else if(id<12.5) a=vec3(.24,.085,.045); else { a=vec3(.06,.035,.02); em+=vec3(3.,.75,.10)*uFire*smoothstep(.45,.10,length(p.xz-FP.xz))*(.4+n3(p*20.+uT)); }
 float ao=1.; if(hi>.5){ float s=0.; for(int i=1;i<6;i++){ float h=.07*float(i); s+=(h-map(p+n*h).x)/float(i); } ao=sat(1.-2.2*s); }
 vec3 sk=mix(vec3(.050,.045,.060),vec3(.060,.085,.17),.5+.5*n.y); vec3 c=a*(sk*1.25*ao+lights(p,n,hi)*(.35+.65*ao)); if(sp>0.){ vec3 r=reflect(rd,n); c+=sp*(vec3(.10,.13,.22)*.5*pow(sat(r.y),2.)+vec3(1.,.5,.18)*.20*uOn*pow(sat(dot(r,normalize(vec3(0,1.3,-.1)-p))),12.)+vec3(1.,.4,.1)*.5*uFire*pow(sat(dot(r,normalize(FP-p))),14.)); } 
 return c+em; }
float march(vec3 ro,vec3 rd,float t,int n,float mx,out float id){ id=0.; for(int i=0;i<n;i++){ vec2 d=map(ro+rd*t); if(d.x<.0007*t){id=d.y;return t;} t+=d.x; if(t>mx) break; } return -1.; }
void main(){ vec3 rd=rayDir(),ro=uRo; float id; float t=march(ro,rd,.1,170,34.,id); vec3 c; float zz=0.; vec3 p,n;
 if(t>0.){ zz=t; p=ro+rd*t; n=nor(p,.0006*t+.0006); c=shade(p,n,rd,id,t,1.); 
  if(id<2.5&&n.y>.9){ float wet=id<1.5?smoothstep(.34,.62,vn(p.xz*1.1+3.)+.25*vn(p.xz*4.)):.15; vec2 g=p.xz*2.9; vec2 f=fract(g); vec2 h=(h22(floor(g))-.5)*.016; vec3 m=normalize(vec3(h.x+(vn(p.xz*26.)-.5)*.022*(1.5-wet),1.,h.y+(vn(p.xz*26.+9.)-.5)*.022*(1.5-wet))); vec3 r=reflect(rd,m); float i2; float t2=march(p+n*.01,r,.03,70,16.,i2); vec3 rc; if(t2>0.){ vec3 q=p+r*t2; rc=shade(q,nor(q,.003),r,i2,t+t2,0.); } else rc=back(p,r); float fr=.05+.95*pow(1.-sat(dot(-rd,m)),4.); c=mix(c,rc,(.10+.62*wet)*mix(.35,1.,fr)*step(.05,min(f.x,f.y)*3.)*(p.z<3.5?1.:.1)); }
  c=mix(c,vec3(.10,.095,.13),1.-exp(-max(t-6.,0.)*.022)); c=build(c,p,n,t,.5); }
 else { c=back(ro,rd); float a=atan(rd.x,rd.z); vec3 w=vec3(.006,.014,.036)+vec3(.12,.35,.7)*max(line(rd.y,.07,px(1.)*1.2),line(a,.12,px(1.)*1.2))*.16; c=mix(c,w,smoothstep(16.,9.,uBuild)); }
 o=vec4(c,zz); }`);
E.ready.push(async () => {
  // câu đối, hoành phi: chữ quốc ngữ vẽ bằng canvas
  const c = mkCanvas(1024, 2048), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 2048); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalCompositeOperation = 'lighter';
  [['Xuân', 'về', 'hạnh', 'phúc', 'bình', 'an', 'đến'], ['Tết', 'tới', 'vinh', 'hoa', 'phú', 'quý', 'sang']].forEach((w, k) => w.forEach((s, i) => { g.fillStyle = '#00ff00'; g.font = '500 128px "NS"'; g.save(); g.translate(128+k*256, 160+i*288); g.scale(Math.min(1, 236/g.measureText(s).width), 1); g.fillText(s, 0, 0); g.restore(); }));
  g.fillStyle = '#ff0000'; g.font = '500 190px "NS"'; g.fillText('Phúc Lộc', 768, 1792, 480);
  banner = canvasTex(c);
  // lùm cau, tre, chuối sau nhà: kênh đỏ = lớp gần, kênh xanh = lớp xa
  const B = mkCanvas(4096, 2048), h = B.getContext('2d'); h.fillStyle = '#000'; h.fillRect(0, 0, 4096, 2048); h.globalCompositeOperation = 'lighter'; h.lineCap = 'round'; const r = rng(64), u = 4096/22;
  const cau = (x, H, col, s) => { const lean = (r()-.5)*.5*s; h.strokeStyle = h.fillStyle = col; for (let i = 0; i < 40; i++) { const a = i/40, b = (i+1)/40; h.lineWidth = s*u*(.16-.06*a); h.beginPath(); h.moveTo((x+lean*a*a)*u, 2048-H*a*u); h.lineTo((x+lean*b*b)*u, 2048-H*b*u); h.stroke(); }
    const tx = (x+lean)*u, ty = 2048-H*u; for (let k = 0; k < 10; k++) { const a = -Math.PI*(-.04+1.08*k/9)+(r()-.5)*.12, L = s*(1.5+.25*r())*u, dr = s*(.55+.55*Math.abs(Math.cos(a)))*u; let px, py; for (let i = 0; i <= 46; i++) { const q = i/46, X = tx+Math.cos(a)*L*q, Y = ty+Math.sin(a)*L*q+dr*q*q; if (i) { h.lineWidth = s*u*.035*(1-q*.7); h.beginPath(); h.moveTo(px, py); h.lineTo(X, Y); h.stroke(); const an = Math.atan2(Y-py, X-px), l = s*u*.40*Math.sin(Math.PI*Math.min(1, q*.86+.12)); h.lineWidth = s*u*.017; for (const e of [-1, 1]) { h.beginPath(); h.moveTo(X, Y); h.quadraticCurveTo(X+Math.cos(an+e*.75)*l*.6, Y+Math.sin(an+e*.75)*l*.6, X+Math.cos(an+e*.62)*l, Y+Math.sin(an+e*.62)*l+l*.45); h.stroke(); } } px = X; py = Y; } } };
  const bui = (x0, x1, H, col, n) => { h.fillStyle = col; for (let i = 0; i < n; i++) { const x = x0+(x1-x0)*r(), y = H*(.25+.75*r())*(.6+.4*Math.sin((x-x0)/(x1-x0)*3.14)), s = .18+.5*r(); h.save(); h.translate(x*u, 2048-y*u); h.rotate((r()-.5)*2.6); h.beginPath(); h.ellipse(0, 0, s*u*.5, s*u*.10, 0, 0, 7); h.fill(); h.restore(); } h.fillRect(x0*u, 2048-H*.42*u, (x1-x0)*u, H*.42*u); };
  for (const [x, H, s] of [[8.1, 8.3, 1.0], [6.7, 7.1, .85], [13.5, 8.9, 1.05], [15.1, 7.2, .9], [4.2, 7.9, .95], [17.6, 8.2, .95], [2.0, 7.0, .9], [20, 7.4, .9]]) cau(x, H, '#ff0000', s); bui(0, 7, 4.4, '#ff0000', 1200); bui(15, 22, 4.6, '#ff0000', 1200); bui(6, 16, 3.0, '#ff0000', 900);
  for (let i = 0; i < 12; i++) cau(1+i*1.8+r(), 5.6+1.6*r(), '#00ff00', .52); bui(0, 22, 3.6, '#00ff00', 3000);
  grove = canvasTex(B);
});
const Tr = tree.makeTree(907, { levels: 4, first: 3, r: .115, dur: .01, up: .06, spread: .56, hoa: 1.5, sz: .92, starts: [{ p: [0, 0, 0], d: [-.14, 1, -.05], len: .62 }] });
const cp = path([[35.6, 1.9, 2.5, -10.6], [38.5, 1.0, 1.75, -9.1], [42, -.15, 1.55, -8.3], [45.5, -.75, 1.75, -7.6]]);
const pos = path([[35.5, 4.4, 4.2, -11], [37, 2.9, 2.7, -7.0], [38.2, .6, 1.55, -4.0], [39.3, -1.9, 2.1, -3.0], [40.4, -3.3, 3.6, -1.2], [41.6, -1.5, 4.9, .6], [42.8, 1.5, 4.9, .2], [44, 2.3, 4.7, -2.0], [45.6, .5, 6.0, -4.4]]);
const emb = (() => { const r = rng(3); return Array.from({ length: 130 }, () => [r(), r(), r(), r()]); })();
E.scenes.push({ id: 'nha', fadeIn: .7, fadeOut: .7, draw(t, L) {
  const ro = cp(t); if (!portrait) { ro[2] = ro[2]*.92; } const b = pos(t), cam = camera(ro, [ro[0]*.16, portrait ? 2.35 : 2.2, 0], portrait ? 1.50 : 1.55, .0);
  const on = sstep(37.9, 40.6, t), fire = (.75+.16*Math.sin(t*11)+.10*Math.sin(t*23.7)+.08*Math.sin(t*37))*sstep(37.4, 38.6, t);
  bind(E.A); use(P, { ...std(t, L, cam, b), uBan: banner, uGro: grove, uOn: on, uFire: fire, uBuild: .2+26*Math.pow(clamp((t-36.35)/2.2, 0, 4), 2.0), uBC: [ro[0]*.4, 0, -6.5] }); tri();
  const k = sstep(37.2, 38.4, t); if (k > 0) tree.mesh(() => { const li = { t, L: V.norm([-.5, .7, .3]), Lc: [.10*k, .13*k, .24*k], amb: [.07*k, .075*k, .12*k], pl: [-.1, 1.5, -1.0], plc: [2.0*on, .95*on, .36*on], bird: b, wind: 5, s: 1, o: [2.35, .62, -2.35], grow: 9*k }; tree.drawSeg(Tr, cam, li); tree.drawHoa(Tr, cam, li); });
  const gs = [], F = [-1.36, .26, -3.75]; for (let i = 0; i < 46; i++) { const e = emb[i], p = (e[0]+t*(1.5+e[1]))%1, a = e[2]*6.28, rr = .24*Math.sqrt(e[3])*(1-p*.5); gs.push(F[0]+Math.cos(a)*rr, F[1]-.22+p*.36, F[2]+Math.sin(a)*rr-.12, .10*(1-p*.55), 1.5*fire*(1-p), .46*fire*(1-p)*(1-p), .07*fire*(1-p)*(1-p)); }
  for (let i = 46; i < 130; i++) { const e = emb[i], p = (e[0]+t*(.16+.14*e[1]))%1, a = e[2]*6.28; gs.push(F[0]+Math.cos(a)*(.3+.3*p)+.35*Math.sin(t*1.3+e[3]*20)*p, F[1]+p*3.6, F[2]-.2+Math.sin(a)*(.3+.3*p), .016, 5*fire*(1-p), 1.9*fire*(1-p)*(1-p), .35*fire*(1-p)*(1-p)); }
  const ls = []; for (let i = 0; i < gs.length; i += 7) ls.push(gs.slice(i, i+7)); for (let i = 0; i < 14; i++) { const e = emb[i], p = (e[0]+t*(.12+.05*e[1]))%1; ls.push([F[0]+.25*Math.sin(t*.5+e[2]*9)*p+(e[3]-.5)*.4, F[1]+.85+p*2.0, F[2], .30+.9*p, .085*k*p*(1-p), .075*k*p*(1-p), .080*k*p*(1-p)]); }
  bind(E.B); glows(cam, E.A.tex, ls, .2);
  bird(cam, E.A.tex, t, pos, { scale: .44, gain: .8, flap: t*5.8, life: 2.0, soft: .5 });
} });
})();
