"""Nhạc và tiếng động của phim, tổng hợp hoàn toàn bằng công thức (numpy). Giai điệu tự viết, ngũ cung Sol.
  python audio/nhac.py ra.wav
"""
import json, re, subprocess, sys, wave; sys.stdout.reconfigure(encoding="utf-8")
from pathlib import Path
import numpy as np
ROOT = Path(__file__).resolve().parent.parent; SR = 48000
TL = json.loads(re.sub(r"^.*?window\.TL = ", "", (ROOT/"src/timeline.js").read_text("utf8"), flags=re.S).strip().rstrip(";"))
SHELLS = json.loads(subprocess.run(["node", "-e", "global.window={};console.log(JSON.stringify(require(process.argv[1])))", str(ROOT/"src/shells.js")], capture_output=True, text=True, check=True).stdout)
DUR = TL["duration"]; N = int((DUR+4)*SR); dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); R = np.random.default_rng(2027); BEAT = 60/TL["bpm"]
hz = lambda m: 440*2**((m-69)/12)
def put(x, t, g=1., pan=0., rev=.3):
    i = int(t*SR); x = x[:max(0, N-i)]
    if i < 0 or not len(x): return
    if x.ndim == 1: a = (pan+1)*np.pi/4; x = np.stack([x*np.cos(a), x*np.sin(a)], 1)*1.2
    dry[i:i+len(x)] += x*g; wet[i:i+len(x)] += x*g*rev
T = lambda d: np.arange(int(d*SR))/SR
def env(t, a, d, r=.05): return np.clip(t/a, 0, 1)*np.clip((d-t)/r, 0, 1)
def tone(f, t): return np.sin(2*np.pi*np.cumsum(np.broadcast_to(f, t.shape))/SR)
def noise_band(d, fc, bw, amp, seed=0):  # nhiễu lọc thông dải, tần số và độ lớn đổi theo thời gian (STFT)
    n = int(d*SR); W = 2048; h = W//4; r = np.random.default_rng(seed); w = np.hanning(W); out = np.zeros(n+W*2); fr = np.fft.rfftfreq(W, 1/SR)+1
    for i in range(0, n+W, h):
        u = min(1, i/max(1, n)); X = np.fft.rfft(r.standard_normal(W)*w); X *= np.exp(-.5*(np.log2(fr/fc(u))/bw(u))**2)*amp(u); out[i:i+W] += np.fft.irfft(X)*w
    return out[W//2:W//2+n]*.5
# ---------- nhạc cụ ----------
def tranh(m, d=2.6, v=1., nhấn=0.):  # đàn tranh: dây gảy, hoạ âm tắt dần, có nhấn dây
    t = T(d); f = hz(m)*(1+.0035*np.sin(2*np.pi*5.6*t)*np.clip(t*2.5-.3, 0, 1)+nhấn*np.exp(-t*9)); x = np.zeros_like(t); ph = 2*np.pi*np.cumsum(f)/SR
    for k in range(1, 15):
        if hz(m)*k > 15000: break
        x += np.sin(ph*k*(1+.00022*k*k))*np.sin(np.pi*k*.19)/k**.92*np.exp(-t*(1.3+.55*k))
    x += R.standard_normal(len(t))*np.exp(-t*420)*.25; return x*np.clip(t/.0015, 0, 1)*env(t, .001, d, .08)*v*.42
def sao(m, d, v=1., từ=None):  # sáo trúc: hơi thổi, rung cuối nốt, luyến từ nốt trước
    t = T(d+.12); f = np.full_like(t, hz(m)); s = np.exp(-t*28); f = f*(1-s)+hz(từ if từ else m-1.2)*s; f *= 1+.0075*np.sin(2*np.pi*5.3*t+.4)*np.clip((t-.28)*2.2, 0, 1)
    ph = 2*np.pi*np.cumsum(f)/SR; e = np.clip(t/.055, 0, 1)**1.4*np.clip((d+.12-t)/.13, 0, 1)*(1-.16*np.clip(t/d, 0, 1)); x = np.sin(ph)+.30*np.sin(2*ph+.5)+.10*np.sin(3*ph)+.035*np.sin(4*ph)
    br = noise_band(d+.12, lambda u: hz(m)*2.1, lambda u: .55, lambda u: 1, int(m*13+d*99)); n = min(len(x), len(br)); return (x[:n]*.30+br[:n]*.9*(.35+.9*np.exp(-t[:n]*16)))*e[:n]*v
def bau(m, d, v=1., từ=None):  # đàn bầu: một dây, luyến dài
    t = T(d+.5); f0 = hz(từ if từ else m-2); k = 1/(1+np.exp(-(t-.16)*26)); f = f0*(hz(m)/f0)**k*(1+.011*np.sin(2*np.pi*5.1*t)*np.clip((t-.35)*1.6, 0, 1)); ph = 2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)+.34*np.sin(2*ph)*np.exp(-t*1.6)+.16*np.sin(3*ph)*np.exp(-t*2.6))*np.exp(-t*.75/max(d, .6))*env(t, .012, d+.5, .35)*v*.34
def chuong(m, d=3., v=1.):  # hộp nhạc
    t = T(d); f = hz(m); return (np.sin(2*np.pi*f*t+1.1*np.exp(-t*7)*np.sin(2*np.pi*f*3.01*t))*np.exp(-t*2.1)+.35*np.sin(2*np.pi*f*4.07*t)*np.exp(-t*6.5))*env(t, .002, d, .2)*v*.28
def pad(ms, d, v=1., sáng=1.):  # dàn dây
    t = T(d+1.2); L = np.zeros_like(t); Rr = np.zeros_like(t); e = np.clip(t/.7, 0, 1)**1.3*np.clip((d+1.2-t)/1.25, 0, 1)
    for m in ms:
        for j, dt in enumerate((-.055, .05, .012)):
            f = hz(m+dt)*(1+.0016*np.sin(2*np.pi*(4.6+.3*j)*t+j*2+m)); ph = 2*np.pi*np.cumsum(f)/SR+j*1.7+m; x = np.zeros_like(t)
            for k in range(1, 9): x += np.sin(ph*k)/k**(1.75-.35*sáng)
            a = (.25, .75, .5)[j]; L += x*(1-a); Rr += x*a
    return np.stack([L, Rr], 1)*e[:, None]*v*.055
def bass(m, d, v=1.): t = T(d+.15); f = hz(m); return (np.sin(2*np.pi*f*t)+.38*np.sin(4*np.pi*f*t)+.14*np.sin(6*np.pi*f*t))*env(t, .02, d+.15, .16)*np.exp(-t*.35)*v*.22
def trong(v=1., f0=50, d=1.5): t = T(d); f = f0*(1+1.5*np.exp(-t*26)); x = tone(f, t)*np.exp(-t*3.1)+.42*tone(f*1.593, t)*np.exp(-t*5.5)+.2*tone(f*2.3, t)*np.exp(-t*9); n = np.cumsum(R.standard_normal(len(t))); n -= np.convolve(n, np.ones(400)/400, "same"); return (x+.05*n*np.exp(-t*38))*np.clip(t/.002, 0, 1)*env(t, .001, d, .2)*v*.9
def cac(v=1.): t = T(.12); return (np.sin(2*np.pi*930*t)+.7*np.sin(2*np.pi*1610*t)+.4*np.sin(2*np.pi*2740*t))*np.exp(-t*62)*v*.28
def chieng(f0=98, d=6., v=1.): t = T(d); return sum(a*np.sin(2*np.pi*f0*r*t*(1+.002*np.exp(-t*3))+r*3)*(1-np.exp(-t*(40/r)))*np.exp(-t*(.42+.22*r)) for r, a in ((1, 1), (1.006, .6), (1.52, .55), (2.01, .5), (2.47, .34), (2.99, .3), (3.9, .2), (5.1, .13), (6.3, .09)))*env(t, .002, d, .5)*v*.22
def xoc(v=1., d=.07): n = int(d*SR); x = np.diff(R.standard_normal(n+2), 2); return x*np.exp(-np.arange(n)/SR*55)*v*.05
def phim(v=1.):  # một phím gõ
    t = T(.09); f = 1750+R.random()*500; return (R.standard_normal(len(t))*np.exp(-t*380)*.55+np.sin(2*np.pi*f*t)*np.exp(-t*190)*.20+np.sin(2*np.pi*(205+50*R.random())*t)*np.exp(-t*75)*.55)*v*.30
def vut(d, f0, f1, v=1., peak=.5, seed=1): return noise_band(d, lambda u: f0*(f1/f0)**u, lambda u: .75, lambda u: (np.clip(u/peak, 0, 1)**2)*np.clip((1-u)/(1-peak), 0, 1)**1.3, seed)*v*2.2
def no(sz, xa, v=1.):  # pháo nổ: tiếng trầm + đuôi vang
    t = T(1.7); b = noise_band(1.7, lambda u: 150*(.35)**u+40, lambda u: 1.0, lambda u: 1, int(R.integers(1e9))); k = tone(62*(1+1.3*np.exp(-t*20)), t)*np.exp(-t*6); return (b*np.exp(-t*3.6)*3.4+k*.55+R.standard_normal(len(t))*np.exp(-t*65)*.16*(1-xa))*np.clip(t/.002, 0, 1)*sz*v*.5
def lach_tach(d, dày, v=1.):
    x = np.zeros(int(d*SR))
    for _ in range(int(d*dày)): i = int(R.random()**.8*(len(x)-700)); n = R.integers(60, 420); x[i:i+n] += np.diff(R.standard_normal(n+1))*np.exp(-np.arange(n)/n*5)*R.random()**2*(1-i/len(x))
    return x*v*.30
# ---------- soạn nhạc: (ô nhịp, phách) ----------
at = lambda b, p=0.: b*3+p*BEAT
H = {"G": (43, [55, 59, 62, 67]), "D": (38, [57, 62, 66, 69]), "Em": (40, [55, 59, 64, 67]), "C": (36, [55, 60, 64, 67]), "Am": (45, [57, 60, 64, 67]), "G/B": (47, [55, 59, 62, 67]), "D/F#": (42, [57, 62, 66, 69])}
P = {3: ["Em"]*2, 4: ["C"]*2, 5: ["G", "D"], 6: ["G", "D/F#"], 7: ["Em", "C"], 8: ["G/B", "D"], 9: ["G", "D/F#"], 10: ["Em", "C"], 11: ["Am", "D"], 12: ["C", "G/B"], 13: ["Am", "G"], 14: ["C", "D"], 15: ["Em"]*2, 16: ["C"]*2, 17: ["G", "D"],
     18: ["Em", "C"], 19: ["G", "D"], 20: ["Em", "C"], 22: ["G", "D/F#"], 23: ["Em", "C"], 24: ["G/B", "D"], 25: ["Em", "C"], 26: ["C", "D"], 27: ["G", "C"], 28: ["Am", "G/B"], 29: ["C", "D"], 30: ["G", "G"]}
to = lambda b: 1.25 if 22 <= b <= 26 else .55 if b in (3, 12, 13, 14, 27, 28, 29, 30) else .85
for b, cs in P.items():
    for i, c in enumerate(cs):
        if i and cs[0] == c: continue
        d = (4 if len(set(cs)) == 1 else 2)*BEAT; lo, ch = H[c]; put(pad(ch+([ch[1]+12, ch[2]+12] if 22 <= b <= 26 else []), d, to(b)*(1.0 if b < 22 else .9), .4+.6*(22 <= b <= 26)), at(b, i*2), 1., 0, .45)
        if b >= 5: put(bass(lo if lo > 39 else lo+0, d*.96, .9*to(b)**.6), at(b, i*2), .95, 0, .05)
        # đàn tranh rải
        pc = [x for x in (ch[0], ch[1], ch[2], ch[3], ch[1]+12, ch[2]+12, ch[3]+12)]
        if b not in (18, 19, 20):
            st = .25 if (b >= 16 and b <= 17) or 22 <= b <= 26 else .5; seq = [0, 2, 3, 4, 5, 4, 3, 2] if st == .5 else [0, 2, 3, 4, 5, 6, 5, 4]
            for k in range(int(d/BEAT/st)): put(tranh(pc[seq[k % 8] % 7]+(12 if 22 <= b <= 26 else 0), 1.9, (.52 if k % 4 else .72)*min(1, to(b)+.1)*(.55 if b < 6 else .8)), at(b, i*2+k*st)+R.normal(0, .004), .62, (-.55 if k % 2 else .35), .5)
def ca(nc, b, notes, v=1., pan=0., rev=.5, lên=0):
    p = 0; tr = None
    for m, d in notes:
        if m: put(nc(m+lên, d*BEAT*.97, v, tr+lên if tr else None), at(b, p), 1, pan, rev); tr = m
        p += d
put(bau(64, 2.4, .9, 57), at(3), 1, -.1, .6); put(bau(71, 2.6, .85, 69), at(4), 1, -.1, .6); ca(bau, 5, [(74, 1.5), (71, .5), (69, 2)], .8, -.1, .6)
ca(sao, 6, [(74, 1.5), (76, .5), (79, 1), (81, 1)], .62); ca(sao, 7, [(83, 1.5), (81, .5), (79, 1), (76, 1)], .64); ca(sao, 8, [(74, 1), (76, .5), (79, .5), (81, 2)], .64)
ca(sao, 9, [(83, 1), (81, .5), (79, .5), (81, 1), (74, 1)], .64); ca(sao, 10, [(76, 1.5), (79, .5), (81, .5), (79, .5), (76, 1)], .62); ca(sao, 11, [(74, .5), (76, .5), (79, 1), (81, 2)], .62)
ca(bau, 12, [(67, 1), (69, .5), (71, .5), (74, 2)], .95, -.15, .55); ca(bau, 13, [(76, 1.5), (74, .5), (71, 2)], .95, -.15, .55); ca(bau, 14, [(69, 1), (71, .5), (74, .5), (69, 2)], .9, -.15, .55)
for b, ns in ((12, [79, 83, 86, 83]), (13, [84, 88, 83, 86]), (14, [84, 79, 81, 86])):
    for k, m in enumerate(ns): put(chuong(m, 2.6, .55), at(b, k+.5), .8, .45, .6)
ca(sao, 15, [(76, .5), (79, .5), (81, 1), (83, 2)], .62); ca(sao, 16, [(79, .5), (81, .5), (83, 1), (86, 2)], .68); ca(sao, 17, [(83, .5), (86, .5), (88, 1), (86, 2)], .74)
riff = [76, 79, 81, 79, 76, 74, 76, 0, 71, 74, 76, 74, 71, 69, 71, 0]
for b in (18, 19, 20):
    for k, m in enumerate(riff):
        if m: put(tranh(m+(12 if b == 20 else 0), 1.4, .95, .05 if k % 4 == 0 else 0), at(b, k*.25), .72, .25-.5*(k % 2), .4)
        if m and b > 18: put(tranh(m-12, 1.4, .7), at(b, k*.25), .5, -.3, .3)
ca(sao, 19, [(None, 2), (83, .5), (81, .5), (79, 1)], .6); ca(sao, 20, [(88, 1), (86, .5), (83, .5), (86, 2)], .66)
fin = [(22, [(79, 1.5), (81, .5), (83, 1), (86, 1)]), (23, [(88, 1.5), (86, .5), (83, 1), (81, 1)]), (24, [(79, 1), (81, .5), (83, .5), (86, 2)]), (25, [(88, 1), (86, .5), (83, .5), (81, 1), (79, 1)]), (26, [(81, 1), (83, 1), (86, 2)])]
for b, ns in fin:
    ca(sao, b, ns, .74, .1, .5); ca(bau, b, ns, .62, -.3, .5, -12); p = 0
    for m, d in ns: put(chuong(m+12, 2.4, .5), at(b, p), .8, .4, .6); p += d
ca(bau, 27, [(79, 2), (76, 1), (74, 1)], .8, -.1, .6); ca(bau, 28, [(76, 1), (79, .5), (76, .5), (74, 2)], .8, -.1, .6); ca(bau, 29, [(76, 1), (79, 1), (81, 2)], .78, -.1, .6); ca(bau, 30, [(79, 3.5)], .75, -.1, .6)
for b, ns in ((27, [83, 86, 91, 88]), (28, [88, 84, 83, 86]), (29, [84, 88, 86, 90]), (30, [91, 86, 83, 79])):
    for k, m in enumerate(ns): put(chuong(m, 2.8, .42), at(b, k+.5), .8, .4, .7)
# ---------- trống ----------
for b in range(6, 12):
    for p, v in ((0, .55), (2.5, .32)): put(trong(v, 52), at(b, p), .8, 0, .18)
    for k in range(8): put(xoc(.55 if k % 2 else .9), at(b, k*.5), 1, .3, .15)
    put(cac(.35), at(b, 1), 1, -.35, .35); put(cac(.3), at(b, 3), 1, .35, .35)
for b in (16, 17):
    for p in range(4): put(trong(.28+.10*p*(b-15), 54), at(b, p), .8, 0, .2)
for b in (18, 19, 20):
    for p, v in ((0, 1), (.75, .6), (1.5, .8), (2, .95), (2.75, .55), (3, .7), (3.5, .8)): put(trong(v*.85, 50 if p in (0, 2) else 64), at(b, p), .85, 0, .22)
    for k in range(16): put(cac((.55 if k % 4 == 0 else .25)*(1 if b > 18 else .6)), at(b, k*.25), 1, (-.5 if k % 2 else .5), .3); put(xoc(.7), at(b, k*.25), 1, .2, .1)
for k in range(8): put(trong(.25+.09*k, 64), at(20, 3+k*.125), .7, 0, .2)
for i, t in enumerate(TL["countdown"]): put(trong(1.15, 44, 2.), t, 1, 0, .4); put(chieng(98+8*i, 3.5, .8), t, 1, 0, .5); put(trong(.5, 70), t+BEAT/2, .7, 0, .3)
put(vut(1.45, 220, 5200, .85, .93, 7), TL["boom"]-1.46, 1, 0, .25)
for k in range(12): put(trong(.18+.06*k, 74), 65.05+.9*(k/12)**.8, .55, 0, .2)
put(chieng(65.4, 8., 1.5), TL["boom"], 1, 0, .6); put(trong(1.35, 40, 2.4), TL["boom"], 1, 0, .4)
for b in range(22, 27):
    for p, v in ((0, 1), (1.5, .6), (2, .85), (3.5, .55)): put(trong(v*.8, 48), at(b, p), .85, 0, .2)
    for k in range(8): put(xoc(1. if k % 2 else .6), at(b, k*.5), 1, .3, .15)
    for p in (1, 3): put(cac(.5), at(b, p), 1, -.3, .4); put(R.standard_normal(9600)*np.exp(-np.arange(9600)/SR*26)*.10, at(b, p), 1, .1, .4)
put(chieng(98, 7., .9), 81, 1, 0, .6)
# ---------- tiếng động ----------
ty = TL["typing"]; n = 0
for l in ty["lines"]:
    for ch in l+"\n":
        if ch != " ": put(phim(.75+.35*R.random()), ty["start"]+(n+1)/ty["cps"]+R.normal(0, .006), 1, R.normal(0, .15), .06)
        n += 1
put(phim(1.7), ty["enter"], 1, .1, .15); put(chuong(55, 3, .8), ty["enter"]+.02, .9, 0, .7)
for k in range(26): put(chuong([67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91][min(10, k*11//26)]+12*(k % 3 == 0), 2.2, .20+.012*k), ty["burst"]+(k/26)**.8*1.9+R.normal(0, .01), .8, np.sin(k*1.7)*.7, .8)
put(noise_band(9.5, lambda u: 300+250*u, lambda u: 1.2, lambda u: .18*np.clip(u*5, 0, 1), 3), 0, .55, 0, .3)  # gió tuyết
put(pad([43, 50], 6.4, .45, .1), 2.6, 1, 0, .5); put(vut(2.1, 180, 2600, .8, .78, 9), 7.5, 1, 0, .5)
for t, pn, f in ((9.0, 0, 1.), (18.1, .5, .8), (27.1, .4, .8), (36.8, .5, .9), (39.2, -.4, .6), (45.2, 0, .6), (48.6, -.3, .7), (54.9, .2, .9), (83.4, .6, .5)): put(vut(1.5, 420, 1500, .55*f, .45, int(t*7)), t-.6, 1, pn, .5)
for t in (18.35, 27.35, 36.35, 45.3, 54.35):  # "code dựng cảnh": chuỗi hạt thuỷ tinh chạy lên
    for k in range(22): put(chuong([79, 81, 83, 86, 88, 91][k % 6]+12*(k//12), .8, .13), t+k*.085, .7, (-1)**k*.6, .6)
put(noise_band(9.6, lambda u: 900, lambda u: .9, lambda u: .10*np.sin(np.pi*u), 5), 17.7, .6, 0, .2)
def song(t0, d, g, s): put(noise_band(d, lambda u: 480+200*np.sin(u*d*2.1), lambda u: 1.1, lambda u: .13*(.6+.4*np.sin(u*d*1.9+1))*np.sin(np.pi*u)**.4, s), t0, g, 0, .15)
song(26.8, 9.6, .9, 11); song(66, 30, .55, 12)
put(lach_tach(8.4, 16, .55), 37, 1, -.45, .15); put(noise_band(8.4, lambda u: 190, lambda u: .8, lambda u: .20*np.sin(np.pi*u)**.5, 15), 37, .7, -.45, .1)
for k in range(5):  # dế đêm
    t = T(.5); put(np.sin(2*np.pi*4350*t)*(np.sin(2*np.pi*27*t) > 0)*np.sin(np.pi*t/.5)*.014, 36.6+k*1.65, 1, .6, .3)
for i in range(3): put(trong(.20, 46), 38.0+i*.55, .5, 0, .4); put(chuong([67, 71, 74][i], 2.5, .45), 38.0+i*.55, .8, 0, .6)
for s in SHELLS:
    t = s["t"]; pn = float(np.clip(s["p"][0]/14, -.85, .85)); big = s["s"]/1.34; put(no(big, .5, .62 if t > 66.5 else 1.), t+.05, 1, pn, .45)
    if t > 66.7: put(vut(.95, 900, 2600, .07, .8, int(t*31)), t-.95, 1, pn, .3)
    if s["k"] in (1, 4): put(lach_tach(1.9, 60 if s["k"] == 4 else 26, .42), t+.55, 1, pn, .35)
for b0, t0 in ((67.35, 0), (72.6, 1)):
    for k in range(18): put(chuong([79, 83, 86, 91, 95][k % 5], 1.6, .20), b0+k*.05, .8, (-1)**k*.5, .7)
o = TL["outro"]
for i, ch in enumerate(o["text"]):
    if ch != " ": put(phim(.8), o["start"]+(i+1)/o["cps"], 1, 0, .2)
te = o["start"]+len(o["text"])/o["cps"]+.35
for k, m in enumerate((55, 62, 67, 71, 74, 79)): put(chuong(m, 3.6, .6), te+k*.09, .9, -.3+.12*k, .8)
put(pad([43, 55, 59, 62], 2.2, .5, .1), te, 1, 0, .6)
# ---------- vang phòng và hoàn thiện ----------
L = int(2.9*SR); ti = np.arange(L)/SR; ir = np.stack([np.random.default_rng(s).standard_normal(L) for s in (1, 2)], 1)*np.exp(-ti*2.35)[:, None]; F = np.fft.rfft(ir, axis=0); fr = np.fft.rfftfreq(L, 1/SR); ir = np.fft.irfft(F*(1/(1+(fr/4800)**2)*(fr/(fr+160)))[:, None], L, axis=0); ir[:int(.018*SR)] *= np.linspace(0, 1, int(.018*SR))[:, None]; ir /= np.sqrt((ir**2).sum(0))
M = N+L; rv = np.fft.irfft(np.fft.rfft(wet, M, axis=0)*np.fft.rfft(ir, M, axis=0), M, axis=0)[:N]; x = dry+rv*.85
X = np.fft.rfft(x, axis=0); fr = np.fft.rfftfreq(N, 1/SR); X *= ((fr/(fr+24))**2*(1+.28*np.exp(-(np.log2((fr+1)/9000))**2)))[:, None]; x = np.fft.irfft(X, N, axis=0)[:int(DUR*SR)]
e = np.sqrt(np.convolve((x**2).mean(1), np.ones(4800)/4800, "same"))+1e-6; th = .16; gr = np.minimum(1, (th/e)**.30); gr = np.convolve(gr, np.ones(2400)/2400, "same"); tt = np.arange(len(x))/SR
cung = np.interp(tt, [0, 6.5, 8.6, 9.4, 17, 18.3, 26, 36, 44, 45.3, 53, 54.1, 63, 65, 66, 80.5, 82.5, 92, 99], [1.1, 1., .9, .55, .60, .74, .80, .80, .86, .58, .84, .98, 1.05, .9, 1.2, 1.2, .62, .55, .62]); x *= (gr*cung)[:, None]  # đường lên xuống của cả bài
x *= 1.0/np.percentile(np.abs(x), 99.95); x = np.tanh(x*1.05)*.84; x *= (np.clip(tt/.05, 0, 1)*np.clip((DUR-tt)/1.4, 0, 1))[:, None]
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767+R.random(x.shape)-.5).astype("<i2").tobytes())
print("đỉnh %.2f dBFS, dài %.2f s" % (20*np.log10(np.abs(x).max()), len(x)/SR))
