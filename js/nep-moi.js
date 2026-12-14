/*
  nep-moi.js — Trò của Chương 1 bản làm lại (14/12, theo bản thiết kế Chặng 1 của nhóm).
    NepMoi.kiemBanTho(goc, b, cb)  Ải 1: lau bụi, kiểm 6 chỗ trên bàn thờ Na đã dọn (giữ, sửa, bỏ), 3 lượt hỏi bà, bà xem lại
    NepMoi.sapHang(goc, b, cb)     Ải 2: sạp hàng mã 10 món, giỏ không giới hạn tiền, tranh trên vách, hỏi ông Khang 1 lần, trả tiền.
                                   Không báo đúng sai: bà mở túi ở đầu Ải 3.
    NepMoi.moTui(goc, b, cb)       Ải 3 đầu: bà mở túi đồ lễ mua ở Ải 2, từng món hiện nhãn (Cần, Thừa, Tùy vùng, Tránh), món không dùng vào khay riêng,
                                   tính tiền mua thừa; thiếu bộ mũ đúng thì Na chạy đi đổi, thiếu áo hia thì bà nhắc
    NepMoi.xepO(goc, b, cb)        Ải 4: xếp 5 câu nói của 5 người vào 3 ô (Cả nước, Tùy vùng tùy nhà, Chưa có căn cứ), hỏi bà 1 lần, chốt rồi mới biết đúng sai
    NepMoi.xemCho(goc, b, cb)      Ải 5: xem 3 chỗ thả (ảnh cận cảnh, mô tả), xem đủ 3 chỗ mới đi tiếp; chốt chỗ thả là bước chon-moi
    NepMoi.cham(so, s)             Dấu của ải so theo trạng thái s (TrangThai.c1()): mảng [{ loai, ma }] (null là chưa được)
    NepMoi.kieuChon(so, s)         Ải 4: lời khấn đã chọn thuộc kiểu 'dung' | 'tai' (có câu xin tài lộc) | 'gan'
    NepMoi.xao(ds)                 xáo mảng
  cb (game.js cbTro): C, thay, nguoi(ai), xong(), c1(), luu(), ghiSo(chu, nhan), nhanTui(id, ten), xemAnh(a, sau)
  Tọa độ vật: % bảng chơi; x giữa món, y đáy món, w bề ngang % bảng, r rộng chia cao của ảnh, z (tùy chọn) thứ tự lớp.
*/
(function () {
  'use strict';

  function H() { return TroNho._; }
  function esc(s) { return window.NV ? NV.esc(s) : String(s); }
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sau(ms, f) { return setTimeout(f, giam ? Math.min(ms, 60) : ms); }
  function am(ten) { if (window.AmThanh) AmThanh.phat(ten); }
  function xao(ds) {
    var a = ds.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function viTri(m) {
    return 'left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;aspect-ratio:' + m.r + ';z-index:' + (m.z != null ? m.z : Math.round(m.y * 10));
  }
  function tien(n) { return TroNho.tien(n); }

  // Lớp phủ trong trò (.tg-phu): html là nội dung thẻ. Trả về { the, dong }.
  function moPhu(goc, html, lop, khiDong) {
    var phu = goc.querySelector('.tg-phu');
    phu.innerHTML = '<div class="tg-phu-the nm-phu ' + (lop || '') + '">' + html + '</div>';
    phu.hidden = false;
    var dong = function () { phu.hidden = true; phu.innerHTML = ''; phu.onclick = null; phu.onkeydown = null; if (khiDong) khiDong(); };
    phu.onclick = function (e) { e.stopPropagation(); if (e.target === phu || e.target.closest('.nm-dong')) dong(); };
    phu.onkeydown = function (e) { if (e.key === 'Escape') dong(); };
    var f = phu.querySelector('button'); if (f) f.focus({ preventScroll: true });
    return { the: phu.firstChild, dong: dong };
  }
  function loiNguoi(cb, ai, chu, nhan) {
    var n = cb.nguoi(ai), nv = cb.C.nhanVat[ai] || {};
    return '<p class="nm-loi"><span class="nm-loi-ten" style="background:' + esc(n.mau) + '">' + (nv.dau ? H().anhVat(nv.dau) : '') + esc(nhan || n.ten) + '</span>“' + esc(cb.thay(chu)) + '”</p>';
  }

  // ---------- Ải 1: Bàn thờ Na đã dọn ----------
  function kiemBanTho(goc, b, cb) {
    var h = H(), G = b.chu, s = cb.c1(), m = s.m1 = { v: {}, hoi: [], keoBat: !!(s.m1 && s.m1.keoBat) };
    var LUOT = b.luot || 3, soCua = {}, thuTu = xao(b.cho.map(function (c) { return c.id; }));
    thuTu.forEach(function (id, k) { soCua[id] = k + 1; });
    function choCua(id) { return b.cho.filter(function (c) { return c.id === id; })[0]; }
    function conLuot() { return LUOT - m.hoi.length; }
    var tatCa = b.na.concat(b.them);
    h.khung(goc, 'nm-kiem',
      '<button type="button" class="tg-chip nm-album">' + h.anhVat('anh/album/nam-ngoai.webp') + esc(G.album) + '</button>' +
      '<span class="tg-chip nm-luot" aria-live="polite"></span>',
      h.bang(b, 'nm-ban-tho', tatCa.map(function (x) {
        return '<span class="tg-vat nm-mon" data-id="' + esc(x.id) + '" style="' + viTri(x) + '">' + h.anhVat(x.anh) + '</span>';
      }).join('') + '<div class="nm-bui" aria-hidden="true"></div><div class="nm-diem-ds"></div>', b.ty),
      '<span class="nm-dem"></span><button type="button" class="nut-phu nm-lau">' + esc(G.nutLau) + '</button>' +
      '<button type="button" class="nut-do-lon nm-nho" disabled>' + esc(G.nhoBa) + '</button>');
    var lop = goc.querySelector('.tg-lop'), bui = goc.querySelector('.nm-bui'), nutLau = goc.querySelector('.nm-lau'),
      nutNho = goc.querySelector('.nm-nho'), dangXem = false;

    function capNhat() {
      var con = conLuot(), n = Object.keys(m.v).length;
      goc.querySelector('.nm-luot').innerHTML = h.anhVat(cb.C.nhanVat.ba.dau) + '<span>' + esc(G.luot.replace('{n}', con)) + (con ? '' : ' ' + esc(G.hetLuot)) + '</span>';
      goc.querySelector('.nm-dem').textContent = bui.isConnected ? '' : G.dem.replace('{n}', n).replace('{tong}', b.cho.length);
      goc.querySelectorAll('.nm-diem').forEach(function (d) {
        var v = m.v[d.getAttribute('data-cho')];
        d.className = 'nm-diem' + (v ? ' v-' + v : '');
      });
      nutNho.disabled = n < b.cho.length || dangXem;
    }

    // Lau bụi: vuốt đủ dài thì sạch. Kéo bát hương thì bát hương bật về chỗ, bà nhắc.
    var truoc = null, quang = 0, keo = null;
    h.goiY(goc, G.lau);
    function nhacBat() {
      var bh = goc.querySelector('.nm-mon[data-id="bat-huong"]');
      bh.classList.remove('nm-bat-nay'); void bh.offsetWidth; bh.classList.add('nm-bat-nay');
      h.noi(goc, cb, 'ba', G.baBat);
      if (!m.keoBat) { m.keoBat = true; cb.ghiSo(G.ghiBat, 'venh'); cb.luu(); }
    }
    function sachBui() {
      if (!bui.isConnected) return;
      truoc = null;
      bui.classList.add('sach');
      am('tich');
      sau(450, function () { bui.remove(); nutLau.hidden = true; batDauKiem(); });
    }
    bui.addEventListener('pointerdown', function (e) {
      truoc = { x: e.clientX, y: e.clientY };
      var r = goc.querySelector('.nm-mon[data-id="bat-huong"]').getBoundingClientRect();
      keo = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom ? { x: e.clientX, y: e.clientY } : null;
      if (bui.setPointerCapture) try { bui.setPointerCapture(e.pointerId); } catch (loi) { /* bỏ qua */ }
    });
    bui.addEventListener('pointermove', function (e) {
      if (!truoc) return;
      var rong = lop.getBoundingClientRect().width || 300;
      quang += Math.hypot(e.clientX - truoc.x, e.clientY - truoc.y);
      truoc = { x: e.clientX, y: e.clientY };
      if (keo && Math.hypot(e.clientX - keo.x, e.clientY - keo.y) > rong * 0.06) { keo = null; nhacBat(); }
      bui.style.opacity = String(Math.max(0, 1 - quang / (rong * 2.2)));
      if (quang >= rong * 2.2) sachBui();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { bui.addEventListener(ev, function () { truoc = null; keo = null; }); });
    nutLau.addEventListener('click', function (e) { e.stopPropagation(); sachBui(); });

    function batDauKiem() {
      h.goiY(goc, G.kiem);
      goc.querySelector('.nm-diem-ds').innerHTML = b.cho.map(function (c) {
        return '<button type="button" class="nm-diem" data-cho="' + esc(c.id) + '" style="left:' + c.x + '%;top:' + c.y + '%" aria-label="' +
          esc(G.cho.replace('{n}', soCua[c.id])) + '"><i></i><b>' + soCua[c.id] + '</b></button>';
      }).join('');
      capNhat();
    }
    function baLoi(c) { return loiNguoi(cb, 'ba', c.ba); }
    function moCho(id) {
      var c = choCua(id), con = conLuot(), daHoi = m.hoi.indexOf(id) >= 0;
      var p = moPhu(goc, '<p class="nhan-nho">' + esc(G.cho.replace('{n}', soCua[id])) + '</p><p class="nm-mo-ta">' + esc(c.moTa) + '</p>' +
        '<div class="nm-chon" role="group">' + ['giu', 'sua', 'bo'].map(function (v) {
          return '<button type="button" class="nm-v v-' + v + '" data-v="' + v + '" aria-pressed="' + (m.v[id] === v) + '">' + esc(G[v]) + '</button>';
        }).join('') + '</div>' +
        (daHoi ? baLoi(c) : '<button type="button" class="nm-hoi"' + (con ? '' : ' disabled') + '>' + H().anhVat(cb.C.nhanVat.ba.dau) +
          esc(con ? G.hoiBa.replace('{n}', con) : G.hetLuot) + '</button>') +
        '<button type="button" class="nut-phu nm-dong">' + esc(G.dongCho) + '</button>', 'nm-the-cho');
      p.the.addEventListener('click', function (e) {
        var v = e.target.closest('.nm-v'), hoi = e.target.closest('.nm-hoi');
        if (v) {
          m.v[id] = v.getAttribute('data-v'); cb.luu();
          p.the.querySelectorAll('.nm-v').forEach(function (n) { n.setAttribute('aria-pressed', String(n === v)); });
          am('tich'); capNhat();
        }
        if (hoi && !hoi.disabled && conLuot() > 0) {
          m.hoi.push(id); cb.luu();
          hoi.outerHTML = baLoi(c);
          capNhat();
        }
      });
    }
    goc.querySelector('.nm-diem-ds').addEventListener('click', function (e) {
      var d = e.target.closest('.nm-diem');
      if (!d || dangXem) return;
      e.stopPropagation();
      moCho(d.getAttribute('data-cho'));
    });
    goc.querySelector('.nm-album').addEventListener('click', function (e) {
      e.stopPropagation();
      var p = moPhu(goc, '<p class="nhan-nho">' + esc(G.chonAnh) + '</p><div class="nm-album-luoi">' + b.anhAlbum.map(function (a, k) {
        return '<button type="button" class="nm-anh" data-k="' + k + '">' + BanTho.anh(a.kieu, true) + '<span>' + esc(a.ten) + '</span></button>';
      }).join('') + '</div><button type="button" class="nut-phu nm-dong">' + esc(G.dong) + '</button>', 'nm-the-album');
      p.the.addEventListener('click', function (ev) {
        var n = ev.target.closest('.nm-anh');
        if (!n) return;
        p.dong();
        cb.xemAnh(b.anhAlbum[+n.getAttribute('data-k')]);
      });
    });

    // Bà xem lại: lần lượt từng chỗ (đánh dấu đúng, sai, kèm lời vì sao), rồi bàn thờ về đúng nếp nhà
    nutNho.addEventListener('click', function (e) {
      e.stopPropagation();
      if (dangXem || Object.keys(m.v).length < b.cho.length) return;
      dangXem = true; capNhat();
      h.goiY(goc, G.baXem);
      var ds = thuTu.map(choCua), k = 0, dung = 0;
      (function buoc() {
        if (k >= ds.length) { xongXem(); return; }
        var c = ds[k++], ok = m.v[c.id] === c.dap, d = goc.querySelector('.nm-diem[data-cho="' + c.id + '"]');
        if (ok) dung++;
        goc.querySelectorAll('.nm-diem.vua').forEach(function (x) { x.classList.remove('vua'); });
        d.classList.add(ok ? 'dung' : 'sai', 'vua');
        h.noi(goc, cb, 'ba', c.viSao, true);
        if (ok) am('dung');
        sau(1300, buoc);
      })();
      function xongXem() {
        m.dung = dung; cb.luu();
        h.imNoi(goc);
        goc.querySelectorAll('.nm-diem').forEach(function (x) { x.classList.add('mo'); });
        b.dung.forEach(function (x) { var el = goc.querySelector('.nm-mon[data-id="' + x.id + '"]'); if (el) el.style.cssText = viTri(x); });
        b.them.forEach(function (x) { var el = goc.querySelector('.nm-mon[data-id="' + x.id + '"]'); if (el) el.classList.add('roi-di'); });
        sau(1100, function () {
          var ba = cb.nguoi('ba'), x = goc.querySelector('.tg-xong'), phi = (b.tuSuy || []).some(function (id) { return m.hoi.indexOf(id) >= 0; });
          x.innerHTML = '<div class="tg-xong-the nm-ket"><span class="ten-nv" style="background:' + esc(ba.mau) + '">' + esc(ba.ten) + '</span>' +
            '<h3>' + esc(G.dungX.replace('{n}', dung).replace('{tong}', ds.length)) + '</h3><ol class="nm-ket-ds">' + ds.map(function (c) {
              var ok = m.v[c.id] === c.dap;
              return '<li class="' + (ok ? 'dung' : 'sai') + '"><b>' + esc(G.cho.replace('{n}', soCua[c.id])) + ' · ' + esc(G[m.v[c.id]]) + '</b><span>' + esc(c.viSao) + '</span></li>';
            }).join('') + '</ol>' + (phi ? '<p class="nm-ghi-nho">' + esc(G.phiLuot) + '</p>' : '') +
            '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
          x.hidden = false;
          var nut = x.querySelector('.tg-nut-xong');
          nut.addEventListener('click', function (ev) { ev.stopPropagation(); cb.xong(); }, { once: true });
          nut.focus({ preventScroll: true });
        });
      }
    });
    capNhat();
  }

  // ---------- Ải 2: Sạp hàng mã ----------
  function sapHang(goc, b, cb) {
    var h = H(), G = b.chu, s = cb.c1();
    var gio = [], vm = 1, mau = null, daTranh = false, hoiKhang = null;
    var cho = xao(b.cho);
    var mon = b.mon.map(function (x, k) { var o = {}; for (var key in x) o[key] = x[key]; o.x = cho[k][0]; o.y = cho[k][1]; return o; });
    function monCua(id) { return mon.filter(function (x) { return x.id === id; })[0]; }
    function giaMon(x) { return x.gia * (x.tap ? vm : 1) * (x.mu && mau === 'vang' ? 2 : 1); }
    function tong() { return gio.reduce(function (t, id) { return t + giaMon(monCua(id)); }, 0); }
    function nhanGia(x) { return x.tap ? tien(x.gia) + G.tap : tien(x.gia * (x.mu && mau === 'vang' ? 2 : 1)); }
    var T = b.tu, K = b.khang, TR = b.tranh;
    h.khung(goc, 'nm-sap', '',
      h.bang(b, 'nm-sap-ban',
        '<button type="button" class="tg-vat nm-tranh" style="' + viTri(TR) + '" aria-label="' + esc(G.tranh) + '">' + h.anhVat(TR.anh) + '</button>' +
        '<span class="tg-vat nm-tu" style="left:' + T.x + '%;top:' + T.y + '%;width:' + T.w + '%;aspect-ratio:' + (T.r / 0.55) + ';z-index:100">' + h.anhVat(T.anh) + '</span>' +
        mon.map(function (x) {
          return '<button type="button" class="tg-mon nm-hang" data-id="' + x.id + '" style="' + viTri(x) + '" aria-label="' + esc(x.ten) + '">' + h.anhVat(x.anh) +
            '<span class="nm-trong-gio" aria-hidden="true"></span></button>';
        }).join('') +
        '<button type="button" class="tg-vat nm-khang" style="' + viTri(K) + '" aria-label="' + esc(cb.nguoi('khang').ten) + '">' + h.anhVat(K.anh) + '</button>', b.ty),
      '<button type="button" class="tg-chip nm-gio">' + h.anhVat('anh/vat/ro-tre.webp') + '<span class="nm-gio-chu"></span></button>' +
      '<button type="button" class="nut-do-lon nm-tra">' + esc(G.tra) + '</button>');
    h.goiY(goc, G.goiY);

    function capNhat() {
      goc.querySelector('.nm-gio-chu').innerHTML = esc(G.gio) + ' · ' + esc(G.mon.replace('{n}', gio.length)) + ' · <b>' + tien(tong()) + '</b>';
      goc.querySelectorAll('.nm-hang').forEach(function (n) { n.classList.toggle('chon', gio.indexOf(n.getAttribute('data-id')) >= 0); });
    }
    function luuM2(xong) {
      var co = function (id) { return gio.indexOf(id) >= 0; };
      s.m2 = { gio: gio.slice(), vangMa: vm, mau: mau || 'do', tranh: daTranh, khang: hoiKhang, tien: tong(), xong: !!xong,
        mu: co('A') && co('B') ? 'AB' : co('B') ? 'B' : co('A') ? 'A' : co('C') ? 'C' : 'khong' };
      cb.luu();
    }
    function themVao(x, xong) {
      if (gio.indexOf(x.id) < 0) gio.push(x.id);
      am('tich'); capNhat(); luuM2(); xong();
    }
    // Thẻ một món: ảnh, giá, lời anh Tú; hỏi ông Khang (1 lần cho cả ải); bỏ vào giỏ hoặc bỏ ra
    function moMon(id) {
      var x = monCua(id);
      function noiDung() {
        var co = gio.indexOf(id) >= 0;
        return '<div class="nm-mon-the"><span class="nm-mon-anh">' + h.anhVat(x.anh) + '</span><div><b>' + esc(x.ten) + '</b>' +
          '<p class="nm-gia">' + nhanGia(x) + (co && x.tap ? ' × ' + vm : '') + (co && x.mu && mau === 'vang' ? ' · ' + esc(G.vang) : '') + '</p></div></div>' +
          loiNguoi(cb, 'tu', x.tu, G.tuNoi) + (hoiKhang === id ? loiNguoi(cb, 'khang', x.khang, G.khangNoi) : '') +
          '<div class="nm-hang-nut"><button type="button" class="nut-do-lon nm-them">' + esc(co ? G.bo : G.them) + '</button>' +
          (hoiKhang ? '' : '<button type="button" class="nut-phu nm-hoi-khang">' + h.anhVat(cb.C.nhanVat.khang.dau) + esc(G.hoiKhang) + '</button>') + '</div>' +
          '<div class="nm-hoi-them" hidden></div><button type="button" class="nut-phu nm-dong">' + esc(G.dong) + '</button>';
      }
      var p = moPhu(goc, noiDung(), 'nm-the-mon');
      function ve() { p.the.innerHTML = noiDung(); }
      function hoiThem(cau, a, b2, chon) {
        var o = p.the.querySelector('.nm-hoi-them');
        p.the.querySelector('.nm-hang-nut').hidden = true;
        o.innerHTML = loiNguoi(cb, 'tu', cau) + '<div class="nm-hang-nut"><button type="button" class="nut-do-lon" data-c="1">' + esc(a) + '</button>' +
          '<button type="button" class="nut-do-lon" data-c="2">' + esc(b2) + '</button></div>';
        o.hidden = false;
        o.querySelector('button').focus({ preventScroll: true });
        o.onclick = function (e) { var n = e.target.closest('button[data-c]'); if (n) { e.stopPropagation(); chon(n.getAttribute('data-c') === '1'); } };
      }
      p.the.addEventListener('click', function (e) {
        if (e.target.closest('.nm-hoi-khang')) {
          e.stopPropagation();
          hoiKhang = id; luuM2(); ve(); am('tich');
          return;
        }
        if (!e.target.closest('.nm-them')) return;
        e.stopPropagation();
        if (gio.indexOf(id) >= 0) { gio.splice(gio.indexOf(id), 1); capNhat(); luuM2(); ve(); return; }
        var xong = function () { ve(); };
        if (x.tap) { hoiThem(G.vangMaHoi, G.motTap, G.namTap, function (mot) { vm = mot ? 1 : 5; themVao(x, xong); }); return; }
        if (x.mu && !mau) { hoiThem(G.mauHoi, G.mauDo, G.mauVang, function (doo) { mau = doo ? 'do' : 'vang'; themVao(x, xong); }); return; }
        themVao(x, xong);
      });
    }
    goc.querySelector('.tg-lop').addEventListener('click', function (e) {
      var n = e.target.closest('.nm-hang, .nm-tranh, .nm-khang');
      if (!n) return;
      e.stopPropagation();
      if (n.classList.contains('nm-hang')) { moMon(n.getAttribute('data-id')); return; }
      if (n.classList.contains('nm-khang')) { h.noi(goc, cb, 'khang', hoiKhang ? G.daHoiKhang : G.khangCham); return; }
      daTranh = true; luuM2(); am('tich');
      moPhu(goc, '<p class="nhan-nho">' + esc(G.tranh) + '</p><div class="nm-tranh-to">' + h.anhVat(TR.anh) + '</div>' +
        '<button type="button" class="nut-phu nm-dong">' + esc(G.dong) + '</button>', 'nm-the-tranh');
    });
    goc.querySelector('.nm-gio').addEventListener('click', function (e) {
      e.stopPropagation();
      var p = moPhu(goc, '<p class="nhan-nho">' + esc(G.xemGio) + '</p>' + (gio.length ? '<ul class="nm-gio-ds">' + gio.map(function (id) {
        var x = monCua(id);
        return '<li><span class="nm-gio-anh">' + h.anhVat(x.anh) + '</span><span>' + esc(x.ten) + (x.tap ? ' × ' + vm : '') + '<b>' + tien(giaMon(x)) + '</b></span>' +
          '<button type="button" class="nut-phu nm-bo" data-id="' + id + '">' + esc(G.bo) + '</button></li>';
      }).join('') + '</ul><p class="nm-tong">' + esc(G.tong.replace('{tien}', tien(tong()))) + '</p>' : '<p>' + esc(G.gioTrongChu) + '</p>') +
        '<button type="button" class="nut-phu nm-dong">' + esc(G.dong) + '</button>', 'nm-the-gio');
      p.the.addEventListener('click', function (ev) {
        var n = ev.target.closest('.nm-bo');
        if (!n) return;
        ev.stopPropagation();
        gio.splice(gio.indexOf(n.getAttribute('data-id')), 1);
        capNhat(); luuM2();
        n.closest('li').remove();
        var t = p.the.querySelector('.nm-tong'); if (t) t.textContent = G.tong.replace('{tien}', tien(tong()));
      });
    });
    goc.querySelector('.nm-tra').addEventListener('click', function (e) {
      e.stopPropagation();
      if (!gio.length) { h.noi(goc, cb, 'tu', G.gioTrong); return; }
      luuM2(true);
      h.imNoi(goc);
      am('dung');
      var tu = cb.nguoi('tu'), x = goc.querySelector('.tg-xong');
      x.innerHTML = '<div class="tg-xong-the nm-tra-xong"><span class="ten-nv" style="background:' + esc(tu.mau) + '">' + esc(tu.ten) + '</span>' +
        '<p class="tg-loi">' + esc(G.traXong) + '</p><div class="nm-tui">' + gio.map(function (id) { return '<span>' + h.anhVat(monCua(id).anh) + '</span>'; }).join('') + '</div>' +
        '<p class="nm-tong">' + esc(G.tong.replace('{tien}', tien(tong()))) + '</p>' +
        '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutVe) + '</button></div>';
      x.hidden = false;
      var nut = x.querySelector('.tg-nut-xong');
      nut.focus({ preventScroll: true });
      nut.addEventListener('click', function (ev) { ev.stopPropagation(); cb.nhanTui('tui-le', G.tuiDo); cb.xong(); }, { once: true });
    });
    capNhat();
  }

  // ---------- Ải 3: bà mở túi đồ lễ ----------
  function moTui(goc, b, cb) {
    var h = H(), G = b.chu, s = cb.c1(), m2 = s.m2 = s.m2 || { gio: [] }, gio = (m2.gio || []).slice(), vang = m2.mau === 'vang';
    function co(id) { return gio.indexOf(id) >= 0; }
    var muDung = co('B') ? 'B' : co('C') ? 'C' : null, thua = 0;
    var ds = gio.map(function (id) {
      var x = b.mon[id], nam = id === 'F' && m2.vangMa === 5, nhan = nam ? 'thua' : x.nhan, N = b.nhan[nhan];
      var tra = x.gia * (id === 'F' ? (m2.vangMa || 1) : 1) * (x.mu && vang ? 2 : 1);
      if (nam) thua += x.gia * 4;
      else if (N.khay) thua += tra;
      else if (x.mu && vang) thua += x.gia;
      return { id: id, ten: x.ten, anh: x.anh, nhan: nhan, N: N, ba: nam ? x.baNam : x.ba, khay: !!N.khay && !nam };
    });
    var them = [];
    if (!muDung) them.push(b.doiMu);
    if (!co('D') && muDung !== 'C') them.push(b.thieuAo);
    if (vang) them.push(b.mauVang);
    s.m2.thua = thua;
    s.m2.coG = co('G') ? 'co' : 'khong';
    s.m2.nhieuMa = co('H') && m2.vangMa === 5 ? 'ca' : co('H') ? 'H' : m2.vangMa === 5 ? 'F5' : 'khong';
    cb.luu();
    h.khung(goc, 'nm-mo-tui', '',
      '<div class="nm-tui-ban"><div class="nm-mam"><img src="anh/game/mam-dong.webp" alt="" aria-hidden="true"><p class="nm-vung-ten">' + esc(G.mam) + '</p><div class="nm-mam-ds"></div></div>' +
      '<div class="nm-khay"><p class="nm-vung-ten">' + esc(G.khay) + '</p><div class="nm-khay-ds"></div><p class="nm-khay-tien" aria-live="polite"></p></div></div>',
      '<button type="button" class="nut-phu nm-nhanh">' + esc(G.nhanh) + '</button>');
    h.goiY(goc, G.goiY);
    var k = 0, xong = false, tienKhay = 0;
    function the(x) {
      return '<div class="nm-mt" style="--mau:' + esc(x.N.mau) + '"><span class="nm-mt-anh">' + h.anhVat(x.anh) + '</span><span class="nm-mt-nhan">' + esc(x.N.chu) + '</span></div>';
    }
    function hienMot() {
      if (xong) return;
      if (k >= ds.length) { tongKet(); return; }
      var x = ds[k++];
      goc.querySelector(x.khay ? '.nm-khay-ds' : '.nm-mam-ds').insertAdjacentHTML('beforeend', the(x));
      if (x.khay) { tienKhay = 1; goc.querySelector('.nm-khay-tien').textContent = G.thua.replace('{tien}', tien(thua)); }
      h.noi(goc, cb, 'ba', x.ba, true);
      am(x.khay ? 'tich' : 'dung');
      sau(1700, hienMot);
    }
    function tongKet() {
      if (xong) return;
      xong = true;
      h.imNoi(goc);
      var x = goc.querySelector('.tg-xong');
      x.innerHTML = '<div class="tg-xong-the nm-tui-ket"><h3>' + esc(G.tieuDe) + '</h3><ul class="nm-tui-ds">' + ds.map(function (d) {
        return '<li><span class="nm-gio-anh">' + h.anhVat(d.anh) + '</span><div><b>' + esc(d.ten) + '</b> <span class="nm-mt-nhan" style="--mau:' + esc(d.N.mau) + '">' + esc(d.N.chu) + '</span>' +
          '<span class="nm-tui-ba">' + esc(cb.thay(d.ba)) + '</span></div></li>';
      }).join('') + '</ul>' + them.map(function (l) { return loiNguoi(cb, l.ai, l.chu); }).join('') +
        '<p class="nm-tong">' + esc(thua ? G.thua.replace('{tien}', tien(thua)) : G.khongThua) + '</p>' +
        '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nut) + '</button></div>';
      x.hidden = false;
      var nut = x.querySelector('.tg-nut-xong');
      nut.focus({ preventScroll: true });
      nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
    }
    goc.querySelector('.nm-nhanh').addEventListener('click', function (e) { e.stopPropagation(); tongKet(); });
    sau(600, hienMot);
  }

  // ---------- Ải 4: năm người, năm ý: xếp vào 3 ô ----------
  function xepO(goc, b, cb) {
    var h = H(), G = b.chu, s = cb.c1(), m = s.m4 = s.m4 || {};
    m.xep = {}; m.hoiBa = false; m.dungXep = 0;
    var chot = false, the = xao(b.the);
    h.khung(goc, 'nm-xep', '',
      '<div class="nm-xep-ds">' + the.map(function (t) {
        return '<div class="nm-xep-the" data-id="' + esc(t.id) + '"><p class="nm-xep-ai">' + (cb.C.nhanVat[t.ai] ? h.anhVat(cb.C.nhanVat[t.ai].dau) : '') + esc(t.ten) + '</p>' +
          '<p class="nm-xep-cau">“' + esc(t.chu) + '”</p><div class="nm-xep-o" role="group" aria-label="' + esc(t.ten) + '">' + b.o.map(function (o) {
            return '<button type="button" class="nm-o o-' + esc(o.id) + '" data-o="' + esc(o.id) + '" aria-pressed="false">' + esc(o.chu) + '</button>';
          }).join('') + '</div><p class="nm-xep-fb" hidden></p></div>';
      }).join('') + '</div>',
      '<button type="button" class="nut-phu nm-hoi-ba">' + H().anhVat(cb.C.nhanVat.ba.dau) + esc(G.hoiBa) + '</button>' +
      '<button type="button" class="nut-do-lon nm-chot">' + esc(G.chot) + '</button>');
    h.goiY(goc, G.goiY);
    goc.querySelector('.nm-xep-ds').addEventListener('click', function (e) {
      var o = e.target.closest('.nm-o');
      if (!o || chot) return;
      e.stopPropagation();
      var c = o.closest('.nm-xep-the');
      m.xep[c.getAttribute('data-id')] = o.getAttribute('data-o'); cb.luu();
      c.querySelectorAll('.nm-o').forEach(function (n) { n.setAttribute('aria-pressed', String(n === o)); });
      am('tich');
    });
    var nutHoi = goc.querySelector('.nm-hoi-ba'), nutChot = goc.querySelector('.nm-chot');
    nutHoi.addEventListener('click', function (e) {
      e.stopPropagation();
      if (chot || m.hoiBa) return;
      m.hoiBa = true; cb.luu();
      nutHoi.disabled = true;
      h.noi(goc, cb, 'ba', b.ba, true);
    });
    nutChot.addEventListener('click', function (e) {
      e.stopPropagation();
      if (chot) { cb.xong(); return; }
      var thieu = the.length - Object.keys(m.xep).length;
      if (thieu) { h.goiY(goc, G.conThieu.replace('{n}', thieu)); return; }
      chot = true; h.imNoi(goc);
      var dung = 0;
      the.forEach(function (t) {
        var ok = m.xep[t.id] === t.o, c = goc.querySelector('.nm-xep-the[data-id="' + t.id + '"]'), fb = c.querySelector('.nm-xep-fb');
        if (ok) dung++;
        c.classList.add(ok ? 'dung' : 'sai');
        fb.textContent = ok ? t.dung : t.sai; fb.hidden = false;
      });
      m.dungXep = dung; cb.luu();
      am(dung >= 4 ? 'dung' : 'tich');
      h.goiY(goc, G.ket.replace('{n}', dung).replace('{tong}', the.length) + ' ' + (m.hoiBa ? G.daHoi : G.chuaHoi));
      nutHoi.hidden = true;
      nutChot.textContent = G.tiep;
      goc.querySelector('.tg-giua').scrollTop = 0;
    });
  }

  // ---------- Ải 5: xem 3 chỗ thả ----------
  function xemCho(goc, b, cb) {
    var h = H(), G = b.chu, da = {};
    function anh(d) {
      return '<span class="nm-cho-anh">' + h.anhVat(d.anh) + (d.phu ? '<img class="nm-cho-phu" src="' + esc(d.phu.anh) + '" alt="" style="left:' + d.phu.x + '%;top:' + d.phu.y + '%;width:' + d.phu.w + '%">' : '') + '</span>';
    }
    h.khung(goc, 'nm-xem-cho', '', '<div class="nm-cho-ds">' + b.diem.map(function (d) {
      return '<button type="button" class="nm-cho" data-id="' + esc(d.id) + '">' + anh(d) + '<b>' + esc(d.ten) + '</b><small>' + esc(d.xa) + '</small></button>';
    }).join('') + '</div>', '<button type="button" class="nut-do-lon nm-xong-xem" disabled>' + esc(G.nut) + '</button>');
    h.goiY(goc, G.goiY);
    var nut = goc.querySelector('.nm-xong-xem');
    goc.querySelector('.nm-cho-ds').addEventListener('click', function (e) {
      var n = e.target.closest('.nm-cho');
      if (!n) return;
      e.stopPropagation();
      var d = b.diem.filter(function (x) { return x.id === n.getAttribute('data-id'); })[0];
      da[d.id] = true; n.classList.add('da');
      moPhu(goc, '<p class="nhan-nho">' + esc(d.ten) + ' · ' + esc(d.xa) + '</p><div class="nm-cho-to">' + anh(d) + '</div><p class="nm-mo-ta">' + esc(d.moTa) + '</p>' +
        '<button type="button" class="nut-phu nm-dong">' + esc(G.dong) + '</button>', 'nm-the-cho-tha');
      am('tich');
      if (Object.keys(da).length >= b.diem.length) { nut.disabled = false; h.goiY(goc, G.daXem); }
    });
    nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); });
  }

  // ---------- Chấm Dấu cuối ải (quy tắc theo bản thiết kế, mục "Quy tắc chấm Dấu") ----------
  function co(ds, id) { return (ds || []).indexOf(id) >= 0; }
  var CHAM = {
    1: function (s) {
      var m = s.m1 || {}, v = m.v || {}, hoi = m.hoi || [];
      return [
        v['4'] === 'sua' && !co(hoi, '4') && s.na[1] ? { loai: 'hieu', ma: 'H1' } : null,
        co(hoi, '6') ? { loai: 'hoi', ma: 'Q1' } : null,
        v['5'] === 'bo' ? { loai: 'giu', ma: 'G1' } : null
      ];
    },
    2: function (s) {
      var m = s.m2 || {}, g = m.gio || [];
      return [
        co(g, 'B') && !co(g, 'A') && s.na[2] ? { loai: 'hieu', ma: 'H2' } : null,
        m.tranh || m.khang ? { loai: 'hoi', ma: 'Q2' } : null,
        m.xong && !['E', 'G', 'H', 'I'].some(function (id) { return co(g, id); }) && (!co(g, 'F') || m.vangMa === 1) ? { loai: 'giu', ma: 'G2' } : null
      ];
    },
    3: function (s) {
      var m = s.m3 || {};
      return [
        m.lyDo === 'trangnghiem' && s.na[3] ? { loai: 'hieu', ma: 'H3' } : null,
        m.docBao ? { loai: 'hoi', ma: 'Q3' } : null,
        m.mam && m.mam !== '8mon' ? { loai: 'giu', ma: 'G3' } : null
      ];
    },
    4: function (s) {
      var m = s.m4 || {};
      return [
        (m.dungXep || 0) >= 4 ? { loai: 'hoi', ma: 'Q4' } : null,
        m.hoiBa ? { loai: 'hoi', ma: 'Q5' } : null,
        kieuChon(4, s) === 'dung' && s.na[4] ? { loai: 'hieu', ma: 'H4' } : null
      ];
    },
    5: function (s) {
      var m = s.m5 || {};
      return [
        m.cho === 'chua' || m.cho === 'loiba' ? { loai: 'giu', ma: 'G4' } : null,
        m.caChet && m.caChet !== 'tha' ? { loai: 'giu', ma: 'G5' } : null,
        !m.thuTranh ? { loai: 'giu', ma: 'G6' } : null,
        s.na[5] ? { loai: 'hieu', ma: 'H5' } : null
      ];
    }
  };
  function cham(so, s) { return (CHAM[so] ? CHAM[so](s) : []).filter(Boolean); }
  function kieuChon(so, s) {
    var k = (s.m4 && s.m4.khan) || [], tai = co(k, 'k1') || co(k, 'k2');
    return tai ? 'tai' : co(k, 'k3') && co(k, 'k4') ? 'dung' : 'gan';
  }

  window.NepMoi = { kiemBanTho: kiemBanTho, sapHang: sapHang, moTui: moTui, xepO: xepO, xemCho: xemCho, cham: cham, kieuChon: kieuChon, xao: xao };
})();
