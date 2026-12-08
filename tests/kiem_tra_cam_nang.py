# Kiểm tra cuốn Cẩm nang Chặng 1 trong Thư viện: cuộn thư, mục lục, lật trang, thêm việc vào Lập kế hoạch,
# ô đánh dấu đi chợ (lưu lại sau khi tải lại), sao chép văn khấn, hỏi đáp, Góc vỡ lẽ ô 4 và 6 đã sửa.
# Chạy: python3 tests/kiem_tra_cam_nang.py [laptop|dt]
import subprocess, sys, time, os, json
from playwright.sync_api import sync_playwright

GOC_WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
may = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
thu_muc = f'{GOC_WEB}/tests/anh-chup/cam-nang/{may}'
os.makedirs(thu_muc, exist_ok=True)
cong = '8793' if may == 'laptop' else '8794'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', cong, '--directory', GOC_WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{cong}/'
loi = []

with sync_playwright() as p:
    tr = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    kw = dict(viewport={'width': 1440, 'height': 900}) if may == 'laptop' else dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = tr.new_page(**kw)
    pg.add_init_script("sessionStorage.setItem('nepviet.moCong','1')")
    pg.on('pageerror', lambda e: loi.append('JS ' + str(e)))
    pg.on('console', lambda m: loi.append('console ' + m.text) if m.type == 'error' and 'ERR_TUNNEL' not in m.text else None)
    pg.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
    pg.goto(URL + '#thu-vien'); pg.wait_for_timeout(1200)
    cuon = pg.locator('a.cuon[href="#thu-vien/cam-nang-1"]')
    cuon.scroll_into_view_if_needed(); pg.wait_for_timeout(300); pg.screenshot(path=f'{thu_muc}/1-thu-phong.png')
    print('Cuộn thư:', cuon.inner_text().replace('\n', ' | '))
    cuon.click(); pg.wait_for_timeout(1000); pg.screenshot(path=f'{thu_muc}/2-trang-1.png')
    print('Trang 1:', pg.locator('.cn-so').inner_text(), '|', pg.locator('.cn-trang > h2').inner_text(), '|', pg.locator('.cn-ngay23').inner_text())
    # Trang 3: thêm việc vào Lập kế hoạch
    pg.locator('.cn-muc a').nth(2).click(); pg.wait_for_timeout(700)
    pg.click('.cn-them-kh'); pg.wait_for_timeout(400)
    print('Thêm kế hoạch:', pg.locator('#toast').inner_text(), '| trong máy:', len(json.loads(pg.evaluate("localStorage.getItem('nepviet.kehoach')") or '[]')), 'việc')
    pg.click('.cn-them-kh'); pg.wait_for_timeout(300); print('Bấm lại:', pg.locator('#toast').inner_text())
    # Trang 5: đánh dấu 2 món, tải lại vẫn còn
    pg.goto(URL + '#thu-vien/cam-nang-1/5'); pg.wait_for_timeout(1000)
    pg.locator('.cn-ds [data-muc]').nth(0).click(); pg.locator('.cn-ds [data-muc]').nth(1).click(); pg.wait_for_timeout(200)
    pg.reload(); pg.wait_for_timeout(1200)
    pg.locator('.cn-ds').scroll_into_view_if_needed(); pg.wait_for_timeout(200); pg.screenshot(path=f'{thu_muc}/3-trang-5.png')
    print('Đi chợ sau khi tải lại:', pg.locator('.cn-ds-dem').inner_text(), [pg.locator('.cn-ds [data-muc]').nth(k).get_attribute('aria-checked') for k in range(3)])
    # Trang 6 → bước 4 dẫn sang trang 7; sao chép văn khấn
    pg.goto(URL + '#thu-vien/cam-nang-1/6'); pg.wait_for_timeout(900)
    pg.click('.cn-buoc a'); pg.wait_for_timeout(800)
    print('Bước 4 dẫn tới:', pg.locator('.cn-trang > h2').inner_text())
    pg.locator('.cn-chep').first.click(); pg.wait_for_timeout(400); print('Sao chép:', pg.locator('#toast').inner_text())
    pg.screenshot(path=f'{thu_muc}/4-trang-7.png')
    # Lật trang tới trang 10, mở một câu hỏi
    for _ in range(3):
        pg.locator('.cn-lat a').last.click(); pg.wait_for_timeout(600)
    pg.locator('.cn-hd summary').nth(4).click(); pg.wait_for_timeout(200)
    print('Trang cuối:', pg.locator('.cn-so').inner_text(), '|', pg.locator('.cn-hd details[open] p').inner_text(), '| nút cuối:', pg.locator('.cn-lat a').last.inner_text())
    # Góc vỡ lẽ ô 4 và 6 trong dữ liệu
    the = pg.evaluate("NV.KH.thuVien.the.map(o => o.thatRa)")
    print('Vỡ lẽ 4:', the[3][:60], '\nVỡ lẽ 6:', the[5][:60])
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
