# Nén 13 ảnh đợt 5 (tranh-goc/dot-5/, nhóm gửi 08/12) sang WebP trong anh/. Chạy: python3 tests/xu_ly_tranh_5.py
# NEN-15 sửa (ảnh thờ ông Khôi) lưu đè tranh-goc/bo-sung/NEN-15.jpg, nén bằng tests/xu_ly_tranh_bo_sung.py.
import os
from PIL import Image

GOC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tranh-goc', 'dot-5')
WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'anh')


def luu(ten, ra, q=80, rong=None, mode='RGB', cat=None, co=None):
    im = Image.open(os.path.join(GOC, ten)).convert(mode)
    if cat:
        im = im.crop(cat)
    if co:
        im = im.resize(co, Image.LANCZOS)
    elif rong and im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    duong = os.path.join(WEB, ra)
    os.makedirs(os.path.dirname(duong), exist_ok=True)
    im.save(duong, 'WEBP', quality=q, method=6)
    print(f'{ra:34s} {im.size}  {os.path.getsize(duong) // 1024} KB')


# Game: bờ ao để đi bộ (Ải 5)
luu('NEN-17b.jpg', 'nen/c1-bo-ao.webp', 78, 2000)
# Thư viện: banner thư phòng, tranh lớn từng bài và ô nhỏ ở cuộn thư (4:3, giữ vật chính ở giữa)
luu('TV-01.jpg', 'thu-vien/thu-phong.webp', 80, 2016)
for so, ten in enumerate(['ca-chep', 'ngay-gio', 'banh-chung', 'chen-tra', 'den-ram', 'mam-qua'], 1):
    luu(f'TV-02_0{so}.jpg', f'thu-vien/{ten}.webp', 80, 930)
    luu(f'TV-02_0{so}.jpg', f'thu-vien/{ten}-nho.webp', 82, cat=(60, 159, 1180, 987), co=(184, 136))
# Cửa hàng: khăn vàng, khung đại diện (nền trong suốt, như 30 món khác), bộ quà Cờ hội
luu('Khan-vang.png', 'shop/khan-vang.webp', 84, 480, 'RGBA')
luu('Khung-dai-dien.png', 'shop/khung-dai-dien.webp', 84, 480, 'RGBA')
luu('QT-01.jpg', 'shop/co-hoi.webp', 80, 990)
# Nhà · Tủ đồ: nhân vật không khăn và lớp khăn vàng, cùng khung 690×1520
luu('NV-01_0.png', 'nv/mit-khong-khan.webp', 84, mode='RGBA')
luu('NV-01_02.png', 'nv/lop-khan-vang.webp', 84, mode='RGBA')

# Ải 6 Kết chương (tranh đợt 4): hộp đồ cũ VAT-13 và 3 vật trong hộp VAT-14_01..03, cắt sát phần có hình
D4 = os.path.join(os.path.dirname(GOC), 'dot-4')
for ten, ra, rong in (('VAT-13.png', 'vat/hop-cu.webp', 900), ('VAT-14_01.png', 'vat/giay-viec.webp', 800),
                      ('VAT-14_02.png', 'vat/thuoc-go.webp', 800), ('VAT-14_03.png', 'vat/giay-ghi-do.webp', 800)):
    im = Image.open(os.path.join(D4, ten)).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    if im.width > rong: im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    im.save(os.path.join(WEB, ra), 'WEBP', quality=84, method=6)
    print(f'{ra:34s} {im.size}  {os.path.getsize(os.path.join(WEB, ra)) // 1024} KB')
