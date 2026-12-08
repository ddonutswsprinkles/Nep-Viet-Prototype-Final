# Nén 8 ảnh bổ sung (tranh-goc/bo-sung/) sang WebP trong anh/. Chạy: python3 tests/xu_ly_tranh_bo_sung.py
import os
from PIL import Image, ImageOps

GOC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tranh-goc', 'bo-sung')
WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'anh')

def mo(ten, mode): return Image.open(os.path.join(GOC, ten)).convert(mode)

def luu(im, ra, q=80, rong=None, cat=None):
    if cat == 'alpha':
        im = im.crop(im.getchannel('A').getbbox())
    elif cat:
        im = im.crop(cat)
    if rong and im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    im.save(ra, 'WEBP', quality=q, method=6)
    print(f'{os.path.relpath(ra, WEB):30s} {im.size}  {os.path.getsize(ra) // 1024} KB  r={im.width / im.height:.3f}')

# NEN-15 lật ngang để hoa bên phải người đứng nhìn (đông bình tây quả). Nếu nhóm vẽ lại hoa bên phải thì bỏ ImageOps.mirror và đo lại js/le-cung.js
luu(ImageOps.mirror(mo('NEN-15.jpg', 'RGB')), f'{WEB}/game/ban-tho-du-le.webp', 80, rong=2000)    # bàn thờ đủ lễ (Ải 4: bảng kiểm, thắp nến)
luu(mo('NEN-20.jpg', 'RGB'), f'{WEB}/nen/c1-san-sau.webp', 78, rong=2000)         # sân sau (Ải 5: chọn chỗ hóa vàng)
luu(mo('NV-09_02.png', 'RGBA'), f'{WEB}/nv/bac-ca-xem-lich.webp', 82)             # bác Cả xem lịch, giữ khung 640×960 như bac-ca.webp
luu(mo('NV-09_03.png', 'RGBA'), f'{WEB}/nv/bac-ca-cuoi.webp', 82)                 # bác Cả cười
# Nồi và nắp cắt cùng một khung để nắp đặt chồng lên nồi là khít
NOI = mo('VAT-09_05b.png', 'RGBA').getchannel('A').getbbox()
luu(mo('VAT-09_05b.png', 'RGBA'), f'{WEB}/vat/noi.webp', 84, rong=560, cat=NOI)          # nồi mở nắp, nước sôi
luu(mo('VAT-09_05b_nap.png', 'RGBA'), f'{WEB}/vat/noi-nap.webp', 84, rong=560, cat=NOI)  # nắp nồi
luu(mo('VAT-09_06b.png', 'RGBA'), f'{WEB}/vat/ga-luoc.webp', 84, rong=560, cat='alpha')  # gà luộc không đĩa
luu(mo('VAT-12_01.png', 'RGBA'), f'{WEB}/vat/thung-rac.webp', 84, rong=360, cat='alpha') # thùng rác (Ải 5)
