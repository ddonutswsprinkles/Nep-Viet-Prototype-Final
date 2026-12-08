/*
  hoi-nep-viet.js — Chat "Hỏi Nếp Việt": nút tròn góc dưới bên phải ở mọi trang (ẩn khi đang chơi game), chạm mở hộp chat nhỏ.
  Bộ não (chốt 08/12):
    - Trên trang artifacts của Claude: hỏi Claude qua capability "sample" (lời dặn ở noi-dung/chat.json → loiDan).
      Lần hỏi đầu, người xem được hỏi có cho phép không.
    - Trên GitHub Pages (web tĩnh, không có AI) hoặc khi AI không chạy: trả lời bằng câu soạn sẵn (cauSoanSan), khớp theo từ khóa.
  Chữ của Claude và câu người hỏi luôn đặt bằng textContent, không ghép thành HTML.
*/
(function () {
  'use strict';

  var D = null, dangTai = null, ai = null, aiThu = null, mo = false, dangHoi = false, huy = null;
  var hoiThoai = [];      // [{role, content}] gửi cho AI (giữ 8 lượt gần nhất)
  var goc = document.getElementById('hnv');
  if (!goc) return;

  var BT_CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/>' +
    '<circle cx="8.5" cy="9.5" r="1.2" fill="#fbeedd"/><circle cx="12" cy="9.5" r="1.2" fill="#fbeedd"/><circle cx="15.5" cy="9.5" r="1.2" fill="#fbeedd"/></svg>';
  var BT_DONG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var BT_GUI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l15-7-5 15-3-6z" fill="currentColor"/></svg>';

  goc.innerHTML = '<button type="button" class="hnv-nut" id="hnv-nut" aria-expanded="false" aria-controls="hnv-hop" aria-label="Hỏi Nếp Việt">' + BT_CHAT + '</button>' +
    '<section class="hnv-hop" id="hnv-hop" role="dialog" aria-label="Hỏi Nếp Việt" hidden>' +
      '<header class="hnv-dau"><img src="favicon.png" alt="" width="28" height="28"><div><b id="hnv-ten">Hỏi Nếp Việt</b><small id="hnv-mo-ta"></small></div>' +
        '<button type="button" class="hnv-dong" id="hnv-dong" aria-label="Đóng chat">' + BT_DONG + '</button></header>' +
      '<p class="hnv-ghi" id="hnv-ghi" hidden></p>' +
      '<div class="hnv-tin" id="hnv-tin" aria-live="polite"></div>' +
      '<div class="hnv-goi-y" id="hnv-goi-y"></div>' +
      '<form class="hnv-nhap" id="hnv-form"><input id="hnv-o" type="text" autocomplete="off" maxlength="300" aria-label="Câu hỏi">' +
        '<button type="submit" id="hnv-gui" aria-label="Gửi">' + BT_GUI + '</button></form>' +
    '</section>';
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Nội dung ----------
  function taiNoiDung() {
    if (D) return Promise.resolve(D);
    if (!dangTai) dangTai = fetch('noi-dung/chat.json').then(function (r) { if (!r.ok) throw new Error('chat.json'); return r.json(); })
      .then(function (d) { D = d; return d; });
    return dangTai;
  }
  // AI chỉ có khi trang chạy trong Claude (window.claude.use). Hỏi một lần, chờ tối đa 12 giây.
  function layAi() {
    if (aiThu) return aiThu;
    if (!window.claude || typeof window.claude.use !== 'function') { aiThu = Promise.resolve(null); return aiThu; }
    aiThu = Promise.race([
      window.claude.use('sample').catch(function () { return null; }),
      new Promise(function (r) { setTimeout(function () { r(null); }, 12000); })
    ]).then(function (s) { ai = s || null; return ai; });
    return aiThu;
  }

  // ---------- Câu soạn sẵn: khớp từ khóa, bỏ dấu ----------
  function boDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' '); }
  function timSoanSan(q) {
    var h = ' ' + boDau(q) + ' ', tot = null, diem = 0;
    D.cauSoanSan.forEach(function (c) {
      var n = 0;
      if (boDau(c.hoi).trim() === h.trim()) n = 100;
      c.tuKhoa.forEach(function (k) { if (h.indexOf(' ' + k + ' ') >= 0) n += k.split(' ').length; });   // khớp trọn từ
      if (n > diem) { diem = n; tot = c; }
    });
    return tot;
  }

  // ---------- Vẽ tin nhắn ----------
  function themTin(ai, chu, lop) {
    var p = document.createElement('p');
    p.className = 'hnv-mot ' + (ai === 'toi' ? 'hnv-toi' : 'hnv-nv') + (lop ? ' ' + lop : '');
    p.textContent = chu;
    $('hnv-tin').appendChild(p);
    cuon();
    return p;
  }
  function cuon() { var t = $('hnv-tin'); t.scrollTop = t.scrollHeight; }
  function veGoiY() {
    var o = $('hnv-goi-y');
    o.innerHTML = '';
    (D.goiY || []).forEach(function (k) {
      var c = D.cauSoanSan[k];
      if (!c) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.hoi;
      b.addEventListener('click', function () { hoi(c.hoi); });
      o.appendChild(b);
    });
  }
  function ghiBanSoanSan() {
    var g = $('hnv-ghi');
    g.textContent = D.banSoanSan + ' ';
    var a = document.createElement('a');
    a.href = D.linkAi; a.textContent = D.tenLinkAi; a.target = '_blank'; a.rel = 'noopener';
    g.appendChild(a);
    g.hidden = false;
  }
  function traSoanSan(q, truoc) {
    var c = timSoanSan(q);
    if (truoc) themTin('nv', truoc, 'nho');
    themTin('nv', c ? c.tra : D.khongCo);
  }

  // ---------- Hỏi ----------
  function homNay() {
    var d = new Date(), chu = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    try {
      var a = window.AmLich && AmLich.duongSangAm(d.getDate(), d.getMonth() + 1, d.getFullYear());
      if (a) chu += ' dương lịch, tức ' + a.ngay + ' tháng ' + a.thang + (a.nhuan ? ' nhuận' : '') + ' âm lịch';
    } catch (e) { /* bỏ qua */ }
    return chu;
  }
  function hoi(q) {
    q = String(q || '').trim();
    if (!q || dangHoi) return;
    $('hnv-o').value = '';
    themTin('toi', q);
    dangHoi = true;
    $('hnv-gui').disabled = true;
    layAi().then(function (s) {
      if (!s) { if (!$('hnv-ghi').textContent) ghiBanSoanSan(); traSoanSan(q); xong(); return; }
      hoiThoai.push({ role: 'user', content: q });
      hoiThoai = hoiThoai.slice(-16);
      var gui = hoiThoai.map(function (m, i) {
        return i === 0 ? { role: 'user', content: D.loiDan.replace('{homNay}', homNay()) + '\n\nCâu hỏi: ' + m.content } : m;
      });
      if (gui[0].role !== 'user') gui.shift();
      var p = themTin('nv', D.dangNghi, 'cho');
      huy = new AbortController();
      s(gui, { modelTier: 'quick', cache: false, signal: huy.signal, onText: function (o) { if (o && o.text) { p.textContent = o.text; p.classList.remove('cho'); cuon(); } } })
        .then(function (kq) {
          var chu = (kq && kq.text || '').trim();
          if (!chu) throw { code: 'trong' };
          p.textContent = chu; p.classList.remove('cho');
          hoiThoai.push({ role: 'assistant', content: chu });
          xong();
        })
        .catch(function (e) {
          hoiThoai.pop();
          p.remove();
          var code = e && e.code;
          if (code === 'aborted' || (e && e.name === 'AbortError')) { xong(); return; }
          if (code === 'not_granted') { ai = null; aiThu = Promise.resolve(null); ghiBanSoanSan(); traSoanSan(q, D.chuaChoPhep); }
          else if (code === 'rate_limited') themTin('nv', D.ban);
          else traSoanSan(q, D.loi);
          xong();
        });
    });
  }
  function xong() { dangHoi = false; huy = null; $('hnv-gui').disabled = false; cuon(); }

  // ---------- Mở, đóng ----------
  function moChat() {
    taiNoiDung().then(function () {
      if (!$('hnv-tin').childNodes.length) {
        $('hnv-ten').textContent = D.ten;
        $('hnv-mo-ta').textContent = D.moTa;
        $('hnv-o').placeholder = D.oNhap;
        $('hnv-dong').setAttribute('aria-label', D.dong);
        themTin('nv', D.chao);
        veGoiY();
      }
      mo = true;
      $('hnv-hop').hidden = false;
      $('hnv-nut').setAttribute('aria-expanded', 'true');
      goc.classList.add('mo');
      $('hnv-o').focus({ preventScroll: true });
      layAi();
    }).catch(function () { if (window.NV && NV.toast) NV.toast('Chưa tải được chat, thử lại sau nhé.'); });
  }
  function dongChat() {
    mo = false;
    $('hnv-hop').hidden = true;
    $('hnv-nut').setAttribute('aria-expanded', 'false');
    goc.classList.remove('mo');
    if (huy) huy.abort();
    $('hnv-nut').focus({ preventScroll: true });
  }
  $('hnv-nut').addEventListener('click', function () { if (mo) dongChat(); else moChat(); });
  $('hnv-dong').addEventListener('click', dongChat);
  $('hnv-hop').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); dongChat(); } });
  $('hnv-form').addEventListener('submit', function (e) { e.preventDefault(); hoi($('hnv-o').value); });
  // Đang cuộn trang thì ẩn nút chat cho khỏi che nội dung, dừng cuộn một nhịp thì hiện lại (chat đang mở thì giữ nguyên)
  var henCuon = 0;
  document.addEventListener('scroll', function (e) {
    if (mo || (e.target && e.target.nodeType === 1 && goc.contains(e.target))) return;
    goc.classList.add('dang-cuon');
    clearTimeout(henCuon);
    henCuon = setTimeout(function () { goc.classList.remove('dang-cuon'); }, 700);
  }, { capture: true, passive: true });
  // Vào game thì đóng chat (nút cũng ẩn bằng CSS)
  window.addEventListener('hashchange', function () { if (mo && /^#choi/.test(location.hash)) dongChat(); });
})();
