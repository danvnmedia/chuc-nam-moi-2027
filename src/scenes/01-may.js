// Cảnh 2: biển mây dưới trăng. Mây thể tích, dò tia từng bước.
(() => {
const { COMMON, prog, use, bind, tri, std, camera, bird, path, sstep, portrait } = E;
const P = prog(COMMON+`out vec4 o;
const vec3 L=normalize(vec3(-.32,.30,.9));
float dens(vec3 p,int lo){ vec3 q=p*.42+vec3(0.,uT*.012,uT*.03); float f=.5*n3(q)+.25*n3(q*2.03+5.); if(lo==0) f+=.125*n3(q*4.13+9.)+.0625*n3(q*8.7); else f+=.094;
 float base=n3(vec3(p.x*.13,0.,p.z*.13)+3.)*.9; return sat((f-.60+.34*base-.42*(p.y+.55))*2.4); }
float stars(vec3 d){ vec2 u=vec2(atan(d.x,d.z),asin(d.y))*70.; vec2 i=floor(u),f=fract(u)-.5; vec2 r=h22(i); float s=step(.80,r.x); f-=(r-.5)*.7; float b=h21(i+7.); return s*exp(-dot(f,f)*(130.-60.*b))*(.25+1.6*b*b*b)*(.7+.3*sin(uT*3.*(.5+b)+b*50.)); }
vec3 sky(vec3 d){ float y=d.y; vec3 c=mix(vec3(.050,.080,.170),vec3(.006,.012,.045),smoothstep(-.02,.55,y)); 
 vec3 mw=normalize(vec3(.75,.55,-.15)); float b=exp(-pow(dot(d,mw)-.15,2.)*22.); c+=vec3(.07,.07,.13)*b*pow(fbm(d.xy*7.+d.z*3.),2.)*1.6;
 c+=stars(d)*vec3(.8,.9,1.1)*smoothstep(0.,.18,y);
 float m=dot(d,L); float a=acos(min(m,1.)); float R=.105; vec3 mu=normalize(cross(vec3(0,1,0),L)),mv=cross(L,mu); vec2 q=vec2(dot(d,mu),dot(d,mv))/R;
 float disc=smoothstep(R,R-.0022,a); float mar=fbm(q*1.6+4.)*.9+.35*fbm(q*5.); float lim=sqrt(max(1.-dot(q,q),0.));
 c=mix(c,vec3(1.75,1.62,1.32)*(.62+.55*smoothstep(.75,.38,mar))*(.55+.45*lim),disc);
 c+=vec3(.42,.46,.58)*(.42*exp(-max(a-R,0.)*9.)+.10*exp(-max(a-R,0.)*2.4))*(1.-disc);
 return c; }
void main(){ vec3 rd=rayDir(),ro=uRo; vec3 bg=sky(rd); vec3 c=vec3(0); float T=1.; float zz=0.; float topY=1.05;
 float t0=rd.y<0.?max((topY-ro.y)/rd.y,0.):(ro.y<topY?0.:-1.); 
 if(t0>=0.&&rd.y<.25){ float t=t0+.05; t+=dith()*max(.05,.03*t); float g=dot(rd,L); float ph=.55+1.5*pow(sat(.5+.5*g),7.)+2.6*pow(sat(g),60.);
  for(int i=0;i<92;i++){ vec3 p=ro+rd*t; if(p.y>topY&&rd.y>0.||t>70.||T<.02) break; float dt=max(.05,.026*t);
   float d=t<22.?dens(p,0):dens(p,1);
   if(d>.004){ float s1=dens(p+L*.28,1),s2=dens(p+L*.9,1); float li=exp(-(s1*1.5+s2*1.7)); float up=sat(.5+.55*p.y+.4);
    vec3 e=mix(vec3(.010,.017,.045),vec3(.070,.105,.200),up)+vec3(.95,.98,1.10)*li*ph*.62*(.25+.75*up);
    vec3 bv=p-uBird; float bd=dot(bv,bv); e+=GOLD*vec3(1.,.85,.6)*(1.5/(.35+bd*1.15))*(.35+.65*(1.-d));
    float fog=1.-exp(-t*t*.0011); e=mix(e,vec3(.085,.115,.205)+vec3(.35,.36,.40)*.5*pow(sat(g),14.),fog);
    float a=1.-exp(-d*dt*3.6); c+=e*a*T; if(T>.5&&T*(1.-a)<=.5) zz=t; T*=1.-a; }
   t+=dt; } }
 c+=bg*T; if(zz==0.) zz=T<.6?30.:0.;
 o=vec4(c,zz); }`);
const pos = path([[8.2, -1.7, 1.9, -3.4], [9.4, -.75, 1.45, .2], [10.8, .55, 1.28, 3.4], [12.2, .30, 1.62, 6.6], [13.6, -.55, 1.45, 10.0], [15.0, -.10, 1.75, 13.6], [16.4, .55, 2.0, 17.4], [18.4, .35, 2.7, 23.5]]);
const cp = path([[9, .9, 2.5, -3.9], [11, .55, 2.75, -.9], [13, -.20, 2.7, 3.2], [15, -.15, 2.75, 8.2], [17, .15, 2.9, 13.2], [18.3, .30, 3.1, 16.9]]);
E.scenes.push({ id: 'may', fadeIn: .5, fadeOut: .7, draw(t, L) {
  const ro = cp(t), b = pos(t); const cam = camera(ro, [b[0]*.55-.35, b[1]*.35+1.55, b[2]+1.8], portrait ? 1.42 : 1.55, .05*Math.sin(t*.5));
  bind(E.A); use(P, std(t, L, cam, b)); tri();
  bind(E.B); bird(cam, E.A.tex, t, pos, { scale: .58, gain: .62, flap: t*5.6, glide: sstep(12.6, 13.4, t)*(1-sstep(14.6, 15.3, t)), life: 2.2, trail: 1, soft: 1.2 });
}, flash: t => { const k = t < 9.25 ? 0 : Math.exp(-Math.pow((t-9)*3.2, 2)); return [k*.55, k*.34, k*.14]; } });
})();
