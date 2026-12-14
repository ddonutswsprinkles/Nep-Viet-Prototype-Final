# Kiểm tra Chương 1 bản làm lại (đợt 1–2, 14/12): Ải 0 từ đầu (hồ sơ, Hòa khí, giao việc mới) → Ải 1 (kiểm bàn thờ Na đã dọn)
# → Ải 2 (sạp hàng mã) → Ải 3 (bà mở túi, bày ở đâu, chốt mâm có lối thứ ba) → Ải 4 (thầy cúng đến muộn) → Ải 5 (ao không như mọi năm)
# → Ải 6 (đếm Dấu, hộp của ông, Sổ tay 4 tab, Hết chương), Sổ Nếp, bản đồ, Sổ tay trong Thư viện. Chỉ chụp các màn chính.
# Thêm START=3 (hoặc 5) để nhảy thẳng tới ải đó (trạng thái Ải 2 dựng sẵn).
# Chạy: python3 tests/kiem_tra_c1_moi.py [laptop|dt]
import subprocess, sys, time, os, json
GOC_WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright

may = sys.argv[1] if len(sys.argv) > 1 else 'dt'
thu_muc = GOC_WEB + f'/tests/anh-chup/c1-moi/{may}'
os.makedirs(thu_muc, exist_ok=True)
for f in os.listdir(thu_muc): os.remove(os.path.join(thu_muc, f))
cong = '8791' if may == 'laptop' else '8792'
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


def choi_kiem(pg):
    pg.wait_for_timeout(500); chup(pg, 'ai1-ban-tho-bui')
    if may == 'laptop':   # vuốt thật để lau, có kéo qua bát hương
        r = pg.locator('.nm-bui').bounding_box()
        bh = pg.locator('.nm-mon[data-id="bat-huong"]').bounding_box()
        pg.mouse.move(bh['x'] + bh['width'] / 2, bh['y'] + bh['height'] / 2); pg.mouse.down()
        for k in range(1, 60):
            x = r['x'] + r['width'] * (0.1 + 0.8 * ((k % 10) / 10)); y = r['y'] + r['height'] * (0.3 + 0.05 * (k // 10))
            pg.mouse.move(x, y, steps=2)
            if not pg.locator('.nm-bui').count(): break
        pg.mouse.up(); pg.wait_for_timeout(700)
    else:
        pg.click('.nm-lau'); pg.wait_for_timeout(700)
    assert pg.locator('.nm-diem').count() == 6, 'phải có 6 điểm kiểm'
    DAP = {'1': 'giu', '2': 'giu', '3': 'sua', '4': 'sua', '5': 'bo', '6': 'sua'}
    for id_, v in DAP.items():
        pg.locator(f'.nm-diem[data-cho="{id_}"]').click(); pg.wait_for_timeout(250)
        if id_ in ('6', '1'): pg.click('.nm-hoi'); pg.wait_for_timeout(200)
        if id_ == '4': chup(pg, 'ai1-the-cho')
        pg.click(f'.nm-v[data-v="{v}"]'); pg.wait_for_timeout(120)
        pg.click('.nm-phu .nm-dong'); pg.wait_for_timeout(150)
    chup(pg, 'ai1-da-kiem-du')
    pg.click('.nm-album'); pg.wait_for_timeout(300); pg.locator('.nm-anh').nth(1).click(); pg.wait_for_timeout(400); chup(pg, 'ai1-album-loa'); pg.click('.xa-dong')
    pg.click('.nm-nho'); pg.wait_for_timeout(3000); chup(pg, 'ai1-ba-xem-lai')
    pg.wait_for_timeout(7000); chup(pg, 'ai1-ket-qua')
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_sap(pg):
    pg.wait_for_timeout(600); chup(pg, 'ai2-sap')
    def mon(id_): pg.click(f'.nm-hang[data-id="{id_}"]'); pg.wait_for_timeout(250)
    mon('B'); chup(pg, 'ai2-the-mon'); pg.click('.nm-them'); pg.wait_for_timeout(200); chup(pg, 'ai2-hoi-mau'); pg.click('.nm-hoi-them [data-c="1"]'); pg.wait_for_timeout(150); pg.click('.nm-phu .nm-dong')
    mon('D'); pg.click('.nm-them'); pg.wait_for_timeout(150); pg.click('.nm-phu .nm-dong')
    mon('F'); pg.click('.nm-them'); pg.wait_for_timeout(150); pg.click('.nm-hoi-them [data-c="1"]'); pg.wait_for_timeout(150); pg.click('.nm-phu .nm-dong')
    mon('G'); pg.click('.nm-hoi-khang'); pg.wait_for_timeout(250); chup(pg, 'ai2-hoi-khang'); pg.click('.nm-phu .nm-dong')
    pg.click('.nm-khang'); pg.wait_for_timeout(300)
    pg.click('.nm-tranh'); pg.wait_for_timeout(500); chup(pg, 'ai2-tranh'); pg.click('.nm-phu .nm-dong')
    pg.click('.nm-gio'); pg.wait_for_timeout(250); chup(pg, 'ai2-gio'); pg.click('.nm-phu .nm-dong')
    pg.click('.nm-tra'); pg.wait_for_timeout(500); chup(pg, 'ai2-tra-tien')
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def tam(el):
    b = el.bounding_box()
    return (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)


def keo(pg, tu, den, buoc=14):
    pg.mouse.move(*tu); pg.mouse.down()
    for i in range(1, buoc + 1):
        pg.mouse.move(tu[0] + (den[0] - tu[0]) * i / buoc, tu[1] + (den[1] - tu[1]) * i / buoc); pg.wait_for_timeout(12)
    pg.mouse.up()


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


def choi_mo_tui(pg):
    pg.wait_for_timeout(2400); chup(pg, 'ai3-mo-tui')
    pg.click('.nm-nhanh'); pg.wait_for_timeout(500); chup(pg, 'ai3-mo-tui-xong')
    pg.click('.tg-nut-xong'); pg.wait_for_timeout(400)


def choi_xep(pg):
    pg.wait_for_timeout(500); chup(pg, 'ai4-xep')
    DUNG = {'1': 'ca', '2': 'vung', '3': 'vung', '4': 'vung', '5': 'ca'}   # câu 5 cố ý xếp sai
    for id_, o in DUNG.items(): pg.click(f'.nm-xep-the[data-id="{id_}"] .nm-o[data-o="{o}"]'); pg.wait_for_timeout(80)
    pg.click('.nm-hoi-ba'); pg.wait_for_timeout(400)
    pg.click('.nm-chot'); pg.wait_for_timeout(500); chup(pg, 'ai4-xep-chot')
    pg.click('.nm-chot'); pg.wait_for_timeout(400)


def choi_chon_moi(pg, ten_ai):
    if not pg.locator('.chon-moi').count():
        if pg.locator('#c-tiep').count(): pg.click('#c-tiep')
        pg.wait_for_timeout(200); return
    goi = pg.locator('.goi-y-chon').text_content()
    if pg.locator('#c-hoi').count():
        if 'da' not in (pg.get_attribute('#c-hoi', 'class') or '').split():
            pg.click('#c-hoi'); pg.wait_for_timeout(200); return
        pg.click('.chon-moi .loi-ba')
    elif pg.locator('#c-dt').count():
        pg.click('#c-dt'); pg.wait_for_timeout(400)
        pg.evaluate("var c = document.querySelector('.dt-cuon'); c.scrollTop = c.scrollHeight")
        pg.wait_for_timeout(400); chup(pg, f'{ten_ai}-dien-thoai'); pg.click('.dt-dong'); pg.wait_for_timeout(300)
        pg.click('.chon-moi .loi-ba')
    elif 'cá đã chết' in goi:
        pg.locator('.chon-moi .nut-chon').filter(has_text='Chôn').click()
    elif 'Bày lễ' in goi:
        pg.locator('.chon-moi .nut-chon').filter(has_text='trong nhà').click()
    elif 'lý do' in goi:
        pg.locator('.chon-moi .nut-chon').filter(has_text='trang nghiêm').click()
    else:
        pg.locator('.chon-moi .nut-chon').first.click()
    pg.wait_for_timeout(250)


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
    mon = pg.locator('.tt-mon:not(.tt-rieng)'); n = mon.count()
    if pg.locator('.tt-rieng').count() and may == 'laptop':      # thử chạm đồ để riêng: bố chặn lại (mất Dấu Giữ G6 nếu là đồ Tránh)
        pg.locator('.tt-rieng').first.click(); pg.wait_for_timeout(300); chup(pg, 'hoa-vang-bo-chan')
    mon.nth(0).click(); pg.wait_for_timeout(800); chup(pg, 'hoa-vang-lua-to')
    for k in range(1, n):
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


def choi_xem_cho(pg):
    pg.wait_for_timeout(500); chup(pg, 'ai5-xem-cho')
    for k in range(3):
        pg.locator('.nm-cho').nth(k).click(); pg.wait_for_timeout(300)
        if k == 0: chup(pg, 'ai5-ben-nam')
        pg.click('.nm-phu .nm-dong'); pg.wait_for_timeout(150)
    pg.click('.nm-xong-xem'); pg.wait_for_timeout(300)


def choi_so_tay(pg):
    pg.wait_for_timeout(400); chup(pg, 'ai6-so-tay')
    pg.click('#c-mo-so-tay'); pg.wait_for_timeout(700); chup(pg, 'ai6-so-tay-vo-le')
    pg.locator('.st-lat').first.click(); pg.wait_for_timeout(300)
    for k, ten in ((1, 'bay'), (2, 'nep'), (3, 'them')):
        pg.locator('.st-tab-nut').nth(k).click(); pg.wait_for_timeout(300)
        if ten == 'bay': pg.click('.st-loc-nut[data-loc="nham"]'); pg.wait_for_timeout(200)
        if ten == 'them': pg.locator('.st-them summary').nth(5).click(); pg.wait_for_timeout(200)
        chup(pg, f'ai6-so-tay-{ten}')
    pg.click('.st-dong'); pg.wait_for_timeout(300)
    pg.click('#c-nut'); pg.wait_for_timeout(300)


def choi_ai(pg, ten_ai, gioi_han=140):
    for _ in range(gioi_han):
        l = loai(pg)
        i = buoc_so(pg)
        if os.environ.get("GO"): print("   >", ten_ai, i, l)
        if l in ('ket-ai', 'ket-chuong'):
            pg.wait_for_timeout(1300); chup(pg, f'{ten_ai}-qua-ai'); return
        if l in ('mo-dau', 'avatar', 'the-ten', 'nhiem-vu', 'dau-go', 'tin-nhan', 'nhan', 'album'):
            pg.wait_for_timeout(300)
            if l == 'album' or (l == 'nhiem-vu' and ten_ai == 'ai0'): chup(pg, f'{ten_ai}-{l}')
            pg.click('#c-nut')
            if l == 'nhan': pg.wait_for_timeout(1100)
        elif l == 'ho-so':
            pg.fill('#c-ten', 'Mít'); pg.click('#c-form button[type=submit]')
        elif l == 'hoa-khi':
            pg.wait_for_timeout(500); chup(pg, 'ai0-hoa-khi'); pg.click('#c-nut')
        elif l == 'kiem-ban-tho':
            choi_kiem(pg)
        elif l == 'sap-hang':
            choi_sap(pg)
        elif l == 'hoa-vang':
            choi_hoa_vang(pg)
        elif l == 'tha-ca':
            choi_tha_ca(pg)
        elif l == 'xem-cho':
            choi_xem_cho(pg)
        elif l == 'ngoai-doi':
            pg.wait_for_timeout(1500); chup(pg, 'ai5-ngoai-doi'); pg.click('#c-nut')
        elif l == 'dem-dau-moi':
            pg.wait_for_timeout(3600); chup(pg, 'ai6-dem-dau')
            with pg.expect_download() as tai: pg.click('#c-luu-anh')
            print('   lưu thẻ:', tai.value.suggested_filename); pg.click('#c-nut')
        elif l == 'mo-hop':
            choi_mo_hop(pg)
        elif l == 'so-tay':
            choi_so_tay(pg)
        elif l == 'mo-tui':
            choi_mo_tui(pg)
        elif l == 'xep-o':
            choi_xep(pg)
        elif l == 'chon-moi':
            if pg.locator('.chon-moi').count(): chup(pg, f'{ten_ai}-chon-{i}')
            choi_chon_moi(pg, ten_ai)
        elif l == 'chon-nhieu':
            for id_ in ('k3', 'k4', 'k5'): pg.click(f'.chon-nhieu [data-id="{id_}"]')
            chup(pg, 'ai4-chon-khan'); pg.click('#c-nut'); pg.wait_for_timeout(1500); chup(pg, 'ai4-khan-ket')
            while pg.locator('.loai-chon-nhieu #c-tiep').count(): pg.click('#c-tiep'); pg.wait_for_timeout(300)
        elif l == 'thap-huong':
            choi_thap_huong(pg)
        elif l == 'cam-huong':
            choi_cam_huong(pg)
        elif l == 'huong-tan':
            for k in range(40):
                if buoc_so(pg) != i: break
                if k == 2: chup(pg, 'ai4-huong-tan-phu-de')
                if pg.locator('#c-tiep').count() and pg.locator('#c-tiep').is_visible(): pg.click('#c-tiep')
                pg.wait_for_timeout(700)
            continue
        elif l == 'na-hoi':
            dung = pg.locator('.na-hoi .nut-chon').filter(has_text={'ai1': 'quy ước', 'ai2': 'quẻ Ly', 'ai3': 'ngọt giọng', 'ai4': 'thần trong nhà', 'ai5': 'phóng sinh'}[ten_ai])
            dung.click(); pg.wait_for_timeout(1500); chup(pg, f'{ten_ai}-na-hoi')
            pg.click('#c-tiep'); pg.wait_for_timeout(100); pg.click('#c-tiep'); pg.wait_for_timeout(200)
        elif l == 'lat-the':
            pg.click('.the-lat'); pg.wait_for_timeout(500); chup(pg, f'{ten_ai}-lat-the-{i}')
            pg.click('#c-nut'); pg.wait_for_timeout(300)
        elif l == 'cham-dau':
            pg.wait_for_timeout(1300); chup(pg, f'{ten_ai}-cham-dau'); pg.click('#c-nut')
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
            elif pg.locator('#c-dau-sang').count():
                pg.locator('#c-dau-sang').click(force=True); pg.wait_for_timeout(300); pg.click('#c-tiep'); pg.click('#c-tiep')
            elif pg.locator('#c-tiep').count():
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
    # bản lưu cũ (v2) phải được đổi sang v3: giữ hồ sơ và xu, xóa tiến độ chương
    pg.evaluate("localStorage.setItem('nepviet.choi.v1', JSON.stringify({v: 2, player: null, xu: 77, doDo: ['khan-vang'], moc: {dang: 5, buoc: 3, xong: [0,1,2,3,4]}, dau: {hieu: ['H1'], hoi: [], giu: []}, so: [{chu: 'cũ', nhan: 'nha', moc: 1}], tui: [], sao: {1: 3}, loi: {}}))")
    pg.evaluate("sessionStorage.setItem('nepviet.moCong','1')")
    pg.goto(URL + '?x=1#kham-pha/c1'); pg.wait_for_timeout(1200)
    t = json.loads(pg.evaluate("JSON.stringify(TrangThai.lay())"))
    if not os.environ.get('START'): assert t['v'] == 3 and t['xu'] == 77 and t['moc']['xong'] == [] and t['doDo'] == ['khan-vang'] and not t['so'], t
    BAT = int(os.environ.get('START', '0'))
    if BAT:
        pg.evaluate('''(so) => { var t = TrangThai.lay(); t.player = { ten: 'Mít', region: 'bac', avatar: Avatar.ngauNhien() };
          t.moc = { dang: so, buoc: 0, xong: [0, 1, 2].filter(x => x < so) }; t.c1.biet = true; t.c1.na = { 1: true, 2: true };
          t.c1.m2 = { gio: ['A', 'B', 'D', 'F', 'G'], vangMa: 5, mau: 'vang', tranh: true, khang: 'G', tien: 0, xong: true, thua: 360000 };
          if (so >= 5) { t.moc.xong = [0, 1, 2, 3, 4]; t.c1.voLe = { 1: 'a', 2: 'b', 3: 'c' }; t.dau = { hieu: ['H1', 'H2'], hoi: ['Q1'], giu: ['G1'] }; t.c1.hk = 2; }
          t.tui = [{ id: 'tui-le', ten: 'Túi đồ lễ' }]; TrangThai.luu(); }''', BAT)
        pg.goto(URL + '?z=1#choi'); pg.wait_for_timeout(1500)
    else:
        pg.locator('.nhan-ai').click(); pg.wait_for_timeout(1200)
    for so in range(BAT, 7):
        choi_ai(pg, f'ai{so}')
        t = json.loads(pg.evaluate("JSON.stringify(TrangThai.lay())"))
        print(f'Ải {so}: xu', t['xu'], 'sao', t['sao'], 'dau', t['dau'], 'c1', json.dumps(t['c1'], ensure_ascii=False)[:400])
        if so < 6:
            pg.click('#c-sau'); pg.wait_for_timeout(1500)
    pg.click('#c-sau'); pg.wait_for_timeout(1500); chup(pg, 'ban-do')
    pg.goto(URL + '?v=1#kham-pha/c1'); pg.wait_for_timeout(1500)
    pg.click('#kp-so'); pg.wait_for_timeout(400); chup(pg, 'so-nep')
    pg.locator('.goc-vo-le').scroll_into_view_if_needed(); pg.locator('.goc-vo-le .vl').first.click(); pg.wait_for_timeout(400); chup(pg, 'so-nep-vo-le')
    print('Góc vỡ lẽ mở:', pg.locator('.goc-vo-le .vl').count(), '/ 10')
    pg.goto(URL + '?w=1#thu-vien/so-tay-1'); pg.wait_for_timeout(1500); chup(pg, 'thu-vien-so-tay')
    pg.locator('.st-tab-nut').nth(1).click(); pg.wait_for_timeout(300); chup(pg, 'thu-vien-so-tay-bay')
    so = json.loads(pg.evaluate("JSON.stringify(TrangThai.lay().so.map(d => d.nhan + ' | ' + d.chu))"))
    print('Sổ Nếp:', *so, sep='\n  ')
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
