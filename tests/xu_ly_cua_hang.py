# Nén ảnh 30 món Cửa hàng (tranh-goc/cua-hang/, nhóm gửi 08/12) sang WebP trong anh/shop/.
# Chạy: python3 tests/xu_ly_cua_hang.py
import os, glob, re
from PIL import Image

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH = os.path.join(GOC, 'tranh-goc', 'cua-hang')
RA = os.path.join(GOC, 'anh', 'shop')


def luu(im, ra, q=84, rong=None):
    if rong and im.width > rong:
        im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    im.save(ra, 'WEBP', quality=q, method=6)
    return im.size, os.path.getsize(ra) // 1024


for f in sorted(glob.glob(f'{CH}/0[12]-*/**/SHOP-*.png', recursive=True)):
    ten = re.sub(r'^SHOP-\d+_', '', os.path.basename(f))[:-4]
    print('mon', ten, *luu(Image.open(f).convert('RGBA'), f'{RA}/{ten}.webp', 84, 480))
for f in sorted(glob.glob(f'{CH}/03-Anh-thu-ca-bo/LOOK-*.png')):
    ten = re.sub(r'^LOOK-\d+_', '', os.path.basename(f))[:-4]
    print('bo', ten, *luu(Image.open(f).convert('RGBA'), f'{RA}/bo/{ten}.webp', 86, 480))
print('banner', *luu(Image.open(f'{CH}/04-Tranh-cua-tiem/Banner-quat-den-Tran.png').convert('RGB'), f'{RA}/banner-quat.webp', 80, 1600))
print('ke', *luu(Image.open(f'{CH}/04-Tranh-cua-tiem/Ke-go-trong.png').convert('RGB'), f'{RA}/ke-go.webp', 80, 1600))
