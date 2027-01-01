"""Xuất ảnh bìa từ chính các cảnh của phim:  python anh-bia/anh_bia.py doc|ngang ra.png"""
import sys, threading, os
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent; CHROME = os.environ.get("CHROME", r"C:/Program Files/Google/Chrome/Application/chrome.exe")
w, h = (1080, 1920) if sys.argv[1] == "doc" else (1920, 1080); got = {}
class H(SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def log_message(s, *a): pass
    def do_GET(s):
        if not s.path.startswith("/src/bia.html"): return super().do_GET()
        b = (ROOT/"src/index.html").read_text("utf8").replace('<script src="sparks.js">', '<script src="../anh-bia/bia.js"></script><script src="sparks.js">').encode(); s.send_response(200); s.send_header("Content-Type", "text/html; charset=utf-8"); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_POST(s): got["b"] = s.rfile.read(int(s.headers["Content-Length"])); s.send_response(200); s.send_header("Content-Length", "0"); s.end_headers()
srv = ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); u = f"http://127.0.0.1:{srv.server_address[1]}"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"]); pg = b.new_page(); pg.on("pageerror", lambda e: print("LỖI", e)); pg.on("console", lambda m: print("LỖI", m.text[:600]) if m.type == "error" and "404" not in m.text else None)
    pg.goto(f"{u}/src/bia.html?w={w}&h={h}&sub=16"); pg.evaluate("READY"); pg.evaluate("async u=>{ const t = BIA_SETUP(); await renderTo(t, 0, u+'/x', 60); }", u); b.close()
Image.frombytes("RGBA", (w, h), got["b"]).convert("RGB").transpose(Image.FLIP_TOP_BOTTOM).save(sys.argv[2]); print("xong", sys.argv[2])
