// Cảnh 6: từ rễ lên hoa. Mạch sáng chạy từ cội nguồn lên từng cánh hoa. Nền kiểu tranh sơn mài, thếp vàng.
(() => {
const { gl, COMMON, prog, use, bind, tri, std, camera, bird, path, sstep, clamp, portrait, tree } = E;
const P = prog(COMMON+`out vec4 o; uniform float uSun;
float cellEdge(vec2 p,out float id){ vec2 i=floor(p),f=p-i; float a=9.,b=9.; id=0.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); vec2 r=g+h22(i+g)-f; float d=dot(r,r); if(d<a){b=a;a=d;id=h21(i+g+3.);} else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
float hills(float x,float s,float a){ return a*(fbm(vec2(x*s+11.3,s*7.+2.6))-.25); }
void main(){ vec3 rd=rayDir(),ro=uRo; float tz=(.55-ro.z)/rd.z; vec3 p=ro+rd*tz; float gy=.10*sin(p.x*.7+.6)-.035*p.x*p.x*.35+.03*vn(vec2(p.x*9.,1.)); vec3 c; float zz=0.;
 float id; float lac=.85+.3*fbm(gl_FragCoord.xy/uR.y*vec2(9.,60.));
 if(p.y<gy){ float dep=gy-p.y; c=mix(vec3(.060,.022,.012),vec3(.010,.006,.008),sat(dep*.28)); float st=fbm(vec2(p.x*.5,p.y*2.6+.4*fbm(p.xy*.8))); c*=.55+1.1*st; 
  float e=cellEdge(p.xy*5.5,id); float shell=step(.90,id)*smoothstep(.06,.12,e); c=mix(c,vec3(.30,.25,.18)*(.6+.5*vn(p.xy*30.)),shell*.5); float gf=step(.975,h21(floor(p.xy*38.)))*smoothstep(.4,.7,fbm(p.xy*1.6)); c+=GOLD*gf*.5*(.6+.4*sin(uT*2.+p.x*20.));
  c+=GOLD*.20*exp(-dep*9.); c+=GOLD*vec3(.9,.7,.5)*.16*exp(-length(p.xy*vec2(.8,.55)+vec2(0,.7))*1.1); zz=0.; }
 else { float h=rd.y; vec2 q=rd.xy/rd.z; c=mix(vec3(.44,.060,.030),vec3(.060,.010,.016),smoothstep(-.08,.55,q.y)); c=mix(c,vec3(.016,.007,.014),smoothstep(.45,1.2,q.y)); c*=lac;
  vec2 sc=vec2(0.,uSun); float R=.43; float d=length(q-sc); float leaf; float e=cellEdge(q*17.,leaf); float e2; float l2; e2=cellEdge(q*6.,l2); vec3 gold=mix(vec3(.95,.46,.10),vec3(1.30,.80,.28),leaf)*(.80+.25*l2); gold*=.70+.30*smoothstep(.0,.07,e); gold*=1.05-.35*smoothstep(-.4,.5,(q.y-sc.y)*-1.); 
  float disc=smoothstep(R,R-.003,d); c=mix(c,gold*.78,disc); c+=vec3(1.,.36,.10)*.30*exp(-max(d-R,0.)*5.)*(1.-disc);
  float fl=step(.965,leaf)*smoothstep(.55,.8,fbm(q*2.3+4.))*(1.-disc); c+=GOLD*fl*.55;
  for(int i=0;i<3;i++){ float f=float(i); float y=.02+.115*(2.-f)+hills(q.x+f*3.,1.6+f*.9,.42-.08*f)-.055*f; float m=smoothstep(.003,0.,q.y-y+.05); vec3 hc=mix(vec3(.30,.055,.030),vec3(.030,.010,.012),f*.5); hc+=GOLD*.50*smoothstep(.010,.0,abs(q.y-y+.05))*(.4+.6*vn(vec2(q.x*40.,f))); c=mix(c,hc,m); c=mix(c,vec3(.62,.19,.08),m*.45*smoothstep(.16,.0,y-.05-q.y)*0.+.0); }
  float mist=smoothstep(.13,.0,abs(q.y-.02))*fbm(q*vec2(2.5,9.)+vec2(uT*.03,0.)); c+=vec3(.75,.28,.11)*mist*.55; }
 float gl=exp(-abs(p.y-gy)*26.); c+=GOLD*gl*.35; c=mix(c,c,1.); if(uBuild<60.){ float w=length(p.xy-uBC.xy)-uBuild; float g=max(line(p.x,.5,px(tz)),line(p.y,.5,px(tz))); c=mix(c,vec3(.006,.012,.03)+vec3(.15,.45,.8)*g*.45,smoothstep(-.15,.15,w)); c+=GOLD*1.3*exp(-abs(w)*6.); }
 o=vec4(c,zz); }`);
const T = tree.makeTree(412, { levels: 6, first: 3, r: .30, dur: .78, up: .045, spread: .60, hoa: 1.9, sz: 1.35, flat: .8, starts: [{ p: [0, -.12, 0], d: [.10, 1, 0], len: 1.75 }] });
const R = tree.makeTree(88, { levels: 4, first: 3, r: .15, dur: .30, up: -.02, spread: .62, hoa: 0, flat: .16, starts: [-1.25, -.72, -.25, .22, .70, 1.2].map((a, i) => ({ p: [a*.10, .05, 0], d: [Math.sin(a), -Math.cos(a)*.9, .0], len: .95, r: .13, t: .04*i })) });
E.treeT = T;
const cp = path([[44.6, .0, -1.75, -5.6], [46.3, .0, -1.35, -6.0], [48.2, .05, 1.5, -7.6], [50.2, .05, 2.75, -10.0], [54.4, .0, 2.95, -11.4]]);
const pos = path([[44.5, -5, 4, -3], [47.6, -3.6, 1.0, -1.6], [48.8, -1.3, 2.0, -2.0], [50.0, 1.9, 3.5, -1.5], [51.0, 1.9, 5.0, 1.2], [52.0, -.9, 5.7, 1.9], [53.0, -2.9, 5.0, -.6], [54.5, -1.2, 3.9, -7.5]]);
E.scenes.push({ id: 'cay', fadeIn: .7, fadeOut: .7, draw(t, L) {
  const ro = cp(t); if (!portrait) ro[2] *= .86; const b = pos(t), cam = camera(ro, [ro[0]*.3, ro[1]+(portrait ? .12 : .1), 0], portrait ? 1.35 : 1.5), gr = Math.max(0, (L-.55)*.88);
  const sunY = (3.55-ro[1])/Math.abs(ro[2])*(Math.abs(ro[2])/(Math.abs(ro[2])+6))*1.25+.05;
  bind(E.A); use(P, { ...std(t, L, cam, b), uSun: sunY, uBuild: .2+70*Math.pow(clamp((L-.3)/2), 2.6), uBC: [0, -.2, 0] }); tri();
  const li = { t, L: E.V.norm([-.35, .55, -.75]), Lc: [1.7, 1.25, 1.0], amb: [.42, .26, .28], bird: b, wind: .8 };
  tree.mesh(() => {
    tree.drawSeg(R, cam, { ...li, wind: 0, grow: L*1.25, glow: .75*sstep(.2, 1.2, L)*(1-.5*sstep(4, 7, L)) });
    tree.drawSeg(T, cam, { ...li, grow: gr, wave: L > 1.2 ? (L-1.2)*2.3%9.5+.01 : 0 }); tree.drawHoa(T, cam, { ...li, grow: gr-.35 });
    tree.drawPetals(cam, { ...li, box: [9, 7.5, 5], boxO: [0, -.05, -.6], sz: .055, rate: sstep(4.6, 7, L)*.5 });
  });
  bind(E.B); bird(cam, E.A.tex, t, pos, { scale: .50, gain: .8*sstep(2.6, 3.6, L), flap: t*5.8, life: 2.2, trail: 1, soft: 50 });
} });
})();
