(() => {
const { sstep, clamp } = E;
E.look = t => ({ // phơi sáng, quầng sáng, tối viền theo thời gian
  exp: 1-.90*sstep(92.3, 93.4, t), vig: .55, bloom: .115,
  fade: sstep(0, .8, t)*(1-sstep(TL.duration-.6, TL.duration, t))
});
window.READY = (async () => { for (const f of E.ready) await f(); return true; })();
// dựng cả đoạn, nén VP9 chất lượng rất cao ngay trong trang, gửi các khung IVF về máy chủ
window.encodeRange = async (i0, i1, fps, url) => {
  const { W, H } = E, buf = new Uint8Array(W*H*1.5), parts = []; let err = null, seq = 0, n = 0;
  const send = async () => { if (!parts.length) return; const b = new Blob(parts.splice(0)); await fetch(url+'?i='+(seq++), { method: 'POST', body: b }); };
  const enc = new VideoEncoder({ output: c => { const d = new Uint8Array(c.byteLength+12), v = new DataView(d.buffer); v.setUint32(0, c.byteLength, true); v.setUint32(4, n++, true); c.copyTo(d.subarray(12)); parts.push(d); }, error: e => err = e });
  enc.configure({ codec: 'vp09.00.51.08.01.01.01.01.00', width: W, height: H, framerate: fps, bitrateMode: 'quantizer', hardwareAcceleration: 'prefer-software', latencyMode: 'quality' });
  for (let i = i0; i < i1; i++) {
    E.frame(i/fps, fps); E.yuv(buf); const e = E.gl.getError(); if (e || err) throw new Error('khung '+i+' GL '+e+' '+err);
    const f = new VideoFrame(buf, { format: 'I420', codedWidth: W, codedHeight: H, timestamp: Math.round(i*1e6/fps), colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } });
    enc.encode(f, { keyFrame: (i-i0)%120 === 0, vp9: { quantizer: 8 } }); f.close(); while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 1));
    if ((i-i0)%40 === 39) await send();
  }
  await enc.flush(); await send(); enc.close(); return seq;
};
window.renderTo = async (t, i, url, fps) => { // dựng 1 khung rồi gửi điểm ảnh thô về máy chủ cục bộ
  const { gl, W, H } = E; E.frame(t, fps); E.show(); const n = W*H*4, buf = new Uint8Array(n); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  const e = gl.getError(); if (e) throw new Error('GL '+e);
  await fetch(url+'?i='+i, { method: 'POST', body: buf }); return i;
};
})();
