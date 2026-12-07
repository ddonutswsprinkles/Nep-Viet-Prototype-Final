# Ảnh TẠM cắt từ mockup (tranh-goc/mockup/, khổ 1440×900) cho Thư viện và Cửa hàng.
# Có ảnh gốc của nhóm thì lưu đè file cùng tên trong anh/thu-vien/, anh/shop/ (xem danh sách ảnh cần vẽ trong TIEN-DO.md).
# Chạy: python3 tests/cat_tam_mockup.py
import os
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MK = os.path.join(GOC, 'tranh-goc', 'mockup')
ANH = os.path.join(GOC, 'anh')


def cat(mk, hop, ra, q=82):
    im = Image.open(os.path.join(MK, mk)).convert('RGB').crop(hop)
    duong = os.path.join(ANH, ra)
    os.makedirs(os.path.dirname(duong), exist_ok=True)
    im.save(duong, 'WEBP', quality=q, method=6)
    print(f'{ra:34s} {im.size}  {os.path.getsize(duong) // 1024} KB')


TV, DOC = '13-Thu-vien-cuon-thu.png', '14-Thu-vien-trang-doc.png'
cat(TV, (48, 193, 1392, 453), 'thu-vien/thu-phong.webp')                 # TV-01 banner thư phòng
O = {'ca-chep': (461, 521), 'banh-chung': (922, 521), 'ngay-gio': (461, 634),
     'chen-tra': (922, 634), 'den-ram': (461, 747), 'mam-qua': (922, 747)}
for ten, (x, y) in O.items():                                            # TV-02: ô nhỏ của 6 bài
    cat(TV, (x, y, x + 91, y + 68), f'thu-vien/{ten}-nho.webp', 88)
cat(DOC, (50, 220, 670, 793), 'thu-vien/ca-chep.webp')                    # TV-02_01 lớn: tranh bài cá chép

CH, QT, TD = '03-Cua-hang.png', '04-Merchandise-gioi-han.png', '21-Tu-do-dien-mao.png'
cat(CH, (632, 67, 1440, 377), 'shop/tiem.webp')                           # CH-01 banner tiệm (phần không bị thẻ xanh che)
for ten, x in {'binh-dao': 52, 'tranh-ca-doi': 392, 'den-lua': 732, 'ao-ngu-than': 1072}.items():
    cat(CH, (x, 550, x + 309, 734), f'shop/{ten}.webp', 86)               # CH-02: món trong tiệm
for ten, y in {'khan-vang': 462, 'khung-dai-dien': 598}.items():
    cat(TD, (718, y, 839, y + 105), f'shop/{ten}.webp', 88)
cat(QT, (0, 67, 825, 900), 'shop/co-hoi.webp')                            # QT-01 ảnh bộ quà thật
