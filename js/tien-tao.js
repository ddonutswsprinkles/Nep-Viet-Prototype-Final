/*
  tien-tao.js — Các trò của Ải 5 Tiễn ông Táo.
    Tao.chonCho(goc, b, cb)  chạm 3 điểm sáng trên tranh, xem cận cảnh (nếu có) rồi chọn. Chọn sai: người nhà nhắc, tính một lỗi.
    Tao.thaCa(goc, b, cb)    kéo túi cá tới sát mặt nước, vuốt xuống thật chậm để nghiêng túi cho cá bơi ra, rồi bỏ túi vào thùng rác.
                             Buông túi xuống ao hoặc vuốt quá nhanh (túi tuột tay): nhặt túi làm lại, tính một lỗi.
    Tao.hoaVang(goc, b, cb)  chạm từng món ở khay để thả vào chậu sắt; lửa bùng rồi nhỏ dần. Thả khi lửa còn to thì bố nhắc, không tính lỗi.
                             Xong thì dội xô nước cho tắt hẳn.
  cb: { C, thay(chu), nguoi(ai), sai(), xong() } như tro-nho.js.
*/
(function () {
  'use strict';

  var H = TroNho._;
  var esc = function (s) { return NV.esc(s); };
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function am(ten) { if (window.AmThanh) AmThanh.phat(ten); }

  function theXong(goc, G, cb) {
    var x = goc.querySelector('.tg-xong');
    x.innerHTML = '<div class="tg-xong-the"><p class="tg-loi">' + esc(cb.thay(G.xong)) + '</p>' +
      '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
    x.hidden = false;
    var nut = x.querySelector('.tg-nut-xong');
    nut.focus({ preventScroll: true });
    nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
  }
  // Nút thay cho thao tác kéo, vuốt (bàn phím, trình đọc màn hình)
  function nutThay(goc, chu, lam) {
    var n = goc.querySelector('.tt-thay');
    n.hidden = !chu;
    n.textContent = chu || '';
    n.onclick = chu ? function (e) { e.stopPropagation(); lam(); } : null;
  }
  function tam(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r }; }

  // ---------- Chọn chỗ (thả cá ở ao, hóa vàng ở sân sau) ----------
  function chonCho(goc, b, cb) {
    var G = b.chu, daSai = {};
    var diem = b.diem.map(function (d, k) {
      var canh = (d.x < 22 ? ' trai' : d.x > 84 ? ' phai' : '') + (d.y > 74 ? ' tren' : '');   // nhãn sát mép thì lệch vào trong cho khỏi bị cắt
      return '<button type="button" class="tt-diem' + canh + '" data-k="' + k + '" style="left:' + d.x + '%;top:' + d.y + '%" aria-label="' + esc(d.ten) + '"><i></i><span>' + esc(d.ten) + '</span></button>';
    }).join('');
    H.khung(goc, 'tt tt-chon', '', H.bang(b, 'tt-ban', diem), '');
    H.goiY(goc, G.goiY);
    var phu = goc.querySelector('.tg-phu');
    function xem(k) {
      var d = b.diem[k];
      H.imNoi(goc);
      phu.innerHTML = '<div class="tg-phu-the tt-xem">' + (d.anh ? '<img src="' + esc(d.anh) + '" alt="' + esc(d.ten) + '">' : '') +
        '<div class="tt-xem-chu"><b>' + esc(d.ten) + '</b><p>' + esc(cb.thay(d.moTa || '')) + '</p>' +
        '<div class="hang-nut"><button type="button" class="nut-phu tt-khac">' + esc(G.xemKhac) + '</button>' +
        '<button type="button" class="nut-do-lon tt-chon-day">' + esc(G.chonDay) + '</button></div></div></div>';
      phu.hidden = false;
      phu.querySelector('.tt-chon-day').focus({ preventScroll: true });
      phu.querySelector('.tt-khac').onclick = function (e) { e.stopPropagation(); dong(k); };
      phu.querySelector('.tt-chon-day').onclick = function (e) { e.stopPropagation(); chon(k); };
    }
    function dong(k) {
      phu.hidden = true; phu.innerHTML = '';
      var n = goc.querySelector('.tt-diem[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true });
    }
    function chon(k) {
      var d = b.diem[k];
      dong(k);
      if (!d.dung) {
        H.noi(goc, cb, d.ai || b.ai || 'bo', d.sai || G.sai);
        if (!daSai[k]) { daSai[k] = true; cb.sai(); }
        goc.querySelector('.tt-diem[data-k="' + k + '"]').classList.add('gach');
        H.lac(goc.querySelector('.tt-diem[data-k="' + k + '"]'));
        return;
      }
      am('dung');
      goc.querySelector('.tt-diem[data-k="' + k + '"]').classList.add('dung');
      H.imNoi(goc);
      H.sau(500, function () { theXong(goc, G, cb); });
    }
    goc.addEventListener('click', function (e) {
      var n = e.target.closest('.tt-diem');
      if (!n || !goc.contains(n)) return;
      e.stopPropagation();
      var k = +n.getAttribute('data-k');
      if (b.diem[k].anh || b.xemTruoc) xem(k); else chon(k);
    });
  }

  // ---------- Thả cá ----------
  function thaCa(goc, b, cb) {
    var G = b.chu, buoc = 'keo';
    var tui = '<button type="button" class="tg-vat tt-tui" style="' + H.viTri(b.tui) + '" aria-label="' + esc(G.tenTui) + '">' +
      H.anhVat(b.tui.anh) + '</button>';
    var dich = '<span class="tg-dich tt-dich" style="left:' + b.dich[0] + '%;top:' + b.dich[1] + '%"><b>' + esc(G.dich) + '</b></span>';
    var rac = '<span class="tg-vat tt-rac" style="' + H.viTri(b.rac) + '">' + H.anhVat(b.rac.anh) + '</span>' +
      '<span class="tg-dich tt-dich-rac" hidden style="left:' + b.rac.x + '%;top:' + (b.rac.y - 12) + '%"><b>' + esc(G.racDich) + '</b></span>';
    H.khung(goc, 'tt tt-tha', '', H.bang(b, 'tt-ban', rac + dich + tui + '<div class="tt-ca-lop" aria-hidden="true"></div>'),
      '<button type="button" class="nut-phu tt-thay" hidden></button>');
    var lop = goc.querySelector('.tg-lop'), nut = goc.querySelector('.tt-tui'), oDich = goc.querySelector('.tt-dich'), oRac = goc.querySelector('.tt-dich-rac');
    H.goiY(goc, G.keo);
    nutThay(goc, G.nutKeo, function () { toiMatNuoc(); });

    function datTui(x, y) { nut.style.left = x + '%'; nut.style.top = y + '%'; }
    function phanTram(cx, cy) { var r = lop.getBoundingClientRect(); return { x: (cx - r.left) / r.width * 100, y: (cy - r.top) / r.height * 100 }; }
    function gan(el, x, y) { var t = tam(el); return Math.abs(x - t.x) < Math.max(t.r.width * 0.7, 40) && Math.abs(y - t.y) < Math.max(t.r.height * 0.9, 40); }
    function rotXuongAo() {
      // Túi tuột xuống ao: bố nhắc, nhặt lại từ bậc đá, tính một lỗi
      nut.classList.add('roi');
      H.noi(goc, cb, 'bo', G.sai);
      cb.sai();
      H.sau(900, function () {
        nut.classList.remove('roi', 'nghieng-dan');
        nut.style.setProperty('--goc', '0deg');
        buoc = 'keo';
        datTui(b.tui.x, b.tui.y);
        oDich.hidden = false;
        H.goiY(goc, G.keo);
        nutThay(goc, G.nutKeo, function () { toiMatNuoc(); });
      });
    }
    function toiMatNuoc() {
      buoc = 'nghieng';
      datTui(b.dich[0], b.dich[1] + b.tui.lech);
      oDich.hidden = true;
      nut.classList.add('o-nuoc');
      H.goiY(goc, G.nghieng);
      nutThay(goc, G.nutNghieng, function () { nghieng(70, true); });
    }
    var daRa = 0, goc0 = 0, SO_CA = b.soCa || 3;         // b.soCa: số cá bơi ra (bản làm lại: 2 con, một con đã chết)
    function nghieng(deg, tuTu) {
      goc0 = Math.max(goc0, Math.min(70, deg));
      nut.style.setProperty('--goc', (-goc0) + 'deg');
      var can = Math.floor(goc0 / 18);                     // 18°, 36°, 54°: ba con lần lượt bơi ra
      while (daRa < Math.min(SO_CA, can)) caRa(daRa++);
      if (daRa >= SO_CA && buoc === 'nghieng') {
        buoc = 'cho';
        H.sau(tuTu ? 1400 : 1100, function () {
          am('dung');
          H.noi(goc, cb, 'bo', G.caBoi);
          buoc = 'rac';
          nut.classList.remove('o-nuoc');
          nut.classList.add('rong');
          nut.style.setProperty('--goc', '0deg');
          datTui(b.dich[0], b.dich[1] - 4);
          oRac.hidden = false;
          H.goiY(goc, G.rac);
          nutThay(goc, G.nutRac, function () { vaoRac(); });
        });
      }
    }
    function caRa(k) {
      var lopCa = goc.querySelector('.tt-ca-lop'), ca = document.createElement('span');
      ca.className = 'tt-ca';
      ca.style.left = (b.dich[0] - 2) + '%';
      ca.style.top = (b.dich[1] + 2) + '%';
      ca.style.setProperty('--dx', (-14 - k * 9) + 'cqw');
      ca.style.setProperty('--dy', (4 + k * 3) + 'cqw');
      ca.style.animationDelay = (k * 0.15) + 's';
      ca.innerHTML = H.anhVat(b.anhCa) + '<i class="tt-gon"></i>';
      lopCa.appendChild(ca);
      am('tich');
    }
    function vaoRac() {
      buoc = 'xong';
      nutThay(goc, null);
      oRac.hidden = true;
      datTui(b.rac.x, b.rac.y - 10);
      nut.classList.add('vao-rac');
      H.sau(700, function () { theXong(goc, G, cb); });
    }

    // Kéo túi (bước keo, rac) và vuốt xuống để nghiêng (bước nghieng)
    var dang = null;
    nut.addEventListener('pointerdown', function (e) {
      if (buoc !== 'keo' && buoc !== 'nghieng' && buoc !== 'rac') return;
      e.preventDefault();
      try { nut.setPointerCapture(e.pointerId); } catch (l) { /* trình duyệt cũ */ }
      dang = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), vet: [] };
      nut.classList.add('dang-keo');
    });
    nut.addEventListener('pointermove', function (e) {
      if (!dang || e.pointerId !== dang.id) return;
      var now = performance.now();
      dang.vet.push({ y: e.clientY, t: now });
      while (dang.vet.length && now - dang.vet[0].t > 120) dang.vet.shift();
      if (buoc === 'nghieng') {
        var dy = Math.max(0, e.clientY - dang.y);
        var v = dang.vet.length > 1 ? (e.clientY - dang.vet[0].y) / Math.max(16, now - dang.vet[0].t) : 0;
        if (v > (b.nhanhQua || 1.5)) { dang = null; nut.classList.remove('dang-keo'); goc0 = 0; daRa = 0; goc.querySelector('.tt-ca-lop').innerHTML = ''; H.goiY(goc, G.nhanhQuaGoiY); rotXuongAo(); return; }
        nghieng(dy / 1.6);
        return;
      }
      var p = phanTram(e.clientX, e.clientY);
      nut.style.left = p.x + '%';
      nut.style.top = (p.y + b.tui.lech) + '%';
      if (buoc === 'keo') oDich.classList.toggle('gan', gan(oDich, e.clientX, e.clientY));
      else oRac.classList.toggle('gan', gan(oRac, e.clientX, e.clientY));
    });
    function tha(e) {
      if (!dang || e.pointerId !== dang.id) return;
      var x = e.clientX, y = e.clientY, p = phanTram(x, y);
      dang = null;
      nut.classList.remove('dang-keo');
      if (buoc === 'keo') {
        oDich.classList.remove('gan');
        if (gan(oDich, x, y)) toiMatNuoc();
        else if ((b.nuoc || []).some(function (o) { return p.x >= o[0] && p.x <= o[2] && p.y >= o[1] && p.y <= o[3]; })) rotXuongAo();   // buông trên mặt ao
        else datTui(b.tui.x, b.tui.y);
      } else if (buoc === 'rac') {
        oRac.classList.remove('gan');
        if (gan(oRac, x, y)) vaoRac();
        else datTui(b.dich[0], b.dich[1] - 4);
      }
    }
    nut.addEventListener('pointerup', tha);
    nut.addEventListener('pointercancel', tha);
    nut.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goc.querySelector('.tt-thay').click(); } });
  }

  // ---------- Hóa vàng ----------
  function hoaVang(goc, b, cb) {
    var G = b.chu, con = b.mon.slice(), luaTo = 0, xong = false;
    var lua = '<span class="tt-tro" style="left:' + b.chau[0] + '%;top:' + (b.chau[1] + 9) + '%" aria-hidden="true"></span>' +
      '<span class="tt-lua" style="left:' + b.chau[0] + '%;top:' + b.chau[1] + '%" aria-hidden="true"><i></i><i></i><i></i><b></b></span>' +
      '<span class="tt-khoi" style="left:' + b.chau[0] + '%;top:' + (b.chau[1] - 10) + '%" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<button type="button" class="tt-xo" style="left:' + b.xo[0] + '%;top:' + b.xo[1] + '%" aria-label="' + esc(G.tenXo) + '" disabled><i></i></button>';
    var khay = '<div class="tt-khay" role="group" aria-label="' + esc(G.khay) + '">' + b.mon.map(function (m, k) {
      return '<button type="button" class="tt-mon" data-k="' + k + '">' + H.anhVat(m.anh) + '<span>' + esc(m.ten) + '</span></button>';
    }).join('') + '</div>';
    if (b.tranh && b.tranh.length) {                    // Chương 1 làm lại: đồ không phải cho ông Táo nằm khay riêng, chạm thì bố chặn lại
      khay += '<div class="tt-khay tt-khay-rieng" role="group" aria-label="' + esc(G.khayRieng) + '"><p>' + esc(G.khayRieng) + '</p>' + b.tranh.map(function (m, k) {
        return '<button type="button" class="tt-mon tt-rieng" data-r="' + k + '">' + H.anhVat(m.anh) + '<span>' + esc(m.ten) + '</span></button>';
      }).join('') + '</div>';
    }
    H.khung(goc, 'tt tt-hoa', '', H.bang(b, 'tt-ban', lua), khay);
    var oLua = goc.querySelector('.tt-lua'), xo = goc.querySelector('.tt-xo');
    H.goiY(goc, G.tha);
    function capLua() {
      oLua.style.setProperty('--to', luaTo.toFixed(2));
      oLua.classList.toggle('chay', luaTo > 0.05);
    }
    var hen = null;
    function nhoDan() {
      clearInterval(hen);
      hen = setInterval(function () {
        luaTo = Math.max(xong ? 0 : 0.18, luaTo - (giam ? 0.2 : 0.035));
        capLua();
        if (luaTo <= 0.18 || xong) clearInterval(hen);
      }, 100);
    }
    function thaMon(k, nut) {
      if (luaTo > 0.55) { H.noi(goc, cb, 'bo', G.doiLua); H.lac(nut); return; }   // lửa còn to: bố nhắc, không tính lỗi
      H.imNoi(goc);
      nut.disabled = true;
      nut.classList.add('bay');
      var r = nut.getBoundingClientRect(), t = oLua.getBoundingClientRect();
      nut.style.setProperty('--bx', (t.left + t.width / 2 - r.left - r.width / 2) + 'px');
      nut.style.setProperty('--by', (t.top + t.height / 2 - r.top - r.height / 2) + 'px');
      con = con.filter(function (x) { return x !== b.mon[k]; });
      H.sau(500, function () {
        am('lua');
        goc.querySelector('.tt-tro').style.setProperty('--tro', (1 - con.length / b.mon.length).toFixed(2));
        luaTo = 1;
        capLua();
        nhoDan();
        if (!con.length) {
          H.goiY(goc, G.doi);
          H.sau(1800, function () { xo.disabled = false; xo.classList.add('goi'); xo.focus({ preventScroll: true }); });
        } else H.goiY(goc, G.thaTiep);
      });
    }
    goc.addEventListener('click', function (e) {
      var n = e.target.closest('.tt-mon');
      if (n && n.classList.contains('tt-rieng')) {
        e.stopPropagation();
        var m = b.tranh[+n.getAttribute('data-r')], s = cb.c1 ? cb.c1() : null;
        H.noi(goc, cb, 'bo', G.chan); H.lac(n);
        if (s && m.tranh) { s.m5 = s.m5 || {}; s.m5.thuTranh = true; cb.luu(); }
        return;
      }
      if (n && !n.disabled && goc.contains(n)) { e.stopPropagation(); thaMon(+n.getAttribute('data-k'), n); }
    });
    xo.addEventListener('click', function (e) {
      e.stopPropagation();
      if (xo.disabled || xong) return;
      xong = true;
      xo.classList.remove('goi');
      xo.classList.add('doi');
      if (window.AmThanh && AmThanh.soi) { AmThanh.soi(true); H.sau(900, function () { AmThanh.soi(false); }); }
      H.sau(500, function () {
        luaTo = 0; capLua();
        oLua.classList.add('tat');
        goc.querySelector('.tt-khoi').classList.add('hoi');
        H.goiY(goc, '');
        H.sau(1300, function () { theXong(goc, G, cb); });
      });
    });
    capLua();
  }

  window.Tao = { chonCho: chonCho, thaCa: thaCa, hoaVang: hoaVang };
})();
