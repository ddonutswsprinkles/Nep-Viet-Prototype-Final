# Nén tranh cho Ải 4 Làm lễ (đợt 4 + NEN-06 nguyên khung) và ống quẻ UI-05 cho tiện ích Gieo quẻ.
import os, glob
from PIL import Image
import os as _os
GOC = _os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))), 'tranh-goc')
WEB = _os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))), 'anh')

def tim(ma):
    f = glob.glob(f'{GOC}/*/*/*/{ma}.*') + glob.glob(f'{GOC}/*/{ma}.*')
    assert f, ma
    return f[0]

def luu(im, ra, q=80, rong=None, cat=False):
    if cat and im.mode == 'RGBA':
        im = im.crop(im.getchannel('A').getbbox())
    if rong and im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    im.save(ra, 'WEBP', quality=q, method=6)
    print(f'{os.path.relpath(ra, WEB):34s} {im.size}  {os.path.getsize(ra) // 1024} KB  r={im.width / im.height:.3f}')

def mo(ma, mode): return Image.open(tim(ma)).convert(mode)

luu(mo('NEN-06', 'RGB'), f'{WEB}/game/ban-tho-ca.webp', 80, rong=2000)          # bàn thờ nguyên khung, nền bàn thờ đủ lễ
luu(mo('NEN-16', 'RGB'), f'{WEB}/game/bat-huong-gan.webp', 80, rong=1800)       # bát hương cận cảnh
luu(mo('NEN-14', 'RGB'), f'{WEB}/nen/c1-san-truoc.webp', 78, rong=2000)         # sân trước: cảnh đi lại đón bác Cả
luu(mo('NEN-16', 'RGB'), f'{WEB}/ui/ai-4.webp', 76, rong=900)                   # ảnh màn qua Ải 4
luu(mo('NEN-17', 'RGB'), f'{WEB}/ui/sap-ai-5.webp', 76, rong=700)               # thẻ báo trước Ải 5
luu(mo('VAT-11_01', 'RGBA'), f'{WEB}/vat/huong.webp', 85, cat=True)
luu(mo('VAT-12_02', 'RGBA'), f'{WEB}/vat/vang-ma.webp', 82, rong=360, cat=True)
luu(mo('UI-05_01', 'RGBA'), f'{WEB}/ui/ong-que.webp', 84, rong=360, cat=True)
luu(mo('UI-05_02', 'RGBA'), f'{WEB}/ui/que.webp', 86, cat=True)
