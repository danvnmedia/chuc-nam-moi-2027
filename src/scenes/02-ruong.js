// Cảnh 3: ruộng bậc thang mùa nước đổ, bình minh. Con đường bám theo đường đồng mức, đoàn xe giữ đều khoảng cách.
(() => {
const { gl, COMMON, prog, use, bind, tri, std, camera, bird, glows, path, sstep, clamp, portrait, mkCanvas, canvasTex, V } = E;
const TERR = `
uniform sampler2D uRoad; uniform float uH0;
float hill(vec2 p){ float d=p.x-1.3*sin(p.y*.21)+.3; float v=1.-exp(-d*d*.040); return v*(1.5+1.9*vn(p*.21+vec2(3.7,1.3)))+.85*vn(p*.40+9.2)+.34*vn(p*.95+4.4)+.05*vn(p*2.6)+smoothstep(15.,30.,p.y)*3.6*vn(p*vec2(.19,.10)+2.); }
const float S=.13;
vec2 road(vec2 p){ vec2 u=(p-vec2(-12.,-4.))/24.; return texture(uRoad,u).rg; }
float terr(vec2 p,out float f,out float k){ float h=hill(p); f=fract(h/S); k=floor(h/S);
 float y=(floor(h/S)+smoothstep(.8,1.,fract(h/S)))*S; y+=.020*smoothstep(.10,.02,abs(f-.05)); 
 float up=smoothstep(2.9,3.5,h+.5*vn(p*3.)); y=mix(y,h+.16*vn(p*9.)+.10*vn(p*21.),up); f=mix(f,-1.,step(.5,up));
 float r=road(p).r; y=mix(y,uH0+.03,smoothstep(.15,.5,r)); return y; }
float T(vec2 p){float f,k;return terr(p,f,k);}`;
const P = prog(COMMON+TERR+`out vec4 o; uniform vec4 uCar[8]; uniform vec4 uCarD[8];
const vec3 L=normalize(vec3(.22,.20,1.));
vec3 sky(vec3 d){ float y=max(d.y,0.); float g=sat(dot(d,L)); vec3 c=mix(vec3(1.10,.50,.24),vec3(.50,.36,.44),smoothstep(0.,.20,y)); c=mix(c,vec3(.10,.19,.42),smoothstep(.12,.66,y));
 vec2 q=d.xz/(y+.13)*1.2; float cl=fbm(q*vec2(.55,1.)+uT*.01); cl=smoothstep(.46,.78,cl)*smoothstep(.02,.14,y); c=mix(c,mix(vec3(1.5,.62,.42),vec3(.62,.42,.52),smoothstep(0.,.5,y)),cl*.75);
 c+=vec3(1.4,.60,.20)*(.42*pow(g,10.)+1.0*pow(g,70.))+vec3(14.,9.,5.)*smoothstep(.9989,.9995,g); return c; }
void main(){ vec3 rd=rayDir(),ro=uRo; float t=.15,f,k; bool hit=false; t+=dith()*.03;
 for(int i=0;i<190;i++){ vec3 p=ro+rd*t; float h=p.y-terr(p.xz,f,k); if(h<.0015*t+.0006){hit=true;break;} if(t>46.||(p.y>7.&&rd.y>0.)) break; t+=h*(t<8.?.42:.55)+.0012*t; }
 vec3 bg=sky(rd); vec3 c=bg; float zz=0.;
 if(hit){ zz=t; vec3 p=ro+rd*t; float e=.0022*t+.002; float h0=terr(p.xz,f,k); vec3 n=normalize(vec3(T(p.xz-vec2(e,0))-T(p.xz+vec2(e,0)),2.*e,T(p.xz-vec2(0,e))-T(p.xz+vec2(0,e))));
  float h=hill(p.xz); vec2 rdm=road(p.xz); float isR=smoothstep(.3,.5,rdm.r);
  float dif=sat(dot(n,L)*.9+.1), am=.5+.5*n.y; 
  float sh=1.; {float s=.15; for(int i=0;i<14;i++){ vec3 q=p+L*s; float d=q.y+.02-hill(q.xz); sh=min(sh,sat(.5+5.*d/s)); s*=1.45; }}
  float cell=vn(p.xz*.75+k*13.7); float fl=smoothstep(.955,.985,n.y)*step(0.,f); float paddy=step(cell,.62);
  vec3 grass=mix(vec3(.085,.115,.025),vec3(.21,.19,.050),vn(p.xz*9.)); vec3 earth=mix(vec3(.13,.07,.035),grass,.55+.45*vn(p.xz*5.+k));
  float rows=.5+.5*sin((p.x*.8+p.z*.6+.3*vn(p.xz*3.))*70.); vec3 rice=mix(vec3(.10,.19,.025),vec3(.30,.36,.06),.4*rows+.6*vn(p.xz*14.));
  vec3 alb=mix(earth,rice,fl); vec3 col=alb*(vec3(2.9,1.7,.95)*dif*sh+vec3(.30,.36,.52)*am+vec3(.55,.28,.12)*sat(dot(n,normalize(vec3(-L.x,.2,-L.z))))*.35);
  if(fl>.01&&paddy>.5){ vec3 wn=normalize(vec3((vn(p.xz*16.+uT*.5)-.5)*.018,1.,(vn(p.xz*16.+40.-uT*.4)-.5)*.018)); vec3 r=reflect(rd,wn); r.y=abs(r.y); vec3 rc=sky(r); 
   float s=.12,oc=1.; for(int i=0;i<12;i++){ vec3 q=p+r*s; if(q.y<hill(q.xz)-.02){oc=0.;break;} s*=1.5; } rc=mix(vec3(.10,.085,.06)+.10*rc,rc,oc);
   float fr=.30+.70*pow(1.-sat(dot(-rd,wn)),3.); vec3 mud=vec3(.11,.075,.045)*(.6+sh*dif*2.); float sprout=smoothstep(.62,.9,vn(p.xz*38.))*.35; vec3 w=mix(mud,rc*.92,fr); w=mix(w,rice*1.1,sprout*step(.34,cell)); col=mix(col,w,fl*smoothstep(.08,.14,f)); }
  if(f<-.5){ vec3 fo=mix(vec3(.030,.055,.022),vec3(.085,.11,.035),vn(p.xz*17.)); col=fo*(vec3(2.6,1.5,.85)*dif*sh+vec3(.26,.33,.50)*am); }
  if(isR>0.){ vec3 a=vec3(.075,.072,.078)*(.85+.3*vn(p.xz*60.)); a=mix(a,vec3(.75,.68,.52),smoothstep(.35,.7,rdm.g)); a=mix(a,vec3(.33,.27,.19),smoothstep(.62,.38,rdm.r)); col=mix(col,a*(vec3(2.6,1.6,1.)*dif*sh+vec3(.34,.38,.52)),isR); }
  vec3 li=vec3(0); for(int i=0;i<8;i++){ vec3 q=p-uCar[i].xyz; float d2=dot(q,q); vec2 dv=uCarD[i].xy; float a=dot(normalize(q.xz+1e-4),dv); li+=vec3(1.,.66,.34)*(smoothstep(.80,.97,a)*.13/(.03+d2*1.6))*uCar[i].w; li+=vec3(1.,.07,.03)*smoothstep(-.3,-.9,a)*.006/(.006+d2)*uCar[i].w; } col+=(alb+.06)*li*2.2*(1.-fl*.5*paddy);
  vec3 bq=p-uBird; col+=alb*GOLD*.9/(.25+dot(bq,bq));
  float g=sat(dot(rd,L)); vec3 fc=mix(vec3(.42,.36,.44),vec3(1.20,.60,.28),pow(g,5.)); float hf=(1.-exp(-t*.042*exp(-max(p.y-.6,0.)*.9)))*.9; float mist=smoothstep(.42,.75,fbm(p.xz*.5+vec2(uT*.06,0.)))*smoothstep(1.6,.4,p.y)*sat(t*.16-.5); 
  col=mix(col,fc,sat(hf+.55*mist)); c=build(col,p,n,t,.42); }
 else { float q=max(abs(rd.x/max(rd.z,.1)),0.); vec3 w=vec3(.006,.014,.036)+vec3(.12,.35,.7)*max(line(rd.y,.07,px(1.)*1.2),line(atan(rd.x,rd.z),.12,px(1.)*1.2))*.16; c=mix(bg,w,smoothstep(34.,18.,uBuild)); }
 o=vec4(c,zz); }`);
// bản JS của hàm địa hình, để lần theo đường đồng mức và đặt máy quay
const fr = x => x-Math.floor(x), h21 = (x, y) => { let a = fr(x*.1031), b = fr(y*.1031), c = fr(x*.1031); const d = a*(b+33.33)+b*(c+33.33)+c*(a+33.33); a += d; b += d; c += d; return fr((a+b)*c); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x-i, g = y-j; f = f*f*f*(f*(f*6-15)+10); g = g*g*g*(g*(g*6-15)+10); const a = h21(i, j), b = h21(i+1, j), c = h21(i, j+1), d = h21(i+1, j+1); return (a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g; };
const hill = (x, y) => { const d = x-1.3*Math.sin(y*.21)+.3, v = 1-Math.exp(-d*d*.040), k = sstep(15, 30, y); return v*(1.5+1.9*vn(x*.21+3.7, y*.21+1.3))+.85*vn(x*.40+9.2, y*.40+9.2)+.34*vn(x*.95+4.4, y*.95+4.4)+.05*vn(x*2.6, y*2.6)+k*3.6*vn(x*.19+2, y*.10+2); };
E.hill = hill;
let H0 = 0, roadTex = null, line = [], cum = [0];
E.ready.push(async () => {
  const s = .13, x0 = 1.9, z0 = 5.0; H0 = (Math.floor(hill(x0, z0)/s)+.42)*s;
  const walk = dir => { let x = x0, z = z0; const out = []; for (let i = 0; i < 900; i++) { const e = .05; for (let k = 0; k < 3; k++) { const gx = (hill(x+e, z)-hill(x-e, z))/(2*e), gz = (hill(x, z+e)-hill(x, z-e))/(2*e), g2 = gx*gx+gz*gz+.02, d = (H0-hill(x, z))/g2; x += gx*d*.7; z += gz*d*.7; } out.push([x, z]); const gx = (hill(x+e, z)-hill(x-e, z)), gz = (hill(x, z+e)-hill(x, z-e)), g = Math.hypot(gx, gz)||1; x += dir*-gz/g*.03; z += dir*gx/g*.03; if (Math.abs(x) > 11.5 || z < -3.6 || z > 19.5) break; } return out; };
  line = [...walk(-1).reverse(), ...walk(1).slice(1)];
  for (let k = 0; k < 30; k++) line = line.map((p, i) => i && i < line.length-1 ? [(line[i-1][0]+p[0]*2+line[i+1][0])/4, (line[i-1][1]+p[1]*2+line[i+1][1])/4] : p);
  for (let i = 1; i < line.length; i++) cum.push(cum[i-1]+Math.hypot(line[i][0]-line[i-1][0], line[i][1]-line[i-1][1]));
  const N = 4096, c = mkCanvas(N, N), g = c.getContext('2d'), q = N/24; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  const st = (w, col, dash) => { g.strokeStyle = col; g.lineWidth = w*q; g.setLineDash(dash ? dash.map(x => x*q) : []); g.beginPath(); line.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo']((x+12)*q, N-(z+4)*q)); g.stroke(); };
  for (let i = 0; i < 16; i++) st(.34-.014*i, 'rgb(16,0,0)'); g.lineCap = 'butt'; st(.014, 'rgb(0,255,0)', [.10, .09]);
  roadTex = canvasTex(c);
});
const at = s => { s = clamp(s, 0, cum[cum.length-1]-.01); let a = 0, b = cum.length-1; while (b-a > 1) { const m = (a+b) >> 1; cum[m] <= s ? a = m : b = m; } const k = (s-cum[a])/(cum[b]-cum[a]||1); return [[line[a][0]+(line[b][0]-line[a][0])*k, H0+.075, line[a][1]+(line[b][1]-line[a][1])*k], V.norm([line[b][0]-line[a][0], 0, line[b][1]-line[a][1]])]; };
const pos = path([[16.8, 1.9, 4.6, -3.2], [18, 1.5, 3.9, -.6], [19.5, .1, 2.75, 2.2], [21, -.8, 2.4, 4.6], [22.6, -.1, 2.35, 7.0], [24.2, 1.1, 2.5, 9.4], [25.8, 1.2, 3.2, 12.2], [27.6, .6, 4.8, 16.5]]);
const cp = path([[17.6, .5, 4.6, -3.4], [20, .25, 3.75, -1.4], [23, -.05, 3.35, .9], [27.4, .15, 3.75, 4.0]]);
E.scenes.push({ id: 'ruong', fadeIn: .7, fadeOut: .7, draw(t, L) {
  const ro = cp(t), b = pos(t), cam = camera(ro, [ro[0]+.35*b[0]*.3, ro[1]-(portrait ? 1.75 : 1.9), ro[2]+5.6], portrait ? 1.35 : 1.5, -.03*Math.sin(t*.6));
  const cars = [], dirs = [], gl0 = []; const tot = cum[cum.length-1];
  for (let i = 0; i < 8; i++) { const [p, d] = at(tot*.16+i*1.35+(t-18)*.62); cars.push(...p, 1); dirs.push(d[0], d[2], 0, 0);
    const sd = [d[2], 0, -d[0]]; for (const k of [-1, 1]) { const f = V.add(p, V.add(V.mul(d, .07), V.mul(sd, .028*k))), r = V.add(p, V.add(V.mul(d, -.07), V.mul(sd, .028*k))); const face = V.dot(d, V.norm(V.sub(ro, p))); const a = sstep(-.35, .9, face), c = sstep(-.2, .9, -face); gl0.push([...f, .07+.05*a, 5*a+.9, 4*a+.68, 2.6*a+.4], [...r, .055, 3.2*c+.3, .2*c+.02, .09*c]); } }
  const bd = .2+46*Math.pow(clamp((t-18.35)/2.6), 2.1);
  bind(E.A); use(P, { ...std(t, L, cam, b), uRoad: roadTex, uH0: H0, uCar: cars, uCarD: dirs, uBuild: bd, uBC: [ro[0], 0, ro[2]+1.2] }); tri();
  bind(E.B); const k = sstep(19.2, 20.6, t); glows(cam, E.A.tex, gl0.map(g => [...g.slice(0, 4), g[4]*k, g[5]*k, g[6]*k]), .06);
  bird(cam, E.A.tex, t, pos, { scale: .46, gain: .8, flap: t*5.6, glide: sstep(20.6, 21.4, t)*(1-sstep(23, 23.8, t)), life: 2.0, trail: 1, soft: .4 });
} });
})();
