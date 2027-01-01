// Cảnh 1: đêm khuya, tuyết bay ngoài cửa sổ, vài dòng code tan ra thành chim Lạc.
(() => {
const { gl, W, H, rng, NB, COMMON, prog, use, bind, tri, std, camera, bird, path, sstep, ease, clamp, mkCanvas, portrait } = E;
const P = prog(COMMON+`out vec4 o; uniform float uGo;
void main(){ vec2 p=(2.*gl_FragCoord.xy-uR)/uR.y; vec3 c=mix(vec3(.004,.007,.016),vec3(.010,.020,.048),smoothstep(-1.,1.,p.y+.3*fbm(p*1.5+uT*.03)));
 float key=exp(-fract(uT*7.25)*3.)*step(uT,6.); c+=vec3(.030,.044,.075)*exp(-dot(p-vec2(0.,.12),p-vec2(0.,.12))*1.6)*(1.+.25*key);
 for(int i=0;i<5;i++){ float f=float(i); float s=2.2+f*1.7; vec2 q=p*s+vec2(sin(uT*.25+f)*.4+f*7.,uT*(.34+.12*f)); vec2 id=floor(q); vec2 g=fract(q)-.5; vec2 r=h22(id+f*31.); g-= (r-.5)*.6; float R=(.05+.11*r.x)*(i<2?1.7:1.); float d=length(g);
  float b=smoothstep(R,R*.55,d)*(.55+.45*smoothstep(R*.55,R*.95,d)); c+=vec3(.42,.58,.9)*b*(.055-.008*f)*step(.45,r.y); }
 c+=vec3(1.,.55,.18)*.10*uGo*exp(-dot(p,p)*1.8);
 o=vec4(c,0.); }`);
const F = portrait ? 1.35 : 1.7, cam = camera([0, 0, 0], [0, 0, 1], F), DZ = 3.2;
E.ready.push(async () => { // lấy điểm ảnh của chữ làm vị trí xuất phát của hạt
  const L = E.codeLayout, c = mkCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.font = `400 ${L.size}px ${L.MONO}`; g.fillStyle = '#fff';
  TL.typing.lines.forEach((l, i) => g.fillText(l, L.x, L.y+40*L.U+L.size+i*L.size*1.75));
  const d = g.getImageData(0, 0, W, H).data, pts = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y*W+x)*4+3] > 100) pts.push(x, y);
  const r = rng(9), T = new Float32Array(NB*3), n = pts.length/2;
  for (let i = 0; i < NB; i++) { const j = Math.floor(r()*n), x = ((pts[j*2]+r())/W*2-1)*W/H, y = 1-(pts[j*2+1]+r())/H*2; T.set([x*DZ/F, y*DZ/F, DZ], i*3); }
  E.setBirdStart(T);
});
const pos = path([[5, 0, -.1, 5.2], [7.6, 0, -.05, 5.0], [8.1, .02, .1, 4.4], [8.55, .05, .55, 3.0], [9.1, .1, 1.6, 1.0]]);
const fw = E.V;
E.scenes.push({ id: 'terminal', fadeOut: .5, draw(t, L) {
  const go = sstep(6.7, 8.6, t); bind(E.A); use(P, { ...std(t, L, cam), uGo: go }); tri();
  if (t > TL.typing.burst) { bind(E.B);
    const m = clamp((t-TL.typing.burst)/1.55), k = ease((t-7.7)/1.1);
    // lúc mới hợp thể: xoè cánh nhìn từ dưới lên; rồi lao về phía người xem
    const b0 = [1, 0, 0, 0, .34, -.94, 0, .94, .34], b1 = [1, 0, 0, 0, .86, .5, 0, .5, -.86];
    const lerp = b0.map((x, i) => x+(b1[i]-x)*k); const w = fw.norm(lerp.slice(6)), u = fw.norm(fw.cross(lerp.slice(3, 6), w)), v = fw.cross(w, u);
    bird(cam, E.A.tex, t, pos, { scale: portrait ? .62 : .85, gain: .75, morph: m, flap: t*6.6+1, trail: sstep(7.9, 8.5, t), t0: 7.7, life: 1.2, basis: [...u, ...v, ...w] });
  }
}, flash: t => { const k = Math.exp(-Math.pow((t-9)*3.2, 2)); return [k*.55, k*.34, k*.14]; } });
})();
