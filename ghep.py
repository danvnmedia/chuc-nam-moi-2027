"""Làm trọn bộ phim bằng một lệnh: dựng các đoạn song song, tổng hợp nhạc, ghép thành MP4.
  python ghep.py doc  D:/Temp/phim  chuc-nam-moi-2027-doc.mp4       # bản dọc 9:16 cho điện thoại
  python ghep.py ngang D:/Temp/phim chuc-nam-moi-2027-ngang.mp4     # bản ngang 16:9 cho TV
"""
import json, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent; kieu, tam, ra = sys.argv[1], Path(sys.argv[2]), sys.argv[3]; tam.mkdir(parents=True, exist_ok=True)
w, h = (1080, 1920) if kieu == "doc" else (1920, 1080); moc = [0, 9, 18, 27, 36, 40, 45, 54, 60, 66, 73, 81, 87, 93, 99]
chay = lambda *c: subprocess.run([str(x) for x in c], capture_output=True, text=True, encoding="utf-8", errors="replace")
def doan(i):  # đoạn nào xong rồi thì bỏ qua, lỗi (thường do hết bộ nhớ GPU) thì thử lại; sửa code rồi thì xoá thư mục tạm
    f = tam/f"{kieu}_{i:02d}.ivf"; g = tam/f"tam_{kieu}_{i:02d}.ivf"
    for lan in range(3):
        if f.exists(): return f
        r = chay(sys.executable, ROOT/"render.py", "video", "--t0", moc[i], "--t1", moc[i+1], "--w", w, "--h", h, "--sub", 8, "--out", g)
        if r.returncode == 0 and "xong" in r.stdout: g.replace(f); print(f"đoạn {i:02d}:", r.stdout.strip().splitlines()[-1], flush=True); return f
        print(f"đoạn {i:02d} lỗi lần {lan+1}:", r.stdout[:600], r.stderr[-300:], flush=True); time.sleep(5)
    raise SystemExit(f"không dựng được đoạn {i:02d}")
t = time.time(); wav = tam/"nhac.wav"
with ThreadPoolExecutor(3) as ex, ThreadPoolExecutor(1) as ex2:
    nhac = ex2.submit(lambda: None if wav.exists() else chay(sys.executable, ROOT/"audio/nhac.py", wav)); fs = list(ex.map(doan, range(len(moc)-1))); nhac.result()
(tam/f"{kieu}.txt").write_text("".join(f"file '{f.as_posix()}'\nduration {moc[i+1]-moc[i]}\n" for i, f in enumerate(fs)), "utf8")
do = chay("ffmpeg", "-hide_banner", "-i", wav, "-af", "loudnorm=print_format=json", "-f", "null", "-").stderr; muc = float(json.loads(do[do.rindex("{"):do.rindex("}")+1])["input_i"])
r = chay("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", 0, "-i", tam/f"{kieu}.txt", "-i", wav, "-map", "0:v", "-map", "1:a", "-af", f"volume={-14-muc:.2f}dB", "-r", 60, "-c:v", "libx264", "-preset", "medium", "-crf", 19, "-maxrate", "24M", "-bufsize", "48M", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", ra)
print(r.stderr[-800:], f"{ra}: {Path(ra).stat().st_size/1e6:.0f} MB, {time.time()-t:.0f}s"); sys.exit(r.returncode)
