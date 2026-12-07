/*
  lich.js — Trang Lịch âm (#lich), theo mockup "Lịch làng Nếp": lịch xé từng tháng.
    Mỗi ô có ngày dương (chữ to) và ngày âm (chữ đỏ nhỏ; mùng 1 ghi cả tháng, ví dụ 1/1).
    Chạm một ngày: khung bên phải hiện tranh, tên dịp (hoặc ngày âm), ngày dương · ngày âm, nút Thêm vào kế hoạch.
    Vuốt trái: tờ lịch bị xé, sang tháng sau. Vuốt phải: tờ vừa xé trở lại. Hai dòng chữ dưới tờ lịch cũng bấm được.
  Nội dung ở noi-dung/khu.json, mục "lich" (tên ngày lễ theo âm lịch, tranh minh họa).
*/
(function () {
  'use strict';

  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return NV.esc(s); }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function amCua(y, m, d) { return AmLich.duongSangAm(d, m, y); }
  function ngayAmChu(n) { return n === 15 ? 'Rằm' : (n <= 10 ? 'Mùng ' + n : String(n)); }

  var L = null, goc = null, xem = null, chon = null;     // xem: tháng đang xem {nam, thang}; chon: ngày đang chọn {nam, thang, ngay}

  // Dịp của một ngày dương: ngày lễ âm lịch, giao thừa (ngày cuối tháng Chạp), mùng 1 và rằm hằng tháng
  function dipCua(y, m, d) {
    var a = amCua(y, m, d);
    if (!a.nhuan) {
      for (var i = 0; i < L.le.length; i++) if (L.le[i].ngay === a.ngay && L.le[i].thang === a.thang) return { ten: L.le[i].ten, anh: L.le[i].anh, le: true };
      if (a.thang === 12) {
        var mai = new Date(y, m - 1, d + 1), b = amCua(mai.getFullYear(), mai.getMonth() + 1, mai.getDate());
        if (b.ngay === 1 && b.thang === 1) return { ten: L.giaoThua.ten, anh: L.giaoThua.anh, le: true };
      }
    }
    if (a.ngay === 1) return { ten: L.socVong[0] + ' tháng ' + AmLich.tenThang(a.thang), anh: L.anhSocVong, socVong: true };
    if (a.ngay === 15) return { ten: 'Rằm tháng ' + AmLich.tenThang(a.thang), anh: L.anhSocVong, socVong: true };
    return null;
  }

  function veTo() {
    var y = xem.nam, m = xem.thang, dau = (new Date(y, m - 1, 1).getDay() + 6) % 7, so = new Date(y, m, 0).getDate();
    var h = new Date(), oHom = h.getFullYear() === y && h.getMonth() + 1 === m ? h.getDate() : 0;
    var o = '';
    for (var k = 0; k < dau; k++) o += '<span class="ll-o trong" aria-hidden="true"></span>';
    for (var d = 1; d <= so; d++) {
      var a = amCua(y, m, d), dip = dipCua(y, m, d), cn = (dau + d - 1) % 7 === 6;
      var la = chon && chon.nam === y && chon.thang === m && chon.ngay === d;
      o += '<button type="button" class="ll-o' + (cn ? ' cn' : '') + (la ? ' chon' : '') + (d === oHom ? ' hom-nay' : '') + (dip && dip.le ? ' co-le' : '') + '" data-ngay="' + d + '"' +
        ' aria-pressed="' + la + '" aria-label="' + d + ' tháng ' + m + ', ' + esc(ngayAmChu(a.ngay).toLowerCase()) + ' tháng ' + esc(AmLich.tenThang(a.thang)) + (dip ? ', ' + esc(dip.ten) : '') + '">' +
        '<b>' + d + '</b><small>' + (a.ngay === 1 ? '1/' + a.thang + (a.nhuan ? 'N' : '') : a.ngay) + '</small>' + (dip && dip.le ? '<i aria-hidden="true"></i>' : '') + '</button>';
    }
    return '<div class="ll-to" role="group" aria-label="Tháng ' + esc(L.thang[m - 1]) + ' ' + y + '"><div class="ll-dau"><h2>Tháng ' + esc(L.thang[m - 1]) + '</h2><span>' + y + '</span></div>' +
      '<div class="ll-than"><div class="ll-thu">' + L.thu.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="ll-luoi">' + o + '</div>' +
      '<p class="ll-goi"><button type="button" data-lat="1">' + esc(L.xeSau) + '</button><span aria-hidden="true">·</span><button type="button" data-lat="-1">' + esc(L.xeTruoc) + '</button></p></div>' +
      '<span class="ll-goc" aria-hidden="true"></span></div>';
  }

  function veBen() {
    var y = chon.nam, m = chon.thang, d = chon.ngay, a = amCua(y, m, d), dip = dipCua(y, m, d);
    var ten = dip ? dip.ten : ngayAmChu(a.ngay) + ' tháng ' + AmLich.tenThang(a.thang);
    return '<div class="ll-tranh"><img src="' + esc(dip ? dip.anh : L.anhThuong) + '" alt=""></div>' +
      '<h2 class="ll-ten">' + esc(ten) + '</h2>' +
      '<p class="ll-ngay">' + hai(d) + '.' + hai(m) + '.' + y + ' · ' + a.ngay + '/' + a.thang + (a.nhuan ? ' nhuận' : '') + ' ' + esc(L.amLich) + '</p>' +
      '<button type="button" class="ll-them" data-ten="' + esc(dip ? dip.ten : L.viecNgay.replace('{am}', ten.toLowerCase())) + '">' + esc(L.nutThem) + '</button>';
  }

  function ve() {
    goc.innerHTML = '<div class="lich-lang"><p class="ll-vet"><a href="#tien-ich">' + esc(L.vet) + '</a><span aria-hidden="true">/</span><span>' + esc(L.vetLich) + '</span></p>' +
      '<h1 class="ll-tieu-de">' + esc(L.tieuDe) + '</h1>' +
      '<div class="ll-khung"><div class="ll-chong" id="ll-chong">' + veTo() + '</div><aside class="ll-ben" id="ll-ben" aria-live="polite">' + veBen() + '</aside></div>' +
      '<button type="button" class="ll-hoi" id="ll-hoi">' + esc(L.hoi) + '</button></div>';
    ganTo();
    goc.querySelector('#ll-hoi').addEventListener('click', function () {
      NV.moHop('<h2>' + esc(L.hoi) + '</h2><p class="mo-ta">' + esc(L.hoiMoTa) + '</p><button type="button" class="nut-do-lon" data-dong data-dau>Đã hiểu</button>', 'hop-xem-truoc', L.hoi);
    });
    goc.querySelector('#ll-ben').addEventListener('click', function (e) {
      var n = e.target.closest('.ll-them');
      if (!n || !window.KeHoach) return;
      var ten = n.getAttribute('data-ten');
      NV.toast((KeHoach.them({ ten: ten, ngay: new Date(chon.nam, chon.thang - 1, chon.ngay) }) ? L.daThem : L.daCo).replace('{ten}', ten));
    });
  }

  // Tờ lịch: chạm chọn ngày, vuốt để xé hoặc lấy lại tờ vừa xé
  function ganTo() {
    var chong = goc.querySelector('#ll-chong'), to = chong.querySelector('.ll-to'), dang = null;
    to.addEventListener('click', function (e) {
      var l = e.target.closest('[data-lat]');
      if (l) { lat(+l.getAttribute('data-lat')); return; }
      var o = e.target.closest('.ll-o[data-ngay]');
      if (!o || (to.chanDen && Date.now() < to.chanDen)) return;
      chon = { nam: xem.nam, thang: xem.thang, ngay: +o.getAttribute('data-ngay') };
      to.querySelectorAll('.ll-o.chon').forEach(function (c) { c.classList.remove('chon'); c.setAttribute('aria-pressed', 'false'); });
      o.classList.add('chon');
      o.setAttribute('aria-pressed', 'true');
      goc.querySelector('#ll-ben').innerHTML = veBen();
    });
    to.addEventListener('pointerdown', function (e) { dang = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
    to.addEventListener('pointermove', function (e) {
      if (!dang || e.pointerId !== dang.id) return;
      var dx = e.clientX - dang.x;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - dang.y)) to.style.translate = (dx * 0.25).toFixed(1) + 'px 0';
    });
    function tha(e) {
      if (!dang || e.pointerId !== dang.id) return;
      var dx = e.clientX - dang.x, dy = e.clientY - dang.y;
      dang = null;
      to.style.translate = '';
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) { to.chanDen = Date.now() + 400; lat(dx < 0 ? 1 : -1); }
    }
    to.addEventListener('pointerup', tha);
    to.addEventListener('pointercancel', function () { dang = null; to.style.translate = ''; });
    to.addEventListener('keydown', function (e) {
      if (e.key === 'PageDown') { e.preventDefault(); lat(1); }
      if (e.key === 'PageUp') { e.preventDefault(); lat(-1); }
    });
  }

  // huong 1: xé tờ hiện tại, sang tháng sau. huong -1: tờ tháng trước trở lại chồng lịch.
  function lat(huong) {
    var chong = goc.querySelector('#ll-chong'), cu = chong.querySelector('.ll-to');
    var d = new Date(xem.nam, xem.thang - 1 + huong, 1);
    xem = { nam: d.getFullYear(), thang: d.getMonth() + 1 };
    if (huong > 0 && !giam) {
      var bay = cu.cloneNode(true);
      bay.classList.add('xe-di');
      bay.setAttribute('aria-hidden', 'true');
      chong.appendChild(bay);
      setTimeout(function () { bay.remove(); }, 700);
    }
    cu.outerHTML = veTo();
    var moi = chong.querySelector('.ll-to:not(.xe-di)');
    chong.insertBefore(moi, chong.firstChild);
    if (huong < 0 && !giam) moi.classList.add('ve-lai');
    ganTo();
  }

  function veTrang(g, noiDung) {
    goc = g;
    L = noiDung;
    var h = new Date();
    if (!xem) xem = { nam: h.getFullYear(), thang: h.getMonth() + 1 };
    if (!chon) chon = { nam: h.getFullYear(), thang: h.getMonth() + 1, ngay: h.getDate() };
    ve();
  }

  window.LichAm = { ve: veTrang };
})();
