"""Dựng phim: Chrome (GPU) tính từng khung -> máy chủ cục bộ (VP9 gần như không mất nét) -> tệp IVF; ghep.py ghép tiếng và xuất MP4.
  python render.py still 3 12 21 --w 540 --h 960 --out D:/Temp/xem.png     # xem thử vài khung
  python render.py video --t0 0 --t1 9 --out phan1.mp4                     # dựng một đoạn
"""
import argparse, struct, subprocess, sys, threading, time, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent
CHROME = os.environ.get("CHROME", r"C:/Program Files/Google/Chrome/Application/chrome.exe")
def count_lines():
    fs = [p for g in ("src/**/*.js", "src/**/*.html", "audio/*.py", "*.py") for p in ROOT.glob(g) if p.name != "lines.js"]
    n = sum(1 for f in fs for l in f.read_text("utf8").splitlines() if l.strip())
    f, x = ROOT/"src/lines.js", f"window.LINES = {n};\n"
    if not f.exists() or f.read_text("utf8") != x: f.write_text(x, "utf8")
    return n
class Srv(ThreadingHTTPServer):
    daemon_threads = True; frames = {}; cv = threading.Condition()
class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(s):
        i = int(s.path.split("i=")[1]); b = s.rfile.read(int(s.headers["Content-Length"]))
        with s.server.cv:
            while len(s.server.frames) > 12: s.server.cv.wait(5)
            s.server.frames[i] = b; s.server.cv.notify_all()
        s.send_response(200); s.send_header("Content-Length", "0"); s.end_headers()
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("mode", choices=["still", "video"]); ap.add_argument("times", nargs="*", type=float)
    ap.add_argument("--w", type=int, default=1080); ap.add_argument("--h", type=int, default=1920); ap.add_argument("--sub", type=int, default=4); ap.add_argument("--fps", type=int, default=60)
    ap.add_argument("--t0", type=float, default=0); ap.add_argument("--t1", type=float, default=99); ap.add_argument("--out", required=True); ap.add_argument("--cols", type=int, default=6); ap.add_argument("--crf", default="16"); ap.add_argument("--only", default="")
    a = ap.parse_args(); n = count_lines(); srv = Srv(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); port = srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-background-timer-throttling"])
        pg = b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "404" not in m.text else None)
        t = time.time(); pg.goto(f"http://127.0.0.1:{port}/src/index.html?w={a.w}&h={a.h}&sub={a.sub}")
        try: pg.evaluate("READY")
        except Exception as e: errs.append(str(e))
        if errs: print("\n".join(errs)[:3500]); b.close(); sys.exit(1)
        print(f"nạp xong {time.time()-t:.1f}s, {n} dòng code", flush=True); url = f"http://127.0.0.1:{port}/frame"
        if a.mode == "still":
            from PIL import Image
            ims = []
            for i, x in enumerate(a.times):
                t = time.time(); pg.evaluate("([t,i,u,f])=>renderTo(t,i,u,f)", [x, i, url, a.fps]); print(f"  t={x} {1000*(time.time()-t):.0f}ms", flush=True)
                ims.append(Image.frombytes("RGBA", (a.w, a.h), srv.frames.pop(i)).convert("RGB").transpose(Image.FLIP_TOP_BOTTOM))
            c = min(a.cols, len(ims)); r = -(-len(ims)//c); S = Image.new("RGB", (c*a.w, r*a.h))
            for i, m in enumerate(ims): S.paste(m, (i % c*a.w, i//c*a.h))
            S.save(a.out)
        else:
            i0, i1 = round(a.t0*a.fps), round(a.t1*a.fps); raw = Path(a.out).with_suffix(".ivf"); done = []
            def pump():
                k = 0
                with open(raw, "wb") as fo:
                    fo.write(struct.pack("<4sHH4sHHIIII", b"DKIF", 0, 32, b"VP90", a.w, a.h, a.fps, 1, i1-i0, 0))
                    while True:
                        with srv.cv:
                            while k not in srv.frames:
                                if done and k >= done[0]: return
                                srv.cv.wait(.5)
                            d = srv.frames.pop(k); srv.cv.notify_all()
                        fo.write(d); k += 1
            th = threading.Thread(target=pump); th.start(); t = time.time()
            try: done.append(pg.evaluate("([s,e,f,u])=>encodeRange(s,e,f,u)", [i0, i1, a.fps, url]))
            except Exception as e: done.append(0); print("LỖI", str(e)[:400]); th.join(); b.close(); sys.exit(1)
            th.join(); print(f"xong {a.t0}-{a.t1}: {i1-i0} khung, {(i1-i0)/(time.time()-t):.1f} khung/s, {raw.stat().st_size/1e6:.0f} MB", flush=True)
        b.close()
main()
