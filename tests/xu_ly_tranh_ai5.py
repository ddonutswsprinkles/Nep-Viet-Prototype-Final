# Nén tranh Ải 5 Tiễn ông Táo (tranh-goc/dot-4/) sang WebP. Sân sau (NEN-20 bản sửa) và thùng rác đã nén ở tests/xu_ly_tranh_bo_sung.py.
# Chạy: python3 tests/xu_ly_tranh_ai5.py
import os
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D4 = os.path.join(GOC, 'tranh-goc', 'dot-4')
ANH = os.path.join(GOC, 'anh')


def luu(ten, ra, q=78, rong=2000):
    im = Image.open(os.path.join(D4, ten)).convert('RGB')
    if im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    im.save(os.path.join(ANH, ra), 'WEBP', quality=q, method=6)
    print(f'{ra:30s} {im.size} {os.path.getsize(os.path.join(ANH, ra)) // 1024} KB')


luu('NEN-17.jpg', 'nen/c1-ao-lang.webp', 78, 2400)       # ao làng nhìn ngang: cảnh đi dọc bờ ao, 3 chỗ thả cá
luu('NEN-18_01.jpg', 'game/ao-ben-nam.webp', 80, 1400)   # bến phía nam (đúng)
luu('NEN-18_02.jpg', 'game/ao-gan-cong.webp', 80, 1400)  # góc gần cống
luu('NEN-18_03.jpg', 'game/ao-nha-van-hoa.webp', 80, 1400)  # gần nhà văn hóa
luu('NEN-19.jpg', 'game/ao-mat-nuoc.webp', 80, 2000)     # mặt nước sát bậc bến: thả cá
luu('NEN-21.jpg', 'game/chau-sat.webp', 80, 2000)        # chậu sắt cận cảnh: hóa vàng
