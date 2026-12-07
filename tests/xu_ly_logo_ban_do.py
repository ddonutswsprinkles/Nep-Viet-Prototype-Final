# Logo mới (tranh-goc/logo/logo-nep-viet.png) và tranh bản đồ laptop không nhãn (tranh-goc/ban-do/ban-do-rong.png).
# Logo: tách nền kem, ghép mũ + chữ "Nếp Việt" thành 1 dòng (bản chữ nâu và bản chữ kem cho màu tối), biểu tượng tab bằng hình mũ.
# Chạy: python3 tests/xu_ly_logo_ban_do.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage

GOC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TG = os.path.join(GOC, 'tranh-goc')
ANH = os.path.join(GOC, 'anh')


def bao(ra, im, **kw):
    os.makedirs(os.path.dirname(ra), exist_ok=True)
    im.save(ra, **kw)
    print(f'{os.path.relpath(ra, GOC):34s} {im.size}  {os.path.getsize(ra) // 1024} KB')


# ---------- Bản đồ laptop ----------
bd = Image.open(f'{TG}/ban-do/ban-do-rong.png').convert('RGB')
bao(f'{ANH}/rong/ban-do-rong.webp', bd, format='WEBP', quality=80, method=6)

# ---------- Logo ----------
im = np.asarray(Image.open(f'{TG}/logo/logo-nep-viet.png').convert('RGB')).astype(float)
vien = np.concatenate([im[:10].reshape(-1, 3), im[-10:].reshape(-1, 3), im[:, :10].reshape(-1, 3), im[:, -10:].reshape(-1, 3)])
nen = np.median(vien, 0)

# Tách nền kiểu "color to alpha": nét mờ ở mép giữ được độ mịn
tren = np.where(im > nen, (im - nen) / np.maximum(255 - nen, 1), (nen - im) / np.maximum(nen, 1))
a = tren.max(2)
a[a < 0.03] = 0
mau = np.where(a[..., None] > 0, (im - nen) / np.maximum(a[..., None], 1e-6) + nen, 0).clip(0, 255)

# Chia từng phần theo nét gần nhất: mũ (trái), chữ "Nếp" (dòng trên), chữ "Việt" (dòng dưới)
dam = (np.abs(im - nen).max(2) > 40)
lab, n = ndimage.label(dam, structure=np.ones((3, 3)))
tam = ndimage.center_of_mass(dam, lab, range(1, n + 1))
co = ndimage.sum(dam, lab, range(1, n + 1))
nhom = np.zeros(n + 1, int)                         # 1 mũ, 2 Nếp, 3 Việt
for i, ((cy, cx), c) in enumerate(zip(tam, co), 1):
    nhom[i] = 1 if cx < 790 else (2 if cy < 520 else 3)
xa, (iy, ix) = ndimage.distance_transform_edt(lab == 0, return_indices=True)
phan = nhom[lab[iy, ix]]
phan[(a == 0) | (xa > 4)] = 0                      # bỏ hạt giấy mờ xa nét chữ


def lop(k):
    m = (phan == k)
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([mau, a * 255 * m]).astype(np.uint8)[y0:y1, x0:x1]
    return Image.fromarray(rgba, 'RGBA'), (x0, y0, x1, y1)


mu, hm = lop(1)
nep, hn = lop(2)
viet, hv = lop(3)
# Chân chữ: đáy chữ N (dòng trên) và đáy chữ V (dòng dưới)
day_nep = 493 - hn[1]
day_viet = 762 - hv[1]
tren_chu = min(0, day_nep - day_viet)              # đặt "Việt" lên cùng chân chữ với "Nếp"
cao_chu = max(nep.height, day_nep - day_viet + viet.height)
ty = cao_chu / mu.height                           # mũ cao bằng khối chữ
mu2 = mu.resize((round(mu.width * ty), cao_chu), Image.LANCZOS)
cach_mu, cach_chu, dem = 60, 80, 6
W = mu2.width + cach_mu + nep.width + cach_chu + viet.width + 2 * dem
H = cao_chu + 2 * dem
khung = Image.new('RGBA', (W, H), (0, 0, 0, 0))
khung.alpha_composite(mu2, (dem, dem))
x = dem + mu2.width + cach_mu
khung.alpha_composite(nep, (x, dem))
x += nep.width + cach_chu
khung.alpha_composite(viet, (x, dem + day_nep - day_viet))

CAO = 132                                          # hiện cao 44px, ảnh gấp 3 cho màn nét
sang = khung.resize((round(W * CAO / H), CAO), Image.LANCZOS)
bao(f'{ANH}/logo/nep-viet.webp', sang, format='WEBP', quality=90, method=6)

# Bản màu tối: chữ nâu đổi sang kem, phần đỏ (mũ, dấu sắc) giữ nguyên
p = np.asarray(sang).astype(float)
nau = p[..., 0] < 150
p[nau, :3] = (246, 230, 204)
bao(f'{ANH}/logo/nep-viet-toi.webp', Image.fromarray(p.astype(np.uint8), 'RGBA'), format='WEBP', quality=90, method=6)

# Biểu tượng tab: hình mũ giữa khung vuông
def vuong(canh, nen_mau=None, le=0.08):
    k = Image.new('RGBA', (canh, canh), nen_mau or (0, 0, 0, 0))
    r = canh * (1 - 2 * le)
    m = mu.resize((round(r), round(r * mu.height / mu.width)), Image.LANCZOS)
    k.alpha_composite(m, ((canh - m.width) // 2, (canh - m.height) // 2))
    return k

bao(f'{GOC}/favicon.png', vuong(64, le=0.03), format='PNG', optimize=True)
bao(f'{ANH}/logo/apple-touch-icon.png', vuong(180, (242, 232, 204, 255), le=0.14), format='PNG', optimize=True)
