# Kiểm tra Nhà · tab Phòng: bày 9 món đã mua, tương tác khi chạm, ban ngày / buổi tối, lưu ảnh phòng,
# giữ chỗ bày sau khi tải lại, thử đặt món chưa mua từ Tiệm rồi mua ngay trong phòng.
# Chạy: python3 tests/kiem_tra_nha_phong.py [laptop|dt]
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

GOC_WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
may = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
thu_muc = f'{GOC_WEB}/tests/anh-chup/nha-phong/{may}'
os.makedirs(thu_muc, exist_ok=True)
cong = '8795' if may == 'laptop' else '8796'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', cong, '--directory', GOC_WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{cong}/'
loi = []
MUA = ['binh-voi-men-ran', 'goi-tua-may', 'khuon-ca-chep', 'hop-trau-kham-oc', 'manh-hat-go', 'con-roi-chu-teu', 'khay-mut-son-son', 'den-keo-quan', 'dieu-sao-gac-mai']

with sync_playwright() as p:
    tr = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    kw = dict(viewport={'width': 1440, 'height': 900}) if may == 'laptop' else dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = tr.new_page(accept_downloads=True, **kw)
    pg.add_init_script("sessionStorage.setItem('nepviet.moCong','1')")
    pg.on('pageerror', lambda e: loi.append('JS ' + str(e)))
    pg.on('console', lambda m: loi.append('console ' + m.text) if m.type == 'error' and 'ERR_TUNNEL' not in m.text else None)
    pg.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
    pg.goto(URL + '#nha'); pg.wait_for_timeout(1000)
    pg.evaluate("ids => { var t = TrangThai.lay(); t.xu = 6000; TrangThai.luu(); ids.forEach(id => { var d = NV.KH.shop.do.find(o => o.id === id); TrangThai.muaDo(id, d.gia, d.tien); }); }", MUA)
    pg.goto(URL + '?x=1#nha'); pg.wait_for_timeout(1200)
    pg.screenshot(path=f'{thu_muc}/1-phong-trong.png')
    for id in MUA:
        pg.locator(f'[data-bay="{id}"]').click(); pg.wait_for_timeout(150)
    pg.wait_for_timeout(600)
    pg.locator('#np-phong').scroll_into_view_if_needed(); pg.screenshot(path=f'{thu_muc}/2-phong-bay.png')
    print('Đang bày:', pg.locator('.np-mon').count(), 'món | lưu:', pg.evaluate("TrangThai.lay().nhaBay.length"))
    pg.locator('.np-mon[data-mon="con-roi-chu-teu"]').click(); pg.wait_for_timeout(500)
    pg.locator('.np-mon[data-mon="khuon-ca-chep"]').click(); pg.wait_for_timeout(600)
    print('Chú Tễu cúi chào:', 'dong' in (pg.locator('.np-mon[data-mon="con-roi-chu-teu"]').get_attribute('class') or ''), '| bánh hiện:', pg.locator('.np-banh').count())
    pg.screenshot(path=f'{thu_muc}/3-tuong-tac.png')
    pg.locator('.np-mon[data-mon="dieu-sao-gac-mai"]').click(); pg.locator('.np-mon[data-mon="binh-voi-men-ran"]').click(); pg.wait_for_timeout(300)
    print('Tên món:', pg.locator('.np-ten').inner_text() if pg.locator('.np-ten').count() else 'KHÔNG CÓ')
    pg.click('#np-dem'); pg.wait_for_timeout(900); pg.screenshot(path=f'{thu_muc}/4-buoi-toi.png')
    print('Buổi tối:', 'dem' in pg.locator('#np-phong').get_attribute('class'), '| đèn sáng:', pg.locator('.np-den').count())
    with pg.expect_download() as tai:
        pg.click('#np-luu')
    f = tai.value; print('Lưu ảnh:', f.suggested_filename, os.path.getsize(f.path()) // 1024, 'KB')
    f.save_as(f'{thu_muc}/5-anh-luu.png')
    pg.reload(); pg.wait_for_timeout(1200)
    print('Sau khi tải lại:', pg.locator('.np-mon').count(), 'món')
    # Cất một món
    pg.locator('[data-bay="goi-tua-may"]').click(); pg.wait_for_timeout(200)
    print('Cất gối:', pg.locator('.np-mon').count(), 'món, nút ghi', pg.locator('[data-bay="goi-tua-may"] small').inner_text())
    # Thử đặt món chưa mua từ Tiệm
    pg.goto(URL + '#shop'); pg.wait_for_timeout(1200)
    pg.locator('[data-sp="van-khac-dong-ho"]').first.click(); pg.wait_for_timeout(400)
    pg.click('.sp-thu'); pg.wait_for_timeout(1200)
    print('Thử đặt:', pg.locator('.np-thu').count(), '|', pg.locator('.np-thu-bang span').inner_text())
    pg.locator('#np-phong').scroll_into_view_if_needed(); pg.screenshot(path=f'{thu_muc}/6-thu-dat.png')
    pg.click('#np-mua'); pg.wait_for_timeout(600)
    print('Mua trong phòng:', pg.evaluate("TrangThai.coDo('van-khac-dong-ho')"), '| bày:', 'van-khac-dong-ho' in pg.evaluate("TrangThai.lay().nhaBay"), '| còn mờ:', pg.locator('.np-thu').count())
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
