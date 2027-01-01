# Chúc năm mới 2027, phim dựng hoàn toàn từ code

![Ảnh bìa phim](anh-bia/anh-bia-ngang.jpg)

Không ảnh chụp, không video quay sẵn, không nhạc mượn, không dùng phần mềm 3D hay thư viện đồ hoạ ngoài. Mỗi khung hình là một hàm của thời gian, tính bằng WebGL2; nhạc và tiếng động tổng hợp bằng numpy.

## Dựng lại

Cần Windows, card đồ hoạ rời khá mạnh, Google Chrome, Python 3, Node.js và ffmpeg (gõ được lệnh `ffmpeg` trong PowerShell). Mới chạy thử trên Windows 11 với RTX 3070, chưa thử máy Mac hay Linux.

Cài ba thư viện Python:

    pip install numpy pillow playwright

Mở PowerShell trong thư mục này rồi chạy một trong hai lệnh. Tệp trung gian nặng khoảng 4 GB mỗi bản; máy không có ổ D thì đổi `D:/Temp/phim` thành thư mục khác.

    python ghep.py doc   D:/Temp/phim chuc-nam-moi-2027-doc.mp4
    python ghep.py ngang D:/Temp/phim chuc-nam-moi-2027-ngang.mp4

Bản dọc mất khoảng 7 đến 8 phút trên RTX 3070 khi máy rảnh. Nếu Chrome không nằm ở chỗ mặc định, đặt biến môi trường `CHROME` trỏ tới `chrome.exe`.

Xem thử vài khung: `python render.py still 13 40 75 --w 540 --h 960 --out D:/Temp/xem.png`

## Muốn đổi lời chúc

Mọi câu chữ và mốc thời gian nằm trong `src/timeline.js`. Đổi chữ rồi chạy lại hai lệnh trên.
Hai dòng chữ pháo hoa "2027" và "CHÚC MỪNG NĂM MỚI" ở `src/scenes/07-phao-hoa.js`. Bản Tết Đinh Mùi chỉ cần đổi hai chỗ đó.
Trước khi chạy lại, xoá thư mục trung gian (`D:/Temp/phim`). Lệnh dựng bỏ qua những đoạn và nhạc đã có sẵn ở đó, nên không xoá thì vẫn ra bản cũ.

## Các tệp

- `src/engine.js`: lõi dựng hình (HDR, nhoè chuyển động, hào quang, tông màu phim, hiệu ứng khung dây thành cảnh)
- `src/scenes/`: từng cảnh; `src/tree.js` cây đào đệ quy; `src/sparks.js` pháo hoa, chữ tia lửa, đèn trời
- `audio/nhac.py`: giai điệu, nhạc cụ (tranh, sáo, bầu, trống, chiêng) và tiếng động
- `fonts/`: Noto Serif và Be Vietnam Pro, giấy phép SIL OFL
- `anh-bia/`: ảnh bìa, dựng lại bằng `python anh-bia/anh_bia.py doc ra.png` (hoặc `ngang`)

## Giấy phép

Mã nguồn theo giấy phép [MIT](LICENSE). Phông chữ trong `fonts/` theo giấy phép SIL OFL riêng, kèm trong cùng thư mục.
