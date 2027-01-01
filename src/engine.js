// Engine WebGL2 tự viết, không dùng thư viện. Mọi khung hình là hàm thuần của thời gian.
(() => {
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920);
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('Cần WebGL2 + float buffer');
gl.getExtension('EXT_float_blend');
const portrait = H > W;

// ---------- toán ----------
const V = {
  add: (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]],
  mul: (a, s) => [a[0]*s, a[1]*s, a[2]*s], dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; },
  mix: (a, b, k) => a.map((x, i) => x + (b[i]-x)*k)
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { x = clamp((x-a)/(b-a)); return x*x*(3-2*x); };
const mix = (a, b, k) => a + (b-a)*k;
const ease = x => { x = clamp(x); return x*x*x*(x*(6*x-15)+10); };
const outCubic = x => 1 - Math.pow(1-clamp(x), 3);
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// đường cong Catmull-Rom qua các mốc [t, x, y, z]
function path(keys) {
  return t => {
    const n = keys.length; if (t <= keys[0][0]) t = keys[0][0]; if (t >= keys[n-1][0]) t = keys[n-1][0];
    let i = 0; while (i < n-2 && t > keys[i+1][0]) i++;
    const k = (t-keys[i][0])/(keys[i+1][0]-keys[i][0]);
    const P = j => keys[clamp(j, 0, n-1)], r = [];
    for (let c = 1; c < keys[0].length; c++) {
      const h = keys[i+1][0]-keys[i][0];
      const m0 = i > 0 ? (P(i+1)[c]-P(i-1)[c])/(P(i+1)[0]-P(i-1)[0])*h : (P(i+1)[c]-P(i)[c]);
      const m1 = i < n-2 ? (P(i+2)[c]-P(i)[c])/(P(i+2)[0]-P(i)[0])*h : (P(i+1)[c]-P(i)[c]);
      const k2 = k*k, k3 = k2*k;
      r.push((2*k3-3*k2+1)*P(i)[c] + (k3-2*k2+k)*m0 + (-2*k3+3*k2)*P(i+1)[c] + (k3-k2)*m1);
    }
    return r;
  };
}

// ---------- GLSL dùng chung ----------
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
#define sat(x) clamp(x,0.,1.)
#define PI 3.14159265
uniform float uT,uL; uniform vec2 uR,uJ; uniform vec3 uRo; uniform mat3 uCam; uniform float uF,uKick;
uniform sampler3D uN3; uniform vec3 uBird; uniform float uBuild; uniform vec3 uBC;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uN3,(i+f+.5)/64.).r;}
float fbm3(vec3 p){return .5*n3(p)+.25*n3(p*2.03+7.)+.125*n3(p*4.1+3.)+.0625*n3(p*8.3);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 rayDir(){vec2 p=(2.*(gl_FragCoord.xy+uJ)-uR)/uR.y;return uCam*normalize(vec3(p,uF));}
float px(float t){return t*2./(uF*uR.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float dith(){return ign(gl_FragCoord.xy+uJ*97.);}
float line(float x,float s,float w){return 1.-smoothstep(0.,1.6,abs(fract(x/s-.5)-.5)*s/w);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
const vec3 GOLD=vec3(1.,.62,.22);
// hiệu ứng "code dựng thành cảnh": ngoài mặt sóng là khung dây, trong mặt sóng là cảnh thật
vec3 build(vec3 col,vec3 p,vec3 n,float t,float s){
  float d=length(p.xz-uBC.xz)+.6*(p.y-uBC.y)*0.; d+=(n3(p*3.)-.5)*s*2.;
  float w=d-uBuild; if(w<-4.*s) return col;
  float q=px(t)*1.1+1e-4;
  float g=max(line(p.y,s*.5,q)*(1.-smoothstep(.93,.99,n.y)),max(line(p.x,s,q),line(p.z,s,q))*.45);
  vec3 wc=mix(vec3(.05,.28,.75),vec3(.25,.75,1.),sat(p.y*.3))*g*1.1+vec3(.004,.010,.028);
  wc+=vec3(.5,.8,1.)*step(.985,h21(floor(p.xz/s*3.)+floor(uT*7.)))*g*2.;
  wc*=exp(-t*.02);
  float m=smoothstep(-s*.4,s*.4,w);
  col=mix(col,wc,m);
  col+=GOLD*(1.6*exp(-abs(w)/s*2.2)+.9*exp(-max(w,0.)/s*.7)*g);
  return col;
}`;
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;

function sh(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s) || '', m = /0:(\d+)/.exec(log), n = m ? +m[1] : 1;
    throw new Error("SHADER lost="+gl.isContextLost()+" err="+gl.getError()+" " + log + '\n' + src.split('\n').slice(Math.max(0, n-3), n+2).map((l, i) => (Math.max(0, n-3)+i+1)+': '+l).join('\n'));
  }
  return s;
}
function prog(fs, vs) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('LINK ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = { l: gl.getUniformLocation(p, a.name), t: a.type, n: a.size }; }
  return { p, u };
}
const SAMPLER = new Set([gl.SAMPLER_2D, gl.SAMPLER_3D]);
let unit = 0;
function use(P, vals) { gl.useProgram(P.p); unit = 0; set(P, vals); }
function set(P, vals) {
  for (const k in vals) {
    const u = P.u[k]; if (!u) continue; const v = vals[k];
    if (SAMPLER.has(u.t)) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(u.t === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, v.tex || v); gl.uniform1i(u.l, unit++); }
    else if (u.t === gl.FLOAT) u.n > 1 ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v);
    else if (u.t === gl.INT) gl.uniform1i(u.l, v);
    else if (u.t === gl.FLOAT_VEC2) gl.uniform2fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC3) gl.uniform3fv(u.l, v);
    else if (u.t === gl.FLOAT_VEC4) gl.uniform4fv(u.l, v);
    else if (u.t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u.l, false, v);
  }
}
function rt(w, h, depth) {
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (depth) { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
  return { tex, fb, w, h };
}
function bind(t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); }
function clear(r = 0, g = 0, b = 0, a = 0) { gl.clearColor(r, g, b, a); gl.clear(gl.COLOR_BUFFER_BIT); }
const vao0 = gl.createVertexArray();
function tri() { gl.bindVertexArray(vao0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function canvasTex(c, mips = true, repeat = false) {
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
  const af = gl.getExtension('EXT_texture_filter_anisotropic'); if (af && mips) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return tex;
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// VAO từ các mảng float: {loc:[data,size,divisor]}
function vao(attrs) {
  const v = gl.createVertexArray(); gl.bindVertexArray(v);
  for (const loc in attrs) { const [d, n, div] = attrs[loc]; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); if (div) gl.vertexAttribDivisor(loc, div); }
  gl.bindVertexArray(null); return v;
}
// nhiễu 3D 64³
const noise3 = (() => {
  const r = rng(2027), d = new Uint8Array(64*64*64); for (let i = 0; i < d.length; i++) d[i] = r()*256;
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 64, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, d);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, p, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
})();
function camera(ro, ta, f, roll = 0) {
  const w = V.norm(V.sub(ta, ro)); let u = V.norm(V.cross([Math.sin(roll), Math.cos(roll), 0], w)), v = V.cross(w, u);
  return { ro, m: [...u, ...v, ...w], u, v, w, f };
}
function project(cam, p) { const d = V.sub(p, cam.ro), z = V.dot(d, cam.w); return [V.dot(d, cam.u)*cam.f/z*H/W, V.dot(d, cam.v)*cam.f/z, z]; }

// ---------- chim Lạc bằng hạt sáng ----------
const NB = 60000, NT = 16000;
const birdPts = (() => {
  const r = rng(77), P = new Float32Array(NB*4), S = new Float32Array(NB*4), g = () => (r()+r()+r()-1.5)*.67;
  for (let i = 0; i < NB; i++) {
    const k = r(); let x, y, z, w = 1;
    if (k < .56) { // hai cánh: 13 lông mỗi bên, xoè dần ra mút
      const sd = r() < .5 ? -1 : 1, fi = Math.floor(r()*13), u = Math.pow(r(), .8), s0 = (fi+.5)/13;
      const lead = .25+s0*2.1, lz = .42-.10*s0*s0*2.2+.25*Math.sin(s0*3.1);
      const L = mix(.95, 1.5, Math.sin(s0*2.6)), a = mix(.05, .95, s0*s0);
      x = lead+Math.sin(a)*L*u; z = lz-Math.cos(a)*L*u; const wd = .088*(1-u*.5);
      x += (r()-.5)*wd*2; z += (r()-.5)*wd; if (r() < .20) { const s = r(); x = .1+s*2.25; z = .42-.22*s*s+.25*Math.sin(s*3.1)+(r()-.5)*.09; w = 1.5; }
      y = .02*g(); x *= sd;
    } else if (k < .74) { // thân + cổ dài
      const u = r(), a = r()*6.283, rr = .25*Math.pow(Math.sin(Math.PI*clamp(u*.78+.12)), 1.5)*(u > .62 ? mix(1, .42, sstep(.62, .85, u)) : 1)+.012, q = Math.sqrt(r());
      x = Math.cos(a)*rr*q; y = Math.sin(a)*rr*q+.09*sstep(.55, 1, u); z = mix(-.75, 1.38, u);
    } else if (k < .80) { // đầu + mỏ dài
      const u = Math.pow(r(), .8), a = r()*6.283, rr = mix(.085, .008, Math.pow(u, .55)); x = Math.cos(a)*rr; y = Math.sin(a)*rr+.10-.05*u; z = 1.36+u*.85; w = 1.5;
    } else if (k < .85) { // mào
      const u = r(), f = Math.floor(r()*3); x = g()*.02; z = 1.36-u*(.62+.14*f); y = .15+Math.sin(u*1.9)*(.06+.05*f)+g()*.010; w = 1.4;
    } else { // đuôi xoè
      const f = Math.floor(r()*7)-3, u = Math.pow(r(), .8); x = f*.085*u*1.9+(r()-.5)*.07*(1-u*.4); z = -.65-u*(1.85-Math.abs(f)*.16); y = .03*Math.sin(u*3)+g()*.012;
    }
    P.set([x, y, z, w], i*4); S.set([r(), r(), r(), r()], i*4);
  }
  return { P, S };
})();
const trailS = (() => { const r = rng(5), S = new Float32Array(NT*4); for (let i = 0; i < S.length; i++) S[i] = r(); return S; })();
const PVS = `
uniform vec3 uRo; uniform mat3 uCam; uniform float uF,uT; uniform vec2 uR,uJ;
out vec3 vC; out float vZ;
void emit(vec3 P,float size,vec3 c){
  vec3 d=P-uRo; vec3 v=vec3(dot(d,uCam[0]),dot(d,uCam[1]),dot(d,uCam[2]));
  if(v.z<.05){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vC=vec3(0);vZ=0.;return;}
  vec2 s=v.xy*uF/v.z; s.x*=uR.y/uR.x; s-=2.*uJ/uR;
  float ps=size*uF/v.z*uR.y; float e=1.; if(ps<1.6){e=ps*ps/2.56;ps=1.6;} if(ps>uR.y*.12){e*=.0;}
  gl_Position=vec4(s,0.,1.); gl_PointSize=ps; vC=c*e; vZ=v.z;
}`;
const PFS = `#version 300 es
precision highp float; in vec3 vC; in float vZ; uniform sampler2D uDepth; uniform vec2 uR; uniform float uSoft; out vec4 o;
void main(){ float z=texture(uDepth,gl_FragCoord.xy/uR).a; float k=z<=0.?1.:smoothstep(-uSoft,uSoft*.2,z-vZ);
 vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=exp(-r*3.5)*(1.-r); o=vec4(vC*a*k,0.); }`;
const pBird = prog(PFS, `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aS; layout(location=2) in vec3 aT;
uniform mat3 uBM; uniform vec3 uBP; uniform float uFlap,uBS,uMorph,uGain,uDis,uGlide; uniform sampler2D uNz;
${PVS}
vec3 swirl(vec3 p){return vec3(sin(p.y*2.1+uT*1.3)+sin(p.z*3.7-uT),cos(p.x*2.3+uT*1.1)+.5*sin(p.z*4.1),sin(p.x*3.1-uT*.9)+cos(p.y*2.7));}
void main(){
  vec3 l=aP.xyz; float x=abs(l.x); float ph=uFlap-x*.62; float amp=mix(.40,.07,uGlide);
  l.y+=sin(ph)*amp*x*(.55+.28*x)+.10*x*x*uGlide*.5; l.x*=1.-.10*abs(sin(ph))*x*amp; l.y-=.10*sin(uFlap)*amp; l.z+=.10*sin(ph+1.)*x*amp;
  vec3 P=uBP+uBM*(l*uBS);
  vec3 c=mix(vec3(1.,.50,.14),vec3(1.,.86,.55),aS.x*aS.x); float tw=.55+.9*pow(.5+.5*sin(uT*(5.+9.*aS.y)+aS.z*40.),4.);
  float sz=uBS*(.0085+.010*aS.w*aS.w)*aP.w; float g=uGain*tw*aP.w;
  if(uMorph<1.){ float d0=aS.x*.42; float m=clamp((uMorph-d0)/.58,0.,1.); float e=m*m*(3.-2.*m);
    vec3 S=aT; vec3 mid=S+swirl(S*1.5+aS.xyz)*.35*sin(e*3.14159)*1.; mid.y+=.5*e*(1.-e)*2.; P=mix(mid,P,e*e); sz=mix(.0032,sz,e); g=mix(.55*uGain,g,e); c=mix(vec3(.75,.88,1.),c,sat2(m*2.)); }
  if(uDis>0.){ float k=clamp(uDis*1.6-aS.x*.6,0.,1.); P+=swirl(P*2.+aS.xyz*3.)*k*.6*uBS+vec3(0,k*k*.4*uBS,0); g*=1.-k; }
  emit(P,sz,c*g);
}`.replace('vec3 swirl', 'float sat2(float x){return clamp(x,0.,1.);}\nvec3 swirl'));
const pTrail = prog(PFS, `#version 300 es
precision highp float; layout(location=1) in vec4 aS; uniform vec4 uPath[48]; uniform float uGain,uBS,uLife,uSeed; uniform vec3 uWind;
${PVS}
void main(){
  float id=float(gl_VertexID); float a=fract(aS.x+uT/uLife); float cyc=floor(aS.x+uT/uLife); // tuổi chuẩn hoá
  vec3 h=fract(aS.yzw*vec3(7.1,5.3,3.7)+cyc*vec3(.618,.381,.236));
  float k=a*46.9; int i=int(k); vec4 A=uPath[i],B=uPath[i+1]; vec3 P=mix(A.xyz,B.xyz,fract(k)); float on=mix(A.w,B.w,fract(k));
  vec3 rnd=(h-.5)*2.; float wing=(aS.y<.6?1.6:.35); P+=rnd*vec3(wing,.16,.3)*uBS*(.55+.45*a);
  P+=uWind*a*uLife + vec3(sin(uT*1.7+h.x*30.),-.8*a,cos(uT*1.3+h.y*30.))*.16*uBS*a;
  float f=pow(1.-a,1.6)*smoothstep(0.,.05,a); float tw=.4+1.2*pow(.5+.5*sin(uT*14.*(.5+h.z)+h.x*50.),6.);
  emit(P,uBS*(.012+.02*h.y*h.z)*(1.-.4*a),mix(vec3(1.,.70,.32),vec3(1.,.30,.07),a)*uGain*f*tw*on);
}`);
let birdVao = null, trailVao = vao({ 1: [trailS, 4] });
function setBirdStart(T) { birdVao = vao({ 0: [birdPts.P, 4], 1: [birdPts.S, 4], 2: [T, 3] }); }
setBirdStart(new Float32Array(NB*3));
function basis(fwd, bank = 0) { const w = V.norm(fwd); let u = V.norm(V.cross([0, 1, 0], w)), v = V.cross(w, u); const c = Math.cos(bank), s = Math.sin(bank); const u2 = V.add(V.mul(u, c), V.mul(v, s)), v2 = V.sub(V.mul(v, c), V.mul(u, s)); return [...u2, ...v2, ...w]; }
// bay theo hàm vị trí pos(t); o: {scale, gain, flap, glide, life, trail, morph, dis}
function bird(cam, depth, t, pos, o) {
  const p = pos(t), e = .05, a = pos(t-e), b = pos(t+e), v0 = V.sub(b, a), c1 = V.sub(pos(t+.25), p), c0 = V.sub(p, pos(t-.25));
  const turn = V.cross(V.norm(c0), V.norm(c1))[1]; const bank = clamp(turn*3.2, -.9, .9);
  const S = o.scale || 1, bm = o.basis || basis(v0, bank);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  const cu = { uRo: cam.ro, uCam: cam.m, uF: cam.f, uT: t, uR: [W, H], uJ: ctx.J, uDepth: depth, uSoft: o.soft || .3 };
  if (o.trail !== 0) {
    const L = o.life || 2, arr = new Float32Array(48*4); for (let i = 0; i < 48; i++) { const tt = t-L*i/47; arr.set([...pos(tt), tt > (o.t0 ?? -1e9) ? 1 : 0], i*4); }
    use(pTrail, { ...cu, uPath: arr, uGain: (o.trail ?? 1)*.5, uBS: S, uLife: L, uWind: o.wind || [0, 0, 0] }); gl.bindVertexArray(trailVao); gl.drawArrays(gl.POINTS, 0, Math.floor(NT*(o.n || 1)));
  }
  use(pBird, { ...cu, uBM: bm, uBP: p, uFlap: (o.flap ?? t*6.2), uBS: S, uMorph: o.morph ?? 1, uGain: (o.gain ?? 1)*.36, uDis: o.dis || 0, uGlide: o.glide || 0 });
  gl.bindVertexArray(birdVao); gl.drawArrays(gl.POINTS, 0, Math.floor(NB*(o.n || 1))); gl.disable(gl.BLEND);
}
// đốm sáng rời: [x,y,z,size,r,g,b]
const pGlow = prog(PFS, `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec3 aC;
${PVS}
void main(){emit(aP.xyz,aP.w,aC);}`);
const glowBuf = [gl.createBuffer(), gl.createBuffer()], glowVao = (() => { const v = gl.createVertexArray(); gl.bindVertexArray(v); [[0, 4], [1, 3]].forEach(([l, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf[i]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }); return v; })();
function glows(cam, depth, list, soft = .15) {
  const n = list.length; if (!n) return; const P = new Float32Array(n*4), C = new Float32Array(n*3);
  list.forEach((g, i) => { P.set(g.slice(0, 4), i*4); C.set(g.slice(4, 7), i*3); });
  gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf[0]); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf[1]); gl.bufferData(gl.ARRAY_BUFFER, C, gl.DYNAMIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use(pGlow, { uRo: cam.ro, uCam: cam.m, uF: cam.f, uT: 0, uR: [W, H], uJ: ctx.J, uDepth: depth, uSoft: soft }); gl.bindVertexArray(glowVao); gl.drawArrays(gl.POINTS, 0, n); gl.disable(gl.BLEND);
}

// ---------- hậu kỳ ----------
const rtNone = rt(2, 2); gl.bindFramebuffer(gl.FRAMEBUFFER, rtNone.fb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
const A = rt(W, H, true), B = rt(W, H), C = rt(W, H, true), ACC = rt(W, H), OUT = rt(W, H);
const PACK = (() => { const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W/4, H*1.5); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { tex, fb, w: W/4, h: H*1.5 }; })();
const chain = []; for (let i = 1, w = W, h = H; i <= 7; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); chain.push([rt(w, h), rt(w, h)]); }
const HDR = `#version 300 es
precision highp float; out vec4 o; uniform vec2 uR; `;
const pCopy = prog(HDR+`uniform sampler2D a,b; uniform float ka,kb,uFlash; uniform vec3 uTint; void main(){vec2 u=gl_FragCoord.xy/uR; vec4 A=texture(a,u); o=vec4(A.rgb*ka+texture(b,u).rgb*kb+uTint*uFlash,1.);}`);
// đổi RGB sang I420 (BT.709, dải hẹp), xếp 3 mặt phẳng Y-U-V liền nhau
const pYuv = prog(HDR+`uniform sampler2D a; vec3 T(ivec2 p){return clamp(texelFetch(a,ivec2(p.x,int(uR.y)-1-p.y),0).rgb,0.,1.);} vec3 T4(ivec2 p){p*=2;return (T(p)+T(p+ivec2(1,0))+T(p+ivec2(0,1))+T(p+ivec2(1,1)))*.25;}
void main(){ vec4 r; ivec2 p=ivec2(gl_FragCoord.xy); int W=int(uR.x),H=int(uR.y); if(p.y<H){ for(int i=0;i<4;i++) r[i]=(16.+219.*dot(T(ivec2(p.x*4+i,p.y)),vec3(.2126,.7152,.0722)))/255.; o=r; return; } int y=p.y-H; bool v=y>=H/4; if(v) y-=H/4; for(int i=0;i<4;i++){ int x=p.x*4+i; ivec2 q=ivec2(x%(W/2),y*2+x/(W/2)); vec3 c=T4(q); float Y=dot(c,vec3(.2126,.7152,.0722)); r[i]=(128.+224.*(v?(c.r-Y)/1.5748:(c.b-Y)/1.8556))/255.; } o=r; }`);
const pDown = prog(HDR+`uniform sampler2D a; uniform vec2 s; uniform float first; vec3 T(vec2 u){vec3 c=min(texture(a,u).rgb,vec3(60.)); if(first>.5){float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.55,1.8,l)*.9+.10;} return c;}
void main(){vec2 u=gl_FragCoord.xy/uR; vec3 c=T(u)*.25; for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.; c+=T(u+d*s)*.125; c+=T(u+(i<2?vec2(d.x*2.,0.):vec2(0.,d.x*2.))*s)*.0625;} o=vec4(c,1.);}`);
const pUp = prog(HDR+`uniform sampler2D a,b; uniform vec2 s; uniform float k; void main(){vec2 u=gl_FragCoord.xy/uR; vec3 c=texture(b,u).rgb*4.; for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(b,u+d*s).rgb; c+=texture(b,u+(i<2?vec2(d.x,0.):vec2(0.,d.x))*s).rgb*2.;} o=vec4(texture(a,u).rgb+c/16.*k,1.);}`);
const pFinal = prog(HDR+`uniform sampler2D a,b; uniform float uT,uBloom,uExp,uFade,uVig; float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 tone(vec3 x){ // đường cong phim, giữ sắc độ vùng sáng
  x*=.62; vec3 c=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); float l=dot(x,vec3(.2126,.7152,.0722)); float L=(l*(2.51*l+.03))/(l*(2.43*l+.59)+.14); vec3 r=x/max(l,1e-5)*L; return mix(clamp(c,0.,1.),clamp(r,0.,1.),.30);}
void main(){vec2 u=gl_FragCoord.xy/uR; vec2 q=u-.5; vec3 c;
 vec2 ca=q*dot(q,q)*.0035; c=vec3(texture(a,u+ca).r,texture(a,u).g,texture(a,u-ca).b);
 c+=texture(b,u).rgb*uBloom; c*=uExp; q.x*=min(1.,uR.x/uR.y*1.2); c*=1.-uVig*smoothstep(.12,.62,dot(q,q)*1.5);
 c=tone(c); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.18);
 float g=h(gl_FragCoord.xy+fract(uT*7.13)*511.)+h(gl_FragCoord.yx+fract(uT*3.71)*313.)-1.; c+=g*(.012+.012*(1.-c));
 o=vec4(c*uFade,1.);}`);
function bloom() {
  let src = ACC;
  chain.forEach(([d], i) => { bind(d); use(pDown, { a: src, s: [1/src.w, 1/src.h], uR: [d.w, d.h], first: i ? 0 : 1 }); tri(); src = d; });
  let up = chain[chain.length-1][0];
  for (let i = chain.length-2; i >= 0; i--) { const d = chain[i][1]; bind(d); use(pUp, { a: chain[i][0], b: up, s: [1/up.w, 1/up.h], uR: [d.w, d.h], k: .82 }); tri(); up = d; }
  return up;
}

// ---------- vòng dựng khung ----------
const scenes = [], overlays = [];
const ctx = { W, H, portrait, J: [0, 0], A, B, C };
const HALT = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f*(i % b); i = Math.floor(i/b); } return r; };
const beat = 60/TL.bpm;
const kick = t => { const f = ((t % beat)+beat) % beat; return Math.exp(-f*7); };
const std = (t, L, cam, birdP) => ({ uT: t, uL: L, uR: [W, H], uJ: ctx.J, uRo: cam.ro, uCam: cam.m, uF: cam.f, uN3: noise3, uKick: kick(t), uBird: birdP || [0, -99, 0], uBuild: 1e3, uBC: [0, 0, 0] });
let SUB = +(Q.get('sub') || 4), SHUT = .5;
function world(t, w0) { // dựng 1 mẫu con vào ACC
  for (const s of scenes) {
    const [t0, t1] = TL.scenes[s.id], fi = s.fadeIn || 0, fo = s.fadeOut || 0;
    if (t < t0-fi*.5 || t >= t1+fo*.5) continue;
    let k = 1; if (fi) k *= sstep(t0-fi*.5, t0+fi*.5, t); if (fo) k *= 1-sstep(t1-fo*.5, t1+fo*.5, t);
    bind(B); clear(); gl.disable(gl.BLEND); s.draw(t, t-t0);
    const fl = s.flash ? s.flash(t, t-t0) : [0, 0, 0];
    bind(ACC); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use(pCopy, { a: A, b: B, ka: k*w0, kb: k*w0, uFlash: w0, uTint: fl, uR: [W, H] }); tri(); gl.disable(gl.BLEND);
  }
}
function frame(t, fps = 60) {
  bind(ACC); clear(0, 0, 0, 1);
  for (let s = 0; s < SUB; s++) { ctx.J = [HALT(s+1, 2)-.5, HALT(s+1, 3)-.5]; world(t+(s+.5)/SUB*SHUT/fps, 1/SUB); }
  ctx.J = [0, 0];
  const b = bloom(); const look = api.look(t);
  bind(OUT); use(pFinal, { a: ACC, b, uT: t, uR: [W, H], uBloom: look.bloom, uExp: look.exp, uFade: look.fade, uVig: look.vig }); tri();
  for (const o of overlays) o(t);
}
function show() { bind(null); use(pCopy, { a: OUT, b: OUT, ka: 1, kb: 0, uFlash: 0, uTint: [0, 0, 0], uR: [W, H] }); tri(); }
function yuv(buf) { bind(PACK); use(pYuv, { a: OUT, uR: [W, H] }); tri(); gl.readPixels(0, 0, W/4, H*1.5, gl.RGBA, gl.UNSIGNED_BYTE, buf); }
const api = window.E = { gl, W, H, A, B, C, rtNone, portrait, V, clamp, sstep, mix, ease, outCubic, rng, path, COMMON, PVS, PFS, HDR, prog, use, set, rt, bind, clear, tri, vao, canvasTex, mkCanvas, camera, project, bird, birdPts, NB, setBirdStart, glows, scenes, overlays, ctx, std, frame, show, yuv, kick, beat, noise3, vao0,
  look: () => ({ bloom: .10, exp: 1, fade: 1, vig: .5 }), setSub: n => SUB = n, ready: [] };
})();
