// Chữ: nướng từng khối chữ ra texture một lần, hiện chữ bằng shader.
(() => {
const { gl, W, H, portrait, clamp, sstep, mix, prog, use, tri, mkCanvas, canvasTex, HDR } = E;
const U = portrait ? W/1080 : H/1080;
const SERIF = '"NS", serif', SANS = '"BV", sans-serif', MONO = '"Cascadia Code", Consolas, monospace';
const pTitle = prog(HDR+`uniform sampler2D a; uniform vec4 uBox; uniform float uIn,uOut,uT; 
void main(){ vec2 u=(gl_FragCoord.xy-uBox.xy)/uBox.zw; if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))) discard;
 float ord=u.x*.55+(1.-u.y)*.45; float k=smoothstep(ord*.72,ord*.72+.28,uIn); float q=1.-smoothstep(ord*.5,ord*.5+.5,uOut);
 vec2 off=vec2(0.,(1.-k)*.018-(1.-q)*.014); vec4 c=texture(a,u+off); float al=k*q;
 float edge=exp(-pow((uIn-ord*.72-.2)*9.,2.))*step(.001,uIn)*(1.-step(1.,uIn));
 vec3 mainc=mix(vec3(1.,.965,.90),vec3(1.,.80,.42),edge); vec3 col=mainc*c.r+vec3(1.,.84,.56)*c.g;
 float m=max(c.r,c.g); float sh=c.b*.66; o=vec4(col*al,(m+(1.-m)*sh)*al); }`);
const pTex = prog(HDR+`uniform sampler2D a; uniform vec4 uBox; uniform float k; void main(){vec2 u=(gl_FragCoord.xy-uBox.xy)/uBox.zw; if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1)))) discard; o=texture(a,u)*k;}`);
const drawTex = (tex, x, y, w, h, k = 1) => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(pTex, { a: tex, uBox: [x, H-y-h, w, h], k, uR: [W, H] }); tri(); gl.disable(gl.BLEND); };

function bakeTitle(T) {
  const m = mkCanvas(8, 8).getContext('2d'), maxW = portrait ? W*.86 : W*.8;
  const lines = T.main.map(s => s.replace('{LINES}', (window.LINES || 0).toLocaleString('vi-VN')));
  let fs = (T.small ? 54 : 90)*U; const f = s => `${T.small ? 500 : 300} ${s}px ${SERIF}`;
  m.font = f(fs); const wmax = Math.max(...lines.map(l => m.measureText(l).width)); if (wmax > maxW) fs *= maxW/wmax;
  let ts = 36*U; m.font = `400 ${ts}px ${SANS}`; let tw = T.tag ? m.measureText(T.tag).width : 0; if (tw > maxW) { ts *= maxW/tw; tw = maxW; }
  const lh = fs*1.36, pad = 130*U, tagH = T.tag ? ts*2.1 : 0; m.font = f(fs);
  const bw = Math.ceil(Math.max(...lines.map(l => m.measureText(l).width), tw)+pad*2), bh = Math.ceil(lh*lines.length+tagH+pad*2);
  const mk = fn => { const c = mkCanvas(bw, bh), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; fn(g); return g.getImageData(0, 0, bw, bh).data; };
  const dm = g => { g.font = f(fs); lines.forEach((l, i) => g.fillText(l, bw/2, pad+tagH+lh*i+fs*1.02)); };
  const dt = g => { if (T.tag) { g.font = `400 ${ts}px ${SANS}`; g.fillText(T.tag, bw/2, pad+ts*.95); } };
  const a = mk(dm), b = mk(dt), s = mk(g => { g.shadowColor = '#000'; g.fillStyle = '#000'; for (const [b, n] of [[22, 2], [86, 4]]) { g.shadowBlur = b*U; for (let i = 0; i < n; i++) { dm(g); dt(g); } } });
  const c = mkCanvas(bw, bh), g = c.getContext('2d'), im = g.createImageData(bw, bh);
  for (let i = 0; i < bw*bh; i++) { im.data[i*4] = a[i*4+3]; im.data[i*4+1] = b[i*4+3]; im.data[i*4+2] = s[i*4+3]; im.data[i*4+3] = 255; }
  g.putImageData(im, 0, 0);
  const y = portrait ? T.y : (T.y > .5 ? .77 : Math.max(.21, T.y));
  return { tex: canvasTex(c, false), x: Math.round((W-bw)/2), y: Math.round(H*y-bh/2), w: bw, h: bh };
}

// chữ gõ máy, tô màu cú pháp
function tokens(s) {
  if (/^\s*\/\//.test(s)) return [[s, '#7f95a8']];
  const out = []; const re = /("[^"]*"?)|(\/\/.*)|(const|while|return)\b|([(){};=<>*+\-,.\/]+)|([^\s"(){};=<>*+\-,.\/]+)|(\s+)/g; let m;
  while ((m = re.exec(s))) out.push([m[0], m[1] ? '#ffc56b' : m[2] ? '#7f95a8' : m[3] ? '#7cc4ff' : m[4] ? '#a9b8c6' : m[5] ? (/^[\d.]+$/.test(m[5]) ? '#ffc56b' : '#eef4fa') : '#fff']);
  return out;
}
function typed(size, wfrac, x0, glow) { // canvas gõ chữ, chỉ vẽ lại khi đổi nội dung
  const c = mkCanvas(W, Math.ceil(size*1.75*6+80*U)), g = c.getContext('2d'); let key = null, tex = null;
  return (lines, cursor, y, alpha, align = 'left') => {
    const k = lines.join('\n')+cursor; if (k !== key) {
      key = k; g.clearRect(0, 0, c.width, c.height); g.font = `400 ${size}px ${MONO}`; g.textBaseline = 'alphabetic';
      const cw = g.measureText('m').width; let x, yy = 40*U+size;
      lines.forEach((l, i) => {
        x = align === 'center' ? (W-g.measureText(l).width)/2 : x0;
        for (const k of [0, 1]) { g.shadowColor = '#01030a'; g.shadowBlur = 16*U; g.fillStyle = '#01030a'; g.fillText(l, x, yy); }
        for (const [s, col] of tokens(l)) { g.shadowColor = col; g.shadowBlur = glow*U; g.fillStyle = col; g.fillText(s, x, yy); x += g.measureText(s).width; }
        if (cursor && i === lines.length-1) { g.shadowColor = '#ffc56b'; g.shadowBlur = 18*U; g.fillStyle = '#ffd890'; g.fillRect(x+cw*.12, yy-size*.86, cw*.62, size*1.1); }
        yy += size*1.75;
      });
      if (tex) gl.deleteTexture(tex); tex = canvasTex(c, false);
    }
    drawTex(tex, 0, y, c.width, c.height, alpha);
  };
}
const codeSize = portrait ? 57*U : 52*U, codeX = portrait ? 70*U : W*.5-codeSize*.586*14.5;
const TY = TL.typing, codeY = H*(portrait ? .36 : .30);
function typedLines(t) { let n = Math.floor((t-TY.start)*TY.cps); const out = []; for (const l of TY.lines) { if (n <= 0 && out.length) break; out.push(l.slice(0, Math.max(0, n))); n -= l.length+1; if (n < 0) break; } return out.length ? out : ['']; }
E.codeLayout = { size: codeSize, x: codeX, y: codeY, MONO, U };

E.ready.push(async () => {
  await Promise.all([['NS', '300', 'NotoSerif_300Light'], ['NS', '500', 'NotoSerif_500Medium'], ['BV', '400', 'BeVietnamPro_400Regular'], ['BV', '600', 'BeVietnamPro_600SemiBold'], ['BV', '800', 'BeVietnamPro_800ExtraBold']]
    .map(async ([n, w, f]) => { const F = new FontFace(n, `url(../fonts/${f}.ttf)`, { weight: w }); await F.load(); document.fonts.add(F); }));
  const titles = TL.titles.map(T => ({ T, b: bakeTitle(T) }));
  const tCode = typed(codeSize, 1, codeX, 9), snipLen = Math.max(...TL.snippets.map(s => s.code.length));
  const sz = Math.min((portrait ? .88 : .62)*W/(snipLen*.586), 30*U), tSnip = typed(sz, 1, (W-snipLen*sz*.586)/2, 8), tEnd = typed(78*U, 1, 0, 14);
  E.overlays.push(t => {
    if (t < TY.burst+.5) {
      const blink = t < TY.start || t > TY.start+TY.lines.join(' ').length/TY.cps ? (t*1.6%1) < .55 : true;
      const a = 1-sstep(TY.burst, TY.burst+.35, t); if (a > 0) tCode(typedLines(t), blink && t < TY.enter+.1, codeY, a*sstep(.1, .5, t));
    }
    for (const s of TL.snippets) if (t > s.t0 && t < s.t1+.4) {
      const n = Math.floor((t-s.t0)*46), l1 = '// '+s.name, a = 1-sstep(s.t1-.1, s.t1+.4, t);
      tSnip([l1.slice(0, n), ...(n > l1.length ? [s.code.slice(0, n-l1.length)] : [])], a > .99, H*(portrait ? .76 : .80), a*.95);
    }
    for (const { T, b } of titles) if (t > T.t0 && t < T.t1+.1) {
      const i = clamp((t-T.t0)/1.7), o = clamp((t-(T.t1-.9))/.9);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(pTitle, { a: b.tex, uBox: [b.x, H-b.y-b.h, b.w, b.h], uIn: i, uOut: o, uT: t, uR: [W, H] }); tri(); gl.disable(gl.BLEND);
    }
    const O = TL.outro; if (t > O.start-1) { const n = clamp(Math.floor((t-O.start)*O.cps), 0, O.text.length); const blink = n > 0 && n < O.text.length ? true : (t*1.6%1) < .55; tEnd([O.text.slice(0, n)], blink, H*.46-120*U, sstep(O.start-1, O.start-.5, t)*(1-sstep(TL.duration-.8, TL.duration-.15, t)), 'center'); }
  });
});
E.drawTex = drawTex;
})();
