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

  // Logo: mũ đỏ và chữ "Nếp Việt" một dòng; bản chữ kem cho màu tối (anh/logo/, tạo bằng tests/xu_ly_logo_ban_do.py)
  var LOGO = '<img class="logo-sang" src="anh/logo/nep-viet.webp" width="610" height="132" alt="Nếp Việt">' +
    '<img class="logo-toi" src="anh/logo/nep-viet-toi.webp" width="610" height="132" alt="Nếp Việt">';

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
  function dauKhu(tieuDe, ve) {
    return '<header class="dau-trang dau-khu"><a class="nut-icon" href="' + (ve || '#trang-chu') + '" aria-label="Quay lại">' + bt('ve') + '</a>' +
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
  // Tranh bản đồ rộng cho laptop (anh/rong/ban-do-rong.webp, tranh không có chữ): vùng chạm và nhãn tên đảo, tính theo % khung tranh.
  // Nhãn do web vẽ (chữ lấy ở trang-chu.json, mục dao), x, y là tâm nhãn. Không có nhãn Khám phá: đã có nút "Vào khám phá" (.hr-nut).
  var NHAN_DAO_RONG = [
    { id: 'nep-nha', ten: 'nepNha', x: 55, y: 31.5 },
    { id: 'thu-vien', ten: 'thuVien', x: 86, y: 46 },
    { id: 'shop', ten: 'shop', x: 85.5, y: 79 }
  ];
  var DIEM_RONG = [
    { id: 'nep-nha', toi: 'nep-nha', x: 46, y: 13, w: 15, h: 20 },
    { id: 'thu-vien', toi: 'thu-vien', x: 67, y: 17, w: 31, h: 31 },
    { id: 'kham-pha', toi: 'kham-pha', x: 30, y: 33, w: 36, h: 60 },
    { id: 'shop', toi: 'shop', x: 72, y: 52, w: 27.5, h: 34 }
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
        '<img src="anh/rong/ban-do-rong.webp" width="1859" height="846" alt="' + esc(R.moTaTranh) + '">' +
        '<div class="hr-chu"><p class="hr-nhan">' + ghim + esc(R.nhan) + '</p>' +
          '<h1><span>' + esc(TC.tieuDe.dong1) + '</span><em>' + esc(TC.tieuDe.dong2) + '</em></h1>' +
          '<p class="hr-mo">' + esc(R.moTa) + '</p>' +
          '<a class="hr-nut" href="#kham-pha">' + esc(R.nut) + bt('mui-ten') + '</a></div>' +
        DIEM_RONG.map(function (m) {
          var ten = { 'nep-nha': d.nepNha + ', đang khóa', 'thu-vien': d.thuVien, 'kham-pha': d.khamPha, shop: d.shop }[m.id];
          return '<a class="diem" href="#' + m.toi + '" data-dao="' + m.id + '" aria-label="' + esc(ten) + '" style="left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;height:' + m.h + '%"></a>';
        }).join('') +
        NHAN_DAO_RONG.map(function (n) {
          return '<span class="nhan-dao nhan-the nd-' + n.id + (n.id === 'nep-nha' ? ' khoa' : '') + '" aria-hidden="true" style="--nx:' + n.x + ';--ny:' + n.y + '">' +
            (n.id === 'nep-nha' ? bt('khoa') : '') + esc(d[n.ten]) + '</span>';
        }).join('') +
      '</div></section>' +
      '<div class="the-rong rong-only">' +
        '<button type="button" class="tr-the tr-chang tr-su-kien" data-su-kien><img class="sk-anh" src="' + esc(c.anh) + '" alt="">' +
          '<span class="tr-nhan">' + esc(c.nhan) + '</span><b class="tr-ten">' + esc(c.ten) + '</b>' +
          '<span class="tr-nut">' + esc(c.nut) + bt('mui-ten') + '</span></button>' +
        '<div class="tr-the tr-ke-hoach" id="tr-ke-hoach"></div>' +
      '</div>';
  }

  function veTrangChu() {
    var h = homNay();
    var a = AmLich.duongSangAm(h.ngay, h.thang, h.nam);
    var p = TC.postit, d = TC.dao, c = TC.suKien;   // banner sự kiện (thay thẻ Chương 1, chốt 08/12)

    var postit = '<article class="postit" aria-label="Post-it hôm nay"><div class="pi-bang" aria-hidden="true"></div>' +
      '<p class="pi-ngay">' + esc(chuDuong(h)) + ' · ' + esc(chuAm(a)) + '</p>' +
      '<h3>' + esc(p.lichXua.tieuDe) + '</h3>' +
      '<p><b>Nên</b> ' + esc(p.lichXua.nen) + '.</p><p><b>Kiêng</b> ' + esc(p.lichXua.kieng) + '.</p>' +
      '<div class="pi-chan"><span></span>' +   // chữ Nên/Kiêng là mẫu cố định (laMau), chủ dự án chọn không ghi nhãn (08/12)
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
          (conTao != null ? '<small class="ti-them">' + esc(conTao === 0 ? TI.lichAmHomNay : TI.lichAm.replace('{n}', conTao)) + '</small>' : '') :
          t.phu ? '<small>' + esc(t.phu) + '</small>' : '';   // Văn khấn, Mâm lễ: mở trang cẩm nang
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
      '<header class="dau-trang"><a class="logo" href="#trang-chu">' + LOGO + '</a>' +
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
      '<button type="button" class="the-chang the-su-kien" data-su-kien><img class="sk-anh" src="' + esc(c.anh) + '" alt="">' +
        '<span class="tc-nhan">' + esc(c.nhan) + '</span><span class="tc-ten">' + esc(c.ten) + '</span>' +
        '<span class="sk-nut">' + esc(c.nut) + bt('mui-ten') + '</span></button>' +
      veDauRong(d, c) +
      '<div class="duoi-trang"><div class="postit-vung">' + postit + '</div>' +
      '<section class="tien-ich" id="muc-tien-ich"><h2>' + esc(TI.tieuDe) + '</h2><div class="luoi">' + tienIch + '</div></section></div>' +
      '<p class="chan">' + esc(TC.chanTrang) + '</p>';

    // Nút Nhắc tôi: file lịch .ics cho ngày âm của sự kiện trong năm âm sắp tới (đã qua thì sang năm sau)
    function nhacSuKien(n, nut) {
      var h = homNay(), a = AmLich.duongSangAm(h.ngay, h.thang, h.nam);
      var d = AmLich.amSangDuong(n.ngayAm, n.thangAm, a.nam, false);
      if (!d || soNgay(h, d) < 0) d = AmLich.amSangDuong(n.ngayAm, n.thangAm, a.nam + 1, false);
      var hai = function (x) { return (x < 10 ? '0' : '') + x; };
      nut.disabled = true;
      KeHoach.luuIcs(n.tenFile, [{ id: 'khai-an-den-tran-' + d.nam, ten: n.ten, ngay: d.nam + '-' + hai(d.thang) + '-' + hai(d.ngay), gio: n.gio, nhac: n.nhacTruoc, moTa: n.moTa }])
        .then(function (kq) {
          nut.disabled = false;
          if (kq === 'saved') { dongHop(); toast(n.daLuu); } else if (kq === 'loi') { dongHop(); toast(n.khongLuu); }
        });
    }
    // Banner sự kiện: sự kiện chưa làm, chạm vào hiện thẻ Sắp mở
    $('v-trang-chu').querySelectorAll('[data-su-kien]').forEach(function (n) {
      n.addEventListener('click', function () {
        var m = TC.suKien.sapMo;
        moHop('<div class="sk-hop"><img src="' + esc(TC.suKien.anh) + '" alt=""><p class="nhan-nho">' + esc(m.nhan) + '</p><h2>' + esc(m.tieuDe) + '</h2>' +
          '<p>' + esc(m.chu) + '</p><div class="hang-nut"><a class="nut-do-lon" href="#shop/qua-that" data-dong>' + esc(m.nutQua) + bt('mui-ten') + '</a>' +
          (m.nhac && window.KeHoach ? '<button type="button" class="nut-phu sk-nhac">' + bt('lich') + esc(m.nutNhac) + '</button>' : '') +
          '<button type="button" class="nut-phu" data-dong>' + esc(m.dong) + '</button></div></div>', 'hop-su-kien', m.nhan);
        var nhac = document.querySelector('.hop-su-kien .sk-nhac');
        if (nhac) nhac.addEventListener('click', function () { nhacSuKien(m.nhac, nhac); });
      });
    });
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
    var nutThem = k.them ? '<button type="button" class="kh-them-nhanh" data-them-nhanh="' + esc(k.them.dip) + '"' + (k.them.con > 0 ? '' : ' disabled') + '>' +
      (k.them.con > 0 ? '+ ' : '') + esc(k.them.chu) + '</button>' : '';
    var o = $('tc-ke-hoach');
    if (o) o.innerHTML = '<h3>' + esc(T.tieuDe) + '</h3>' + (k.dem ? '<p class="kh-dem">' + k.dem + '</p>' : '') + (k.dong ? '<p>' + k.dong + '</p>' : '') +
      nutThem + '<div class="pi-chan"><span></span><a href="#ke-hoach">' + esc(k.nut) + bt('mui-ten') + '</a></div>';
    var r = $('tr-ke-hoach');
    if (r) r.innerHTML = '<p class="trk-nhan">' + esc(T.nhan) + '</p><h2 class="trk-ten">' + esc(T.tieuDe) + '</h2>' +
      (k.dem ? '<p class="trk-dong kh-dem">' + k.dem + '</p>' : '') + (k.dong ? '<p class="trk-dong">' + k.dong + '</p>' : '') +
      '<div class="trk-hang">' + nutThem + '<a class="trk-nut" href="#ke-hoach">' + esc(k.nut) + '</a></div>';
  }

  // ---------- Khám phá: bản đồ vòng năm và đường ải (kham-pha.js) ----------
  function veKhamPha(phu) { if (window.KhamPha) KhamPha.ve($('v-kham-pha'), phu); }

  // ---------- Lịch ----------
  function veLich() { if (window.LichAm) LichAm.ve($('v-lich'), KH.lich); }   // lich.js: lịch xé từng tháng

  // ---------- Cửa hàng: Tiệm làng Nếp (mockup 03, 30 món nhóm gửi 08/12) và trang quà thật #shop/qua-that (mockup 04) ----------
  // Tab Trang trí nhà: món bày trên kệ gỗ. Tab Trang phục: 5 bộ sưu tập (ảnh mặc trọn bộ + 4 món) và mục Giao diện.
  var tabTiem = null;
  var rongMQ = window.matchMedia ? window.matchMedia('(min-width: 900px)') : null;
  if (rongMQ && rongMQ.addEventListener) rongMQ.addEventListener('change', function () { if (KH && !$('v-shop').hidden && !/qua-that/.test(location.hash)) veShop(); });
  function laCo(d) { return d.coSan || TrangThai.coDo(d.id); }
  function conThieu(S, d, n) { return S.conThieu.replace('{n}', n).replace('{tien}', S.tenTien[d.tien]); }
  function chuCo(S, d) { return d.coSan && !TrangThai.coDo(d.id) ? S.coSan : S.daCo; }
  function giaMon(S, d, t) {
    var co = laCo(d), thieu = co ? 0 : d.gia - (t[d.tien] || 0);
    return '<p class="sp-meta">' + (co ? '<span class="sp-co">' + esc(chuCo(S, d)) + '</span>' : '<span>' + d.gia + ' ' + esc(S.tenTien[d.tien]) + '</span>') +
      '<span aria-hidden="true">·</span><button type="button" class="sp-xem" data-sp="' + esc(d.id) + '">' + esc(S.xemThu) + '</button></p>' +
      (thieu > 0 ? '<p class="sp-thieu">' + esc(conThieu(S, d, thieu)) + '</p>' : '');
  }
  function theMon(S, d, t, noiBat) {
    return '<article class="sp-o"><button type="button" class="sp-hinh" data-sp="' + esc(d.id) + '" aria-label="' + esc(S.xemThu + ': ' + d.ten) + '">' +
      '<img src="' + esc(d.anh) + '" alt="" loading="lazy">' + (noiBat ? '<span class="sp-noi-bat">★ ' + esc(S.nhanNoiBat) + '</span>' : '') + '</button>' +
      '<h3>' + esc(d.ten) + '</h3>' + giaMon(S, d, t) + '</article>';
  }
  function veKe(S, t) {
    var ds = S.do.filter(function (d) { return d.tab === 'trang-tri'; }), moiKe = rongMQ && rongMQ.matches ? 5 : 2, html = '';
    for (var i = 0; i < ds.length; i += moiKe) {
      var hang = ds.slice(i, i + moiKe);
      html += '<div class="ke"><div class="ke-tang" style="background-image:url(' + esc(S.ke) + ');--so:' + moiKe + '">' + hang.map(function (d) {
        return '<button type="button" class="ke-mon" data-sp="' + esc(d.id) + '" aria-label="' + esc(S.xemThu + ': ' + d.ten) + '"><img src="' + esc(d.anh) + '" alt="" loading="lazy">' +
          (d.nhan && d.nhan !== 'Thường' ? '<span class="ke-nhan">' + esc(d.nhan) + '</span>' : '') + '</button>';
      }).join('') + '</div><div class="ke-chu" style="--so:' + moiKe + '">' + hang.map(function (d) {
        return '<div><h3>' + esc(d.ten) + '</h3>' + giaMon(S, d, t) + '</div>';
      }).join('') + '</div></div>';
    }
    return '<div class="ke-ds">' + html + '</div>';
  }
  function veBoSuuTap(S, t) {
    var mon = function (bo) { return S.do.filter(function (d) { return d.bo === bo; }); };
    return S.boSuuTap.map(function (b) {
      return '<section class="bst" aria-label="' + esc(b.ten) + '"><div class="bst-dau"><h2>' + esc(b.ten) + '</h2><p>' + esc(b.phu) + '</p></div>' +
        '<div class="bst-than"><figure class="bst-look"><img src="' + esc(b.look) + '" alt="' + esc(S.matTronBo + ': ' + b.ten) + '" loading="lazy"><figcaption>' + esc(S.matTronBo) + '</figcaption></figure>' +
        '<div class="bst-mon">' + mon(b.id).map(function (d) { return theMon(S, d, t, d.id === b.noiBat); }).join('') + '</div></div>' +
        '<p class="bst-ke">' + esc(b.ke) + (b.nguon ? ' <a href="' + esc(b.nguon.url) + '" target="_blank" rel="noopener">' + esc(S.nguonTk) + '</a>' : '') + '</p></section>';
    }).join('') +
    '<section class="bst bst-gd"><div class="bst-dau"><h2>' + esc(S.giaoDien.ten) + '</h2><p>' + esc(S.giaoDien.phu) + '</p></div>' +
      '<div class="bst-mon">' + mon('giao-dien').map(function (d) { return theMon(S, d, t); }).join('') + '</div></section>';
  }
  function veShop(phu) {
    var S = KH.shop, el = $('v-shop');
    if (phu === 'qua-that') { veQuaThat(S, el); return; }
    if (!tabTiem) tabTiem = S.tab[0].id;
    var B = S.bannerQua, t = TrangThai.lay();
    el.innerHTML = '<div class="chi-dt">' + dauKhu(S.nhan) + '</div>' +
      '<section class="tiem-bang" aria-label="' + esc(B.nhan) + '"><img class="tiem-anh" src="' + esc(S.anh) + '" alt="">' +
        '<div class="tiem-qua"><p class="tvt-keo">' + esc(B.nhan) + '</p><h2>' + esc(B.ten) + '</h2><p>' + esc(B.moTa) + '</p>' +
        '<a class="nut-kem" href="#shop/qua-that">' + esc(B.nut) + '</a></div></section>' +
      '<div class="tvt-dem"><div class="tiem-dau"><h1 class="tvt-tieu-de">' + esc(S.tieuDe) + '</h1>' +
        '<div class="tiem-vi" aria-label="Ví của bạn">' + KhamPha.oTien(t) + '</div></div>' +
      '<div class="tiem-tab" role="tablist">' + S.tab.map(function (b) {
        return '<button type="button" role="tab" class="tiem-tab-nut" data-tab="' + esc(b.id) + '" aria-selected="' + (b.id === tabTiem) + '">' + esc(b.ten) + '</button>';
      }).join('') + '</div><div class="tiem-noi" role="tabpanel">' + (tabTiem === 'trang-tri' ? veKe(S, t) : veBoSuuTap(S, t)) + '</div></div>';
  }
  function veQuaThat(S, el) {
    var Q = S.quaThat;
    el.innerHTML = '<div class="chi-dt">' + dauKhu(Q.tieuDe, '#shop') + '</div>' +
      '<section class="qt"><div class="qt-anh"><img src="' + esc(Q.anh) + '" alt="' + esc(Q.moTaAnh) + '"></div>' +
      '<div class="qt-chu"><p class="tvt-keo">' + esc(Q.nhan) + ' <span aria-hidden="true">/</span> ' + esc(Q.phu) + '</p>' +
      '<h1 class="tvt-tieu-de">' + esc(Q.tieuDe).replace(/\n/g, '<br>') + '</h1><p class="qt-mo">' + esc(Q.moTa) + '</p>' +
      '<ul class="qt-ds">' + Q.sanPham.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<p class="qt-ghi">' + esc(Q.ghi) + '</p>' +
      '<div class="qt-nut"><button type="button" class="nut-do qt-chon">' + esc(Q.nut) + '</button>' +
      '<a class="qt-ve" href="#shop">' + esc(Q.ve) + '</a></div></div></section>';
  }
  // Xem thử một món: ảnh lớn, giá, nút mua
  function xemDo(id) {
    var S = KH.shop, d = S.do.filter(function (o) { return o.id === id; })[0];
    if (!d) return;
    var nut = laCo(d) ? '<button type="button" class="nut-phu" disabled>' + esc(chuCo(S, d)) + '</button>' :
      '<button type="button" class="nut-phu nut-dam sp-mua" data-dau>' + esc(S.mua.replace('{gia}', d.gia).replace('{tien}', S.tenTien[d.tien])) + '</button>';
    // Đồ trang trí chưa mua: thử đặt vào phòng trước
    if (!laCo(d) && d.tab === 'trang-tri' && window.NhaPhong && NhaPhong.coChoDat(KH.nha.phong.bay && KH.nha.phong.bay.cho, d.id)) {
      nut = '<button type="button" class="nut-phu sp-thu" data-dong>' + esc(S.thuDat) + '</button>' + nut;
    }
    var thieu = laCo(d) ? 0 : d.gia - (TrangThai.lay()[d.tien] || 0);
    var bo = d.bo && S.boSuuTap.filter(function (b) { return b.id === d.bo; })[0];
    var moTa = d.moTa ? (d.tab === 'trang-tri' ? '<b>' + esc(S.khiDatVaoNha) + ':</b> ' : '') + esc(d.moTa) : bo ? esc(bo.ten + ' · ' + bo.phu) + (bo.noiBat === d.id ? '. ' + esc(bo.ke) : '') : '';
    var nguon = d.nguon || (bo && bo.noiBat === d.id && bo.nguon);
    var hop = moHop('<div class="sp-lon"><img src="' + esc(d.anh) + '" alt=""></div><h2>' + esc(d.tenDu || d.ten) + '</h2>' +
      (d.nhan && d.nhan !== 'Thường' ? '<p class="sp-nhan-lon">' + esc(d.nhan) + '</p>' : '') +
      (moTa ? '<p class="sp-mo">' + moTa + (nguon ? ' <a href="' + esc(nguon.url) + '" target="_blank" rel="noopener">' + esc(S.nguonTk) + '</a>' : '') + '</p>' : '') +
      '<p class="sp-tb" aria-live="polite">' + (thieu > 0 ? esc(conThieu(S, d, thieu)) : '') + '</p><div class="hang-nut"><button type="button" class="nut-phu" data-dong>' + esc(S.dong) + '</button>' + nut + '</div>', 'hop-sp', d.ten);
    var thu = hop.querySelector('.sp-thu');
    if (thu) thu.addEventListener('click', function () { NhaPhong.thu(d.id); });
    var mua = hop.querySelector('.sp-mua');
    if (mua) mua.addEventListener('click', function () {
      var tb = hop.querySelector('.sp-tb');
      if (!TrangThai.muaDo(d.id, d.gia, d.tien)) { tb.textContent = S.thieuTien.replace('{tien}', S.tenTien[d.tien]); return; }
      if (window.AmThanh) AmThanh.phat('dung');
      tb.textContent = S.muaXong.replace('{ten}', d.ten);
      mua.disabled = true;
      mua.textContent = S.daCo;
      var dong = hop.querySelector('.hang-nut [data-dong]');
      dong.textContent = S.dongXong;
      dong.focus();                                  // nút mua vừa tắt: giữ tiêu điểm trong hộp để Esc vẫn đóng được
      veShop();
    });
  }
  function ganShop() {
    $('v-shop').addEventListener('click', function (e) {
      var tab = e.target.closest('[data-tab]'), sp = e.target.closest('[data-sp]');
      if (tab) { tabTiem = tab.getAttribute('data-tab'); veShop(); var n = $('v-shop').querySelector('[data-tab="' + tabTiem + '"]'); if (n) n.focus(); }
      else if (sp) xemDo(sp.getAttribute('data-sp'));
      else if (e.target.closest('.qt-chon')) {
        var Q = KH.shop.quaThat;
        moHop('<h2>' + esc(Q.datTruocTieuDe) + '</h2><p class="xt-mo">' + esc(Q.datTruoc) + '</p>' +
          '<div class="hang-nut"><button type="button" class="nut-phu nut-dam" data-dong data-dau>' + esc(Q.dong) + '</button></div>', 'hop-sp', Q.datTruocTieuDe);
      }
    });
  }

  // ---------- Thư viện: thư phòng (mockup 13) và trang đọc #thu-vien/<bài> (mockup 14) ----------
  function veThuVien(phu, trang) {
    var T = KH.thuVien, el = $('v-thu-vien'), bai = {}, chuongCua = {}, t = TrangThai.lay();
    var xong = (t.moc && t.moc.xong) || [], daDoc = t.daDoc || [];
    T.bai.forEach(function (b) { bai[b.id] = b; });
    T.chuong.forEach(function (c) { c.bai.forEach(function (id) { chuongCua[id] = c; }); });
    el.onclick = null;
    if (phu && bai[phu] && bai[phu].loai === 'so-tay' && window.SoTay) {      // Sổ tay Nếp: #thu-vien/so-tay-1
      SoTay.trang(el, '<div class="chi-dt">' + dauKhu(T.nhanThuPhong, '#thu-vien') + '</div>',
        '<p class="tvt-keo"><a href="#thu-vien">' + esc(T.nhanThuPhong) + '</a> <span aria-hidden="true">/</span> ' + esc(chuongCua[phu] ? chuongCua[phu].ten : '') + '</p>');
      return;
    }
    if (phu && bai[phu] && bai[phu].loai === 'cam-nang' && window.CamNang) { CamNang.ve(el, bai[phu], T, chuongCua[phu], +trang || 1, dauKhu); return; }   // cuốn cẩm nang: #thu-vien/<cuốn>/<trang>
    if (phu && bai[phu]) { veBaiDoc(T, bai[phu], chuongCua[phu], el); return; }
    el.innerHTML = '<div class="chi-dt">' + dauKhu(T.nhan) + '</div><div class="tvt-dem">' +
      '<p class="tvt-keo rong-only">' + esc(T.nhan) + '</p><h1 class="tvt-tieu-de">' + esc(T.tieuDe) + '</h1>' +
      '<div class="tv-bang"><img src="' + esc(T.anh) + '" alt="' + esc(T.moTaAnh) + '"></div>' +
      '<p class="tv-goi">' + esc(T.cuonXuong) + '</p>' +
      T.chuong.map(function (c) {
        return '<section class="tv-chuong"><h2>' + esc(T.tenChuong.replace('{so}', c.so).replace('{ten}', c.ten)) + '</h2><div class="tv-cuon-ds">' +
          c.bai.map(function (id) {
            var b = bai[id], co = b && (b.loai === 'cam-nang' || b.loai === 'so-tay' || (b.doan && b.doan.length));
            if (!b) return '';
            var moi = c.so === 1 && b.ai != null && xong.indexOf(b.ai) >= 0 && daDoc.indexOf(b.id) < 0;   // qua ải liên quan mà chưa mở bài
            return '<a class="cuon' + (moi ? ' moi' : '') + '" href="#thu-vien/' + esc(b.id) + '"><img src="' + esc(b.anhNho || b.anh) + '" alt="" loading="lazy">' +
              '<span><b>' + esc(b.ten) + '</b><em' + (co ? '' : ' class="dang-viet"') + '>' + esc(b.loai === 'cam-nang' || b.loai === 'so-tay' ? T.camNang.nhanCuon : co ? T.moCuon : T.nhanDangViet) + '</em></span>' +
              (moi ? '<i class="cuon-moi">' + esc(T.nhanMoi) + '</i>' : '') + '</a>';
          }).join('') + '</div></section>';
      }).join('') + '</div>';
  }
  function veBaiDoc(T, b, c, el) {
    var co = b.doan && b.doan.length, choi = '';
    TrangThai.docBai(b.id);
    if (b.ai != null && KH.chuong1.ai[b.ai]) {
      choi = '<a class="nut-xanh nut-vien" href="#kham-pha/c1">' + esc(T.choiAi.replace('{so}', b.ai).replace('{ten}', KH.chuong1.ai[b.ai].ten)) + '</a>';
    } else if (c && c.so > 1) {
      choi = '<a class="nut-xanh nut-vien" href="#kham-pha">' + esc(T.chuongSapMo.replace('{so}', c.so)) + '</a>';
    }
    var chu = co ? b.doan.map(function (d, i) { return (i ? '<hr>' : '') + '<h2>' + esc(d.tieuDe) + '</h2><p>' + esc(d.chu) + '</p>'; }).join('') :
      '<p class="doc-cho">' + esc(T.dangViet) + '</p>';
    el.innerHTML = '<div class="chi-dt">' + dauKhu(T.nhanThuPhong, '#thu-vien') + '</div><div class="tvt-dem">' +
      '<p class="tvt-keo"><a href="#thu-vien">' + esc(T.nhanThuPhong) + '</a> <span aria-hidden="true">/</span> ' + esc(c ? c.ten : '') + '</p>' +
      '<h1 class="tvt-tieu-de">' + esc(b.tieuDe || b.ten) + '</h1>' +
      '<div class="doc"><div class="doc-anh' + (b.anh ? '' : ' nho') + '"><img src="' + esc(b.anh || b.anhNho) + '" alt="' + esc(b.moTaAnh || '') + '"></div>' +
      '<div class="doc-chu">' + chu + '<div class="doc-nut"><a class="nut-xanh" href="#thu-vien">' + esc(T.veThuPhong) + '</a>' + choi + '</div></div></div></div>';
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

  // ---------- Nhà: tab Phòng (#nha) và Diện mạo (#nha/dien-mao, mockup 21) ----------
  var macTam = null;                                  // món đang chọn trong Tủ đồ, chưa lưu
  function veNha(phu, giu) {
    var N = KH.nha, S = KH.shop, t = TrangThai.lay(), el = $('v-nha'), tab = phu === 'dien-mao' ? 'dien-mao' : 'phong';
    var tenTab = N.tab.filter(function (b) { return b.id === tab; })[0].ten;
    var dau = '<div class="chi-dt">' + dauKhu(N.nhan) + '</div><div class="tvt-dem">' +
      '<p class="tvt-keo rong-only">' + esc(N.nhan) + ' <span aria-hidden="true">/</span> ' + esc(tenTab) + '</p>' +
      '<h1 class="tvt-tieu-de">' + esc(tab === 'phong' ? N.phong.tieuDe : N.dienMao.tieuDe) + '</h1>' +
      '<nav class="tiem-tab nha-tab" aria-label="' + esc(N.nhan) + '">' + N.tab.map(function (b) {
        return '<a class="tiem-tab-nut" href="#nha' + (b.id === 'phong' ? '' : '/' + b.id) + '"' + (b.id === tab ? ' aria-current="page"' : '') + '>' + esc(b.ten) + '</a>';
      }).join('') + '</nav>';
    if (tab === 'phong') {
      // Bày đồ trong phòng (js/nha-phong.js)
      NhaPhong.ve(el, { N: N, S: S, dau: dau, conThieu: function (d) { return conThieu(S, d, d.gia - (TrangThai.lay()[d.tien] || 0)); } });
      return;
    }
    // Tủ đồ: chỉ hiện món đã có, gom theo bộ. Mặc đủ 4 món của một bộ thì nhân vật hiện ảnh mặc trọn bộ của bộ đó.
    var D = N.dienMao, ds = S.do.filter(function (d) { return d.tab === 'trang-phuc' && laCo(d); });
    if (!giu || !macTam) macTam = (t.dienMao && t.dienMao.mac ? t.dienMao.mac : D.macSan).filter(function (id) {
      return ds.some(function (d) { return d.id === id; });
    });
    var mac = function (id) { return macTam.indexOf(id) >= 0; };
    var monBo = function (bo) { return S.do.filter(function (d) { return d.bo === bo; }); };
    var boDu = S.boSuuTap.filter(function (b) { return monBo(b.id).every(function (d) { return mac(d.id); }); })[0];
    var nen = boDu ? boDu.look : D.anhKhongDo || D.anh; // có tranh không đồ thì món có sẵn (khăn) vẽ thành lớp
    var chuaHien = !boDu && ds.some(function (d) {
      if (d.o === 'khung') return false;
      var san = D.macSan.indexOf(d.id) >= 0;
      return (mac(d.id) && !san && !d.lop) || (!mac(d.id) && san && !D.anhKhongDo);
    });
    var lop = boDu ? '' : ds.filter(function (d) { return mac(d.id) && d.lop; }).map(function (d) { return '<img class="td-lop" src="' + esc(d.lop) + '" alt="">'; }).join('');
    var dong = function (d) {
      return '<li><span class="td-o"><img src="' + esc(d.anh) + '" alt=""></span><div><b>' + esc(d.ten) + '</b>' +
        '<button type="button" class="td-mac" data-mac="' + esc(d.id) + '" aria-pressed="' + mac(d.id) + '">' + esc(mac(d.id) ? D.dangMac : D.mac) + '</button></div></li>';
    };
    var nhom = S.boSuuTap.concat([S.giaoDien]).map(function (b) {
      var co = ds.filter(function (d) { return d.bo === b.id; });
      if (!co.length) return '';
      var tong = monBo(b.id).length, du = b.id !== 'giao-dien' && co.length === tong;
      return '<li class="td-bo"><span>' + esc(b.id === 'giao-dien' ? b.ten : D.bo.replace('{ten}', b.ten).replace('{co}', co.length)) + '</span>' +
        (du ? '<button type="button" class="td-ca-bo" data-ca-bo="' + esc(b.id) + '">' + esc(D.macCaBo) + '</button>' : '') + '</li>' + co.map(dong).join('');
    }).join('');
    var chiCoSan = ds.every(function (d) { return d.coSan; });
    el.innerHTML = dau + '<div class="td"><div class="td-hinh"><div class="td-nv' + (boDu ? ' td-look' : '') + '"><img src="' + esc(nen) + '" alt="' + esc(boDu ? S.matTronBo + ': ' + boDu.ten : D.moTaAnh) + '">' + lop + '</div></div>' +
      '<div class="td-phai"><h2>' + esc(D.tieuDeDs) + '</h2><ul class="td-ds">' + nhom + '</ul>' +
      (chiCoSan ? '<p class="td-ghi">' + esc(D.chuaCoDo) + ' <a href="#shop">' + esc(D.muaO) + '</a></p>' : '') +
      (chuaHien ? '<p class="td-ghi">' + esc(D.choLop) + '</p>' : '') +
      '<button type="button" class="nut-do td-luu">' + esc(D.luu) + '</button></div></div></div>';
  }
  function ganNha() {
    $('v-nha').addEventListener('click', function (e) {
      var nut = e.target.closest('[data-mac]');
      if (nut) {
        var id = nut.getAttribute('data-mac'), d = KH.shop.do.filter(function (o) { return o.id === id; })[0];
        if (macTam.indexOf(id) >= 0) macTam = macTam.filter(function (x) { return x !== id; });
        else macTam = macTam.filter(function (x) { var o = KH.shop.do.filter(function (m) { return m.id === x; })[0]; return !o || o.o !== d.o; }).concat(id);
        veNha('dien-mao', true);
        var lai = $('v-nha').querySelector('[data-mac="' + id + '"]'); if (lai) lai.focus();
      } else if (e.target.closest('[data-ca-bo]')) {
        var bo = e.target.closest('[data-ca-bo]').getAttribute('data-ca-bo');
        var mon = KH.shop.do.filter(function (d) { return d.bo === bo; });
        var cho = mon.map(function (d) { return d.o; });
        macTam = macTam.filter(function (x) { var o = KH.shop.do.filter(function (m) { return m.id === x; })[0]; return !o || cho.indexOf(o.o) < 0; })
          .concat(mon.map(function (d) { return d.id; }));
        veNha('dien-mao', true);
      } else if (e.target.closest('.td-luu')) {
        TrangThai.luuDienMao(macTam);
        toast(KH.nha.dienMao.daLuu);
      }
    });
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
    if (k === 'nha' && KH) veNha(duong[1]);
    if (k === 'thu-vien' && KH) veThuVien(duong[1], duong[2]);
    if (k === 'shop' && KH) veShop(duong[1]);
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
    var nhanh = e.target.closest('[data-them-nhanh]');
    if (nhanh && window.KeHoach) {
      var n = KeHoach.themNhanh(nhanh.getAttribute('data-them-nhanh'));
      if (n) toast(KH_KE.trangChu.daThem.replace('{n}', n));
      capNhatKeHoach();
    }
    // Chạm lại tab Tiện ích khi đang ở #tien-ich: cuộn lại tới mục
    if (e.target.closest('a[href="#tien-ich"]') && location.hash === '#tien-ich') cuonToi('muc-tien-ich');
  });

  // Thanh menu màn hình rộng: ô tìm kiếm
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
    ganShop();
    ganNha();
    veNepNha();
    chuyenKhu();
    cho.ve = true;
    thuChao();
  }).catch(function () {
    $('v-trang-chu').innerHTML = '<p class="ghi dem">Không tải được nội dung. Nếu bạn mở file trực tiếp trên máy, hãy chạy bằng Live Server hoặc lệnh trong HUONG-DAN.md.</p>';
    chuyenKhu();
  });
})();
