// Ảnh bìa: dùng lại đúng cảnh Hồ Gươm, pháo hoa, đèn trời và chim Lạc của phim, chỉ xếp lại bố cục và chữ.
(() => {
const { W, H, V, portrait, camera, bird, mkCanvas, canvasTex, bind, overlays, scenes } = E, T = 81.55;
const B = window.BIA = portrait
  ? { ro: [0, 1.9, .6], el: .42, ax: 0, f: 1.35, bz: 5.15, bx: -.06, by: -.66, bs: .54 }
  : { ro: [0, 1.8, 1.2], el: .20, ax: -.56, f: 1.5, bz: 5.2, bx: 3.20, by: .95, bs: .60 };
E.camera = (ro, ta, f, r) => B.on ? camera(B.ro, [B.ro[0]+Math.tan(B.ax)*10, B.ro[1]+Math.tan(B.el)*10, B.ro[2]+10], B.f) : camera(ro, ta, f, r);
const G = [[1, .72, .28], [1, .42, .1]], R = [[1, .30, .40], [1, .15, .35]], X = [[.25, .85, .95], [.15, .45, 1]], K = [[1, .95, .85], [1, .6, .3]];
const sh = (age, x, y, z, k, c, s, seed = .3) => ({ t: T-age, p: [x, y, z], k, a: c[0], b: c[1], s, seed });
window.BIA_SETUP = () => {
  B.on = true; E.look = () => ({ exp: 1.06, vig: .55, bloom: .125, fade: 1 });
  SHELLS.length = 0;
  SHELLS.push(...(portrait
    ? [sh(.8, -11.5, 28, 42, 0, R, 1.3, .2), sh(.85, 11.5, 28.5, 42, 0, X, 1.3, .9), sh(.7, -12.6, 7.3, 40, 0, X, .84, .11), sh(.7, 12.6, 7.3, 40, 0, R, .84, .33)]
    : [sh(.8, -13.2, 25.5, 42, 0, R, 1.25, .2), sh(.85, 11.5, 21.5, 42, 0, X, 1.45, .9), sh(1.55, -16, 11.5, 42, 1, G, 1.25, .5), sh(1.5, 13, 11.5, 42, 1, G, 1.4, .7), sh(.9, -23, 8, 46, 0, K, .8, .4)]));
  const nen = scenes.find(s => s.id === 'den').draw, c2 = camera([0, 0, 0], [0, 0, 1], B.f), a = portrait ? -.80 : -.60, rl = portrait ? -.13 : -.16;
  const w0 = [0, Math.cos(a), -Math.sin(a)*-1], u0 = [Math.cos(rl), Math.sin(rl), 0], w = V.norm(V.sub(w0, V.mul(u0, V.dot(w0, u0)))), v = V.cross(w, u0);
  scenes.length = 0; scenes.push({ id: 'den', draw(t, L) { nen(t, L); bind(E.B); bird(c2, E.rtNone.tex, t, () => [B.bx, B.by, B.bz], { scale: B.bs, gain: 2.1, flap: 1.9, glide: .55, trail: 0, basis: [...u0, ...v, ...w] }); } });
  overlays.length = 0; const c = mkCanvas(W, H), g = c.getContext('2d'), k = portrait ? W/1080 : H/1080;
  const mo = (x, y, rx, ry, al) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(4,5,16,${al})`); q.addColorStop(.55, `rgba(4,5,16,${al*.62})`); q.addColorStop(1, 'rgba(4,5,16,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const chu = (s, x, y, size, wt, maxw) => { let f = size*k; g.font = `${wt} ${f}px "BV"`; const m = g.measureText(s).width; if (maxw && m > maxw*k) { f *= maxw*k/m; g.font = `${wt} ${f}px "BV"`; }
    g.shadowColor = 'rgba(2,3,12,.9)'; g.shadowBlur = 34*k; g.fillStyle = '#120a04'; g.fillText(s, x, y); g.shadowColor = 'rgba(255,150,40,.60)'; g.shadowBlur = 30*k;
    const q = g.createLinearGradient(0, y-f*.95, 0, y+f*.06); q.addColorStop(0, '#fffaf0'); q.addColorStop(.5, '#ffe6ad'); q.addColorStop(1, '#ffb545'); g.fillStyle = q; g.fillText(s, x, y); g.shadowBlur = 0; g.fillText(s, x, y); };
  const code = (x, y, size) => { const f = size*k, P = [[LINES.toLocaleString('vi-VN'), '#ffc56b'], [' dòng code ', '#f2f6fb'], ['gửi về nhà', '#8fd0ff']]; g.font = `600 ${f}px "Cascadia Code"`; const tw = P.reduce((a, [s]) => a+g.measureText(s).width, 0); let X = g.textAlign === 'center' ? x-tw/2 : x; const al = g.textAlign; g.textAlign = 'left';
    for (const pass of [0, 1]) { let q = X; for (const [s, col] of P) { g.shadowColor = pass ? col : '#02030c'; g.shadowBlur = (pass ? 10 : 26)*k; g.fillStyle = pass ? col : '#02030c'; g.fillText(s, q, y); if (!pass) g.fillText(s, q, y); q += g.measureText(s).width; } } g.shadowBlur = 0; g.textAlign = al; };
  g.textBaseline = 'alphabetic';
  if (portrait) { g.textAlign = 'center'; mo(540*k, 560*k, 800*k, 420*k, .78); code(540*k, 318*k, 55); chu('CHÚC MỪNG', 540*k, 505*k, 168, 800, 930); chu('NĂM MỚI', 540*k, 682*k, 168, 800, 930); chu('2027', 540*k, 893*k, 236, 800, 930); }
  else { g.textAlign = 'left'; mo(480*k, 500*k, 820*k, 640*k, .80); code(94*k, 196*k, 56); chu('CHÚC MỪNG', 90*k, 400*k, 168, 800, 960); chu('NĂM MỚI', 90*k, 588*k, 168, 800, 960); chu('2027', 84*k, 836*k, 262, 800, 960); }
  const tex = canvasTex(c, false); overlays.push(() => E.drawTex(tex, 0, 0, W, H, 1)); return T;
};
})();
