// Kịch bản pháo hoa, dùng chung cho hình và tiếng nổ. kiểu: 0 cầu, 1 liễu vàng, 2 vòng, 3 cọ, 4 lách tách
window.SHELLS = (() => {
  let s = 2027; const r = () => { s = (s*16807)%2147483647; return s/2147483647; };
  const P = [[[1, .22, .12], [1, .55, .2]], [[1, .72, .28], [1, .42, .1]], [[.25, .75, 1], [.15, .3, 1]], [[1, .30, .55], [.8, .15, .9]], [[.35, 1, .55], [.9, 1, .5]], [[1, .95, .85], [1, .6, .3]]];
  const out = [], add = (t, x, y, z, k, c, sz) => { y = 3+y*1.22; if (t > 67.2 && t < 79.4) y = Math.min(y, z*.47); out.push({ t: +t.toFixed(3), p: [x, y, z], k, a: P[c][0], b: P[c][1], s: sz*1.34, seed: r() }); };
  // phát mở màn đúng giao thừa
  add(66, 0, 17, 34, 0, 1, 1.5); add(66.06, -9, 12, 38, 1, 5, 1.15); add(66.10, 9, 12.5, 38, 1, 5, 1.15); add(66.4, -5.5, 21, 40, 0, 0, 1.0); add(66.45, 6, 22, 40, 0, 3, 1.0);
  for (let b = 0; b < 19; b++) { const t = 67.5+b*.75, side = b%2 ? 1 : -1, big = b > 9; // theo từng phách
    add(t, side*(4+8*r()), (b < 7 ? 8+4*r() : 9+12*r()), 32+14*r(), [0, 1, 2, 3, 4][Math.floor(r()*5)], Math.floor(r()*6), .7+.45*r());
    if (b%2 === 0) add(t+.375, -side*(3+9*r()), (b < 7 ? 7+4*r() : 8+13*r()), 34+16*r(), [0, 0, 1, 4][Math.floor(r()*4)], Math.floor(r()*6), .6+.4*r());
    if (big) add(t+.19, (r()-.5)*24, 9+13*r(), 36+14*r(), [0, 2, 3, 4][Math.floor(r()*4)], Math.floor(r()*6), .7+.4*r()); }
  for (let i = 0; i < 9; i++) add(79.5+i*.085, -12+i*3, 13+5*Math.sin(i*.785)+2*r(), 40, 1, i%2 ? 1 : 5, 1.15); // màn mưa vàng kết
  return out.sort((a, b) => a.t-b.t);
})();
if (typeof module !== 'undefined') module.exports = window.SHELLS;
