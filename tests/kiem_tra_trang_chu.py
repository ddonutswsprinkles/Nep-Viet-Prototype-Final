# Kiểm tra trang chủ: banner sự kiện Khai ấn đền Trần (thẻ Sắp mở), ô Lịch âm kiểu "D-N", chat Hỏi Nếp Việt
# (câu soạn sẵn như trên GitHub Pages, và đường AI với window.claude giả lập).
# Chạy: python3 tests/kiem_tra_trang_chu.py [laptop|dt]
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

GOC_WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
may = sys.argv[1] if len(sys.argv) > 1 else 'laptop'
thu_muc = f'{GOC_WEB}/tests/anh-chup/trang-chu/{may}'
os.makedirs(thu_muc, exist_ok=True)
cong = '8791' if may == 'laptop' else '8792'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', cong, '--directory', GOC_WEB], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
URL = f'http://localhost:{cong}/'
loi = []

# window.claude giả: sample trả lời từng phần qua onText, ghi lại tin gửi đi
AI_GIA = """window.__gui = [];
window.claude = { use: function (ten) { return Promise.resolve(ten !== 'sample' ? null : function (tin, o) {
  window.__gui.push(tin);
  return new Promise(function (r) { setTimeout(function () { o.onText({ text: 'Nếp Việt (thử): đang trả' }); }, 100);
    setTimeout(function () { r({ text: 'Nếp Việt (thử): câu trả lời số ' + window.__gui.length, truncated: false }); }, 300); });
}); } };"""

def mo_trang(tr, gia):
    kw = dict(viewport={'width': 1440, 'height': 900}) if may == 'laptop' else dict(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = tr.new_page(**kw)
    if gia: pg.add_init_script(AI_GIA)
    pg.add_init_script("sessionStorage.setItem('nepviet.moCong','1')")
    pg.on('pageerror', lambda e: loi.append('JS ' + str(e)))
    pg.on('console', lambda m: loi.append('console ' + m.text) if m.type == 'error' and 'ERR_TUNNEL' not in m.text else None)
    pg.goto(URL + '#trang-chu'); pg.wait_for_timeout(1500)
    return pg

with sync_playwright() as p:
    tr = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = mo_trang(tr, False)
    sk = pg.locator('[data-su-kien]:visible').first
    sk.scroll_into_view_if_needed(); pg.wait_for_timeout(300); pg.screenshot(path=f'{thu_muc}/1-banner.png')
    print('Ô tiện ích:', [(a.inner_text().replace(chr(10), ' / '), a.get_attribute('href')) for a in pg.locator('a.ti').all() if 'cam-nang' in (a.get_attribute('href') or '')])
    print('Lịch âm:', [t.strip() for t in pg.locator('.ti-them').all_text_contents()][:2])
    sk.click(); pg.wait_for_timeout(400); pg.screenshot(path=f'{thu_muc}/2-sap-mo.png')
    assert pg.locator('.hop-su-kien').is_visible(), 'chưa hiện thẻ Sắp mở'
    with pg.expect_download() as tai:
        pg.click('.hop-su-kien .sk-nhac')
    f = tai.value; noi = open(f.path(), encoding='utf-8').read()
    print('Nhắc tôi:', f.suggested_filename, [l for l in noi.splitlines() if l.startswith(('DTSTART', 'TRIGGER', 'SUMMARY'))])
    pg.wait_for_timeout(300)
    assert not pg.locator('.hop-su-kien').count(), 'lưu xong phải đóng thẻ'
    # Cuộn trang: nút chat ẩn, dừng thì hiện lại
    pg.evaluate("document.querySelector('#v-trang-chu').closest('.man, .khu') && (document.querySelector('.man') || document.scrollingElement).scrollBy(0, 300)")
    pg.mouse.move(200, 400); pg.mouse.wheel(0, 400); pg.wait_for_timeout(150)
    an = pg.evaluate("document.getElementById('hnv').classList.contains('dang-cuon')"); pg.wait_for_timeout(900)
    print('Cuộn: nút chat ẩn khi cuộn', an, '| hiện lại sau khi dừng', not pg.evaluate("document.getElementById('hnv').classList.contains('dang-cuon')"))
    # Chat, câu soạn sẵn (như GitHub Pages)
    pg.click('#hnv-nut'); pg.wait_for_timeout(500)
    pg.locator('.hnv-goi-y button').nth(1).click(); pg.wait_for_timeout(600)
    pg.fill('#hnv-o', 'thap huong may nen'); pg.press('#hnv-o', 'Enter'); pg.wait_for_timeout(600)
    pg.fill('#hnv-o', 'Mũ Táo xếp thế nào?'); pg.press('#hnv-o', 'Enter'); pg.wait_for_timeout(600)
    pg.fill('#hnv-o', 'Hôm nay ăn gì?'); pg.press('#hnv-o', 'Enter'); pg.wait_for_timeout(600)
    pg.screenshot(path=f'{thu_muc}/3-chat-soan-san.png')
    print('Chat soạn sẵn:', *[t[:70] for t in pg.locator('.hnv-mot').all_text_contents()], sep='\n  ')
    # Vào game thì nút chat ẩn
    pg.evaluate("document.body.classList.add('dang-choi')"); pg.wait_for_timeout(200)   # lớp app.js gắn khi vào khu chơi
    print('Nút chat khi chơi game:', 'hiện' if pg.locator('#hnv-nut').is_visible() else 'ẩn')
    # Đường AI (window.claude giả)
    pg2 = mo_trang(tr, True)
    pg2.click('#hnv-nut'); pg2.wait_for_timeout(500)
    pg2.fill('#hnv-o', 'Vì sao cúng ông Táo?'); pg2.press('#hnv-o', 'Enter'); pg2.wait_for_timeout(900)
    pg2.fill('#hnv-o', 'Còn gì nữa?'); pg2.press('#hnv-o', 'Enter'); pg2.wait_for_timeout(900)
    pg2.screenshot(path=f'{thu_muc}/4-chat-ai.png')
    gui = pg2.evaluate('window.__gui')
    print('Chat AI:', [t[:60] for t in pg2.locator('.hnv-mot').all_text_contents()])
    print('Lượt gửi AI:', len(gui), '| tin cuối gửi', len(gui[-1]), 'tin, vai', [m['role'] for m in gui[-1]], '| có lời dặn:', 'Bạn là Nếp Việt' in gui[-1][0]['content'])
    tr.close()
srv.terminate()
print('LỖI:' if loi else 'không có lỗi', *loi, sep='\n')
