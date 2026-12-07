/*
  app.js — Điều khiển web Nếp Việt (giao diện theo mockup ngày 05/12).
  1. Tải nội dung từ noi-dung/*.json (bạn sửa chữ ở đó, không cần đụng file này).
  2. Vẽ trang chủ và các khu; tranh nằm trong thư mục anh/.
  3. Chuyển khu theo phần # trên đường link: #trang-chu, #kham-pha, #lich, #shop, #thu-vien, #nep-nha.
*/
(function () {
  'use strict';

  var KHU = ['trang-chu', 'kham-pha', 'lich', 'shop', 'thu-vien', 'nep-nha', 'nha', 'ke-hoach', 'choi'];
  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var TC = null; // nội dung trang chủ
  var KH = null; // nội dung các khu
  var KH_KE = null; // nội dung Lập kế hoạch
  var man = document.getElementById('man');

  // ---------- Tiện ích nhỏ ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  var DUONG_NET = {
    'nha': '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
    'la-ban': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    'lich': '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M13.5 13.2a2.6 2.6 0 1 0 0 3.6 2.2 2.2 0 0 1 0-3.6z"/>',
    'tui': '<path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    'sach': '<path d="M4 5.5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5z"/><path d="M12 7v13"/>',
    'cuon': '<path d="M8 4.5h9a2 2 0 0 1 2 2v11"/><path d="M8 4.5a2 2 0 0 0-2 2v12a1.5 1.5 0 0 0 1.5 1.5H17a2 2 0 0 0 2-2"/><path d="M10 9.5h5.5M10 13h5.5M10 16.5h3"/>',
    'kieng': '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
    'mam': '<path d="M3 18.5h18"/><path d="M5 18.5a7 7 0 0 1 14 0"/><path d="M12 11.5V9.5"/><circle cx="12" cy="8.5" r="1"/>',
    'vi': '<rect x="3.5" y="6.5" width="17" height="12" rx="2.5"/><path d="M15 12.5h5.5"/><path d="M6.5 6.5l9-3 1 3"/>',
    'hoi': '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-7l-4 3v-3H5A1.5 1.5 0 0 1 3.5 15V8A1.5 1.5 0 0 1 5 6.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.6"/>',
    'khoa': '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    'tim': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    'mui-ten': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'loa': '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    'loa-tat': '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    'dong-ho': '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    've': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    'so': '<path d="M6 4.5h11a1.5 1.5 0 0 1 1.5 1.5v13.5H7.5A1.5 1.5 0 0 1 6 18z"/><path d="M6 18a1.5 1.5 0 0 1 1.5-1.5h11"/><path d="M12.5 8.5c-1.4 1.2-2 2.6-1.8 4.2M12.5 8.5c.9.6 1.4 1.4 1.4 2.4"/>',
    'dong': '<path d="M6 6l12 12M18 6L6 18"/>',
    'luoi': '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    'nha-nho': '<path d="M6 11V8.5A3.5 3.5 0 0 1 9.5 5h5A3.5 3.5 0 0 1 18 8.5V11"/><path d="M3.5 13a1.75 1.75 0 0 1 3.5 0v2h10v-2a1.75 1.75 0 0 1 3.5 0v5h-17z"/><path d="M6 18v2M18 18v2"/>',
    'que': '<path d="M6.5 10h11l-1.2 10.5h-8.6z"/><path d="M9 10V4.5M12 10V3M15 10V5.5"/><path d="M7 14.5h10"/>',
    'sao': '<path d="M12 3.5l2.4 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.8l-5 2.8 1.2-5.5L4 9.3l5.6-.6z"/>',
    'dau-tich': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'ghim': '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'
  };
  function bt(ten) { return '<svg class="bt" viewBox="0 0 24 24" aria-hidden="true">' + (DUONG_NET[ten] || '') + '</svg>'; }

  // Logo: bông lúa trên ô đỏ son
  var BONG_LUA = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M7.5 22.5C10 17.5 13 11.5 17.5 4.5" fill="none" stroke="#fbf0de" stroke-width="1.6" stroke-linecap="round"/>' +
    '<g fill="#fbf0de"><ellipse cx="9.4" cy="16" rx="1.5" ry="3" transform="rotate(35 9.4 16)"/><ellipse cx="11.6" cy="11.9" rx="1.5" ry="3" transform="rotate(30 11.6 11.9)"/>' +
    '<ellipse cx="14" cy="8.2" rx="1.4" ry="2.8" transform="rotate(25 14 8.2)"/><ellipse cx="13.6" cy="17.6" rx="1.5" ry="3" transform="rotate(65 13.6 17.6)"/>' +
    '<ellipse cx="15.6" cy="13.6" rx="1.5" ry="3" transform="rotate(60 15.6 13.6)"/><ellipse cx="17.6" cy="9.8" rx="1.4" ry="2.8" transform="rotate(55 17.6 9.8)"/>' +
    '<ellipse cx="18.2" cy="5.2" rx="1.3" ry="2.5" transform="rotate(30 18.2 5.2)"/></g></svg>';

  // Ngày tháng
  function homNay() { var d = new Date(); return { ngay: d.getDate(), thang: d.getMonth() + 1, nam: d.getFullYear() }; }
  function thuCua(d) { return THU[new Date(d.nam, d.thang - 1, d.ngay).getDay()]; }
  function chuDuong(d) { return thuCua(d) + ', ' + d.ngay + '/' + d.thang + '/' + d.nam; }
  function ngayAmChu(n) { return n === 15 ? 'rằm' : (n <= 10 ? 'mùng ' + n : String(n)); }
  function chuAm(a) { return ngayAmChu(a.ngay) + ' tháng ' + AmLich.tenThang(a.thang) + (a.nhuan ? ' nhuận' : ''); }
  function soNgay(tu, den) { return Math.round((Date.UTC(den.nam, den.thang - 1, den.ngay) - Date.UTC(tu.nam, tu.thang - 1, tu.ngay)) / 864e5); }

  var giamChuyenDong = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hopToast = null;
  function toast(chu) {
    var t = $('toast');
    t.textContent = chu;
    t.classList.add('hien');
    clearTimeout(hopToast);
    hopToast = setTimeout(function () { t.classList.remove('hien'); }, 2600);
  }

  // Dùng chung với game.js
  // Hộp nổi giữa màn (thẻ xem trước tiện ích, Gieo quẻ). Đóng: nút ×, chạm nền, Esc, hoặc phần tử có data-dong.
  var hopMo = null;
  function moHop(html, lop, nhan) {
    dongHop();
    var nen = document.createElement('div');
    nen.className = 'hop-noi' + (lop ? ' ' + lop : '');
    nen.innerHTML = '<div class="hop-the" role="dialog" aria-modal="true" aria-label="' + esc(nhan || '') + '">' +
      '<button type="button" class="nut-icon hop-dong" aria-label="Đóng" data-dong>' + bt('dong') + '</button>' + html + '</div>';
    document.body.appendChild(nen);
    hopMo = { el: nen, truoc: document.activeElement };
    nen.addEventListener('click', function (e) { if (e.target === nen || e.target.closest('[data-dong]')) dongHop(); });
    nen.addEventListener('keydown', function (e) { if (e.key === 'Escape') dongHop(); });
    (nen.querySelector('[data-dau]') || nen.querySelector('.hop-dong')).focus();
    return nen;
  }
  function dongHop() {
    if (!hopMo) return;
    var h = hopMo;
    hopMo = null;
    h.el.remove();
    if (h.truoc && h.truoc.focus && document.contains(h.truoc)) h.truoc.focus({ preventScroll: true });
  }
  window.NV = { esc: esc, bt: bt, toast: toast, KH: null, moHop: moHop, dongHop: dongHop };

  // Đầu trang của các khu: nút quay lại và tên khu
  function dauKhu(tieuDe) {
    return '<header class="dau-trang dau-khu"><a class="nut-icon" href="#trang-chu" aria-label="Về trang chủ">' + bt('ve') + '</a>' +
      '<h1>' + esc(tieuDe) + '</h1></header>';
  }
  function dangLam(moc) { return '<p class="ghi">' + esc(KH.dangLam.replace('{m}', moc)) + '</p>'; }

  // ---------- Trang chủ ----------
  // Vị trí nhãn tên đảo vẽ sẵn trong tranh bản đồ (% khung tranh). Dùng để làm nhãn "nảy lên" khi chạm.
  var NHAN_DAO = [
    { id: 'nep-nha', x: 13.98, y: 34.19, w: 19.63, h: 4.61 },
    { id: 'thu-vien', x: 73.21, y: 38.03, w: 20.97, h: 5.38 },
    { id: 'kham-pha', x: 33.28, y: 70.17, w: 24.29, h: 5.38 },
    { id: 'shop', x: 69.55, y: 82.97, w: 18.97, h: 5.76 }
  ];
  // Tranh bản đồ rộng cho laptop (anh/rong/ban-do-rong.webp): nhãn tên đảo và vùng chạm, tính theo % khung tranh
  var NHAN_DAO_RONG = [
    { id: 'nep-nha', x: 36.85, y: 19.94, w: 8.01, h: 5.16 },
    { id: 'thu-vien', x: 84.38, y: 36.87, w: 8.01, h: 5.6 },
    { id: 'shop', x: 82.1, y: 75.18, w: 6.45, h: 5.74 }
    // Không có nhãn Khám phá: tranh laptop bỏ nhãn này, đã có nút "Vào khám phá" (.hr-nut)
  ];
  var DIEM_RONG = [
    { id: 'nep-nha', toi: 'nep-nha', x: 28.65, y: 10.04, w: 16.93, h: 25.82 },
    { id: 'thu-vien', toi: 'thu-vien', x: 70.96, y: 17.22, w: 27.99, h: 30.13 },
    { id: 'kham-pha', toi: 'kham-pha', x: 38.41, y: 41.61, w: 25.39, h: 50.22 },
    { id: 'shop', toi: 'shop', x: 71.61, y: 57.39, w: 28.39, h: 41.61 }
  ];
  var KHOA_DA_CHAM = 'nepviet.daChamDao';
  function daChamDao() { try { return localStorage.getItem(KHOA_DA_CHAM) === '1'; } catch (e) { return false; } }

  // Nhãn các đảo lần lượt nảy lên khi vừa vào làng
  function nhanDaoChao() {
    if (giamChuyenDong) return;
    var ds = document.querySelectorAll('.nhan-dao');
    for (var i = 0; i < ds.length; i++) {
      (function (el, k) {
        el.style.animationDelay = (k * 0.14) + 's';
        el.classList.remove('nay'); void el.offsetWidth; el.classList.add('nay');
      })(ds[i], i);
    }
  }

  // Chạm vào đảo: mặt nước gợn, nhãn nảy, rồi mới chuyển khu
  function ganChamDao() {
    var dsBd = document.querySelectorAll('.ban-do, .hr-khung');
    for (var i = 0; i < dsBd.length; i++) ganMotBanDo(dsBd[i]);
  }
  function ganMotBanDo(bd) {
    // Vòng sáng gợi ý tới lần chạm đầu: điện thoại ở nhãn Khám phá, laptop ở nút "Vào khám phá"
    if (!daChamDao()) { var goi = bd.querySelector('.nd-kham-pha, .hr-nut'); if (goi) goi.classList.add('goi'); }
    bd.addEventListener('click', function (e) {
      var a = e.target.closest('.diem');
      var nut = e.target.closest('.hr-nut');
      if (!a && !nut) return;
      try { localStorage.setItem(KHOA_DA_CHAM, '1'); } catch (er) { /* bỏ qua */ }
      var goiDs = document.querySelectorAll('.nhan-dao.goi, .hr-nut.goi');
      for (var k = 0; k < goiDs.length; k++) goiDs[k].classList.remove('goi');
      if (!a || giamChuyenDong) return;      // nút và chế độ giảm chuyển động: để link tự chuyển            // để link tự chuyển như bình thường
      e.preventDefault();
      var hop = bd.getBoundingClientRect();
      var x = (e.clientX || hop.left + hop.width / 2) - hop.left, y = (e.clientY || hop.top + hop.height / 2) - hop.top;
      var gon = document.createElement('span');
      gon.className = 'gon-nuoc';
      gon.style.left = x + 'px'; gon.style.top = y + 'px';
      gon.innerHTML = '<i></i><i></i>';
      bd.appendChild(gon);
      setTimeout(function () { gon.remove(); }, 900);
      var nhan = bd.querySelector('.nd-' + a.getAttribute('data-dao'));
      if (nhan) { nhan.style.animationDelay = '0s'; nhan.classList.remove('nay'); void nhan.offsetWidth; nhan.classList.add('nay'); }
      var den = a.getAttribute('href');
      setTimeout(function () { location.hash = den; }, 430);
    });
  }

  // Đầu trang cho màn hình rộng: bản đồ ngang, chữ đặt bên trái tranh, hai thẻ bên dưới (mockup laptop)
  function veDauRong(d, c) {
    var R = TC.rong;
    var ghim = '<svg class="hr-ghim" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12z" fill="#a3240a"/><circle cx="12" cy="10" r="2.6" fill="#fbf0de"/></svg>';
    return '<section class="hero-rong rong-only" aria-label="Bản đồ làng Nếp"><div class="hr-khung">' +
        '<img src="anh/rong/ban-do-rong.webp" width="1536" height="697" alt="' + esc(R.moTaTranh) + '">' +
        '<div class="hr-chu"><p class="hr-nhan">' + ghim + esc(R.nhan) + '</p>' +
          '<h1><span>' + esc(TC.tieuDe.dong1) + '</span><em>' + esc(TC.tieuDe.dong2) + '</em></h1>' +
          '<p class="hr-mo">' + esc(R.moTa) + '</p>' +
          '<a class="hr-nut" href="#kham-pha">' + esc(R.nut) + bt('mui-ten') + '</a></div>' +
        DIEM_RONG.map(function (m) {
          var ten = { 'nep-nha': d.nepNha + ', đang khóa', 'thu-vien': d.thuVien, 'kham-pha': d.khamPha, shop: d.shop }[m.id];
          return '<a class="diem" href="#' + m.toi + '" data-dao="' + m.id + '" aria-label="' + esc(ten) + '" style="left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;height:' + m.h + '%"></a>';
        }).join('') +
        NHAN_DAO_RONG.map(function (n) {
          return '<span class="nhan-dao nd-rong nd-' + n.id + '" aria-hidden="true" style="--nx:' + n.x + ';--ny:' + n.y + ';--nw:' + n.w + ';--nh:' + n.h + '"></span>';
        }).join('') +
      '</div></section>' +
      '<div class="the-rong rong-only">' +
        '<a class="tr-the tr-chang" href="#kham-pha"><img src="anh/rong/the-chang.webp" width="964" height="222" alt="">' +
          '<span class="tr-nhan">' + esc(c.nhan) + '</span><b class="tr-ten">' + esc(c.ten) + '</b>' +
          '<span class="tr-nut">' + esc(R.nutChang) + bt('mui-ten') + '</span></a>' +
        '<div class="tr-the tr-ke-hoach" id="tr-ke-hoach"></div>' +
      '</div>';
  }

  function veTrangChu() {
    var h = homNay();
    var a = AmLich.duongSangAm(h.ngay, h.thang, h.nam);
    var p = TC.postit, d = TC.dao, c = TC.chang1;

    var postit = '<article class="postit" aria-label="Post-it hôm nay"><div class="pi-bang" aria-hidden="true"></div>' +
      '<p class="pi-ngay">' + esc(chuDuong(h)) + ' · ' + esc(chuAm(a)) + '</p>' +
      '<h3>' + esc(p.lichXua.tieuDe) + '</h3>' +
      '<p><b>Nên</b> ' + esc(p.lichXua.nen) + '.</p><p><b>Kiêng</b> ' + esc(p.lichXua.kieng) + '.</p>' +
      '<div class="pi-chan"><span>' + (p.laMau ? 'Nội dung mẫu, chờ duyệt' : '') + '</span>' +
      '<a href="#lich">' + esc(p.nutXemThang) + bt('mui-ten') + '</a></div>' +
      '<div class="pi-cat"></div><div id="tc-ke-hoach"></div></article>';

    // Tiện ích: Lịch âm hiện ngày âm hôm nay và số ngày tới ông Táo; Gieo quẻ mở hộp quẻ; ô "Sắp có" mở thẻ xem trước
    var TI = TC.tienIch;
    var ongTao = AmLich.amSangDuong(23, 12, a.nam, false);
    if (ongTao && soNgay(h, ongTao) < 0) ongTao = AmLich.amSangDuong(23, 12, a.nam + 1, false);
    var conTao = ongTao ? soNgay(h, ongTao) : null;
    var tienIch = TI.danhSach.map(function (t) {
      if (t.toi) {
        var phu = t.id === 'lich-am' ? '<small>' + esc(chuAm(a)) + '</small>' +
          (conTao != null ? '<small class="ti-them">' + esc(conTao === 0 ? TI.lichAmHomNay : TI.lichAm.replace('{n}', conTao)) + '</small>' : '') : '';
        return '<a class="ti ti-song" href="#' + esc(t.toi) + '">' + bt(t.bieuTuong) + esc(t.ten) + phu + '</a>';
      }
      if (t.mo) {
        var q = window.GieoQue ? GieoQue.homNay() : null;
        return '<button type="button" class="ti ti-song" data-mo="' + esc(t.mo) + '">' + bt(t.bieuTuong) + esc(t.ten) +
          '<small id="ti-que-phu" data-mau="' + esc(TI.queHomNay) + '">' + esc(q ? TI.queHomNay.replace('{so}', q.so) : TI.queChuaGieo) + '</small></button>';
      }
      return '<button type="button" class="ti ti-sap" data-xem="' + esc(t.id) + '">' + bt(t.bieuTuong) + esc(t.ten) + '<small>' + esc(TI.nhanSapCo) + '</small></button>';
    }).join('');

    $('v-trang-chu').innerHTML =
      '<header class="dau-trang"><a class="logo" href="#trang-chu"><span class="logo-o">' + BONG_LUA + '</span><span class="logo-chu">Nếp Việt</span></a>' +
      '<button class="nut-icon" id="mo-tim" type="button" aria-label="Tìm kiếm" aria-expanded="false" aria-controls="tim">' + bt('tim') + '</button></header>' +
      '<form class="tim" id="tim" role="search" hidden><input id="tim-o" type="search" aria-label="Tìm kiếm" placeholder="' + esc(TC.timKiem.goiY) + '" autocomplete="off">' +
      '<button type="submit" aria-label="Tìm">' + bt('tim') + '</button></form><p class="tim-tb" id="tim-tb" hidden></p>' +
      '<div class="ban-do"><img src="anh/ban-do-lang-nep.webp" width="601" height="781" alt="' + esc(d.moTaTranh) + '">' +
      '<h1 class="tieu-de-lon"><span>' + esc(TC.tieuDe.dong1) + '</span><em>' + esc(TC.tieuDe.dong2) + '</em></h1>' +
      '<a class="diem diem-nep-nha" href="#nep-nha" data-dao="nep-nha" aria-label="' + esc(d.nepNha) + ', đang khóa"></a>' +
      '<a class="diem diem-thu-vien" href="#thu-vien" data-dao="thu-vien" aria-label="' + esc(d.thuVien) + '"></a>' +
      '<a class="diem diem-kham-pha" href="#kham-pha" data-dao="kham-pha" aria-label="' + esc(d.khamPha) + '"></a>' +
      '<a class="diem diem-shop" href="#shop" data-dao="shop" aria-label="' + esc(d.shop) + '"></a>' +
      NHAN_DAO.map(function (n) {
        return '<span class="nhan-dao nd-' + n.id + '" aria-hidden="true" style="--nx:' + n.x + ';--ny:' + n.y + ';--nw:' + n.w + ';--nh:' + n.h + '"></span>';
      }).join('') + '</div>' +
      '<a class="the-chang" href="#kham-pha"><span class="tc-nhan">' + esc(c.nhan) + '</span><span class="tc-ten">' + esc(c.ten) + '</span>' +
      '<img class="tc-ca" src="anh/ca-chep.webp" width="127" height="143" alt=""><span class="tc-mui">' + bt('mui-ten') + '</span></a>' +
      veDauRong(d, c) +
      '<div class="duoi-trang"><div class="postit-vung">' + postit + '</div>' +
      '<section class="tien-ich" id="muc-tien-ich"><h2>' + esc(TI.tieuDe) + '</h2><div class="luoi">' + tienIch + '</div></section></div>' +
      '<p class="chan">' + esc(TC.chanTrang) + '</p>';

    $('mo-tim').addEventListener('click', function () {
      var f = $('tim'), mo = f.hidden;
      f.hidden = !mo;
      this.setAttribute('aria-expanded', String(mo));
      if (mo) $('tim-o').focus(); else $('tim-tb').hidden = true;
    });
    $('tim').addEventListener('submit', function (e) {
      e.preventDefault();
      var tb = $('tim-tb');
      tb.textContent = TC.timKiem.chuaCo;
      tb.hidden = false;
    });
    ganChamDao();
    capNhatKeHoach();
  }

  // Thẻ Lập kế hoạch trên trang chủ (post-it trên điện thoại, thẻ bên phải trên laptop)
  function capNhatKeHoach() {
    if (!window.KeHoach || !KH_KE) return;
    var T = KH_KE.trangChu, k = KeHoach.theTrangChu();
    var o = $('tc-ke-hoach');
    if (o) o.innerHTML = '<h3>' + esc(T.tieuDe) + '</h3><p>' + k.dong + '</p>' +
      '<div class="pi-chan"><span></span><a href="#ke-hoach">' + esc(k.nut) + bt('mui-ten') + '</a></div>';
    var r = $('tr-ke-hoach');
    if (r) r.innerHTML = '<p class="trk-nhan">' + esc(T.nhan) + '</p><h2 class="trk-ten">' + esc(T.tieuDe) + '</h2>' +
      '<p class="trk-dong">' + k.dong + '</p><a class="trk-nut" href="#ke-hoach">' + esc(k.nut) + '</a>';
  }

  // ---------- Khám phá: bản đồ vòng năm và đường ải (kham-pha.js) ----------
  function veKhamPha(phu) { if (window.KhamPha) KhamPha.ve($('v-kham-pha'), phu); }

  // ---------- Lịch ----------
  function veLich() { if (window.LichAm) LichAm.ve($('v-lich'), KH.lich); }   // lich.js: lịch xé từng tháng

  // ---------- Shop ----------
  var THUOC_GO = '<svg viewBox="0 0 76 76" aria-hidden="true"><g transform="rotate(16 38 38)"><rect x="28" y="4" width="20" height="64" rx="3" fill="#b4794e"/>' +
    '<rect x="28" y="4" width="6" height="64" rx="2" fill="#9a6440"/><path d="M48 12h-7M48 19h-5M48 26h-7M48 33h-5M48 40h-7M48 47h-5M48 54h-7" stroke="#5c3418" stroke-width="1.6"/>' +
    '<path d="M38 68v6" stroke="#aa2605" stroke-width="2"/><circle cx="38" cy="75" r="2.6" fill="#aa2605"/></g></svg>';
  function veShop() {
    var S = KH.shop;
    var sp = S.sanPham.map(function (s) {
      var anh = s.anh ? '<img src="' + esc(s.anh) + '" alt="">' : THUOC_GO;
      return '<article class="sp"><div class="sp-anh">' + anh + '</div><div><h3>' + esc(s.ten) + '</h3><p>' + esc(s.moTa) + '</p></div></article>';
    }).join('');
    $('v-shop').innerHTML = dauKhu(S.tieuDe) + '<div class="dem"><p class="mo-dau">' + esc(S.moTa) + '</p>' +
      '<div class="sp-luoi">' + sp + '</div>' +
      '<div class="dong-khoa">' + bt('khoa') + '<div><b>' + esc(S.chuanBi) + '</b></div></div>' +
      '<div class="dong-khoa">' + bt('khoa') + '<div><b>' + esc(S.collab) + '</b></div></div>' +
      '<p class="ghi">' + esc(S.trangThai) + '</p></div>';
  }

  // ---------- Thư viện: Góc vỡ lẽ ----------
  function veThuVien() {
    var T = KH.thuVien;
    var ds = T.the.map(function (t) {
      return '<div class="dong-khoa">' + bt('khoa') + '<div><span class="tuong-la">' + esc(T.nhanTuongLa) + '</span>' +
        '<b>' + esc(t.tuongLa) + '</b><span>' + esc(T.moO.replace('{n}', t.moc)) + '</span></div></div>';
    }).join('');
    $('v-thu-vien').innerHTML = dauKhu(T.tieuDe) + '<div class="dem"><p class="mo-dau">' + esc(T.moTa) + '</p><div>' + ds + '</div>' +
      '<p class="ghi">' + esc(T.chuDeKhac) + '</p>' + dangLam('M5') + '</div>';
  }

  // ---------- Nếp Nhà (lập kế hoạch, nay nằm trong Tiện ích) ----------
  function veNepNha() {
    var N = KH.nepNha;
    $('v-nep-nha').innerHTML = dauKhu(N.tieuDe) + '<div class="dem">' +
      '<div class="phong"><img src="anh/nep-nha.webp" width="185" height="80" alt="Căn nhà nhỏ của bà trên đồi">' +
      '<div class="phong-khoa"><span>' + bt('khoa') + esc(N.trangThai) + '</span></div></div>' +
      '<p class="mo-dau">' + esc(N.moTa) + '</p>' + dangLam('M5') + '</div>';
  }

  // Thẻ xem trước của tiện ích sắp có
  function xemTruoc(id) {
    var TI = TC.tienIch, t = TI.danhSach.filter(function (o) { return o.id === id; })[0];
    if (!t) return;
    moHop('<span class="xt-bt">' + bt(t.bieuTuong) + '</span><p class="xt-nhan">' + esc(TI.xemTruoc.nhan.replace('{ban}', t.ban || 'sau')) + '</p>' +
      '<h2>' + esc(t.ten) + '</h2><p class="xt-mo">' + esc(t.moTa || '') + '</p>' +
      '<div class="hang-nut"><button type="button" class="nut-phu" data-dong data-dau>' + esc(TI.xemTruoc.nutDong) + '</button>' +
      '<a class="nut-phu nut-dam" href="#kham-pha/c1" data-dong>' + esc(TI.xemTruoc.nutGame) + bt('mui-ten') + '</a></div>', 'hop-xem-truoc', t.ten);
  }

  // ---------- Nhà ----------
  function veNha() {
    var N = KH.nha, t = TrangThai.lay();
    $('v-nha').innerHTML = dauKhu(N.tieuDe) + '<div class="dem">' +
      '<div class="nha-anh"><img src="anh/nha/phong-1.webp" width="1920" height="1080" alt="Căn phòng nhà tranh vách đất, còn trống">' +
      '<span class="nha-tien">' + KhamPha.oTien(t) + '</span>' +
      '<span class="nha-khoa">' + bt('khoa') + esc(N.trangThai) + '</span></div>' +
      '<p class="mo-dau">' + esc(N.moTa) + '</p>' +
      '<a class="nut-phu nha-ch" href="#shop">' + esc(N.cuaHang) + bt('mui-ten') + '</a></div>';
  }

  // ---------- Chuyển khu theo # ----------
  function chuyenKhu() {
    var duong = location.hash.replace('#', '').split('/'), k = duong[0], tab = k;
    // #tien-ich (tab trên điện thoại): mở trang chủ rồi cuộn tới mục Tiện ích
    var neo = k === 'tien-ich' ? 'muc-tien-ich' : null;
    if (KHU.indexOf(k) < 0) k = 'trang-chu';
    if (!neo) tab = k;
    dongHop();
    var choi = k === 'choi';
    document.body.classList.toggle('dang-choi', choi);
    var lop = $('so-lop-chung'); if (lop && !lop.hidden) { lop.hidden = true; lop.innerHTML = ''; }
    KHU.forEach(function (ten) { if (ten !== 'choi') $('v-' + ten).hidden = ten !== k; });
    if (choi) Choi.mo(); else Choi.dong();
    if (k === 'kham-pha' && KH) veKhamPha(duong[1]);
    if (k === 'nha' && KH) veNha();
    if (k === 'ke-hoach' && KH_KE) KeHoach.ve($('v-ke-hoach'), dauKhu(KH_KE.tieuDe));
    if (k === 'trang-chu') capNhatKeHoach();
    if (k === 'ke-hoach') tab = 'tien-ich';
    var tabs = document.querySelectorAll('.tab a, .nav-lien a');
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute('data-khu') === tab) tabs[i].setAttribute('aria-current', 'page');
      else tabs[i].removeAttribute('aria-current');
    }
    man.scrollTop = 0;
    if (neo) cuonToi(neo);
  }
  function cuonToi(id) {
    var el = $(id);
    if (el) requestAnimationFrame(function () { el.scrollIntoView({ behavior: giamChuyenDong ? 'auto' : 'smooth', block: 'start' }); });
  }

  // ---------- Khởi động ----------
  var oBt = document.querySelectorAll('[data-bt]');
  for (var i = 0; i < oBt.length; i++) oBt[i].innerHTML = bt(oBt[i].getAttribute('data-bt'));

  document.addEventListener('click', function (e) {
    if (!TC) return;
    var xem = e.target.closest('[data-xem]'), mo = e.target.closest('[data-mo]');
    if (xem) xemTruoc(xem.getAttribute('data-xem'));
    if (mo && mo.getAttribute('data-mo') === 'gieo-que' && window.GieoQue) GieoQue.mo();
    // Chạm lại tab Tiện ích khi đang ở #tien-ich: cuộn lại tới mục
    if (e.target.closest('a[href="#tien-ich"]') && location.hash === '#tien-ich') cuonToi('muc-tien-ich');
  });

  // Thanh menu màn hình rộng: logo và ô tìm kiếm
  var oLogo = document.querySelector('[data-logo]');
  if (oLogo) oLogo.innerHTML = BONG_LUA;
  $('nav-tim').addEventListener('click', function () {
    var f = $('nav-tim-o'), mo = f.hidden;
    f.hidden = !mo;
    this.setAttribute('aria-expanded', String(mo));
    if (mo) { if (TC) $('nav-tim-chu').placeholder = TC.timKiem.goiY; $('nav-tim-chu').focus(); }
  });
  $('nav-tim-o').addEventListener('submit', function (e) {
    e.preventDefault();
    if (TC) toast(TC.timKiem.chuaCo);
  });
  window.addEventListener('hashchange', chuyenKhu);

  // ---------- Màn mở cổng làng (mỗi phiên một lần, chỉ khi vào từ trang chủ) ----------
  var cho = { ve: false, cong: false, da: false };
  function thuChao() {
    if (!cho.ve || !cho.cong || cho.da) return;
    cho.da = true;
    var k = location.hash.replace('#', '');
    if (!k || k === 'trang-chu') nhanDaoChao();
  }
  function moCong() {
    var el = $('mo-cong'), k = location.hash.replace('#', ''), daXem = false;
    try { daXem = sessionStorage.getItem('nepviet.moCong') === '1'; } catch (e) { /* bỏ qua */ }
    if (!el || daXem || giamChuyenDong || (k && k !== 'trang-chu')) { if (el) el.remove(); cho.cong = true; return; }
    try { sessionStorage.setItem('nepviet.moCong', '1'); } catch (e) { /* bỏ qua */ }
    el.hidden = false;
    var daKet = false;
    var hen = [
      setTimeout(function () { el.classList.add('he'); }, 450),
      setTimeout(function () { el.classList.add('mo'); }, 950),
      setTimeout(ket, 2350)
    ];
    function ket() {
      if (daKet) return;
      daKet = true;
      hen.forEach(clearTimeout);
      el.classList.add('mo', 'tat');
      setTimeout(function () { el.remove(); cho.cong = true; thuChao(); }, 420);
    }
    el.addEventListener('click', ket);
  }
  moCong();

  Promise.all([
    fetch('noi-dung/trang-chu.json').then(function (r) { return r.json(); }),
    fetch('noi-dung/khu.json').then(function (r) { return r.json(); }),
    fetch('noi-dung/ke-hoach.json').then(function (r) { return r.json(); })
  ]).then(function (kq) {
    TC = kq[0];
    KH = kq[1];
    KH_KE = kq[2];
    if (window.KeHoach) KeHoach.datNoiDung(KH_KE);
    window.NV.KH = KH;
    veTrangChu();
    veLich();
    veShop();
    veThuVien();
    veNepNha();
    chuyenKhu();
    cho.ve = true;
    thuChao();
  }).catch(function () {
    $('v-trang-chu').innerHTML = '<p class="ghi dem">Không tải được nội dung. Nếu bạn mở file trực tiếp trên máy, hãy chạy bằng Live Server hoặc lệnh trong HUONG-DAN.md.</p>';
    chuyenKhu();
  });
})();
