# Ảnh bìa 1200×630 cho link (xem trước khi dán vào Zalo, Messenger; gallery artifacts): bản đồ laptop + logo + câu mời.
# Chạy: python3 tests/anh_bia.py  → thumb.jpg ở thư mục gốc repo
import os
from PIL import Image, ImageDraw, ImageFont

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, KEM = 1200, 630, (247, 236, 214)
bd = Image.open(f'{GOC}/tranh-goc/ban-do/ban-do-rong.png').convert('RGB')
bd = bd.resize((round(bd.width * H / bd.height), H), Image.LANCZOS)
nen = Image.new('RGB', (W, H), KEM)
nen.paste(bd, (W - bd.width, 0))
# Lớp kem mờ dần bên trái để chữ dễ đọc, không che cổng làng
phu = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(phu)
for x in range(600):
    d.line([(x, 0), (x, H)], fill=int(255 * min(1, max(0, (600 - x) / 220))))
nen = Image.composite(Image.new('RGB', (W, H), KEM), nen, phu)
logo = Image.open(f'{GOC}/anh/logo/nep-viet.webp').convert('RGBA')
logo = logo.resize((380, round(logo.height * 380 / logo.width)), Image.LANCZOS)
nen.paste(logo, (52, 168), logo)
lora = '/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf'
f1 = ImageFont.truetype(lora, 50)
try: f1.set_variation_by_axes([500])
except Exception: pass
f2 = ImageFont.truetype(lora, 21)
v = ImageDraw.Draw(nen)
v.text((56, 290), 'Về làng Nếp', font=f1, fill=(61, 26, 6))
v.text((56, 350), 'chơi nhé?', font=f1, fill=(163, 36, 10))
v.text((58, 440), 'Cẩm nang tâm linh dân gian Việt', font=f2, fill=(80, 50, 30))
v.text((58, 472), 'có game kể chuyện, lịch âm, thư viện', font=f2, fill=(80, 50, 30))
ra = f'{GOC}/thumb.jpg'
nen.save(ra, 'JPEG', quality=86, optimize=True, progressive=True)
print(ra, nen.size, os.path.getsize(ra) // 1024, 'KB')
