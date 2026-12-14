# Đợt 7 (cốt truyện mới, 22 ảnh): nén ảnh gốc ở tranh-goc/dot-7 thành webp trong anh/.
# Chạy: python3 tests/xu_ly_tranh_7.py
import os
from PIL import Image
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = GOC + '/tranh-goc/dot-7/'
BANG = [  # (tệp gốc, đích, cạnh dài tối đa, chất lượng)
    ('Ai-1/A1-01_bo-huong-to.png', 'anh/vat/bo-huong-to.webp', 700, 86),
    ('Ai-1/A1-02_bo-chan-huong.png', 'anh/vat/chan-huong.webp', 400, 86),
    ('Ai-2/A2-01_sap-hang-ma.png', 'anh/game/sap-hang-ma.webp', 1920, 80),
    ('Ai-2/A2-02_tranh-tao-quan.png', 'anh/vat/tranh-tao-quan.webp', 1200, 84),
    ('Ai-2/A2-03_ba-mu-ong.png', 'anh/vat/mu-dong-bo.webp', 640, 86),
    ('Ai-2/A2-04_bo-tuong-trung.png', 'anh/vat/mu-tuong-trung.webp', 400, 86),
    ('Ai-2/A2-05_ba-ao-ba-doi-hia.png', 'anh/vat/ao-hia.webp', 520, 86),
    ('Ai-2/A2-06_ao-quan-hia.png', 'anh/vat/ao-quan-hia.webp', 535, 86),
    ('Ai-2/A2-07_tien-am-phu.png', 'anh/vat/tien-am-phu.webp', 360, 86),
    ('Ai-2/A2-08_o-to-va-dien-thoai.png', 'anh/vat/hang-ma-moi.webp', 470, 86),
    ('Ai-2/A2-09_ca-chep-giay.png', 'anh/vat/ca-giay.webp', 445, 86),
    ('Ai-2/A2-10_ngua-giay.png', 'anh/vat/ngua-giay.webp', 430, 86),
    ('Ai-2/A2-11a_tu-dung-cuoi.png', 'anh/nv/tu-cuoi.webp', 960, 86),
    ('Ai-2/A2-11b_tu-chao-hang.png', 'anh/nv/tu-chao.webp', 960, 86),
    ('Ai-2/A2-11c_dau-tu.png', 'anh/nv/dau-tu.webp', 192, 88),
    ('Ai-2/A2-12_ong-khang-ngoi.png', 'anh/nv/ong-khang-ngoi.webp', 800, 86),
    ('Ai-3/A3-01_mam-co-giao.png', 'anh/vat/mam-8-mon.webp', 800, 84),
    ('Ai-3/A3-02_dia-keo.png', 'anh/vat/dia-keo.webp', 400, 86),
    ('Ai-4/A4-01_dong-ho-qua-lac.png', 'anh/vat/dong-ho.webp', 700, 86),
    ('Ai-5/A5-01_ben-song-duoi-cau.png', 'anh/game/ben-song.webp', 1400, 80),
    ('Ai-5/A5-02_ho-chua-lang.png', 'anh/game/ho-chua.webp', 1400, 80),
    ('Ai-5/A5-03_ca-dat-bo.png', 'anh/vat/ca-chet.webp', 255, 88),
]
for nguon, dich, canh, cl in BANG:
    im = Image.open(G + nguon)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if max(im.size) > canh:
        k = canh / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(GOC + '/' + dich, 'WEBP', quality=cl, method=6)
    print(dich, im.size, os.path.getsize(GOC + '/' + dich) // 1024, 'KB')
