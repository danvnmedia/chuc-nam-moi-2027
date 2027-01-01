// Cảnh 7: mặt trống đồng. Hoa văn vẽ bằng code thành bản đồ độ cao, rồi chiếu sáng như đồng thật. Đàn chim Lạc rời mặt trống, đếm ngược 3-2-1.
(() => {
const { gl, COMMON, prog, use, bind, tri, std, camera, bird, path, sstep, clamp, mix, ease, portrait, V, rng, mkCanvas, canvasTex, sparks, kick, beat } = E;
let tex, digits;
const PI = Math.PI, N = 4096, R0 = N/2*.985;
function vẽ_mặt_trống() {
  const c = mkCanvas(N, N), g = c.getContext('2d'); g.fillStyle = '#404040'; g.fillRect(0, 0, N, N); g.translate(N/2, N/2); g.lineJoin = g.lineCap = 'round';
  const nổi = '#e8e8e8', vừa = '#a8a8a8', chìm = '#101010'; g.fillStyle = g.strokeStyle = nổi;
  const vành = (r, w, col = nổi) => { g.strokeStyle = col; g.lineWidth = w*R0; g.beginPath(); g.arc(0, 0, r*R0, 0, 7); g.stroke(); g.strokeStyle = nổi; };
  const quanh = (n, r, f, lệch = 0) => { for (let i = 0; i < n; i++) { g.save(); g.rotate((i+lệch)*2*PI/n); g.translate(0, -r*R0); f(i); g.restore(); } };
  const đa_giác = (p, s, tô = true) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x*s, y*s)); g.closePath(); tô ? g.fill() : g.stroke(); };
  // mặt trời 14 cánh
  const tia_mặt_trời = a => { g.save(); g.rotate(a); đa_giác([[-.016, -.06], [0, -.198], [.016, -.06]], R0); g.restore(); };
  for (let i = 0; i < 14; i++) tia_mặt_trời(i*2*PI/14);
  g.beginPath(); g.arc(0, 0, .072*R0, 0, 7); g.fill();
  quanh(14, .158, () => { g.lineWidth = .0035*R0; for (let k = 0; k < 4; k++) { const s = (.011+.0065*k)*R0; g.beginPath(); g.moveTo(-s, -s*1.2+.012*R0); g.lineTo(0, s*.9+.004*R0); g.lineTo(s, -s*1.2+.012*R0); g.stroke(); } }, .5);
  const vòng_tròn_tiếp_tuyến = (n, r, s) => quanh(n, r, () => { g.lineWidth = s*.22*R0; g.beginPath(); g.arc(0, 0, s*R0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, s*.38*R0, 0, 7); g.fill(); const d = 2*PI*r/n*R0; g.beginPath(); g.moveTo(s*.7*R0, -s*.75*R0); g.lineTo(d-s*.7*R0, s*.75*R0); g.stroke(); });
  const răng_lược = (n, r, h) => quanh(n, r, () => { g.fillRect(-PI*r/n*.5*R0, -h/2*R0, PI*r/n*R0, h*R0); });
  for (const r of [.212, .222, .272, .282, .312, .322, .505, .515, .548, .558, .600, .610, .842, .852, .882, .892, .928, .938]) vành(r, .0032);
  vòng_tròn_tiếp_tuyến(36, .247, .0125); răng_lược(150, .297, .018); vòng_tròn_tiếp_tuyến(72, .5315, .0095); răng_lược(260, .867, .020); vòng_tròn_tiếp_tuyến(110, .910, .0105); răng_lược(300, .955, .020); vành(.985, .022, vừa);
  quanh(64, .579, i => { g.lineWidth = .0042*R0; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k/40*5.6, q = .0135*(1-k/52)*R0; g[k ? 'lineTo' : 'moveTo'](-.010*R0+Math.cos(a+1.2)*q*.8, Math.sin(a+1.2)*q); } g.stroke(); g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k/40*5.6, q = .0135*(1-k/52)*R0; g[k ? 'lineTo' : 'moveTo'](.012*R0-Math.cos(a+1.2)*q*.8, -Math.sin(a+1.2)*q); } g.stroke(); });
  // vành người múa và nhà sàn mái cong
  const người = s => { g.lineWidth = .010*s; g.beginPath(); g.arc(0, -.100*s, .0105*s, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.lineWidth = .0055*s; g.beginPath(); g.moveTo(.004*s, -.106*s); g.quadraticCurveTo((.002+.016*k)*s, (-.158+.008*k)*s, (.020+.017*k)*s, (-.166+.018*k)*s); g.stroke(); }
    đa_giác([[-.012, -.088], [.012, -.088], [.007, -.050], [-.008, -.050]], s); đa_giác([[-.009, -.052], [.008, -.052], [.030, -.018], [.014, -.022], [.004, -.010], [-.012, -.020], [-.024, -.012]], s); g.lineWidth = .008*s; g.beginPath(); g.moveTo(-.004*s, -.03*s); g.lineTo(-.014*s, 0); g.moveTo(.004*s, -.03*s); g.lineTo(.015*s, 0); g.stroke(); g.lineWidth = .0062*s; g.beginPath(); g.moveTo(-.010*s, -.083*s); g.lineTo(-.034*s, -.070*s); g.lineTo(-.044*s, -.094*s); g.moveTo(.010*s, -.083*s); g.lineTo(.030*s, -.066*s); g.stroke(); g.lineWidth = .004*s; g.beginPath(); g.moveTo(-.046*s, -.150*s); g.lineTo(-.040*s, -.004*s); g.stroke(); đa_giác([[-.052, -.150], [-.046, -.172], [-.040, -.150]], s); };
  const nhà_sàn = s => { g.beginPath(); g.moveTo(-.120*s, -.128*s); g.quadraticCurveTo(-.085*s, -.085*s, 0, -.090*s); g.quadraticCurveTo(.085*s, -.085*s, .120*s, -.128*s); g.quadraticCurveTo(.085*s, -.120*s, .062*s, -.052*s); g.lineTo(-.062*s, -.052*s); g.quadraticCurveTo(-.085*s, -.120*s, -.120*s, -.128*s); g.fill(); g.lineWidth = .006*s; for (const x of [-.052, -.018, .018, .052]) { g.beginPath(); g.moveTo(x*s, -.052*s); g.lineTo(x*s, 0); g.stroke(); } g.beginPath(); g.moveTo(-.066*s, -.020*s); g.lineTo(.066*s, -.020*s); g.stroke(); g.fillStyle = chìm; for (let k = -5; k <= 5; k++) g.fillRect((k*.0105-.0015)*s, -.082*s, .003*s, .026*s); g.fillStyle = nổi; };
  quanh(32, .350, i => { const q = i%8; if (q === 2) nhà_sàn(R0*.98); else if (q !== 1 && q !== 3) người(R0*.88); });
  // vành chim Lạc bay
  const chim_lạc = s => { g.beginPath(); g.moveTo(-.172*s, .006*s); g.lineTo(-.098*s, -.016*s); g.quadraticCurveTo(-.080*s, -.026*s, -.066*s, -.012*s); g.lineTo(-.010*s, -.008*s); g.lineTo(.030*s, -.006*s); g.lineTo(.030*s, .012*s); g.lineTo(-.012*s, .012*s); g.lineTo(-.070*s, .006*s); g.quadraticCurveTo(-.085*s, .010*s, -.100*s, -.002*s); g.closePath(); g.fill();
    g.lineWidth = .0055*s; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-.078*s, -.018*s); g.quadraticCurveTo((-.040+.004*k)*s, (-.052+.010*k)*s, (.000-.004*k)*s, (-.036+.008*k)*s); g.stroke(); }
    đa_giác([[-.024, -.006], [.030, -.092], [.052, -.086], [.030, -.004]], s); đa_giác([[-.024, .010], [.026, .088], [.048, .084], [.028, .008]], s); đa_giác([[.028, -.007], [.104, -.032], [.110, .036], [.028, .013]], s);
    g.fillStyle = chìm; g.beginPath(); g.arc(-.080*s, -.010*s, .0052*s, 0, 7); g.fill(); g.strokeStyle = chìm; g.lineWidth = .0034*s; for (let k = 0; k < 6; k++) { const q = k/6; g.beginPath(); g.moveTo((-.006+.034*q)*s, (-.022-.060*q)*s); g.lineTo((.028+.018*q)*s, (-.018-.062*q)*s); g.moveTo((-.006+.032*q)*s, (.024+.056*q)*s); g.lineTo((.026+.016*q)*s, (.020+.058*q)*s); g.stroke(); } for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(.036*s, (.003+.003*k)*s); g.lineTo(.104*s, (.002+.0125*k)*s); g.stroke(); } g.strokeStyle = nổi; g.fillStyle = nổi; };
  quanh(16, .726, () => chim_lạc(R0*1.05));
  quanh(16, .668, () => { đa_giác([[-.024, 0], [-.006, -.010], [.016, -.006], [.030, .002], [.014, .006], [-.006, .005]], R0); g.lineWidth = .003*R0; g.beginPath(); g.moveTo(.004*R0, .004*R0); g.lineTo(.004*R0, .016*R0); g.stroke(); }, .5);
  return c;
}
const P = prog(COMMON+`out vec4 o; uniform sampler2D uTex; uniform vec4 uRot; uniform vec4 uHit; uniform float uLit,uDim; const float R=3.;
float ringA(float r){ return r<.217?0.:r<.317?uRot.x:r<.553?uRot.y:r<.605?uRot.z:r<.847?uRot.w:r<.935?uRot.x:0.; }
vec2 U(vec2 p){ float r=length(p)/R; p=rot(ringA(r))*p; return p/R*.5*.985+.5; }
float ht(vec2 p,float l){ vec2 u=U(p); if(l>1.) return textureLod(uTex,u,l).r; // nội suy B-spline bậc 3 cho cận cảnh
 vec2 s=u*4096.-.5,i=floor(s),f=s-i; vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3; vec2 g0=w0+w1,g1=w2+w3,a=(i-.5+w1/g0)/4096.+0.,b=(i+1.5+w3/g1)/4096.; return g0.y*(g0.x*textureLod(uTex,vec2(a.x,a.y),0.).r+g1.x*textureLod(uTex,vec2(b.x,a.y),0.).r)+g1.y*(g0.x*textureLod(uTex,vec2(a.x,b.y),0.).r+g1.x*textureLod(uTex,vec2(b.x,b.y),0.).r); }
vec3 env(vec3 d,float ro){ float k=mix(60.,5.,ro); vec3 c=mix(vec3(.030,.020,.022),vec3(.10,.075,.085),sat(d.y*.5+.5)); float a=uT*.35; vec3 L1=normalize(vec3(cos(a)*.9,.75,sin(a)*.9+.5)),L2=normalize(vec3(-cos(a*.8+1.)*1.1,.55,.6)),L3=normalize(vec3(.3,.9,-.7)); c+=vec3(1.,.66,.34)*3.6*pow(sat(dot(d,L1)),k); c+=vec3(.45,.60,1.)*1.1*pow(sat(dot(d,L2)),k); c+=vec3(1.,.82,.60)*1.3*pow(sat(dot(d,L3)),k*.5); float st=smoothstep(.10,.0,abs(d.x*.6+d.z*.8-.25-.5*sin(a))); c+=vec3(1.,.75,.5)*.7*st*(1.-ro); return c; }
void main(){ vec3 rd=rayDir(),ro=uRo; vec3 c=vec3(.010,.006,.006)+vec3(.05,.018,.008)*fbm(gl_FragCoord.xy/uR.y*3.); float zz=0.; float t=-ro.y/rd.y; vec3 p=ro+rd*t; 
 float r=length(p.xz)/R; 
 if(rd.y<0.&&r<1.){ zz=t; float lod=max(log2(t*2./(uF*uR.y)*4096./(2.*R)),0.); float e=R/4096.*exp2(max(lod-.3,0.))*1.6; vec2 q=p.xz; float h=ht(q,lod); vec2 g=vec2(ht(q+vec2(e,0),lod)-ht(q-vec2(e,0),lod),ht(q+vec2(0,e),lod)-ht(q-vec2(0,e),lod))/(2.*e); float e2=e*3.5; g=g*.55+.45*vec2(ht(q+vec2(e2,0),lod+1.5)-ht(q-vec2(e2,0),lod+1.5),ht(q+vec2(0,e2),lod+1.5)-ht(q-vec2(0,e2),lod+1.5))/(2.*e2);
  float mic=vn(q*90.)-.5; vec3 n=normalize(vec3(-g.x*.030+mic*.02,1.,-g.y*.030+(vn(q*90.+7.)-.5)*.02)); 
  float up=smoothstep(.35,.75,h); float ao=sat(1.-1.4*(ht(q,lod+4.)-h)); float pat=fbm(q*2.3+3.)+.45*(1.-up); float gr=smoothstep(.58,.95,pat)*(1.-.75*up); float rough=mix(.28,.62,gr)+.18*vn(q*7.)*(1.-up)+.10; rough=mix(rough,.24,up);
  vec3 f0=mix(mix(vec3(.50,.27,.105),vec3(.96,.62,.27),up),vec3(.075,.150,.115),gr); vec3 rf=reflect(rd,n); vec3 rc=env(rf,rough); float fr=pow(1.-sat(dot(-rd,n)),5.); c=rc*mix(f0,vec3(1.),fr*.5)*ao; c+=f0*(.10+.10*n.y)*vec3(.60,.50,.48)*ao+gr*vec3(.008,.022,.018);
  vec3 bd=uBird-p; float b2=dot(bd,bd); vec3 hv=normalize(normalize(bd)-rd); c+=GOLD*f0*(.9*sat(dot(n,normalize(bd)))+5.*pow(sat(dot(n,hv)),40.))*1.0/(.12+b2)*step(-50.,uBird.y);
  float gw=0.; for(int i=0;i<4;i++){ float w=uHit[i]; if(w<0.) continue; float rr=w*.95; gw+=exp(-pow((r-rr)*13.,2.))*exp(-w*1.9)*1.5; } float core=exp(-r*r*55.)*uHit.y*0.; gw+=uLit*(.16+.84*smoothstep(.25,0.,r)); c+=vec3(1.,.50,.13)*gw*(up*2.0+.06); c+=core;
  c*=.72+.28*smoothstep(1.,.96,r); c*=mix(1.,.30,uDim*smoothstep(.72,.35,r)); c=build(c,p,vec3(0,1,0),t,.34); }
 else { float t2=(-.9-ro.y)/rd.y; vec3 q=ro+rd*t2; float l=length(q.xz)/R; if(rd.y<0.) c+=vec3(.14,.055,.020)*.30*exp(-max(l-1.,0.)*2.4)*(1.+.8*uKick); float rim=smoothstep(1.035,1.0,r)*step(rd.y,0.); c=mix(c,vec3(.42,.24,.10)*env(normalize(vec3(p.x,.6,p.z)),.5)*1.1,rim); if(uBuild<20.) c=mix(vec3(.006,.012,.03),c,smoothstep(2.,8.,uBuild)); }
 o=vec4(c,zz); }`);
E.ready.push(async () => { { const c = vẽ_mặt_trống(); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } digits = ['3', '2', '1'].map(d => sparks.textPts([d], 16000, s => `800 ${s}px "BV"`, 340)); });
const cp = path([[53.6, 1.2, .62, -3.35], [55.5, .55, .55, -2.75], [57.5, -.55, .80, -2.95], [59.4, -.9, 2.4, -3.9], [61.4, -.25, 6.6, -3.2], [63, 0, 8.5, -.55], [66.5, 0, 8.0, -.35]]);
const ct = path([[53.6, -.9, 0, -1.3], [55.5, -1.1, 0, -.9], [57.5, .2, 0, -.9], [59.4, .25, 0, -.35], [61.4, .05, 0, -.05], [63, 0, 0, 0], [66.5, 0, 0, 0]]);
const pos = path([[53.5, 3.0, 2.6, -3.6], [55.0, 1.3, 1.0, -2.2], [56.2, -.6, .62, -1.9], [57.5, -1.9, .62, -.6], [58.8, -1.5, .75, 1.3], [60, .4, .95, 2.0], [61.2, 1.9, 1.3, .9], [62.4, 1.6, 1.8, -1.2], [63.6, 0, 2.4, -1.9], [64.8, -1.7, 3.4, -.9], [66.2, -1.2, 6, .9]]);
E.scenes.push({ id: 'trong', fadeIn: .7, draw(t, L) {
  const ro = cp(t), ta = ct(t), b = pos(t); if (!portrait) { const k = sstep(60, 62.5, t); ro[1] = mix(ro[1], 6.3, k); }
  const w = V.norm(V.sub(ta, ro)), up = [0, 0, 1]; let cam = camera(ro, ta, portrait ? 1.5 : 1.75); if (t > 59.5) { const k = ease((t-59.5)/3), u0 = V.norm(V.cross(V.mix([0, 1, 0], up, k), w)), v0 = V.cross(w, u0); cam = { ...cam, m: [...u0, ...v0, ...w], u: u0, v: v0, w }; }
  const spin = L*.10+Math.pow(Math.max(0, L-5), 2)*.030, hit = [0, 1, 2, 3].map(i => { const tk = (Math.floor(t/beat)-i)*beat; return tk < 54.7 ? -1 : t-tk; });
  const dk = TL.countdown.findIndex((x, i) => t >= x-.10 && t < (TL.countdown[i+1] ?? 65.7)-.10), pre = sstep(65.1, 66, t);
  bind(E.A); use(P, { ...std(t, L, cam, b), uTex: tex, uRot: [spin, -spin*.8, spin*1.5, -spin*.55], uHit: hit, uLit: .10*sstep(59, 62, t)+pre*3.2, uDim: sstep(62.6, 63, t), uBuild: .2+9*Math.pow(clamp((t-54.35)/2.1), 2.0), uBC: [ro[0]*.8, 0, ro[2]+.9] }); tri();
  bind(E.B); bird(cam, E.A.tex, t, pos, { scale: .30, gain: .75, flap: t*5.8, life: 1.7, soft: .25 });
  const kf = sstep(59.8, 61, t); if (kf > 0) for (let i = 0; i < 11; i++) { const p0 = i*.571, f = s => { const q = Math.max(0, s-59.8-.06*i), a = p0-.55*q-.05*q*q, r = 2.18+.16*Math.sin(q*1.3+i)-.05*q; return [Math.cos(a)*r, .05+.42*q*q*.42+.10*Math.sin(s*2+i*2), Math.sin(a)*r]; }; bird(cam, E.A.tex, t, f, { scale: .19, gain: .85*kf, flap: t*6.5+i*1.7, life: 1.1, soft: .2, n: .22, trail: .8 }); }
  if (dk >= 0) { const s = t-TL.countdown[dk]; const D = 4.6, c = V.add(cam.ro, V.mul(cam.w, D)); sparks.text(digits[dk], cam, E.rtNone.tex, t, { c, x: cam.u, y: cam.v, w: portrait ? 6.2 : 7.2, k: clamp((s+.10)/.26), o: Math.max(0, s-.42)*2.2, g: .17, ps: .0030, gr: 0, c0: c }); }
}, flash: t => { const k = Math.pow(clamp((t-65.35)/.65), 3); return [k*2.6, k*1.7, k*.85]; } });
})();
