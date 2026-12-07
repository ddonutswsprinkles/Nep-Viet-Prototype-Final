# Kiểm tra mục Tiện ích trên trang chủ: 8 ô, thẻ xem trước, Gieo quẻ, tab Tiện ích trên điện thoại cuộn tới mục.
import subprocess, sys, time
GOC_WEB = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
__import__('os').makedirs(GOC_WEB + '/tests/anh-chup/ti', exist_ok=True)
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8781', '--directory', GOC_WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
loi = []
with sync_playwright() as p:
    tr = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for may, vp in [('laptop', dict(viewport={'width': 1440, 'height': 900})), ('dt', dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True))]:
        pg = tr.new_page(**vp)
        pg.on('pageerror', lambda e: loi.append('JS ' + str(e)))
        pg.on('response', lambda r: loi.append(f'{r.status} {r.url}') if r.status >= 400 and 'favicon' not in r.url else None)
        pg.goto('http://localhost:8781/#lich'); pg.evaluate("sessionStorage.setItem('nepviet.moCong','1'); localStorage.removeItem('nepviet.que')")
        if may == 'laptop':
            pg.goto('http://localhost:8781/?x=1#trang-chu'); pg.wait_for_timeout(1500)
            print(may, 'nav:', pg.locator('.nav-lien a').all_text_contents())
            pg.locator('#muc-tien-ich').scroll_into_view_if_needed(); pg.wait_for_timeout(300)
            pg.locator('#muc-tien-ich').screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-o.png')
        else:
            pg.goto('http://localhost:8781/?x=1#trang-chu'); pg.wait_for_timeout(1500)
            print(may, 'tab:', pg.locator('.tab a').all_text_contents())
            pg.locator('.tab a[href="#tien-ich"]').click(); pg.wait_for_timeout(1200)
            print(may, 'hash', pg.evaluate('location.hash'), 'tab hien tai', pg.locator('.tab a[aria-current]').text_content(), 'muc top', pg.evaluate("Math.round(document.getElementById('muc-tien-ich').getBoundingClientRect().top)"))
            pg.screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-tab.png')
        print(may, 'o:', [t.strip().split('\n')[0] for t in pg.locator('#muc-tien-ich .ti').all_inner_texts()])
        print(may, 'lich am:', pg.locator('#muc-tien-ich .ti').first.inner_text().replace('\n', ' | '))
        pg.locator('[data-xem="van-khan"]').click(); pg.wait_for_timeout(400); pg.screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-xem-truoc.png')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        print(may, 'hop dong:', pg.locator('.hop-noi').count() == 0)
        pg.locator('[data-mo="gieo-que"]').click(); pg.wait_for_timeout(500); pg.screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-que-dau.png')
        pg.click('#gq-lac'); pg.wait_for_timeout(600); pg.screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-que-lac.png'); pg.wait_for_timeout(1600)
        pg.screenshot(path=GOC_WEB + f'/tests/anh-chup/ti/{may}-que-kq.png')
        print(may, 'que:', pg.locator('.gq-kq h3').text_content(), '| o:', pg.locator('#ti-que-phu').text_content())
        pg.locator('.hop-dong').click(); pg.wait_for_timeout(200)
        pg.locator('[data-xem="truyen-thuyet"]').click(); pg.wait_for_timeout(300)
        pg.locator('.hop-noi a.nut-dam').click(); pg.wait_for_timeout(900)
        print(may, 'nut game ->', pg.evaluate('location.hash'), 'hop:', pg.locator('.hop-noi').count())
        pg.close()
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
