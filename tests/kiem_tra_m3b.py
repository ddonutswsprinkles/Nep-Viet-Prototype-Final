# (Cốt truyện cũ: Chương 1 đã làm lại trọn 14/12 nên kiểm tra này không còn chạy. Dùng tests/kiem_tra_c1_moi.py.)
# Kiểm tra cả Chương 1: chơi trọn Ải 0 → Ải 6 (Ải 4–6 và Góc vỡ lẽ thêm sau).
# Phần đầu (M3b): Ải 0 → Ải 3 (mỗi trò có một lần chọn sai), sổ chợ, phong bì, điểm sáng ảnh mâm, bốn trò nấu, bày mâm, thẻ báo Ải 4.
# Chạy: python3 tests/kiem_tra_m3b.py [laptop|dt]
import subprocess, sys, time, os, json
GOC_WEB = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.sync_api import sync_playwright

may = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
thu_muc = GOC_WEB + f'/tests/anh-chup/m3b/{may}'
os.makedirs(thu_muc, exist_ok=True)
cong = '8781' if may == 'laptop' else '8782'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', cong, '--directory', GOC_WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{cong}/'
loi = []
dem = [0]


def chup(pg, ten):
    dem[0] += 1
    pg.screenshot(path=f'{thu_muc}/{dem[0]:02d}-{ten}.png')


def loai(pg):
    lop = pg.evaluate("(document.getElementById('c-the')||{}).className || ''")
    l = [c for c in lop.split() if c.startswith('loai-')]
    return l[0][5:] if l else '?'


def buoc_so(pg):
    return pg.evaluate("TrangThai.lay().moc.buoc")


def choi_ban_tho(pg, sai_mot_lan=True):
    MON = pg.evaluate("BanTho.MON.map(m => ({id: m.id, o: BanTho.tam(m)}))")
    ban = pg.locator('#bt-ban')
    # nhấc từng món xuống khay
    for _ in range(8):
        el = pg.locator('#bt-ban .bt-mon.co-bui').first
        el.click(force=True); pg.wait_for_timeout(60)
    chup(pg, 'khay-day')
    # lau: vuốt món đầu bằng chuột, còn lại bấm 3 lần
    dau = pg.locator('#bt-khay .bt-mon').first.bounding_box()
    pg.mouse.move(dau['x'] + 10, dau['y'] + dau['height'] / 2); pg.mouse.down()
    for i in range(30):
        pg.mouse.move(dau['x'] + 10 + (i % 2) * (dau['width'] - 20), dau['y'] + dau['height'] / 2 + (i % 3)); pg.wait_for_timeout(10)
    pg.mouse.up(); pg.wait_for_timeout(100)
    for k in range(8):
        el = pg.locator('#bt-khay .bt-mon').nth(k)
        el.scroll_into_view_if_needed()
        for _ in range(3):
            if 'co-bui' in (el.get_attribute('class') or ''):
                el.click(force=True); pg.wait_for_timeout(30)
    chup(pg, 'da-lau')
    r = ban.bounding_box()
    # một lần đặt sai: kéo món đầu tiên vào chỗ của món khác
    if sai_mot_lan:
        el = pg.locator('#bt-khay .bt-mon').first
        b = el.bounding_box()
        aria = el.get_attribute('aria-label')
        sai = [m for m in MON if m['id'] == ('lo-hoa' if aria.startswith('Đĩa') else 'dia-qua')][0]
        x1, y1 = r['x'] + r['width'] * sai['o'][0] / 100, r['y'] + r['height'] * sai['o'][1] / 100
        pg.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pg.mouse.down()
        for i in range(1, 16):
            pg.mouse.move(b['x'] + (x1 - b['x']) * i / 15, b['y'] + (y1 - b['y']) * i / 15); pg.wait_for_timeout(12)
        pg.mouse.up(); pg.wait_for_timeout(250)
        chup(pg, 'dat-sai')
        assert pg.locator('#bt-me').is_visible(), 'mẹ không nhắc khi đặt sai'
    # đặt đúng: kéo từng món tới chỗ của nó (chân nến: chỗ nến còn trống)
    ten_id = {'Ảnh ông Khôi': 'anh', 'Bát hương': 'bat-huong', 'Lọ hoa': 'lo-hoa', 'Đĩa hoa quả': 'dia-qua', 'Chén nước': 'chen-nuoc', 'Bút chì của ông Khôi': 'but-chi'}
    nen = ['nen-1', 'nen-2']
    o = {m['id']: m['o'] for m in MON}
    lan = 0
    while pg.locator('#bt-khay .bt-mon').count() and lan < 12:
        lan += 1
        el = pg.locator('#bt-khay .bt-mon').first
        el.scroll_into_view_if_needed(); r = ban.bounding_box()
        ten = el.get_attribute('aria-label').split(',')[0]
        id_ = ten_id.get(ten) or nen.pop(0)
        if lan == 3:   # thử cách chọn rồi chạm chỗ
            el.click(force=True); pg.wait_for_timeout(80)
            pg.locator(f'#bt-ban .o-dat[data-cho="{id_}"]').click(force=True)
        else:
            b = el.bounding_box()
            x1, y1 = r['x'] + r['width'] * o[id_][0] / 100, r['y'] + r['height'] * o[id_][1] / 100
            pg.mouse.move(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2); pg.mouse.down()
            for i in range(1, 13):
                pg.mouse.move(b['x'] + b['width'] / 2 + (x1 - b['x'] - b['width'] / 2) * i / 12, b['y'] + b['height'] / 2 + (y1 - b['y'] - b['height'] / 2) * i / 12); pg.wait_for_timeout(10)
            pg.mouse.up()
        pg.wait_for_timeout(150)
        print('  lan', lan, ten, id_, pg.locator('#bt-dem').text_content(), 'ME' if pg.locator('#bt-me').is_visible() else '')
        if lan == 4:
            pg.click('#bt-xem'); pg.wait_for_timeout(300); chup(pg, 'xem-anh-trong-tro'); pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(1200)
    chup(pg, 'ban-tho-xong')
    assert pg.locator('#bt-xong').is_visible(), 'chưa xong bàn thờ'
    pg.click('#bt-nut-xong'); pg.wait_for_timeout(500)


M2 = json.load(open(GOC_WEB + '/noi-dung/chang1/moc-2.json'))
M3 = json.load(open(GOC_WEB + '/noi-dung/chang1/moc-3.json'))


def keo(pg, tu, den, buoc=14):
    pg.mouse.move(*tu); pg.mouse.down()
    for i in range(1, buoc + 1):
        pg.mouse.move(tu[0] + (den[0] - tu[0]) * i / buoc, tu[1] + (den[1] - tu[1]) * i / buoc); pg.wait_for_timeout(12)
    pg.mouse.up()


def tam(el):
    b = el.bounding_box()
    return (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)


def choi_chon_do(pg, ten):
    b = [x for x in M2['buoc'] if x.get('loai') == 'chon-do' and x['dong'] == ten][0]
    dung = [k for k, m in enumerate(b['mon']) if m.get('dung')]
    sai = [k for k, m in enumerate(b['mon']) if not m.get('dung')]
    pg.wait_for_timeout(400); chup(pg, f'cho-{ten}')
    # lần đầu: lẫn một món sai
    lan1 = dung[:b['can'] - 1] + sai[:1]
    for k in lan1: pg.locator(f'.tg-mon[data-k="{k}"]').click(); pg.wait_for_timeout(80)
    if ten == 'qua':   # thử chọn quá số lượng
        pg.locator(f'.tg-mon[data-k="{sai[1]}"]').click(); pg.wait_for_timeout(80)
    chup(pg, f'cho-{ten}-chon-sai')
    pg.click('.tg-nut'); pg.wait_for_timeout(350)
    assert pg.locator('.tg-noi').is_visible(), 'người bán không nhắc khi chọn sai'
    chup(pg, f'cho-{ten}-nhac')
    if ten == 'mu':   # sai lần hai trong cùng trò: không tính thêm lỗi
        loi1 = pg.evaluate("TrangThai.lay().loi[2] || 0")
        pg.locator(f'.tg-mon[data-k="{sai[0]}"]').click(); pg.wait_for_timeout(80); pg.click('.tg-nut'); pg.wait_for_timeout(300)
        loi2 = pg.evaluate("TrangThai.lay().loi[2] || 0")
        print('   lỗi sau 2 lần sai cùng trò:', loi1, loi2); assert loi1 == loi2 == 1, 'mỗi trò phải tính tối đa 1 lỗi'
    print('  ', ten, 'nhắc:', pg.locator('.tg-noi p').text_content(), '|', pg.locator('.tg-dem').text_content())
    # mở sổ chợ
    pg.click('.tg-mo-so'); pg.wait_for_timeout(300); chup(pg, f'cho-{ten}-so-cho'); pg.click('.tg-dong-phu'); pg.wait_for_timeout(100)
    for k in dung:
        if 'chon' not in (pg.locator(f'.tg-mon[data-k="{k}"]').get_attribute('class') or ''):
            pg.locator(f'.tg-mon[data-k="{k}"]').click(); pg.wait_for_timeout(80)
    pg.click('.tg-nut'); pg.wait_for_timeout(1700)
    chup(pg, f'cho-{ten}-xong')
    print('  ', ten, 'xong:', pg.locator('.tg-tra').text_content(), '| chip', pg.locator('.tg-tien').text_content())
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(300)


def choi_chon_ca(pg):
    pg.wait_for_timeout(800); chup(pg, 'cho-ca')
    xu0 = pg.evaluate("TrangThai.lay().xu")
    pg.click('.tg-hoi-na'); pg.wait_for_timeout(400); chup(pg, 'cho-ca-hoi-na')
    assert pg.locator('.tg-noi').is_visible(), 'Na không nói gợi ý'
    pg.click('.tg-hoi-na'); pg.wait_for_timeout(200)
    xu1 = pg.evaluate("TrangThai.lay().xu"); print('   Hỏi Na: xu', xu0, '->', xu1); assert xu0 - xu1 == 5 or xu0 < 5
    def chon(k):
        pg.locator(f'.tg-ca[data-k="{k}"]').evaluate('e => e.click()'); pg.wait_for_timeout(250)
        return pg.locator('.tg-chon-ca-nay')
    n = chon(3); chup(pg, 'cho-ca-xem-yeu'); print('   cá 4:', pg.locator('.tg-xem-ca p').text_content()); n.click(); pg.wait_for_timeout(120)
    n = chon(0); chup(pg, 'cho-ca-xem-khoe'); n.click(); pg.wait_for_timeout(120)
    chon(1).click(); pg.wait_for_timeout(120)
    chup(pg, 'cho-ca-chon-3')
    pg.click('.tg-nut'); pg.wait_for_timeout(350)
    assert pg.locator('.tg-noi').is_visible(), 'bà Hòe không nhắc khi chọn cá yếu'
    chup(pg, 'cho-ca-nhac')
    chon(2).click(); pg.wait_for_timeout(120)
    pg.click('.tg-nut'); pg.wait_for_timeout(2400)
    chup(pg, 'cho-ca-xong')
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(300)


def choi_nau(pg):
    lop = pg.locator('.tro-game').get_attribute('class')
    mon = [m for m in ('xoi', 'ga', 'gio', 'canh') if f'tg-nau-{m}' in lop][0]
    pg.wait_for_timeout(500); chup(pg, f'nau-{mon}')
    if mon == 'xoi':
        cx, cy = tam(pg.locator('.tg-vat.ra'))
        b = pg.locator('.tg-vat.ra').bounding_box(); R = b['width'] * 0.25
        import math
        pg.mouse.move(cx + R, cy); pg.mouse.down()
        for i in range(1, 50):
            a = i / 49 * 2 * math.pi * 1.3
            pg.mouse.move(cx + R * math.cos(a), cy + R * math.sin(a)); pg.wait_for_timeout(8)
        pg.mouse.up(); pg.wait_for_timeout(150); chup(pg, 'nau-xoi-dang-tron')
        for _ in range(6):
            if pg.locator('.tg-vat.cho').count(): break
            try: pg.click('.tg-nut-thay', timeout=1200)
            except Exception: pass
            pg.wait_for_timeout(250)
        pg.wait_for_timeout(700); chup(pg, 'nau-xoi-cho')
        pg.locator('.tg-vat.cho').click(); pg.wait_for_timeout(900); chup(pg, 'nau-xoi-do'); pg.wait_for_timeout(1500)
    elif mon == 'ga':
        pg.locator('.tg-vat.ga').click(); pg.wait_for_timeout(500); chup(pg, 'nau-ga-tha'); pg.wait_for_timeout(1300); chup(pg, 'nau-ga-luoc'); pg.wait_for_timeout(1350); chup(pg, 'nau-ga-mo-nap'); pg.wait_for_timeout(1200)
        chup(pg, 'nau-ga-vot')
        keo(pg, tam(pg.locator('.tg-vat.ga')), tam(pg.locator('.tg-dich')))
        pg.wait_for_timeout(1300)
    elif mon == 'gio':
        b = pg.locator('.tg-vat.gio').bounding_box()
        for k, x in enumerate((0.25, 0.42, 0.6, 0.78)):
            if k == 2: pg.click('.tg-nut-thay'); pg.wait_for_timeout(150); continue
            keo(pg, (b['x'] + b['width'] * x, b['y'] + b['height'] * 0.2), (b['x'] + b['width'] * x, b['y'] + b['height'] * 0.85), 8)
            pg.wait_for_timeout(200)
            if k == 1: chup(pg, 'nau-gio-cat')
        pg.wait_for_timeout(1500)
    else:
        pg.locator('.tg-muoi').click(); pg.wait_for_timeout(1100); chup(pg, 'nau-canh-nem')
        pg.locator('.tg-muoi').click(); pg.wait_for_timeout(200); chup(pg, 'nau-canh-nem-them')
        assert pg.locator('.tg-noi').is_visible(), 'bà không nhắc khi nêm thêm'
        pg.click('.tg-nut-thay'); pg.wait_for_timeout(400)
    assert pg.locator('.tg-xong').is_visible(), f'chưa xong món {mon}'
    chup(pg, f'nau-{mon}-xong')
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(300)


def choi_bay_mam(pg):
    b = [x for x in M3['buoc'] if x.get('loai') == 'bay-mam'][0]
    o = {m['id']: m['tam'] for m in b['mon']}
    ten_id = {m['ten']: m['id'] for m in b['mon']}
    pg.wait_for_timeout(500); chup(pg, 'bay-mam-dau')
    ban = pg.locator('#bt-ban')
    # một lần sai: đĩa giò đặt vào chỗ bát canh
    el = pg.locator('#bt-khay .bt-mon[aria-label="Đĩa giò"]'); r = ban.bounding_box()
    keo(pg, tam(el), (r['x'] + r['width'] * o['canh'][0] / 100, r['y'] + r['height'] * o['canh'][1] / 100))
    pg.wait_for_timeout(250); chup(pg, 'bay-mam-sai')
    assert pg.locator('#bt-me').is_visible(), 'mẹ không nhắc khi bày sai'
    lan = 0
    while pg.locator('#bt-khay .bt-mon').count() and lan < 8:
        lan += 1
        el = pg.locator('#bt-khay .bt-mon').first; r = ban.bounding_box()
        id_ = ten_id[el.get_attribute('aria-label').split(',')[0]]
        if lan == 2:
            el.click(force=True); pg.wait_for_timeout(80); pg.locator(f'#bt-ban .o-dat[data-cho="{id_}"]').click(force=True)
        else:
            keo(pg, tam(el), (r['x'] + r['width'] * o[id_][0] / 100, r['y'] + r['height'] * o[id_][1] / 100))
        pg.wait_for_timeout(200)
        print('   mâm', id_, pg.locator('#bt-dem').text_content())
        if lan == 3:
            pg.click('#bt-xem'); pg.wait_for_timeout(300); chup(pg, 'bay-mam-xem-anh'); pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    pg.wait_for_timeout(1200); chup(pg, 'bay-mam-xong')
    assert pg.locator('#bt-xong').is_visible(), 'chưa bày xong mâm'
    pg.click('#bt-nut-xong'); pg.wait_for_timeout(500)


def choi_kiem_le(pg):
    pg.wait_for_timeout(600); chup(pg, 'le-kiem')
    pg.locator('.le-o', has_text='cá chép kho').click(); pg.wait_for_timeout(300)
    assert pg.locator('.tg-noi').is_visible(), 'bà không nhắc khi chạm ô bẫy'
    chup(pg, 'le-kiem-bay'); print('   ô bẫy:', pg.locator('.tg-noi p').text_content())
    pg.locator('.le-o', has_text='cá chép kho').click(); pg.wait_for_timeout(100)
    print('   lỗi Ải 4 sau 2 lần chạm cùng ô bẫy:', pg.evaluate("TrangThai.lay().loi[4] || 0"))
    pg.locator('.le-diem').nth(0).click(force=True); pg.wait_for_timeout(150)
    pg.locator('.le-diem').nth(1).click(force=True); pg.wait_for_timeout(150)
    for k in range(pg.locator('.le-o').count()):
        o = pg.locator('.le-o').nth(k); c = o.get_attribute('class') or ''
        if 'da' in c.split() or 'gach' in c.split() or 'thanh long' in o.text_content(): continue
        o.click(); pg.wait_for_timeout(150)
    chup(pg, 'le-kiem-du'); pg.wait_for_timeout(1200)
    assert pg.locator('.tg-xong').is_visible(), 'bảng kiểm chưa xong'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_thap_huong(pg):
    pg.wait_for_timeout(600); chup(pg, 'le-thap')
    pg.click('.le-que-huong'); pg.wait_for_timeout(150)
    for k in range(2):
        pg.locator('.le-nen').nth(k).click(force=True); pg.wait_for_timeout(250)
    chup(pg, 'le-thap-nen')
    lua = pg.locator('.le-nen .le-lua').first.bounding_box()
    tu = tam(pg.locator('.le-que-huong'))
    keo(pg, tu, (lua['x'] + lua['width'] / 2, lua['y'] + lua['height'] / 2 + 30), 18)
    pg.wait_for_timeout(1400); chup(pg, 'le-thap-xong')
    assert pg.locator('.tg-xong').is_visible(), 'chưa châm được hương'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_cam_huong(pg):
    pg.wait_for_timeout(600); chup(pg, 'le-cam')
    keo(pg, tam(pg.locator('.le-que-huong')), tam(pg.locator('.le-cat')), 16)
    pg.wait_for_timeout(2600); chup(pg, 'le-cam-ca-nha'); pg.wait_for_timeout(4800)
    chup(pg, 'le-cam-xong')
    assert pg.locator('.tg-xong').is_visible(), 'chưa cắm xong hương'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_chon_cho(pg, ten):
    # Lần đầu chọn một chỗ sai (điểm đầu trong dữ liệu), rồi chọn chỗ đúng (điểm cuối)
    pg.wait_for_timeout(600); chup(pg, f'{ten}')
    diem = pg.locator('.tt-diem')
    diem.nth(0).click(); pg.wait_for_timeout(450); chup(pg, f'{ten}-xem-sai')
    pg.click('.tt-chon-day'); pg.wait_for_timeout(450); chup(pg, f'{ten}-sai')
    print('   nhắc:', pg.locator('.tg-noi p').text_content())
    diem.nth(diem.count() - 1).click(); pg.wait_for_timeout(450); chup(pg, f'{ten}-xem-dung')
    pg.click('.tt-chon-day'); pg.wait_for_timeout(1000); chup(pg, f'{ten}-xong')
    assert pg.locator('.tg-xong').is_visible(), f'{ten}: chưa xong'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_tha_ca(pg):
    pg.wait_for_timeout(700); chup(pg, 'tha-ca')
    ban = pg.locator('.tt .tg-ban').bounding_box()
    # Buông túi xuống ao (sai), rồi làm lại cho đúng
    keo(pg, tam(pg.locator('.tt-tui')), (ban['x'] + ban['width'] * 0.3, ban['y'] + ban['height'] * 0.85), 14)
    pg.wait_for_timeout(500); chup(pg, 'tha-ca-roi'); pg.wait_for_timeout(1000)
    keo(pg, tam(pg.locator('.tt-tui')), tam(pg.locator('.tt-dich')), 16); pg.wait_for_timeout(600); chup(pg, 'tha-ca-mat-nuoc')
    c = tam(pg.locator('.tt-tui')); pg.mouse.move(*c); pg.mouse.down()
    for k in range(1, 36):
        pg.mouse.move(c[0], c[1] + k * 4); pg.wait_for_timeout(35)
        if k == 20: chup(pg, 'tha-ca-nghieng')
    pg.mouse.up(); pg.wait_for_timeout(1600); chup(pg, 'tha-ca-boi')
    keo(pg, tam(pg.locator('.tt-tui')), tam(pg.locator('.tt-dich-rac')), 16); pg.wait_for_timeout(1200); chup(pg, 'tha-ca-xong')
    assert pg.locator('.tg-xong').is_visible(), 'thả cá chưa xong'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_hoa_vang(pg):
    pg.wait_for_timeout(600); chup(pg, 'hoa-vang')
    mon = pg.locator('.tt-mon')
    mon.nth(0).click(); pg.wait_for_timeout(800); chup(pg, 'hoa-vang-lua-to')
    mon.nth(1).click(); pg.wait_for_timeout(300); chup(pg, 'hoa-vang-nhac')
    print('   nhắc:', pg.locator('.tg-noi p').text_content())
    for k in range(1, 4):
        pg.wait_for_timeout(2300); mon.nth(k).click()
    pg.wait_for_timeout(4200); chup(pg, 'hoa-vang-doi')
    pg.click('.tt-xo'); pg.wait_for_timeout(2200); chup(pg, 'hoa-vang-xong')
    assert pg.locator('.tg-xong').is_visible(), 'hóa vàng chưa xong'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_mo_hop(pg):
    pg.wait_for_timeout(700); chup(pg, 'mo-hop')
    pg.click('.kc-khoa'); pg.wait_for_timeout(2200); chup(pg, 'mo-hop-mo')
    vat = pg.locator('.kc-vat')
    for k in range(vat.count()):
        vat.nth(k).click(); pg.wait_for_timeout(500)
        if k == 0: chup(pg, 'mo-hop-giay')
        if pg.locator('.kc-lat').count():
            pg.click('.kc-lat'); pg.wait_for_timeout(900); chup(pg, 'mo-hop-thuoc-lat')
        if k == 2: chup(pg, 'mo-hop-giay-do')
        pg.click('.kc-dat'); pg.wait_for_timeout(400)
    pg.wait_for_timeout(3000); chup(pg, 'mo-hop-xong')
    assert pg.locator('.tg-xong').is_visible(), 'mở hộp chưa xong'
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_ai(pg, ten_ai, gioi_han=140):
    canh_da = set()
    for _ in range(gioi_han):
        l = loai(pg)
        i = buoc_so(pg)
        canh = pg.evaluate("(document.getElementById('c-ten-canh')||{}).textContent")
        if os.environ.get("GO"): print("   >", ten_ai, i, l)
        if canh not in canh_da:
            canh_da.add(canh); pg.wait_for_timeout(900); chup(pg, f'{ten_ai}-canh-{len(canh_da)}')
        if l in ('ket-ai', 'ket-chuong'):
            pg.wait_for_timeout(1300); chup(pg, f'{ten_ai}-qua-ai'); return
        if l == 'mo-dau':
            pg.click('#c-nut')
        elif l == 'avatar':
            pg.click('#c-nut')
        elif l == 'ho-so':
            pg.fill('#c-ten', 'Mít'); pg.click('#c-form button[type=submit]')
        elif l == 'the-ten':
            pg.click('#c-nut')
        elif l == 'dem-dau':
            pg.wait_for_timeout(4800); chup(pg, f'{ten_ai}-dem-dau'); pg.click('#c-nut')
        elif l == 'mo-hop':
            choi_mo_hop(pg)
        elif l in ('nhiem-vu', 'dau-go', 'tin-nhan', 'nhan'):
            pg.wait_for_timeout(300)
            if ten_ai in ('ai2', 'ai3'): chup(pg, f'{ten_ai}-{l}-{i}')
            pg.click('#c-nut')
            if l == 'nhan': pg.wait_for_timeout(1100)
        elif l == 'kiem-le':
            choi_kiem_le(pg)
        elif l == 'thap-huong':
            choi_thap_huong(pg)
        elif l == 'khan':
            pg.wait_for_timeout(1500); chup(pg, 'le-khan'); pg.wait_for_timeout(3200); pg.click('.lk-nut'); pg.wait_for_timeout(300)
        elif l == 'cam-huong':
            choi_cam_huong(pg)
        elif l == 'huong-tan':
            for k in range(40):
                if buoc_so(pg) != i: break
                if k in (2, 6): chup(pg, f'le-huong-tan-{k}')
                if pg.locator('#c-tiep').count() and pg.locator('#c-tiep').is_visible(): pg.click('#c-tiep')
                pg.wait_for_timeout(700)
            continue
        elif l == 'anh-moi':
            pg.wait_for_timeout(3600); chup(pg, f'{ten_ai}-anh-moi')
            pg.click('#c-tha'); pg.wait_for_timeout(400); chup(pg, f'{ten_ai}-anh-moi-tha'); pg.click('#c-nut')
        elif l == 'dong-dau':
            pg.wait_for_timeout(1200); chup(pg, f'{ten_ai}-dong-dau'); pg.click('#c-nut')
        elif l == 'album':
            pg.click('.dt-anh.can-xem'); pg.wait_for_timeout(350)
            diem = pg.locator('.xa-diem')
            for k in range(diem.count()):
                diem.nth(k).click(); pg.wait_for_timeout(120)
            chup(pg, f'{ten_ai}-anh-can-xem')
            pg.click('.xa-dong'); pg.wait_for_timeout(150)
            chup(pg, f'{ten_ai}-album')
            pg.click('#c-nut')
        elif l == 'don-ban-tho':
            pg.wait_for_timeout(400); choi_ban_tho(pg, sai_mot_lan=False)
        elif l == 'chon-do':
            choi_chon_do(pg, 'mu' if pg.locator('.tg-mon').count() == 2 else 'qua')
        elif l == 'chon-ca':
            choi_chon_ca(pg)
        elif l == 'nau':
            choi_nau(pg)
        elif l == 'bay-mam':
            choi_bay_mam(pg)
        elif l == 'chon-cho':
            choi_chon_cho(pg, 'chon-ao' if 'ao' in pg.evaluate("document.querySelector('.tt .tg-nen').src") else 'chon-hoa')
        elif l == 'tha-ca':
            choi_tha_ca(pg)
        elif l == 'hoa-vang':
            choi_hoa_vang(pg)
        elif l == 'chon':
            pg.locator('.nut-chon').first.click()
            pg.wait_for_timeout(200); pg.click('#c-tiep'); pg.click('#c-tiep'); pg.wait_for_timeout(150); pg.click('#c-tiep'); pg.click('#c-tiep')
        else:
            nut_di = pg.locator('#c-nut-di')
            if l == 'di' and not nut_di.is_visible():
                pg.wait_for_timeout(500); continue
            if nut_di.is_visible():
                pg.wait_for_timeout(250)
                if pg.locator('#c-dau-sang').count():
                    pg.locator('#c-dau-sang').click(force=True); pg.wait_for_timeout(1600)
                    pg.locator('#c-san').click(position={'x': 30, 'y': 200}); pg.wait_for_timeout(200)
                    if buoc_so(pg) == i: pg.locator('#c-san').click(position={'x': 30, 'y': 200})
                else:
                    try: nut_di.click(timeout=1500)
                    except Exception: pass
                    pg.wait_for_timeout(2600)
                    if ten_ai in ('ai2', 'ai4', 'ai5'): chup(pg, f'{ten_ai}-di-{i}')
            elif pg.locator('#c-dau-sang').count():
                pg.locator('#c-dau-sang').click(force=True); pg.wait_for_timeout(300); pg.click('#c-tiep'); pg.click('#c-tiep')
            elif pg.locator('#c-tiep').count():
                if ten_ai in ('ai2', 'ai3', 'ai4'): pg.wait_for_timeout(800); chup(pg, f'{ten_ai}-{l}-{i}')
                pg.click('#c-tiep'); pg.wait_for_timeout(60)
                if buoc_so(pg) == i and loai(pg) == l: pg.click('#c-tiep')
            else:
                raise Exception(f'Không biết làm gì ở bước {i} ({l})')
        pg.wait_for_timeout(250)
    raise Exception('quá nhiều bước')


with sync_playwright() as p:
    tr = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    if may == 'laptop':
        pg = tr.new_page(viewport={'width': 1440, 'height': 900})
    else:
        pg = tr.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg.on('pageerror', lambda e: loi.append('JS ' + str(e)))
    pg.on('console', lambda m: loi.append('console ' + m.text) if m.type == 'error' and 'fonts' not in m.text else None)
    pg.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
    pg.goto(URL + '#kham-pha'); pg.wait_for_timeout(300)
    pg.evaluate("sessionStorage.setItem('nepviet.moCong','1')")
    pg.goto(URL + '?x=1#kham-pha/c1'); pg.wait_for_timeout(1200)
    BAT_DAU = int(os.environ.get('START', '0'))
    if BAT_DAU:
        pg.evaluate('''n => { var t = TrangThai.lay(); t.player = { ten: 'Mít', region: 'bac', living: 'nha', cungTao: 'co', avatar: Avatar.ngauNhien() };
          t.moc = { dang: n, buoc: 0, xong: Array.from({length: n}, (_, i) => i) };
          t.xu = 110; t.tui = [{id: 'so-nep', ten: 'Sổ Nếp'}, {id: 'chau-nuoc', ten: 'Chậu nước ấm'}, {id: 'khan', ten: 'Khăn lau'}, {id: 'so-cho', ten: 'Tờ Sổ chợ của bà'}, {id: 'phong-bi', ten: 'Phong bì của mẹ'}]; TrangThai.luu(); }''', BAT_DAU)
        pg.goto(URL + '?x=2#kham-pha/c1'); pg.wait_for_timeout(1200)
    chup(pg, 'duong-ai')
    pg.locator('.nhan-ai').click(); pg.wait_for_timeout(1200)
    for so in range(BAT_DAU, 7):
        choi_ai(pg, f'ai{so}')
        t = json.loads(pg.evaluate("JSON.stringify(TrangThai.lay())"))
        print(f'Ải {so}: xu', t['xu'], 'kc', t['kc'], 'sao', t['sao'], 'loi', t['loi'], 'tui', [v['id'] for v in t['tui']], 'cho', t.get('cho'), 'dau', t['dau'])
        if so == 5:
            print('   cẩm nang ở màn qua ải:', pg.locator('.ka-cam-nang a').get_attribute('href') if pg.locator('.ka-cam-nang a').count() else 'KHÔNG CÓ')
            print('   vỡ lẽ ở màn qua ải:', pg.locator('.ka-vo-le').text_content() if pg.locator('.ka-vo-le').count() else 'KHÔNG CÓ')
        if so < 6:
            pg.click('#c-sau'); pg.wait_for_timeout(1500)
    # màn hết chương: thẻ nhá Chương 2, rồi về bản đồ các chương và mở Sổ Nếp (Góc vỡ lẽ)
    pg.locator('.ka-sap-toi').scroll_into_view_if_needed(); pg.wait_for_timeout(900); chup(pg, 'het-chuong-sap-toi')
    pg.click('#c-sau'); pg.wait_for_timeout(1500)
    chup(pg, 'ban-do-sau-chuong-1')
    pg.goto(URL + '?x=3#kham-pha/c1'); pg.wait_for_timeout(1500)
    chup(pg, 'duong-ai-xong')
    pg.click('#kp-so'); pg.wait_for_timeout(400)
    chup(pg, 'so-nep')
    pg.locator('.goc-vo-le').scroll_into_view_if_needed(); pg.locator('.goc-vo-le .vl').first.click(); pg.wait_for_timeout(400); chup(pg, 'so-nep-vo-le')
    print('Góc vỡ lẽ mở:', pg.locator('.goc-vo-le .vl').count(), '/ 9')
    # Túi đồ: xem lại thước của ông, lật xem mặt dưới
    pg.locator('.so-xem-vat[data-vat="thuoc-go"]').scroll_into_view_if_needed(); pg.click('.so-xem-vat[data-vat="thuoc-go"]'); pg.wait_for_timeout(600)
    pg.click('.kc-lop .kc-lat'); pg.wait_for_timeout(700); chup(pg, 'tui-do-xem-thuoc')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    assert not pg.locator('.kc-lop').count() and pg.locator('#so-lop-chung').is_visible(), 'Esc phải đóng thẻ xem, giữ Sổ mở'
    so = json.loads(pg.evaluate("JSON.stringify(TrangThai.lay().so.map(d => d.chu))"))
    print('Sổ Nếp:', *so, sep='\n  ')
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
