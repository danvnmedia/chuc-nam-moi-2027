// Dòng thời gian dùng chung cho hình (JS) và nhạc (Python). 80 BPM: 1 phách = 0,75 s, 1 ô nhịp = 3 s.
window.TL = {
  "bpm": 80,
  "duration": 99,
  "scenes": {
    "terminal": [0, 9], "may": [9, 18], "ruong": [18, 27], "vinh": [27, 36], "nha": [36, 45],
    "cay": [45, 54], "trong": [54, 66], "phao": [66, 81], "den": [81, 99]
  },
  "typing": {
    "start": 0.6, "cps": 17.2, "enter": 6.25, "burst": 6.75,
    "lines": ["// đêm giao thừa 31.12.2026", "const nhà = \"Việt Nam\";", "while (còn_nhớ)", "  gửi(yêu_thương, nhà);"]
  },
  "outro": { "start": 93.3, "cps": 7, "text": "con yêu bố mẹ" },
  "countdown": [63, 63.75, 64.5],
  "boom": 66,
  "titles": [
    {"t0": 11.0, "t1": 17.4, "y": 0.70, "main": ["Có những dòng code", "biết bay về nhà"]},
    {"t0": 20.4, "t1": 26.5, "y": 0.74, "tag": "Vững Lái · app giữ khoảng cách khi lái xe", "main": ["Chúc cả nhà", "đi đâu cũng bình an"]},
    {"t0": 29.4, "t1": 35.5, "y": 0.74, "tag": "App chăm sóc đôi mắt", "main": ["Chúc bố mẹ mắt sáng,", "sức khoẻ dồi dào"]},
    {"t0": 38.4, "t1": 44.5, "y": 0.15, "tag": "App camera trông nhà", "main": ["Chúc nhà mình luôn", "sáng đèn, ấm áp"]},
    {"t0": 47.8, "t1": 53.5, "y": 0.80, "tag": "Nhớ Nguồn · app gìn giữ ký ức gia đình", "main": ["Chúc họ hàng sum vầy,", "cội nguồn bền chặt"]},
    {"t0": 56.6, "t1": 61.8, "y": 0.80, "tag": "DanAI Karaoke · phòng hát tại nhà", "main": ["Chúc bạn bè, người thân", "rộn rã tiếng cười"]},
    {"t0": 82.6, "t1": 87.7, "y": 0.27, "main": ["Năm mới thật nhiều", "sức khoẻ, bình an", "và hạnh phúc"]},
    {"t0": 88.3, "t1": 92.6, "y": 0.24, "small": true, "main": ["Không ảnh chụp. Không video quay sẵn.", "Không nhạc mượn.", "Tất cả được tính ra từ {LINES} dòng code."]}
  ],
  "snippets": [
    {"t0": 18.2, "t1": 20.6, "name": "ruộng bậc thang", "code": "y = (floor(h/S) + smoothstep(.8, 1., fract(h/S))) * S;"},
    {"t0": 27.2, "t1": 29.6, "name": "vịnh đá vôi", "code": "d = length(q) - r*sqrt(1. - pow(y, 3.2)) - n;"},
    {"t0": 36.2, "t1": 38.6, "name": "mái ngói", "code": "y += .05*abs(sin(x*13.)) + .035*fract(u*13.);"},
    {"t0": 45.2, "t1": 47.8, "name": "cây lớn lên", "code": "mọc(ngọn, hướng_mới, dài * .8, tầng + 1);"},
    {"t0": 54.2, "t1": 56.6, "name": "trống đồng", "code": "for (let i = 0; i < 14; i++) tia_mặt_trời(i*2*PI/14);"}
  ]
};
