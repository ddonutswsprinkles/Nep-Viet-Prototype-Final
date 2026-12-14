/*
  game.js — Bộ chạy game Chương 1 (khu #choi).
  Mỗi ải là một file kịch bản noi-dung/chang1/moc-{số ải}.json; dữ liệu chung ở noi-dung/chang1/chung.json.
  Ải đang chơi và bước đang đứng lưu ở TrangThai (moc.dang, moc.buoc). moc.buoc = -1: bắt đầu lại từ đầu câu chuyện.
  Mỗi bước trong kịch bản có "loai":
    mo-dau, avatar, ho-so, the-ten   màn mở đầu và hồ sơ
    ke, noi, chon                    lời kể, lời thoại (người nói đứng giữa màn), lựa chọn
    tin-nhan, cham, keo              tin nhắn điện thoại, chạm vật có dấu sáng, kéo vật tới chỗ đích
    nhan, album                      nhận đồ vào túi, xem album ảnh của nhà
    don-ban-tho                      trò dọn bàn thờ: nhấc xuống khay, lau, đặt lại theo ảnh
    chon-do, chon-ca                 đi chợ (Ải 2): chọn đồ ở quầy, chọn cá khỏe; sổ chợ gạch món, phong bì trừ tiền (tro-nho.js)
    nau, bay-mam                     làm mâm (Ải 3): bốn trò nấu, bày mâm theo ảnh (tro-nho.js, ban-tho.js)
    dau-go, dong-dau, ghi-so         giới thiệu Dấu Nếp, bà đóng dấu, ghi một dòng vào Sổ Nếp
    nhiem-vu, ket-ai                 giao việc, màn qua ải (sao, xu, kim cương, ô Góc vỡ lẽ vừa mở)
    dem-dau, mo-hop, ket-chuong      Ải 6: bà đếm Dấu Nếp, mở hộp đồ cũ (ket-chuong.js), màn hết chương
  Kể chuyện bằng tranh:
    Mỗi cảnh là một tranh 16:9 phủ kín sân khấu. "khung": [x, y, z] là máy quay: nhìn vào điểm x%, y% của tranh,
    phóng z lần (1 = thấy cả tranh trên laptop). Đặt "khung" ở bước nào thì máy quay lia tới đó ở bước ấy.
    Cảnh có thể có "tienCanh" (ảnh PNG lớp trước, trượt nhanh hơn nền), "hieuUng" (la-roi, nang, bui) và "khoi" [x, y] (khói hương).
  Tiến độ lưu qua trang-thai.js sau mỗi bước, nên tắt web mở lại vẫn chơi tiếp được.
*/
(function () {
  'use strict';

  var goc = document.getElementById('v-choi');
  var C = null, M = null, dangTai = null;
  var canhDangHien = null, dangGo = null, buocDangVe = -1;
  var lopHien = null, khungHien = null, theoDoiCo = null;

  function NV() { return window.NV; }
  function esc(s) { return NV().esc(s); }
  function bt(t) { return NV().bt(t); }
  function $(id) { return document.getElementById(id); }
  function T() { return TrangThai.lay(); }
  var giamChuyenDong = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tải nội dung ----------
  var daTai = {};
  function json(duong) { return fetch(duong).then(function (r) { if (!r.ok) throw new Error(duong); return r.json(); }); }
  function tai(so) {
    if (so == null) so = T().moc.dang || 0;
    if (!dangTai) dangTai = json('noi-dung/chang1/chung.json').then(function (d) { C = d; });
    if (!daTai[so]) daTai[so] = json('noi-dung/chang1/moc-' + so + '.json');
    return Promise.all([dangTai, daTai[so]]).then(function (kq) { M = kq[1]; });
  }

  // Thay {ten}, {lang}, {queNoi} bằng thông tin người chơi
  // "Miền Bắc" -> "miền Bắc": chỉ hạ chữ cái đầu
  function thuongDau(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  function thay(s) {
    var t = T(), p = t.player || {};
    var vChoi = C.vung[t.ban] || C.vung.bac, vQue = C.vung[p.region] || C.vung.bac;
    return String(s == null ? '' : s)
      .replace(/\{ten\}/g, p.ten || 'bạn')
      .replace(/\{lang\}/g, vChoi.lang)
      .replace(/\{queNoi\}/g, thuongDau(vQue.ten));
  }

  // ---------- Hình nhỏ dùng chung ----------
  function conDau(ten, mau, co) {
    return '<svg class="con-dau' + (co ? ' co' : '') + '" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-8 32 32)">' +
      '<circle cx="32" cy="32" r="28" fill="' + mau + '" fill-opacity="' + (co ? '.14' : '0') + '" stroke="' + mau + '" stroke-width="2.6"' + (co ? '' : ' stroke-dasharray="5 4"') + '/>' +
      '<circle cx="32" cy="32" r="23" fill="none" stroke="' + mau + '" stroke-width="1.2"/>' +
      '<text x="32" y="37" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="14" fill="' + mau + '">' + esc(ten) + '</text></g></svg>';
  }
  // ---------- Khung chơi ----------
  function veKhung() {
    goc.innerHTML =
      '<div class="choi" id="c-choi">' +
        '<header class="choi-tren">' +
          '<a class="nut-icon" href="#kham-pha/c1" aria-label="' + esc(C.thanhTren.tamNghi) + '">' + bt('ve') + '</a>' +
          '<div class="choi-ten"><span>Chương 1 · Ải ' + M.so + '</span><b>' + esc(M.ten) + '</b></div>' +
          (M.dongHo ? '<span class="choi-gio" id="c-gio" title="' + esc(C.thanhTren.gio) + '"></span>' : '') +
          '<span class="choi-hk" id="c-hk" hidden></span>' +
          (window.AmThanh ? '<button class="nut-icon" id="c-am" type="button"></button>' : '') +
          '<button class="nut-icon" id="c-mo-so" type="button" aria-label="' + esc(C.thanhTren.moSo) + '">' + bt('so') + '</button>' +
        '</header>' +
        '<div class="san-khau" id="c-san"><div class="canh-ds" id="c-canh"></div><div class="nguoi-noi" id="c-nguoi" aria-hidden="true"></div>' +
          '<span class="ten-canh" id="c-ten-canh"></span>' +
          '<div class="loi-ke" id="c-ke" hidden><p class="nhan-nho" id="c-ke-nhan" hidden></p><p id="c-ke-chu"></p>' + hintTiep() + '</div>' +
          '<div class="bong-bong" id="c-bb" hidden></div>' +
          '<button class="nut-di" id="c-nut-di" type="button" hidden></button></div>' +
        '<div class="the-choi" id="c-the"></div>' +
      '</div>';
    canhDangHien = null; lopHien = null; nguoiHien = null; DI = null;
    veHoaKhi();
    $('c-mo-so').addEventListener('click', moSo);
    if ($('c-am')) {
      veNutAm();
      $('c-am').addEventListener('click', function () { AmThanh.datBat(!AmThanh.batKhong()); veNutAm(); });
    }
    $('c-san').addEventListener('click', function (e) {
      if (e.target.closest('.diem-vat, .nut-di, .bong-bong button, .tro-ban-tho, .tro-game')) return;
      if (DI && DI.choDi) { DI.choDi(e); return; }       // bước được đi lại: chạm đất để đi
      bamTiep();
    });
    // Đổi cỡ cửa sổ hay xoay máy: đặt lại máy quay ngay, không lia
    if (theoDoiCo) theoDoiCo.disconnect();
    if (window.ResizeObserver) {
      theoDoiCo = new ResizeObserver(function () { datKhung(khungHien, true); });
      theoDoiCo.observe($('c-san'));
    }
  }

  // ---------- Màn hình điện thoại giả (Chương 1 làm lại): vuốt tới cuối thì tính là đã đọc ----------
  // D: { luu (đường dẫn đặt true khi đọc tới cuối), nut, ung (tên ứng dụng), tin [{tu, chu}] (tin nhắn trước bài), bao, tieuDe, ghiChu,
  //      doan [đoạn], nguon {ten, url}, cuoi {ai, chu} (câu người nhà nói khi đọc xong), dong }
  function moDienThoai(D, sau) {
    var nen = document.createElement('div');
    nen.className = 'dt-gia';
    nen.setAttribute('role', 'dialog');
    nen.setAttribute('aria-modal', 'true');
    nen.setAttribute('aria-label', D.nut);
    var nv = D.cuoi ? C.nhanVat[D.cuoi.ai] : null;
    nen.innerHTML = '<div class="dt-khung"><p class="dt-ung">' + esc(D.ung || '') + '</p><div class="dt-cuon" tabindex="0">' +
      (D.tin || []).map(function (m) { return '<div class="dt-tin"><b>' + esc(m.tu) + '</b><p>' + esc(thay(m.chu)) + '</p></div>'; }).join('') +
      '<article class="dt-bai"><p class="dt-bao">' + esc(D.bao || '') + '</p><h3>' + esc(D.tieuDe || '') + '</h3>' +
      (D.ghiChu ? '<p class="dt-ghi">' + esc(D.ghiChu) + '</p>' : '') +
      (D.doan || []).map(function (d) { return '<p>' + esc(thay(d)) + '</p>'; }).join('') +
      (D.nguon ? '<p class="dt-nguon">' + esc(C.voLe.nguon) + ': <a href="' + esc(D.nguon.url) + '" target="_blank" rel="noopener">' + esc(D.nguon.ten) + '</a></p>' : '') +
      '<span class="dt-het" aria-hidden="true"></span></article></div>' +
      (D.cuoi ? '<p class="dt-cuoi" hidden><span class="ten-nv" style="background:' + esc(nv.mau) + '">' + esc(nv.ten) + '</span>' + esc(thay(D.cuoi.chu)) + '</p>' : '') +
      '<button type="button" class="nut-do-lon dt-dong">' + esc(D.dong) + '</button></div>';
    $('c-choi').appendChild(nen);
    var cuon = nen.querySelector('.dt-cuon');
    function kiem() {
      if (cuon.scrollTop + cuon.clientHeight < cuon.scrollHeight - 12) return;
      if (!layDuong(D.luu)) { datDuong(D.luu, true); if (window.AmThanh) AmThanh.phat('tich'); }
      var c = nen.querySelector('.dt-cuoi'); if (c) c.hidden = false;
    }
    cuon.addEventListener('scroll', kiem);
    setTimeout(kiem, 50);
    function dong() { nen.remove(); if (sau) sau(); }
    nen.querySelector('.dt-dong').addEventListener('click', function (e) { e.stopPropagation(); dong(); });
    nen.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === nen) dong(); });
    nen.addEventListener('keydown', function (e) { if (e.key === 'Escape') dong(); });
    cuon.focus({ preventScroll: true });
  }

  // ---------- Thanh Hòa khí (Chương 1 bản làm lại): 3 nấc, hiện sau khi bà giới thiệu ở Ải 0 ----------
  function chamHoaKhi(n) {
    return '<span class="hk-cham" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i' + (i < n ? '' : ' class="tat"') + '></i>'; }).join('') + '</span>';
  }
  function veHoaKhi(moi) {
    var el = $('c-hk'), s = TrangThai.c1();
    if (!el || !C.hoaKhi) return;
    el.hidden = !s.biet;
    el.innerHTML = '<small>' + esc(C.hoaKhi.ten) + '</small>' + chamHoaKhi(s.hk);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', C.hoaKhi.nac.replace('{n}', s.hk));
    if (moi) { el.classList.remove('moi'); void el.offsetWidth; el.classList.add('moi'); }
  }

  // ---------- Cảnh và máy quay ----------
  // Mỗi cảnh là một lớp: .may (máy quay: dời và phóng) > .tho (thở nhẹ) > ảnh nền + lớp vật chạm được.
  // Đổi cảnh: lớp mới hiện dần đè lên lớp cũ, máy quay đẩy nhẹ vào.
  function veCanh(id) {
    var c = M.canh[id];
    if (!c || canhDangHien === id) return;
    canhDangHien = id;
    if (window.AmThanh) AmThanh.nen(c.amThanh || null);
    var cu = lopHien, lop = document.createElement('div');
    lop.className = 'canh-lop' + (c.loc ? ' loc-' + c.loc : '');
    lop.r = 16 / 9;
    lop.innerHTML = '<div class="may"><div class="tho"><img class="nen" alt="' + esc(c.ten) + '" src="' + esc(c.anh) + '">' +
        (c.khoi ? '<span class="khoi" style="left:' + c.khoi[0] + '%;top:' + c.khoi[1] + '%" aria-hidden="true"><i></i><i></i><i></i></span>' : '') +
        (c.kieu === 'di' ? '<div class="dien-lop"></div>' : '') + '<div class="vat-lop"></div></div></div>' +
      (c.tienCanh ? '<div class="may may-tc" aria-hidden="true"><img src="' + esc(c.tienCanh) + '" alt=""></div>' : '') +
      '<div class="hu-lop" aria-hidden="true">' + hieuUng(c.hieuUng || []) + '</div>';
    $('c-canh').appendChild(lop);
    lopHien = lop;
    var anh = lop.querySelector('.nen'), daVao = false;
    function vao() {
      if (daVao) return;
      daVao = true;
      if (anh.naturalWidth) lop.r = anh.naturalWidth / anh.naturalHeight;
      datKhung(khungHien, true, cu ? 1.1 : 1.06);           // đứng hơi gần, rồi lùi ra từ từ
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          lop.classList.add('hien');
          datKhung(khungHien, false);
        });
      });
      if (cu) setTimeout(function () { if (cu.parentNode) cu.parentNode.removeChild(cu); }, 950);
    }
    if (anh.complete && anh.naturalWidth) vao();
    else { anh.onload = vao; anh.onerror = vao; setTimeout(vao, 1500); }
    var ten = $('c-ten-canh');
    ten.textContent = c.ten;
    ten.classList.remove('moi'); void ten.offsetWidth; ten.classList.add('moi');
  }

  function kep(v, lo, hi) { return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)); }
  function datLop(el, w, h, x, y, z, ngay, thoiGian) {
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.classList.toggle('ngay', !!ngay);
    el.style.transitionDuration = thoiGian ? thoiGian.toFixed(2) + 's' : '';
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    if (ngay) void el.offsetWidth;
  }

  // Đặt máy quay theo khung [x, y, z]. Tranh luôn phủ kín sân khấu.
  // z tính theo bề ngang tranh: z = 2 nghĩa là thấy một nửa bề ngang. Điện thoại đứng vốn đã chỉ thấy một dải dọc,
  // nên ở đó máy quay chủ yếu lia ngang tới điểm x, y và chỉ phóng thêm khi z lớn.
  function datKhung(k, ngay, them, thoiGian) {
    var lop = lopHien, san = $('c-san');
    if (!lop || !k || !san) return;
    var Sw = san.clientWidth, Sh = san.clientHeight;
    if (!Sw || !Sh) return;
    var Bw = Math.max(Sw, Sh * lop.r), Bh = Bw / lop.r;
    var z = Math.max(1, Math.min(1, Sw / Bw) * (k[2] || 1)) * (them || 1);
    var W = Bw * z, H = Bh * z;
    var tx = kep(Sw / 2 - k[0] / 100 * W, Sw - W, 0), ty = kep(Sh / 2 - k[1] / 100 * H, Sh - H, 0);
    var may = lop.querySelector('.may');
    datLop(may, Bw, Bh, tx, ty, z, ngay || giamChuyenDong, thoiGian);
    may.style.setProperty('--z', z.toFixed(4));
    may.style.setProperty('--bw', Bw.toFixed(1) + 'px');
    // Lớp trước trượt nhanh hơn nền 1,25 lần, tạo chiều sâu
    var tc = lop.querySelector('.may-tc');
    if (tc) {
      var zf = z * 1.08, Wf = Bw * zf, Hf = Bh * zf;
      var u = (Sw / 2 - tx) / W, v = (Sh / 2 - ty) / H;
      var uf = kep(0.5 + (u - 0.5) * 1.25, Sw / 2 / Wf, 1 - Sw / 2 / Wf), vf = kep(0.5 + (v - 0.5) * 1.25, Sh / 2 / Hf, 1 - Sh / 2 / Hf);
      datLop(tc, Bw, Bh, Sw / 2 - uf * Wf, Sh / 2 - vf * Hf, zf, ngay || giamChuyenDong, thoiGian);
    }
  }

  // Hiệu ứng nền: lá rơi, nắng, bụi bay. Tắt khi máy đặt giảm chuyển động.
  function ngau(a, b) { return a + Math.random() * (b - a); }
  function hieuUng(ds) {
    if (giamChuyenDong) return '';
    var o = '';
    ds.forEach(function (k) {
      var i;
      if (k === 'nang') o += '<span class="nang"></span>';
      if (k === 'la-roi') for (i = 0; i < 7; i++) {
        o += '<span class="la" style="left:' + ngau(-5, 95).toFixed(1) + '%;--t:' + ngau(9, 15).toFixed(1) + 's;--d:-' + ngau(0, 14).toFixed(1) +
          's;--lech:' + ngau(4, 22).toFixed(1) + 'cqw;--xoay:' + ngau(260, 620).toFixed(0) + 'deg;--co:' + ngau(.75, 1.25).toFixed(2) + '"></span>';
      }
      if (k === 'chim') for (i = 0; i < 3; i++) {
        o += '<span class="chim" style="top:' + ngau(6, 22).toFixed(1) + '%;--t:' + ngau(16, 26).toFixed(1) + 's;--d:-' + ngau(0, 20).toFixed(1) +
          's;--co:' + ngau(.7, 1.1).toFixed(2) + '"></span>';
      }
      if (k === 'bui') for (i = 0; i < 14; i++) {
        o += '<span class="bui" style="left:' + ngau(5, 95).toFixed(1) + '%;top:' + ngau(15, 85).toFixed(1) + '%;--t:' + ngau(5, 10).toFixed(1) +
          's;--d:-' + ngau(0, 10).toFixed(1) + 's;--lech:' + ngau(-30, 30).toFixed(0) + 'px"></span>';
      }
    });
    return o;
  }

  function vatLop() { return lopHien ? lopHien.querySelector('.vat-lop') : document.createElement('div'); }

  // Cảnh của bước i: cảnh gần nhất đặt ở bước i hoặc trước đó
  function canhCuaBuoc(i) {
    for (var k = i; k >= 0; k--) if (M.buoc[k].canh) return M.buoc[k].canh;
    return canhDau();
  }
  function canhDau() {
    for (var k = 0; k < M.buoc.length; k++) if (M.buoc[k].canh) return M.buoc[k].canh;
    return Object.keys(M.canh)[0];
  }
  // Khung máy quay của bước i: khung gần nhất trong cùng cảnh, không có thì dùng khung mặc định của cảnh
  function khungCuaBuoc(i) {
    for (var k = i; k >= 0; k--) {
      if (M.buoc[k].khung) return M.buoc[k].khung;
      if (M.buoc[k].canh) break;
    }
    var c = M.canh[canhCuaBuoc(i)];
    return (c && c.khung) || [50, 50, 1];
  }

  // ---------- Cảnh đi lại: nhân vật tách lớp đi trên tranh nền ----------
  // Cảnh có "kieu": "di". Nhân vật lấy ảnh ở chung.json (nhanVat.*.hinh): dung = ảnh đứng, di = các khung bước chân,
  // huong = mặt nhìn về phải (1) hay trái (-1), cao = chiều cao theo % chiều cao tranh, ty = rộng/cao của ảnh.
  // Bước có "dien": { "na": { "tu": 84, "x": 52, "chay": true, "hien": true, "an": true, "nhay": true, "nhin": "toi" } }
  // để người trong cảnh xuất hiện, đi, chạy, nhảy, quay mặt.
  var DI = null;
  var VAN_TOC = 13, VAN_TOC_CHAY = 27;                    // % bề ngang tranh mỗi giây
  var bongTheo = 0;

  function hinhNv(id) {
    var h = (C.nhanVat[id] || {}).hinh;
    if (h && !h.dung) {                                   // người chơi có thể có bản nam và nữ theo avatar
      var g = (((T().player || {}).avatar) || {}).gioi;
      h = h[g === 0 ? 'nam' : 'nu'] || h.nu || h.nam;
    }
    return h || null;
  }
  function dauCanh(i) { for (var k = i; k >= 0; k--) if (M.buoc[k].canh) return k; return 0; }
  // Chỗ đứng cạnh một vật (cách 4%) hoặc cạnh một người (cách 9%), về phía mình đang đứng
  function choDung(xVat, xTu, cach) { return xVat - (cach || 4) * (xVat >= xTu ? 1 : -1); }

  // Gộp chỉ dẫn diễn vào bảng vị trí (không chuyển động), để mở lại giữa chừng vẫn đứng đúng chỗ
  function apDien(st, d) {
    if (!d) return;
    Object.keys(d).forEach(function (id) {
      var o = d[id], s = st[id] || (st[id] = { x: 50, hien: false });
      if (o.tu != null && o.x == null) s.x = o.tu;
      if (o.x != null) s.x = o.x;
      if (o.hien) s.hien = true;
      if (o.an) s.hien = false;
      if (o.huong) s.huong = o.huong;
    });
  }
  function dienTruoc(i) {
    var c = M.canh[canhCuaBuoc(i)] || {};
    var st = JSON.parse(JSON.stringify(c.dien || {}));
    if (!st.toi) st.toi = { x: 10, hien: true };
    for (var k = dauCanh(i); k < i; k++) {
      var b = M.buoc[k];
      apDien(st, b.dien);
      if (b.loai === 'di') {
        var nv = b.den && st[b.den];
        st.toi.x = nv ? choDung(nv.x, st.toi.x, 9) : b.toi;
        if (b.an) st.toi.hien = false;
      }
      if (b.loai === 'cham' && b.vat) st.toi.x = choDung(b.vat.x, st.toi.x);
    }
    return st;
  }

  function taoDien(c, st) {
    var lop = lopHien.querySelector('.dien-lop');
    DI = { lop: lopHien, canh: c, nv: {}, choDi: null };
    if (!lop) return;
    lop.innerHTML = '';
    // Vật đứng sẵn trong cảnh (cây quất…), cỡ theo tranh
    (c.vatTinh || []).forEach(function (v) {
      var el = document.createElement('span');
      el.className = 'diem-vat theo-tranh vat-tinh';
      el.style.left = v.x + '%';
      el.style.top = (v.y || c.dat || 84) + '%';
      el.innerHTML = '<span class="vat-nhat vat-to tinh" style="--to:' + v.to + '">' + (HINH_VAT[v.hinh] || '') + '</span>';
      lop.appendChild(el);
    });
    Object.keys(st).forEach(function (id) {
      var h = hinhNv(id), s = st[id];
      if (!h) return;
      var el = document.createElement('div');
      el.className = 'nv' + (s.hien === false ? ' an' : '') + (id === 'toi' ? ' la-toi' : '') + ((h.di || []).length > 1 ? ' hai-khung' : '');
      el.setAttribute('data-nv', id);
      el.style.left = s.x + '%';
      el.style.top = (c.dat || 84) + '%';
      el.style.height = (h.cao * (c.tyLe || 1)) + '%';
      el.style.aspectRatio = String(h.ty || 0.45);
      el.innerHTML = '<i class="nv-bong"></i><div class="nv-lat"><div class="nv-than">' +
        '<img class="nv-dung" src="' + esc(h.dung) + '" alt="" draggable="false">' +
        (h.di || []).map(function (a) { return '<img class="nv-di" src="' + esc(a) + '" alt="" draggable="false">'; }).join('') +
        '</div></div>';
      lop.appendChild(el);
      var nv = { el: el, x: s.x, mat: h.huong || 1, huong: 1, hen: 0 };
      DI.nv[id] = nv;
      quay(nv, s.huong || (id === 'toi' ? 1 : -1));
    });
  }

  function quay(nv, huong) {
    if (!nv || !huong) return;
    nv.huong = huong > 0 ? 1 : -1;
    nv.el.querySelector('.nv-lat').style.setProperty('--lat', nv.huong * nv.mat);
  }
  function nhin(id, ai) {
    var a = DI && DI.nv[id], b = DI && DI.nv[ai];
    if (a && b && Math.abs(b.x - a.x) > 0.5) quay(a, b.x - a.x);
  }
  function hienNv(nv, co) { if (nv) nv.el.classList.toggle('an', !co); }
  function lop1Lan(nv, ten) {
    if (!nv) return;
    nv.el.classList.remove(ten); void nv.el.offsetWidth; nv.el.classList.add(ten);
    setTimeout(function () { nv.el.classList.remove(ten); }, 1100);
  }
  function viTriNv(nv) {
    var cha = nv.el.parentNode, l = parseFloat(getComputedStyle(nv.el).left);
    return cha && cha.clientWidth && !isNaN(l) ? l / cha.clientWidth * 100 : nv.x;
  }

  // Cho một người đi (hoặc chạy) tới x. Máy quay đi theo người chơi.
  function diNv(id, x, chay, xong) {
    var nv = DI && DI.nv[id];
    if (!nv) { if (xong) xong(); return; }
    var c = DI.canh;
    x = Math.max(c.diTu != null ? c.diTu : 3, Math.min(c.diDen != null ? c.diDen : 97, x));
    var tu = viTriNv(nv), d = Math.abs(x - tu);
    clearTimeout(nv.hen);
    if (d < 0.6) { nv.x = x; nv.el.classList.remove('dang-di', 'chay'); if (xong) setTimeout(xong, 0); return; }
    var t = giamChuyenDong ? 0 : Math.max(0.35, d / (chay ? VAN_TOC_CHAY : VAN_TOC));
    quay(nv, x - tu);
    nv.el.style.transition = t ? 'left ' + t.toFixed(2) + 's linear, opacity .45s ease' : 'opacity .45s ease';
    nv.el.style.left = x + '%';
    nv.x = x;
    nv.el.classList.add('dang-di');
    nv.el.classList.toggle('chay', !!chay);
    if (id === 'toi') datKhung(khungHien = khungDi(c, x), false, 1, Math.max(0.6, t));
    nv.hen = setTimeout(function () { nv.el.classList.remove('dang-di', 'chay'); if (xong) xong(); }, t * 1000);
  }

  // Áp chỉ dẫn diễn của một bước, có chuyển động
  // Đổi nét mặt người trong cảnh đi lại: cam là tên trong nhanVat.<id>.cam, "" thì về ảnh đứng thường
  function doiCamDi(id, nv, cam) {
    var h = hinhNv(id), ds = (C.nhanVat[id] || {}).cam, img = nv.el.querySelector('.nv-dung');
    if (img && h) img.src = (cam && ds && ds[cam]) || h.dung;
  }
  function dien(d) {
    if (!d || !DI) return;
    Object.keys(d).forEach(function (id) {
      var o = d[id], nv = DI.nv[id];
      if (!nv) return;
      if (o.tu != null) { nv.el.style.transition = 'none'; nv.el.style.left = o.tu + '%'; nv.x = o.tu; void nv.el.offsetWidth; }
      if (o.cam !== undefined) doiCamDi(id, nv, o.cam);
      if (o.hien) hienNv(nv, true);
      function sau() {
        if (o.an) hienNv(nv, false);
        if (o.huong) quay(nv, o.huong);
        if (o.nhin) nhin(id, o.nhin);
        if (o.nhay) lop1Lan(nv, 'nhay');
      }
      if (o.x != null) diNv(id, o.x, o.chay, sau); else sau();
    });
  }

  // Máy quay cảnh đi lại: nhìn vào điểm x, giữ mặt đất trong khung
  function khungDi(c, x) { var k = c.khung || [50, 62, 1.3]; return [x, k[1], k[2]]; }
  // Bề ngang tranh đang thấy trên màn (% bề ngang tranh)
  function beRongNhin() {
    var san = $('c-san'), k = DI.canh.khung || [50, 62, 1.3];
    var Sw = san.clientWidth, Sh = san.clientHeight, Bw = Math.max(Sw, Sh * (lopHien ? lopHien.r : 16 / 9));
    if (!Sw || !Bw) return 100;
    return Sw / (Bw * Math.max(1, Math.min(1, Sw / Bw) * (k[2] || 1))) * 100;
  }
  // Khung cho một bước: thấy cả người chơi và người đang nói (hoặc đang đi); không vừa thì nhìn người đang nói
  function khungBuoc(b) {
    var c = DI.canh;
    if (b.khung) return b.khung.length ? b.khung : khungDi(c, b.khung);
    var toi = DI.nv.toi ? DI.nv.toi.x : 50, xs = [toi], chinh = null;
    var them = function (id) { var nv = DI.nv[id]; if (nv && !nv.el.classList.contains('an')) { xs.push(nv.x); if (chinh == null) chinh = nv.x; } };
    if (b.ai && b.ai !== 'toi') them(b.ai);
    if (b.dien) Object.keys(b.dien).forEach(function (id) { if (id !== 'toi' && !b.dien[id].an) them(id); });
    var lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
    if (chinh != null && hi - lo + 8 > beRongNhin()) return khungDi(c, chinh);
    return khungDi(c, (lo + hi) / 2);
  }

  // Chạm vào tranh: đổi sang tọa độ % của tranh
  function toaDoAnh(e) {
    var r = DI.lop.querySelector('.dien-lop').getBoundingClientRect();
    return (e.clientX - r.left) / r.width * 100;
  }

  // Bong bóng thoại bám trên đầu người nói (cập nhật mỗi khung hình khi máy quay hoặc người di chuyển)
  function hienBong(ai, html, lop) {
    var bb = $('c-bb');
    bb.className = 'bong-bong' + (lop ? ' ' + lop : '');
    bb.innerHTML = html;
    bb.setAttribute('data-ai', ai);
    bb.hidden = false;
    datBong();
    if (!bongTheo) (function vong() { datBong(); bongTheo = requestAnimationFrame(vong); })();
    return bb;
  }
  function anBong() {
    var bb = $('c-bb');
    if (bb) bb.hidden = true;
    if (bongTheo) cancelAnimationFrame(bongTheo);
    bongTheo = 0;
    if (DI) Object.keys(DI.nv).forEach(function (id) { DI.nv[id].el.classList.remove('dang-noi'); });
  }
  function datBong() {
    var bb = $('c-bb'), san = $('c-san');
    if (!bb || bb.hidden || !san) return;
    var nv = DI && DI.nv[bb.getAttribute('data-ai')];
    var co = nv && !nv.el.classList.contains('an');
    var S = san.getBoundingClientRect(), w = bb.offsetWidth, h = bb.offsetHeight;
    var rong = window.innerWidth >= 900, tren = rong ? 112 : 48;
    var cx = S.width / 2, top = tren;
    if (co) {
      var r = nv.el.querySelector('.nv-dung').getBoundingClientRect();
      cx = r.left + r.width / 2 - S.left;
      top = r.top - S.top - h - 10 + r.height * 0.04;
    }
    top = Math.max(tren, top);
    var left = Math.max(10, Math.min(S.width - w - 10, cx - w / 2));
    bb.style.transform = 'translate(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px)';
    bb.style.setProperty('--duoi', Math.max(22, Math.min(w - 22, cx - left)).toFixed(1) + 'px');
    bb.classList.toggle('khong-duoi', !co);
  }

  function anKe() { var k = $('c-ke'); if (k) k.hidden = true; }
  function hienKe(chu, nhan, sau) {
    var k = $('c-ke');
    k.hidden = false;
    $('c-ke-nhan').hidden = !nhan;
    $('c-ke-nhan').textContent = nhan || '';
    k.classList.add('dang-go');
    goChu($('c-ke-chu'), chu, function () { k.classList.remove('dang-go'); });
    choTiep = sau || tiep;
  }
  function anNut() { var n = $('c-nut-di'); if (n) { n.hidden = true; n.onclick = null; } }
  function hienNut(chu, lam, chinh) {
    var n = $('c-nut-di');
    n.innerHTML = esc(chu) + bt('mui-ten');
    n.classList.toggle('chinh', !!chinh);
    n.hidden = false;
    n.onclick = function (e) { e.stopPropagation(); lam(); };
  }

  // Vật bay vào biểu tượng Sổ Nếp trên thanh trên
  function bayVaoSo(el) {
    var a = el.getBoundingClientRect(), d = $('c-mo-so').getBoundingClientRect();
    var bay = el.cloneNode(true);
    bay.removeAttribute('id');
    bay.className = 'vat-bay';
    bay.style.left = a.left + 'px'; bay.style.top = a.top + 'px';
    bay.style.width = a.width + 'px'; bay.style.height = a.height + 'px';
    document.body.appendChild(bay);
    el.style.visibility = 'hidden';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        bay.style.transform = 'translate(' + (d.left + d.width / 2 - a.left - a.width / 2) + 'px,' + (d.top + d.height / 2 - a.top - a.height / 2) + 'px) scale(.35) rotate(200deg)';
        bay.style.opacity = '0.2';
      });
    });
    setTimeout(function () {
      if (bay.parentNode) bay.parentNode.removeChild(bay);
      var nut = $('c-mo-so');
      nut.classList.remove('nhay'); void nut.offsetWidth; nut.classList.add('nhay');
    }, giamChuyenDong ? 0 : 750);
  }

  // Cảnh đi lại: người chơi không hiện hình (máy quay là mắt người chơi). Lời nói dùng hộp thoại chung; ở đây chỉ còn đi và chạm.
  // "dan": "na" ở bước đi: người đó đi trước dẫn đường, luôn cách chỗ người chơi định tới "danCach" (mặc định 11%).
  var VE_DI = {
    // Đi tới chỗ hẹn: chạm đất, chạm người cần gặp, hoặc bấm nút
    'di': function (b) {
      var xong = false, toi = DI.nv.toi;
      function dich() { var n = b.den && DI.nv[b.den]; return n ? choDung(n.x, toi.x, 9) : b.toi; }
      function den() {
        if (xong) return;
        xong = true;
        anNut();
        vatLop().innerHTML = '';
        if (b.den) { nhin('toi', b.den); nhin(b.den, 'toi'); }
        if (b.dan) setTimeout(function () { nhin(b.dan, 'toi'); }, 400);
        if (b.an) hienNv(toi, false);
        setTimeout(tiep, b.an ? 480 : 180);
      }
      // Người dẫn đường đi trước người chơi một quãng, theo hướng đang đi
      function dan(x, tu) { if (b.dan) diNv(b.dan, x + (b.danCach || 11) * (x >= tu ? 1 : -1), b.chay); }
      function diThang() { var x = dich(); dan(x, viTriNv(toi)); diNv('toi', x, false, den); }
      var dx = b.den && DI.nv[b.den] ? DI.nv[b.den].x : b.toi;
      vatLop().innerHTML = '<span class="diem-vat dich-di" style="left:' + dx + '%;top:' + (DI.canh.dat || 84) + '%"><i></i></span>';
      hienNut(b.goiY, diThang, !!b.an);
      choTiep = diThang;
      DI.choDi = function (e, xx) {
        if (xong) return;
        var nguoi = e && e.target.closest('.nv');
        if (b.den && nguoi && nguoi.getAttribute('data-nv') === b.den) { diThang(); return; }
        var tu = viTriNv(toi), d = dich(), x = xx != null ? xx : toaDoAnh(e);
        if ((x - tu) * (d - tu) > 0) dan(d > tu ? Math.min(x, d) : Math.max(x, d), tu);
        diNv('toi', x, false, function () {
          if (Math.abs(toi.x - d) < 4 || (tu - d) * (toi.x - d) < 0) den();
        });
      };
    },

    // Chạm hoặc nhặt vật trên đường: người chơi đi tới, cúi xuống, vật bay vào Sổ Nếp
    'cham': function (b) {
      var v = b.vat, xong = false;
      var hinh = v.hinh && HINH_VAT[v.hinh];
      // v.to: vật lớn đứng trên đất (cây, chum), cỡ theo tranh nên phóng to thu nhỏ cùng máy quay
      vatLop().innerHTML = '<span class="diem-vat vat-duong' + (v.to ? ' theo-tranh' : '') + '" style="left:' + v.x + '%;top:' + (v.y || DI.canh.dat || 84) + '%">' +
        '<button type="button" class="' + (hinh ? 'vat-nhat' : 'dau-sang') + (v.to ? ' vat-to' : '') + '" id="c-dau-sang" aria-label="' + esc(v.ten) + '"' +
        (v.to ? ' style="--to:' + v.to + '"' : '') + '>' + (hinh || '') + '</button></span>';
      function lam() {
        if (xong) return;
        xong = true;
        anNut();
        DI.choDi = null;
        var toi = DI.nv.toi;
        diNv('toi', choDung(v.x, viTriNv(toi)), false, function () {
          quay(toi, v.x - toi.x);
          lop1Lan(toi, 'cui');
          setTimeout(function () {
            var el = $('c-dau-sang');
            if (v.nhat) {
              var t = T();
              t.vat = (t.vat || []).filter(function (o) { return o.id !== v.id; });
              t.vat.push({ id: v.id, ten: v.ten });
              TrangThai.luu();
              if (el) bayVaoSo(el);
            } else if (el) el.classList.add('da-cham');
            hienKe(thay(v.moTa), v.nhat ? 'Đã nhặt · ' + v.ten : v.ten);
          }, giamChuyenDong ? 0 : 380);
        });
      }
      $('c-dau-sang').addEventListener('click', function (e) { e.stopPropagation(); lam(); });
      hienNut(b.goiY, lam);
      choTiep = lam;
      DI.choDi = function (e, xx) { if (!xong) diNv('toi', xx != null ? xx : toaDoAnh(e)); };
    }
  };

  // ---------- Chữ hiện dần ----------
  function goChu(el, chu, xong) {
    if (dangGo) dangGo.dung();
    if (giamChuyenDong) { el.textContent = chu; dangGo = null; if (xong) xong(); return; }
    var i = 0, hen = null;
    el.textContent = '';
    var g = {
      dung: function () { clearInterval(hen); el.textContent = chu; dangGo = null; if (xong) xong(); }
    };
    hen = setInterval(function () {
      i += 2;
      if (i >= chu.length) { g.dung(); return; }
      el.textContent = chu.slice(0, i);
    }, 22);
    dangGo = g;
  }

  // ---------- Điều khiển bước ----------
  var choTiep = null;   // hàm chạy khi người chơi chạm để tiếp (null = bước đang chờ nút bấm)

  function bamTiep() {
    if (dangGo) { dangGo.dung(); return; }
    if (choTiep) { var f = choTiep; choTiep = null; f(); }
  }

  function tiep(e) {
    if (e && e.stopPropagation) e.stopPropagation();   // không để cú chạm này lọt sang bước mới
    var t = T();
    t.moc.buoc = Math.min(t.moc.buoc + 1, M.buoc.length - 1);
    TrangThai.luu();
    veBuoc();
  }
  function denBuoc(loai) {
    for (var i = 0; i < M.buoc.length; i++) if (M.buoc[i].loai === loai) { T().moc.buoc = i; TrangThai.luu(); veBuoc(); return; }
  }

  // Thẻ đặt giữa màn (giao việc, nhận đồ, album…) thay vì hộp thoại dưới đáy
  var GIUA = { 'hoa-khi': 1, 'lat-the': 1, 'cham-dau': 1, 'ngoai-doi': 1, 'dem-dau-moi': 1, 'so-tay': 1, 'mo-dau': 1, 'tin-nhan': 1, 'nhan': 1, 'album': 1, 'dau-go': 1, 'dong-dau': 1, 'nhiem-vu': 1, 'anh-moi': 1, 'dem-dau': 1 };
  // Bước là trò chơi phủ kín sân khấu (ẩn thẻ hộp thoại)
  var TRO = { 'don-ban-tho': 1, 'chon-do': 1, 'chon-ca': 1, 'nau': 1, 'bay-mam': 1, 'kiem-le': 1, 'thap-huong': 1, 'khan': 1, 'cam-huong': 1,
    'chon-cho': 1, 'tha-ca': 1, 'hoa-vang': 1, 'mo-hop': 1, 'kiem-ban-tho': 1, 'sap-hang': 1, 'mo-tui': 1, 'xep-o': 1, 'xem-cho': 1 };

  // Đường dẫn trong TrangThai.c1() (Chương 1 làm lại), ví dụ 'm3.noi'
  function layDuong(duong) { return String(duong || '').split('.').reduce(function (o, p) { return o == null ? o : o[p]; }, TrangThai.c1()); }
  function datDuong(duong, gt) {
    var p = String(duong).split('.'), o = TrangThai.c1();
    for (var k = 0; k < p.length - 1; k++) { if (o[p[k]] == null || typeof o[p[k]] !== 'object') o[p[k]] = {}; o = o[p[k]]; }
    o[p[p.length - 1]] = gt; TrangThai.luu();
  }
  // b.neu: { duong, la } (giá trị hoặc danh sách giá trị) hoặc { duong, khong }: không thỏa thì bỏ qua bước
  function dungNeu(n) {
    var v = layDuong(n.duong);
    if (n.la !== undefined) return [].concat(n.la).indexOf(v) >= 0;
    if (n.khong !== undefined) return [].concat(n.khong).indexOf(v) < 0;
    return !!v;
  }

  function veBuoc() {
    var t = T(), i = t.moc.buoc, b = M.buoc[i];
    while (b.neu && !dungNeu(b.neu) && i < M.buoc.length - 1) { i = ++t.moc.buoc; b = M.buoc[i]; TrangThai.luu(); }
    var the = $('c-the'), choi = $('c-choi');
    choTiep = null;
    if (dangGo) { dangGo.dung(); }
    buocDangVe = i;
    dongAnh();
    if (b.boTui) TrangThai.boTui(b.boTui);              // đồ đã dùng xong thì rời túi đồ
    if (M.dongHo) datGio(gioCuaBuoc(i));
    var man = b.loai === 'avatar' || b.loai === 'ho-so' || b.loai === 'the-ten';
    choi.classList.toggle('kieu-man', man);
    choi.classList.toggle('kieu-tro', !!TRO[b.loai] || b.loai === 'ket-ai' || b.loai === 'ket-chuong');
    // Màn hồ sơ: điện thoại ẩn tranh; laptop để tranh cảnh đầu mờ phía sau
    var idCanh = man ? canhDau() : canhCuaBuoc(i);
    var c = M.canh[idCanh] || {};
    var di = !man && c.kieu === 'di';
    choi.classList.toggle('kieu-di', di);
    var st = di ? dienTruoc(i) : null;
    khungHien = man ? (c.khung || [50, 50, 1]) : di ? khungDi(c, st.toi.x) : khungCuaBuoc(i);
    if (!man || $('c-san').clientWidth) {
      if (canhDangHien === idCanh) { if (!di) datKhung(khungHien, false); }
      else veCanh(idCanh);
    }
    // Cảnh đi lại: dựng nhân vật nếu lớp tranh mới, rồi diễn chỉ dẫn của bước này
    anBong(); anKe(); anNut(); boTro();
    if (di) {
      if (!DI || DI.lop !== lopHien) taoDien(c, st);
      DI.choDi = null;
      dien(b.dien);
      if (b.loai !== 'di') datKhung(khungHien = khungBuoc(b), false, 1, 1.3);
    } else DI = null;
    vatLop().innerHTML = '';
    var veDi = di && VE_DI[b.loai];
    datNguoi(di || man ? [null] : nguoiCuaBuoc(i));
    the.className = 'the-choi loai-' + b.loai + (veDi || TRO[b.loai] ? ' an' : '') + (GIUA[b.loai] ? ' giua' : '');
    the.onclick = null;
    the.scrollTop = 0;
    (veDi || VE[b.loai] || VE.ke)(b, the);
  }

  // ---------- Người đang nói: đứng giữa màn, gần toàn thân ----------
  // Lời của người chơi giữ nguyên hình người nói trước đó. Người chưa có tranh (anhNoi) thì chỉ hiện tên trên hộp thoại.
  // Bước có "nguoi": "na" (hoặc null) để chọn người đứng giữa màn ở lời kể, giao việc…
  var nguoiHien = null;
  // Trả về [người, nét mặt] đứng giữa màn ở bước i
  function nguoiCuaBuoc(i) {
    var b = M.buoc[i];
    if (b.nguoi !== undefined) return [b.nguoi, b.cam];
    if (b.loai === 'noi' && b.ai !== 'toi') return [b.ai, b.cam];
    if (b.loai !== 'noi' && b.loai !== 'chon') return [null];
    for (var k = i - 1; k >= 0; k--) {
      var p = M.buoc[k];
      if (p.loai === 'noi' && p.ai !== 'toi') return [p.ai, p.cam];
      if (p.nguoi !== undefined) return [p.nguoi, p.cam];
      if (p.canh || (p.loai !== 'noi' && p.loai !== 'chon')) return [null];
    }
    return [null];
  }
  function anhNguoi(ai, cam) {
    var nv = ai && C.nhanVat[ai];
    if (!nv) return null;
    return (cam && nv.cam && nv.cam[cam]) || nv.anhNoi || null;
  }
  function datNguoi(ai, cam) {
    var el = $('c-nguoi');
    if (!el) return;
    if (Array.isArray(ai)) { cam = ai[1]; ai = ai[0]; }
    var anh = anhNguoi(ai, cam);
    if (anh === nguoiHien) return;
    var cungNguoi = el.getAttribute('data-ai') === ai && anh;
    nguoiHien = anh;
    clearTimeout(el.hen);
    if (!anh) { el.classList.remove('hien'); return; }
    // Cùng người đổi nét mặt: thay ảnh ngay, không cho người rời màn
    if (cungNguoi && el.classList.contains('hien')) { el.querySelector('img').src = anh; return; }
    el.classList.remove('hien');
    el.hen = setTimeout(function () {
      el.setAttribute('data-ai', ai);
      el.innerHTML = '<img src="' + esc(anh) + '" alt="">';
      void el.offsetWidth;
      el.classList.add('hien');
    }, el.innerHTML ? 200 : 0);
  }

  function hintTiep() { return '<p class="cham-tiep" aria-hidden="true">' + esc(C.chamDeTiep) + bt('mui-ten') + '</p>'; }

  // ---------- Hộp thoại: thẻ tên, lời, chân thẻ có tên ải và nút Tiếp tục ----------
  function theTen(ai) {
    if (!ai) return '';
    var nv = C.nhanVat[ai] || {};
    var mau = ai === 'toi' ? '#aa2605' : (nv.mau || '#7b3f1d');
    return '<span class="ten-nv" style="background:' + esc(mau) + '">' + esc(thay(ai === 'toi' ? '{ten}' : nv.ten)) + '</span>';
  }
  function chanThe(nut) {
    return '<div class="hop-chan"><span class="hop-ai">Ải ' + M.so + ' · ' + esc(M.ten) + '</span>' +
      (nut === false ? '' : '<button type="button" class="nut-tiep" id="c-tiep">' + esc(nut || C.tiepTuc) + '</button>') + '</div>';
  }
  function loiCho(the, ai, chu, sau) {
    the.classList.add('hop-thoai');
    the.innerHTML = theTen(ai) + '<p class="loi" id="c-loi"></p>' + chanThe();
    the.classList.add('dang-go');
    var nguoi = DI && ai && DI.nv[ai];
    if (nguoi && ai !== 'toi') { nhin(ai, 'toi'); nguoi.el.classList.add('dang-noi'); }
    goChu($('c-loi'), chu, function () { the.classList.remove('dang-go'); if (nguoi) nguoi.el.classList.remove('dang-noi'); });
    choTiep = sau || tiep;
    the.onclick = function (e) { if (the.contains(e.target) && !e.target.closest('a, input, .nut-chon')) bamTiep(); };
  }

  // Hình vật vẽ tạm bằng mã, dùng khi bước chưa có ảnh vật riêng ("anh") của nhóm
  // Vật nhóm vẽ (ảnh nền trong suốt). Vật nào chưa có ảnh thì dùng hình vẽ tạm trong HINH_VAT.
  var ANH_VAT = {
    'so-nep': 'anh/vat/so-nep.webp', 'chau-nuoc': 'anh/vat/chau-nuoc.webp', 'khan': 'anh/vat/khan.webp',
    'so-cho': 'anh/vat/so-cho.webp', 'phong-bi': 'anh/vat/phong-bi.webp', 'tap-de': 'anh/vat/tap-de.webp',
    'mu-vang-ma': 'anh/vat/mu-dung.webp', 'tui-ca': 'anh/vat/tui-ca.webp', 'tui-qua': 'anh/vat/tui-qua.webp', 'vang-ma': 'anh/vat/vang-ma.webp',
    'hop-cu': 'anh/vat/hop-cu.webp', 'tui-le': 'anh/vat/vang-ma.webp', 'giay-viec': 'anh/vat/giay-viec.webp', 'thuoc-go': 'anh/vat/thuoc-go.webp', 'giay-ghi-do': 'anh/vat/giay-ghi-do.webp'
  };
  function hinhVat(id) {
    return ANH_VAT[id] ? '<img class="anh-vat" src="' + ANH_VAT[id] + '" alt="" draggable="false">' : (HINH_VAT[id] || '');
  }
  var HINH_VAT = {
    'chau-nuoc': '<svg viewBox="0 0 80 52" aria-hidden="true"><ellipse cx="40" cy="18" rx="34" ry="9" fill="#c9d9dc" stroke="#6b8c93" stroke-width="2"/>' +
      '<path d="M6 18c2 20 12 30 34 30s32-10 34-30" fill="#9fbcc2" stroke="#6b8c93" stroke-width="2"/><ellipse cx="40" cy="19" rx="28" ry="6" fill="#dcecef"/>' +
      '<path d="M58 12c6 0 8 6 3 12-3 4-2 10 1 14" fill="none" stroke="#f3ece0" stroke-width="6" stroke-linecap="round"/></svg>',
    'khan': '<svg viewBox="0 0 70 46" aria-hidden="true"><path d="M8 10h50l6 28H14z" fill="#f3ece0" stroke="#b49b77" stroke-width="2"/>' +
      '<path d="M14 18h45M16 26h45M18 34h44" stroke="#d8c6a6" stroke-width="1.6"/><path d="M8 10l6 28" stroke="#b49b77" stroke-width="2"/></svg>',
    'so-cho': '<svg viewBox="0 0 70 52" aria-hidden="true"><g transform="rotate(-6 35 26)"><path d="M8 8h52v38H8z" fill="#ead8a8" stroke="#a7884f" stroke-width="2"/>' +
      '<path d="M34 8v38" stroke="#c9b07a" stroke-width="1.4" stroke-dasharray="3 3"/>' +
      '<path d="M13 17c5-2 9 1 15-1M13 25c6-2 10 1 16-1M13 33c4-2 8 1 12-1M40 17c5-2 8 1 14-1M40 25c4-2 9 1 14-1" stroke="#5b3a1a" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>',
    'phong-bi': '<svg viewBox="0 0 74 48" aria-hidden="true"><rect x="6" y="6" width="62" height="38" rx="3" fill="#c22f1c" stroke="#7d1608" stroke-width="2"/>' +
      '<path d="M6 8l31 20 31-20" fill="none" stroke="#7d1608" stroke-width="2"/><circle cx="37" cy="28" r="6" fill="#e9b544"/></svg>',
    'la-do': '<svg viewBox="0 0 64 44" aria-hidden="true"><g transform="rotate(-14 32 22)">' +
      '<path d="M6 24C14 8 36 2 58 8C52 26 34 40 10 34Z" fill="#b4361b"/><path d="M6 24C14 8 36 2 58 8C46 14 30 20 6 24Z" fill="#cf4f24" opacity=".85"/>' +
      '<path d="M2 28C20 24 36 18 56 9" stroke="#7b200c" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 24l-4-8M28 21l-2-10M38 17l-1-9M26 22l6 8M37 18l7 7" stroke="#7b200c" stroke-width="1" opacity=".7"/></g></svg>',
    'so-nep': '<svg viewBox="0 0 120 96" aria-hidden="true"><g transform="rotate(-9 60 48)">' +
      '<rect x="20" y="14" width="84" height="68" rx="5" fill="#4f1305"/><rect x="22" y="14" width="80" height="64" rx="4" fill="#f1e4c6"/>' +
      '<rect x="14" y="10" width="84" height="66" rx="5" fill="#a8320f"/><rect x="14" y="10" width="11" height="66" rx="3" fill="#7d220a"/>' +
      '<rect x="31" y="16" width="61" height="54" rx="3" fill="none" stroke="#e5b04a" stroke-width="1.4" opacity=".7"/>' +
      '<g stroke="#ecbb52" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M54 62C58 50 62 38 68 24"/>' +
      '<path d="M60 47c-7-1-11-5-12-10M62 41c-6-1-10-5-11-10M64 35c-5-1-9-4-10-9M60 47c6-3 10-7 10-12M63 40c5-3 8-7 8-11M65 33c5-3 7-6 7-10"/></g>' +
      '<path d="M98 30c6 2 9 6 8 12" stroke="#d9a441" stroke-width="2" fill="none"/></g></svg>'
  };

  // Kéo thả bằng con trỏ hoặc ngón tay. Thả gần đích thì gọi khiXong, thả xa thì vật trượt về chỗ cũ.
  // Chạm mà không kéo: vật nhích về phía đích để gợi ý. Enter hoặc phím cách khi đang chọn vật: hoàn thành luôn.
  // Tỉ lệ giữa điểm ảnh màn hình và điểm ảnh của vật (vật đặt theo cỡ tranh thì bị máy quay phóng theo)
  function tyLe(vat) { return (vat.getBoundingClientRect().width / (vat.offsetWidth || 1)) || 1; }

  function ganKeo(vat, dich, khiXong) {
    var dang = null;
    function gan() {
      var a = vat.getBoundingClientRect(), t = dich.getBoundingClientRect();
      return Math.hypot(a.left + a.width / 2 - t.left - t.width / 2, a.top + a.height / 2 - t.top - t.height / 2) < Math.max(t.width * 0.75, 70);
    }
    vat.addEventListener('pointerdown', function (e) {
      if (vat.classList.contains('da-xong')) return;
      e.preventDefault();
      e.stopPropagation();
      try { vat.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
      dang = { x: e.clientX, y: e.clientY, id: e.pointerId, di: 0, k: tyLe(vat) };
      vat.classList.add('dang-keo');
      dich.classList.add('cho');
    });
    vat.addEventListener('pointermove', function (e) {
      if (!dang || e.pointerId !== dang.id) return;
      var dx = e.clientX - dang.x, dy = e.clientY - dang.y;
      dang.di = Math.max(dang.di, Math.hypot(dx, dy));
      vat.style.translate = (dx / dang.k).toFixed(1) + 'px ' + (dy / dang.k).toFixed(1) + 'px';
      dich.classList.toggle('gan', gan());
    });
    function tha(e) {
      if (!dang || e.pointerId !== dang.id) return;
      var di = dang.di, trung = gan();
      dang = null;
      vat.classList.remove('dang-keo');
      dich.classList.remove('gan');
      if (trung) { khiXong(); return; }
      dich.classList.remove('cho');
      vat.style.translate = '';
      if (di < 8) { vat.classList.remove('goi-y'); void vat.offsetWidth; vat.classList.add('goi-y'); }
    }
    vat.addEventListener('pointerup', tha);
    vat.addEventListener('pointercancel', tha);
    vat.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.detail === 0) khiXong();   // bấm bằng bàn phím
    });
    // Mũi tên chỉ hướng kéo, đặt giữa vật và đích
    var a = vat.closest('.diem-vat'), t = dich;
    var x1 = parseFloat(a.style.left), y1 = parseFloat(a.style.top), x2 = parseFloat(t.style.left), y2 = parseFloat(t.style.top);
    var huong = document.createElement('span');
    huong.className = 'diem-vat huong-keo';
    huong.setAttribute('aria-hidden', 'true');
    huong.style.left = ((x1 + x2) / 2) + '%';
    huong.style.top = ((y1 + y2) / 2) + '%';
    huong.innerHTML = '<i style="--goc:' + Math.atan2((y2 - y1) * 9, (x2 - x1) * 16).toFixed(3) + 'rad"></i>';
    a.parentNode.insertBefore(huong, a);
  }

  var VE = {
    'mo-dau': function (b, the) {
      the.innerHTML = '<p class="nhan-nho">' + esc(b.nhan) + '</p><h2>' + esc(b.tieuDe) + '</h2><p class="mo-ta">' + esc(thay(b.chu)) + '</p>' +
        '<p class="ghi">' + esc(b.ghi) + '</p>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      the.onclick = null;
      $('c-nut').addEventListener('click', tiep);
    },

    'avatar': function (b, the) {
      var t = T();
      var av = (t.player && t.player.avatar) || t.avatarNhap || Avatar.ngauNhien();
      t.avatarNhap = av;
      function ve() {
        var hang = b.muc.map(function (m) {
          var nut = m.chon.map(function (ten, k) {
            return '<button type="button" class="seg" data-muc="' + m.id + '" data-k="' + k + '" aria-pressed="' + (av[m.id] === k) + '">' + esc(ten) + '</button>';
          }).join('');
          return '<div class="muc-chon" role="group" aria-label="' + esc(m.ten) + '"><span>' + esc(m.ten) + '</span><div class="seg-nhom">' + nut + '</div></div>';
        }).join('');
        the.innerHTML = '<h2>' + esc(b.tieuDe) + '</h2><div class="avatar-lon" id="c-av">' + Avatar.ve(av) + '</div>' + hang +
          '<div class="hang-nut"><button type="button" class="nut-phu" id="c-ngau">' + esc(b.nutNgauNhien) + '</button>' +
          '<button type="button" class="nut-do-lon" id="c-nut">' + esc(b.nut) + bt('mui-ten') + '</button></div>';
      }
      ve();
      the.onclick = function (e) {
        if (!the.contains(e.target)) return;
        var s = e.target.closest('.seg');
        if (s) {
          av[s.getAttribute('data-muc')] = +s.getAttribute('data-k');
          var nhom = s.parentNode.querySelectorAll('.seg');
          for (var i = 0; i < nhom.length; i++) nhom[i].setAttribute('aria-pressed', String(nhom[i] === s));
          $('c-av').innerHTML = Avatar.ve(av);
          TrangThai.luu();
          return;
        }
        if (e.target.closest('#c-ngau')) { av = Avatar.ngauNhien(); t.avatarNhap = av; TrangThai.luu(); ve(); return; }
        if (e.target.closest('#c-nut')) {
          if (t.player) t.player.avatar = av;
          TrangThai.luu();
          tiep();
        }
      };
    },

    'ho-so': function (b, the) {
      var t = T(), p = t.player || {};
      var chon = { que: p.region || 'bac', song: p.living || 'nha', cung: p.cungTao || 'co' };
      function nhom(key, q) {
        return '<p class="cau" id="c-q-' + key + '">' + esc(q.cau) + '</p><div class="seg-nhom" role="group" aria-labelledby="c-q-' + key + '">' +
          q.chon.map(function (c) {
            return '<button type="button" class="seg" data-q="' + key + '" data-v="' + c.id + '" aria-pressed="' + (chon[key] === c.id) + '">' + esc(c.ten) +
              (c.nho ? ' <small>' + esc(c.nho) + '</small>' : '') + '</button>';
          }).join('') + '</div>';
      }
      the.innerHTML = '<h2>' + esc(b.tieuDe) + '</h2><p class="mo-ta">' + esc(b.moTa) + '</p>' +
        '<form id="c-form" novalidate><label class="cau" for="c-ten">' + esc(b.ten.cau) + '</label>' +
        '<input class="o-ten" id="c-ten" maxlength="' + b.ten.toiDa + '" autocomplete="off" placeholder="' + esc(b.ten.goiY) + '" value="' + esc(p.ten || '') + '">' +
        '<p class="loi-nhap" id="c-loi-nhap" hidden>' + esc(b.thieuTen) + '</p>' +
        ['que', 'song', 'cung'].map(function (k) { return b[k] ? nhom(k, b[k]) : ''; }).join('') +
        '<button class="nut-do-lon" type="submit">' + esc(b.nut) + bt('mui-ten') + '</button></form>';
      the.onclick = function (e) {
        if (!the.contains(e.target)) return;
        var s = e.target.closest('.seg');
        if (!s) return;
        var q = s.getAttribute('data-q');
        chon[q] = s.getAttribute('data-v');
        var ds = s.parentNode.querySelectorAll('.seg');
        for (var i = 0; i < ds.length; i++) ds[i].setAttribute('aria-pressed', String(ds[i] === s));
      };
      $('c-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var ten = $('c-ten').value.replace(/\s+/g, ' ').trim();
        if (!ten) { $('c-loi-nhap').hidden = false; $('c-ten').focus(); return; }
        t.player = { ten: ten, avatar: t.avatarNhap || p.avatar || Avatar.ngauNhien(), region: chon.que, living: chon.song, cungTao: chon.cung };
        t.ban = 'bac';
        TrangThai.luu();
        var v = C.vung[chon.que];
        if (v && !v.coBan) {
          var s = b.sapMo;
          the.innerHTML = '<p class="nhan-nho">' + esc(v.ten) + '</p><h2>' + esc(s.tieuDe.replace('{vung}', thuongDau(v.ten))) + '</h2>' +
            '<p class="mo-ta">' + esc(s.moTa) + '</p><dl class="bang-dl">' +
            s.dong.map(function (d) { return '<div><dt>' + esc(d.k) + '</dt><dd>' + esc(v[d.v]) + '</dd></div>'; }).join('') +
            '</dl><p class="ghi">' + esc(s.ghi) + '</p><button class="nut-do-lon" id="c-nut" type="button">' + esc(s.nut) + bt('mui-ten') + '</button>';
          $('c-nut').addEventListener('click', tiep);
          the.scrollTop = 0;
          return;
        }
        tiep();
      });
    },

    'the-ten': function (b, the) {
      var p = T().player || {};
      the.innerHTML = '<p class="nhan-nho">' + esc(b.tieuDe) + '</p>' +
        '<div class="the-ten"><div class="tt-anh">' + Avatar.ve(p.avatar, p.ten) + '</div>' +
        '<div><h2>' + esc(p.ten) + '</h2><p>' + esc(thay(b.dong1)) + '</p><p class="nho">' + esc(thay(b.dong2)) + '</p></div>' +
        '<span class="tt-dau" aria-hidden="true">Làng Nếp</span></div>' +
        '<div class="hang-nut"><button type="button" class="nut-phu" id="c-sua">' + esc(b.nutSua) + '</button>' +
        '<button type="button" class="nut-do-lon" id="c-nut">' + esc(b.nut) + bt('mui-ten') + '</button></div>';
      the.onclick = null;
      $('c-sua').addEventListener('click', function () { denBuoc('avatar'); });
      $('c-nut').addEventListener('click', tiep);
    },

    'ke': function (b, the) {
      loiCho(the, null, thay(b.chu));
    },

    'noi': function (b, the) {
      loiCho(the, b.ai, thay(b.chu));
    },

    // Người chơi chọn một lời đáp: lời của mình hiện trước (hình người nói giữ nguyên), rồi người kia đáp
    'chon': function (b, the) {
      the.classList.add('hop-thoai');
      the.innerHTML = theTen('toi') + '<p class="goi-y-chon">' + esc(b.goiY || C.chonLoi) + '</p><div class="lua-chon">' + b.cau.map(function (c, k) {
        return '<button type="button" class="nut-chon" data-k="' + k + '">' + esc(thay(c.chu)) + '</button>';
      }).join('') + '</div>' + chanThe(false);
      var dau = the.querySelector('.nut-chon');
      if (dau) dau.focus({ preventScroll: true });
      the.onclick = function (e) {
        var n = e.target.closest('.nut-chon');
        if (!n || !the.contains(n)) return;
        e.stopPropagation();
        var k = +n.getAttribute('data-k'), c = b.cau[k], t = T();
        t.chon = t.chon || {};
        t.chon['a' + M.so + '-' + buocDangVe] = k;
        TrangThai.luu();
        loiCho(the, 'toi', thay(c.chu), function () {
          if (DI) dien(c.dap.dien); else datNguoi(c.dap.ai, c.dap.cam);
          loiCho(the, c.dap.ai, thay(c.dap.chu));
        });
      };
    },

    'tin-nhan': function (b, the) {
      the.innerHTML = '<div class="dien-thoai"><p class="nhan-nho">' + bt('hoi') + ' ' + esc(b.nhan || 'Tin nhắn mới') + '</p>' +
        b.tin.map(function (m, k) {
          return '<div class="tn" style="animation-delay:' + (0.25 + k * 0.9) + 's"><b>' + esc(m.tu) + '</b>' +
            (m.nhom ? '<small>' + esc(m.nhom) + '</small>' : '') + '<p>' + esc(thay(m.chu)) + '</p></div>';
        }).join('') + '</div><button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + '</button>';
      $('c-nut').addEventListener('click', tiep);
    },

    // Chạm vật có dấu sáng trên tranh (cảnh thường, không đi lại)
    'cham': function (b, the) {
      var v = b.vat;
      vatLop().innerHTML = '<span class="diem-vat" style="left:' + v.x + '%;top:' + v.y + '%"><button type="button" class="dau-sang" id="c-dau-sang" aria-label="' + esc(v.ten) + '"></button></span>';
      the.classList.add('hop-thoai');
      the.innerHTML = '<p class="goi-y-cham"><span class="sang-nho" aria-hidden="true"></span>' + esc(b.goiY) + '</p>' + chanThe(false);
      $('c-dau-sang').addEventListener('click', function () {
        this.classList.add('da-cham');
        loiCho(the, null, thay(v.moTa));
        var ten = document.createElement('span');
        ten.className = 'ten-nv ten-vat';
        ten.textContent = v.ten;
        the.insertBefore(ten, the.firstChild);
        $('c-tiep').focus({ preventScroll: true });
      });
    },

    // Kéo vật tới đích. Không kéo được thì bấm nút thay thế, hoặc Enter khi đang chọn vật.
    'keo': function (b, the) {
      var v = b.vat, d = b.dich, lop = vatLop(), daXong = false;
      lop.innerHTML =
        '<span class="diem-vat dich-keo" style="left:' + d.x + '%;top:' + d.y + '%"><i></i><b>' + esc(d.ten) + '</b></span>' +
        '<span class="diem-vat' + (v.rong ? ' theo-tranh' : '') + '" style="left:' + v.x + '%;top:' + v.y + '%"><button type="button" class="vat-keo" id="c-vat-keo" aria-label="' + esc(b.nutThay) + '"' +
          (v.rong ? ' style="--rong:' + v.rong + '"' : '') + '>' +
          (v.anh ? '<img src="' + esc(v.anh) + '" alt="" draggable="false">' : HINH_VAT[v.hinh] || '') + '</button></span>';
      the.innerHTML = '<p class="goi-y-cham"><span class="sang-nho" aria-hidden="true"></span>' + esc(b.goiY) + '</p>' +
        '<button type="button" class="nut-thay" id="c-thay">' + esc(b.nutThay) + '</button>';
      var vat = $('c-vat-keo'), dich = lop.querySelector('.dich-keo');
      function xong() {
        if (daXong) return;
        daXong = true;
        var a = vat.getBoundingClientRect(), t = dich.getBoundingClientRect(), k = tyLe(vat);
        var cu = (vat.style.translate || '0px 0px').split(' ');
        var dx = (parseFloat(cu[0]) || 0) + ((t.left + t.width / 2) - (a.left + a.width / 2)) / k;
        var dy = (parseFloat(cu[1]) || 0) + ((t.top + t.height / 2) - (a.top + a.height / 2)) / k;
        vat.classList.add('da-xong');
        vat.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
        dich.classList.add('xong');
        nhaySo(450);
        loiCho(the, null, thay(b.sau));
      }
      ganKeo(vat, dich, xong);
      $('c-thay').addEventListener('click', function (e) { e.stopPropagation(); xong(); });
    },

    // Nhận đồ: hiện các món, bấm nút thì cất vào túi đồ (Sổ Nếp)
    // b.trao: người chơi đưa đồ cho người khác (bỏ khỏi túi đồ)
    'nhan': function (b, the) {
      var ds = b.vat || [];
      the.innerHTML = (b.ai ? theTen(b.ai) : '') + '<p class="nhan-nho">' + esc(b.nhan || C.banNhan) + '</p>' +
        '<div class="ds-nhan">' + ds.map(function (v) {
          return '<div class="mon-nhan"><span class="mn-hinh">' + hinhVat(v.hinh || v.id) + '</span><b>' + esc(v.ten) + '</b>' +
            (v.moTa ? '<small>' + esc(thay(v.moTa)) + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
        (b.chu ? '<p class="mo-ta">' + esc(thay(b.chu)) + '</p>' : '') +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut || C.camLay) + '</button>';
      if (b.trao) the.classList.add('trao');
      $('c-nut').addEventListener('click', function () {
        this.disabled = true;
        var ten = ds.map(function (v) { return v.ten; }).join(', ');
        if (b.trao) {
          TrangThai.boTui(ds.map(function (v) { return v.id; }));
          the.classList.add('da-trao');
          NV().toast(C.daTrao.replace('{n}', ten));
          setTimeout(tiep, giamChuyenDong ? 0 : 700);
          return;
        }
        ds.forEach(function (v) { if (b.tui !== false) TrangThai.nhanTui(v.id, v.ten); });
        var hinh = the.querySelectorAll('.mn-hinh');
        for (var k = 0; k < hinh.length; k++) bayVaoSo(hinh[k]);
        if (b.tui !== false) NV().toast(C.daCatTui.replace('{n}', ds.map(function (v) { return v.ten; }).join(', ')));
        setTimeout(tiep, giamChuyenDong ? 0 : 800);
      });
    },

    // Album ảnh trong nhóm chat của nhà. Phải mở ảnh "canXem" rồi mới đi tiếp.
    'album': function (b, the) {
      var t = T(), daXem = (t.daXemAnh || []).slice();
      function ve() {
        var du = !b.canXem || daXem.indexOf(b.canXem) >= 0;
        the.innerHTML = '<div class="dt-chat"><div class="dt-dau"><span class="dt-nhom">' + esc(b.nhomTat || 'Lê') + '</span><div><b>' + esc(b.nhom) + '</b><small>' + esc(b.thanhVien) + '</small></div></div>' +
          '<div class="dt-than">' + (b.tinTruoc || []).map(function (m) {
            return '<div class="dt-tn"><b>' + esc(m.tu) + '</b><p>' + esc(thay(m.chu)) + '</p></div>';
          }).join('') +
          '<div class="dt-tn dt-album"><b>' + esc(b.tu) + '</b><p>' + esc(b.tenAlbum) + '</p><div class="dt-luoi">' +
          b.anh.map(function (a) {
            return '<button type="button" class="dt-anh' + (daXem.indexOf(a.id) >= 0 ? ' da-xem' : '') + (a.id === b.canXem && daXem.indexOf(a.id) < 0 ? ' can-xem' : '') +
              '" data-anh="' + esc(a.id) + '">' + BanTho.anh(a.kieu, true) + '<span>' + esc(a.ten) + '</span></button>';
          }).join('') + '</div></div>' +
          '<div class="dt-tn"><b>' + esc(b.tu) + '</b><p>' + esc(b.chuThich) + '</p></div></div></div>' +
          '<p class="ghi-album">' + esc(du ? b.daXem : b.nhacXem) + '</p>' +
          '<button class="nut-do-lon" id="c-nut" type="button"' + (du ? '' : ' disabled') + '>' + esc(b.nut) + bt('mui-ten') + '</button>';
        $('c-nut').addEventListener('click', tiep);
      }
      ve();
      the.onclick = function (e) {
        var n = e.target.closest('.dt-anh');
        if (!n) return;
        var id = n.getAttribute('data-anh'), a = b.anh.filter(function (o) { return o.id === id; })[0];
        if (daXem.indexOf(id) < 0) { daXem.push(id); t.daXemAnh = daXem; TrangThai.luu(); }
        moAnh(a, b.chuThich, function () { ve(); var nut = $('c-nut'); if (nut && !nut.disabled) nut.focus(); }, true);
      };
    },

    // Trò dọn bàn thờ (ban-tho.js): đếm lần đặt sai cho số sao của ải
    'don-ban-tho': function (b) {
      var tro = document.createElement('div');
      tro.className = 'tro-ban-tho';
      $('c-choi').appendChild(tro);
      BanTho.choi(tro, b, {
        sai: saiBuoc,
        xemAnh: function (sau) { moAnh(b.anhMau, b.chuThichAnh, sau); },
        thay: thay,
        xong: function () { tiep(); }
      });
    },

    // Đi chợ và nấu (tro-nho.js)
    'chon-do': function (b) { TroNho.chonDo(moTro(), b, cbTro()); },
    'chon-ca': function (b) { TroNho.chonCa(moTro(), b, cbTro()); },
    'nau': function (b) { TroNho.nau(moTro(), b, cbTro()); },

    // Bày mâm: cùng cách chơi với dọn bàn thờ, món bắt đầu ở bàn bếp, không có bụi
    'bay-mam': function (b) {
      var tro = document.createElement('div');
      tro.className = 'tro-ban-tho tro-mam';
      $('c-choi').appendChild(tro);
      BanTho.choi(tro, b, {
        sai: saiBuoc,
        xemAnh: function (sau) { moAnh(b.anhMau, b.chuThichAnh, sau); },
        thay: thay,
        xong: function () { tiep(); }
      }, { nen: b.nen, ty: 1, mon: b.mon, trongKhay: true, lop: 'bt-mam' });
    },

    // Cô Thu đăng ảnh mâm người chơi vừa bày vào nhóm của nhà; cả nhà lần lượt thả tim, bình luận
    'anh-moi': function (b, the) {
      var bay = M.buoc.filter(function (x) { return x.loai === 'bay-mam'; })[0];
      var mat = function (ai) { var nv = C.nhanVat[ai] || {}; return '<img src="' + esc(nv.dau || '') + '" alt="">'; };
      var ten = function (ai) { return esc(thay((C.nhanVat[ai] || {}).ten || '')); };
      var anh = '<div class="anh-chup anh-mam-moi"><img src="' + esc(bay.nen) + '" alt="' + esc(thay(b.chu)) + '">' +
        bay.mon.map(function (m) {
          return '<img class="am-mon" src="' + esc(m.anh) + '" alt="" style="left:' + m.tam[0] + '%;top:' + m.tam[1] + '%;width:' + m.w + '%">';
        }).join('') + '<span class="am-ngay">' + esc(b.ngay) + '</span></div>';
      the.innerHTML = '<div class="dt-chat"><div class="dt-dau"><span class="dt-nhom">' + esc(b.nhomTat) + '</span><div><b>' + esc(b.nhom) + '</b><small>' + esc(b.thanhVien) + '</small></div></div>' +
        '<div class="dt-than"><div class="dt-tn dt-album"><b>' + esc(b.tu) + '</b><p>' + esc(thay(b.chu)) + '</p>' + anh +
          '<div class="am-tha" aria-live="polite">' + b.tha.map(function (ai, k) {
            return '<span class="am-tim" style="animation-delay:' + (0.6 + k * 0.45).toFixed(2) + 's" title="' + ten(ai) + '">' + mat(ai) + '<i aria-hidden="true">♥</i></span>';
          }).join('') + '</div></div>' +
          b.binhLuan.map(function (c, k) {
            return '<div class="dt-tn am-bl" style="animation-delay:' + (0.6 + b.tha.length * 0.45 + 0.4 + k * 0.9).toFixed(2) + 's"><b>' + ten(c.ai) + '</b><p>' + esc(thay(c.chu)) + '</p></div>';
          }).join('') + '</div></div>' +
        '<div class="hang-nut"><button type="button" class="nut-phu am-nut-tha" id="c-tha" aria-pressed="false"><i aria-hidden="true">♥</i> ' + esc(b.nutTha) + '</button>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button></div>';
      $('c-tha').addEventListener('click', function () {
        if (this.getAttribute('aria-pressed') === 'true') return;
        this.setAttribute('aria-pressed', 'true');
        this.innerHTML = '<i aria-hidden="true">♥</i> ' + esc(b.daTha);
        var hang = the.querySelector('.am-tha'), toi = document.createElement('span');
        toi.className = 'am-tim la-toi';
        toi.style.animationDelay = '0s';
        toi.title = thay('{ten}');
        toi.innerHTML = '<span class="am-av">' + Avatar.ve((T().player || {}).avatar) + '</span><i aria-hidden="true">♥</i>';
        if (window.AmThanh) AmThanh.phat('tim');
        hang.appendChild(toi);
        NV().toast(thay(C.tha));
      });
      $('c-nut').addEventListener('click', tiep);
    },

    // Ải 4 (le-cung.js)
    'kiem-le': function (b) { Le.kiemLe(moTro(), b, cbTro()); },
    'thap-huong': function (b) { Le.thapHuong(moTro(), b, cbTro()); },
    'khan': function (b) { Le.khan(moTro(), b, cbTro()); },
    'cam-huong': function (b) { Le.camHuong(moTro(), b, cbTro()); },
    // Ải 5 Tiễn ông Táo (tien-tao.js)
    'chon-cho': function (b) { Tao.chonCho(moTro(), b, cbTro()); },
    'tha-ca': function (b) { Tao.thaCa(moTro(), b, cbTro()); },
    // b.theoTui (Chương 1 làm lại): món hóa lấy theo túi đồ lễ đã mua ở Ải 2; đồ không phải cho ông Táo nằm khay riêng
    'hoa-vang': function (b) { Tao.hoaVang(moTro(), b.theoTui ? Object.assign({}, b, monHoaVang(b.theoTui)) : b, cbTro()); },
    // Ải 6 Kết chương (ket-chuong.js)
    'mo-hop': function (b) { KetChuong.moHop(moTro(), b, cbTro()); },

    // Bà lật Sổ Nếp đếm từng Dấu Nếp (dấu hiện dần theo ải), rồi tổng dấu, tổng sao cả chương và lời bà
    'dem-dau': function (b, the) {
      var t = T(), D = C.dau, ai = ((NV().KH || {}).chuong1 || {}).ai || [], co = 0, sao = 0, i = buocDangVe;
      for (var s = 1; s <= 5; s++) sao += t.sao[s] || 0;
      var li = b.dau.map(function (d, k) {
        var nhan = t.dau[d.loai].indexOf(d.ma) >= 0;
        if (nhan) co++;
        if (window.AmThanh) setTimeout(function () { if (buocDangVe === i) AmThanh.phat('tich'); }, 700 + k * 600);
        return '<li style="--tre:' + (0.4 + k * 0.6).toFixed(1) + 's"' + (nhan ? '' : ' class="thieu"') + '>' + conDau(D[d.loai].ten, D[d.loai].mau, nhan) +
          '<span>Ải ' + d.ai + (ai[d.ai] ? ' · ' + esc(ai[d.ai].ten) : '') + '</span></li>';
      }).join('');
      var tre = (0.6 + b.dau.length * 0.6).toFixed(1) + 's';
      if (window.AmThanh) setTimeout(function () { if (buocDangVe === i) AmThanh.phat('chuong'); }, 900 + b.dau.length * 600);
      the.innerHTML = '<div class="trang-so dem-dau"><p class="nhan-nho">' + esc(thay(C.soNep.cuaBan)) + '</p><h3>' + esc(b.tieuDe) + '</h3>' +
        '<ol class="dd-dem">' + li + '</ol>' +
        '<p class="dd-tong" style="--tre:' + tre + '"><span><b>' + co + '/' + b.dau.length + '</b>' + esc(b.nhanDau) + '</span>' +
          '<span class="sao"><b>★ ' + sao + '/15</b>' + esc(b.nhanSao) + '</span></p>' +
        '<p class="dd-ba" style="--tre:' + tre + '">' + esc(C.nhanVat.ba.ten) + ': “' + esc(thay(b.ba)) + '”</p></div>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      nhaySo(400);
      $('c-nut').addEventListener('click', tiep);
    },

    // Màn hết chương: tổng dấu và sao, quà xong chương (một lần), vật ông để lại, thẻ nhá chương sau
    'ket-chuong': function (b, the) {
      var t = T(), kq = t.ketQua;
      if (!kq || kq.so !== M.so) {
        var them = TrangThai.xongAi(M.so, 0, 0, 0, b.xu || 0, b.kc || 0);
        kq = t.ketQua = { so: M.so, sao: 0, xu: them.xu, kc: them.kc };
        TrangThai.luu();
      }
      var sao = 0, dau = 0, voLe = oVoLe();
      for (var s = 1; s <= 5; s++) sao += t.sao[s] || 0;
      ['hieu', 'hoi', 'giu'].forEach(function (k) { dau += t.dau[k].length; });
      var thuong = (kq.xu ? '<span>' + KhamPha.XU + '+' + kq.xu + ' xu</span>' : '') + (kq.kc ? '<span>' + KhamPha.KC + '+' + kq.kc + ' kim cương</span>' : '');
      var vat = (b.vat || []).map(function (id) {
        var v = t.tui.filter(function (o) { return o.id === id; })[0];
        return v ? '<li>' + hinhVat(id) + '<span>' + esc(v.ten) + '</span></li>' : '';
      }).join('');
      the.innerHTML = '<div class="ket-ai ket-chuong"><p class="nhan-nho">' + esc(b.nhan) + '</p><h2>' + esc(b.ten) + '</h2>' +
        '<div class="ka-khung"><div class="ka-trai"><p class="kch-chu">' + esc(thay(b.chu)) + '</p>' +
          '<div class="kch-so"><div><b>' + dau + '</b><span>' + esc(b.nhanDau) + '</span></div><div><b>★ ' + sao + '/15</b><span>' + esc(b.nhanSao) + '</span></div></div>' +
          (vat ? '<h3>' + esc(b.nhanTui) + '</h3><ul class="kch-vat">' + vat + '</ul>' : '') + '</div>' +
        '<div class="ka-phai"><h3>' + esc(b.thuong) + '</h3>' +
          (thuong ? '<p class="ka-thuong">' + thuong + '</p>' : '<p class="ka-thuong nho">' + esc(b.daNhanThuong) + '</p>') +
          linkCamNang(b) +
          (b.voLe ? '<p class="ka-vo-le">' + esc(b.voLe.replace('{n}', voLe.filter(function (o) { return TrangThai.c1().voLe[o.ma] != null; }).length).replace('{tong}', voLe.length)) +
            '<button type="button" id="c-xem-vo-le">' + esc(C.soNep.xemVoLe) + '</button></p>' : '') +
          '<div class="hang-nut"><a class="nut-do-lon" id="c-sau" href="#kham-pha">' + esc(b.nutVe) + bt('mui-ten') + '</a>' +
          '<a class="nut-phu" href="#kham-pha/c1">' + esc(b.nutDuong) + '</a></div></div></div>' +
        (b.sapToi ? theSapToi(b.sapToi) : '') + '</div>';
      if (b.voLe) $('c-xem-vo-le').addEventListener('click', function () { moSo(true); });
    },

    // Chờ hương tàn: khung nhỏ góc màn có hương cháy dần; bà kể chuyện ông Khôi, câu có "hop" thì máy quay lia tới hộp đồ cũ và hộp lóe sáng
    'huong-tan': function (b, the) {
      var K = b.khanTheo;
      if (K) {                                            // Chương 1 làm lại: 3 câu khấn đã chọn hiện trước, người khấn theo cách làm lễ đã chốt
        var aiKhan = K.aiMap[layDuong(K.ai)], cau = (layDuong(K.luu) || []).map(function (id) {
          var c = K.lua.filter(function (x) { return x.id === id; })[0] || {};
          return { ai: aiKhan === undefined ? null : aiKhan, chu: (aiKhan ? '' : K.thay) + '“' + (c.chu || '') + '”' };
        });
        b = Object.assign({}, b, { loi: cau.concat(b.loi) });
      }
      var pip = Le.pipHuong(b.soNen || 6, b.giay || 10, thay(b.dangChay));
      $('c-san').appendChild(pip);
      var tan = false, i = 0, khungGoc = khungHien;
      setTimeout(function () {
        if (!pip.isConnected) return;
        tan = true;
        pip.classList.add('tan');
        pip.querySelector('p').textContent = thay(b.daTan);
        if (i >= b.loi.length) ketThuc();
      }, (giamChuyenDong ? 0.5 : (b.giay || 10)) * 1000);
      function hienLoi() {
        var l = b.loi[i];
        if (l.hop) {
          datNguoi([null]);                                // bà lui ra để thấy hộp trên tủ
          datKhung(khungHien = l.hop, false, 1, 1.6);
          vatLop().innerHTML = '<span class="diem-vat hop-loe" style="left:' + b.hopO[0] + '%;top:' + b.hopO[1] + '%" aria-hidden="true"><i></i></span>';
        } else {
          var ai = l.ai !== undefined ? l.ai : (b.ai || 'ba');
          datNguoi([ai && ai !== 'toi' ? ai : null]);
          if (khungHien !== khungGoc) { vatLop().innerHTML = ''; datKhung(khungHien = khungGoc, false, 1, 1.4); }
        }
        loiCho(the, l.ai !== undefined ? l.ai : (b.ai || 'ba'), thay(l.chu), function () {
          i++;
          if (i < b.loi.length) { hienLoi(); return; }
          if (tan) { ketThuc(); return; }
          vatLop().innerHTML = '';
          datKhung(khungHien = khungGoc, false, 1, 1.4);
          the.innerHTML = '<p class="loi cho-tan">' + esc(thay(b.dangChay)) + '</p>' + chanThe(false);
          choTiep = null;
        });
      }
      function ketThuc() {
        vatLop().innerHTML = '';
        if (khungHien !== khungGoc) datKhung(khungHien = khungGoc, false, 1, 1.4);
        if (b.gioXong) datGio(b.gioXong);
        loiCho(the, null, thay(b.daTan));
      }
      hienLoi();
    },

    'dau-go': function (b, the) {
      var D = C.dau;
      the.innerHTML = '<h3>' + esc(b.tieuDe) + '</h3><p class="mo-ta">' + esc(b.moTa) + '</p><ul class="ds-dau">' +
        ['hieu', 'hoi', 'giu'].map(function (k) {
          return '<li>' + conDau(D[k].ten, D[k].mau, true) + '<div><b>Dấu ' + esc(D[k].ten) + '</b><p>' + esc(D[k].moTa) + '</p></div></li>';
        }).join('') + '</ul>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + '</button>';
      $('c-nut').addEventListener('click', tiep);
    },

    // Bà đóng dấu vào Sổ Nếp, sổ tự ghi một dòng
    'dong-dau': function (b, the) {
      var D = C.dau[b.dau];
      TrangThai.nhanDau(b.dau, b.ma);
      TrangThai.ghiSo(thay(b.ghi.chu), b.ghi.nhan, M.so);
      the.innerHTML = '<div class="trang-so"><p class="nhan-nho">' + esc(C.soNep.tieuDe) + ' · ' + esc(b.nhan) + '</p>' +
        '<div class="dd-dau">' + conDau(D.ten, D.mau, true) + '</div>' +
        '<h3>' + esc(b.tieuDe) + '</h3><p class="dd-ghi"><span class="nhan-so ns-' + esc(b.ghi.nhan) + '">' + esc(C.nhanSo[b.ghi.nhan]) + '</span><span id="c-dd-chu"></span></p></div>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      goChu($('c-dd-chu'), thay(b.ghi.chu));
      nhaySo(600);
      $('c-nut').addEventListener('click', function () { if (dangGo) dangGo.dung(); tiep(); });
    },

    'ghi-so': function (b) {
      var chu = thay(b.chu);
      TrangThai.ghiSo(chu, b.nhan, M.so);
      NV().toast(C.daGhiSo.replace('{chu}', chu));
      nhaySo(0);
      tiep();
    },

    'nhiem-vu': function (b, the) {
      if (b.moCho) { T().cho = { da: [], con: C.soCho.phongBiDau }; TrangThai.luu(); }   // đầu Ải 2: sổ chợ chưa gạch, phong bì còn đủ
      the.innerHTML = '<div class="nhiem-vu"><p class="nhan-nho">' + esc(b.nhan) + '</p><h3>' + esc(b.tieuDe) + '</h3><p>' + esc(thay(b.chu)) + '</p></div>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      $('c-nut').addEventListener('click', tiep);
    },

    // ---------- Chương 1 bản làm lại: trò ở nep-moi.js, thẻ ở đây ----------
    'kiem-ban-tho': function (b) { NepMoi.kiemBanTho(moTro(), b, cbTro()); },
    'sap-hang': function (b) { NepMoi.sapHang(moTro(), b, cbTro()); },
    'mo-tui': function (b) { NepMoi.moTui(moTro(), b, cbTro()); },
    'xep-o': function (b) { NepMoi.xepO(moTro(), b, cbTro()); },

    // Lựa chọn có hệ quả: lưu vào TrangThai.c1() theo b.luu; mỗi lựa chọn có thể khóa (khoa: đường dẫn phải đúng), mất nấc Hòa khí (hk: số
    // hoặc {neu, co, khong}), đặt giờ (gio, lưu vào b.luuGio), các câu đáp (loi: mảng hoặc {neu, co, khong}). b.noiChon: người chơi nói câu đã chọn.
    // b.dienThoai: nút mở màn hình điện thoại giả, vuốt tới cuối thì đặt b.dienThoai.luu = true (thường để mở lối thứ ba).
    'chon-moi': function (b, the) {
      function theoNeu(x) { return x && x.neu ? (layDuong(x.neu) ? x.co : x.khong) : x; }
      function ve() {
        var D = b.dienThoai, da = D && layDuong(D.luu);
        the.classList.add('hop-thoai');
        the.innerHTML = theTen('toi') + '<p class="goi-y-chon">' + esc(thay(b.goiY || C.chonLoi)) + '</p>' +
          (D ? '<button type="button" class="nut-dien-thoai' + (da ? ' da' : '') + '" id="c-dt">' + bt('hoi') + esc(D.nut) + '</button>' : '') +
          (b.hoi ? '<button type="button" class="nut-dien-thoai' + (layDuong(b.hoi.luu) ? ' da' : '') + '" id="c-hoi">' + bt('hoi') + esc(b.hoi.nut) + '</button>' : '') +
          '<div class="lua-chon chon-moi">' + b.lua.map(function (c, k) {
            var khoa = c.khoa && !layDuong(c.khoa);
            return '<button type="button" class="nut-chon' + (c.khoa ? ' loi-ba' : '') + '" data-k="' + k + '"' + (khoa ? ' disabled' : '') + '>' +
              (khoa ? bt('khoa') + esc(c.khoaChu || C.loiBaKhoa || '') : esc(thay(c.chu))) + '</button>';
          }).join('') + '</div>' + chanThe(false);
        var dau = the.querySelector('.nut-chon:not([disabled])');
        if (dau) dau.focus({ preventScroll: true });
        if (D) $('c-dt').addEventListener('click', function (e) { e.stopPropagation(); moDienThoai(D, ve); });
        var Q = b.hoi;
        if (Q) $('c-hoi').addEventListener('click', function (e) {
          e.stopPropagation();
          datDuong(Q.luu, true);
          datNguoi(Q.ai, Q.cam);
          loiCho(the, Q.ai, thay(Q.chu), function () { datNguoi([null]); ve(); });
        });
        the.onclick = chonClick;
      }
      function chonClick(e) {
        var n = e.target.closest('.nut-chon');
        if (!n || n.disabled || !the.contains(n) || !the.querySelector('.chon-moi')) return;
        e.stopPropagation();
        var c = b.lua[+n.getAttribute('data-k')], hk = theoNeu(c.hk) || 0, loi = (theoNeu(c.loi) || []).slice();
        if (c.boTui) TrangThai.boTui(c.boTui);
        datDuong(b.luu, c.id);
        if (c.gio) { datDuong(b.luuGio, c.gio); datGio(c.gio); }
        if (c.ghi) { TrangThai.ghiSo(thay(c.ghi.chu), c.ghi.nhan, M.so); nhaySo(0); }
        if (hk) { TrangThai.matHoaKhi(hk); veHoaKhi(true); NV().toast(C.hoaKhi.mat); }
        if (b.noiChon) loi.unshift({ ai: 'toi', chu: c.chu });
        (function noiTiep(k) {
          if (k >= loi.length) { tiep(); return; }
          var l = loi[k];
          if (l.ai && l.ai !== 'toi') datNguoi(l.ai, l.cam); else if (l.ai === null) datNguoi([null]);
          loiCho(the, l.ai || null, thay(l.chu), function () { noiTiep(k + 1); });
        })(0);
      }
      ve();
    },

    // Ải 5: xem 3 chỗ thả (trò ở nep-moi.js)
    'xem-cho': function (b) { NepMoi.xemCho(moTro(), b, cbTro()); },

    // Thẻ "Ngoài đời": các tin có thật kèm nguồn
    'ngoai-doi': function (b, the) {
      the.innerHTML = '<div class="nhiem-vu ngoai-doi"><p class="nhan-nho">' + esc(b.nhan) + '</p><h3>' + esc(b.tieuDe) + '</h3><ul class="nd-ds">' + b.tin.map(function (x, k) {
        return '<li style="animation-delay:' + (0.2 + k * 0.5) + 's"><p>' + esc(x.chu) + '</p><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.nguon) + '</a></li>';
      }).join('') + '</ul></div><button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      $('c-nut').addEventListener('click', tiep);
    },

    // Ải 6: bà đếm Dấu theo 3 loại, danh hiệu theo loại nhiều nhất (tỉ lệ), lời kết theo Hòa khí; lưu thẻ kết quả thành ảnh
    'dem-dau-moi': function (b, the) {
      var t = T(), s = TrangThai.c1(), L = ['hieu', 'hoi', 'giu'], n = {}, ti = {};
      L.forEach(function (k) { n[k] = t.dau[k].length; ti[k] = n[k] / C.dau[k].tong; });
      var top = L.reduce(function (a, k) { return ti[k] > ti[a] ? k : a; }, 'hieu');
      var loiKet = b.ketHk[s.hk >= 3 ? '3' : s.hk >= 1 ? '1' : '0'], vl = Object.keys(s.voLe).length, tongVl = oVoLe().length, ba = C.nhanVat.ba;
      s.danhHieu = top; TrangThai.luu();
      the.innerHTML = '<div class="trang-so dem-dau-moi"><p class="nhan-nho">' + esc(C.soNep.tieuDe) + '</p><h3>' + esc(b.tieuDe) + '</h3>' +
        '<div class="ddm-cot">' + L.map(function (k, ci) {
          var D = C.dau[k];
          return '<div class="ddm-o"><b style="color:' + D.mau + '">' + esc(D.ten) + ' ' + n[k] + '/' + D.tong + '</b><div class="ddm-dau">' +
            t.dau[k].map(function (ma, j) { return '<span style="animation-delay:' + (0.3 + (ci * 6 + j) * 0.16).toFixed(2) + 's">' + conDau(D.ten, D.mau, true) + '</span>'; }).join('') +
            '</div><div class="ddm-thanh"><i style="width:' + Math.round(100 * Math.min(1, ti[k])) + '%;background:' + D.mau + '"></i></div></div>';
        }).join('') + '</div><p class="ddm-danh">' + esc(b.nhanDanh) + ' <b style="color:' + C.dau[top].mau + '">' + esc(b.danhHieu[top]) + '</b></p>' +
        '<p class="ddm-vl">' + esc(b.nhanVoLe) + ': ' + vl + '/' + tongVl + '</p>' +
        '<p class="ddm-ket"><span class="ten-nv" style="background:' + esc(ba.mau) + '">' + esc(ba.ten) + '</span>“' + esc(thay(loiKet)) + '”</p></div>' +
        '<div class="hang-nut"><button class="nut-phu" id="c-luu-anh" type="button">' + esc(b.nutAnh) + '</button>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button></div>';
      if (window.AmThanh) AmThanh.phat('dung');
      $('c-luu-anh').addEventListener('click', function (e) { e.stopPropagation(); luuTheKetQua(b, n, top, vl, tongVl, this); });
      $('c-nut').addEventListener('click', tiep);
    },

    // Ải 6: Sổ Nếp mở thành Sổ tay (js/so-tay.js), nhắc lần 23 tháng Chạp tới bằng file .ics
    'so-tay': function (b, the) {
      the.innerHTML = '<div class="nhiem-vu the-so-tay"><p class="nhan-nho">' + esc(b.nhan) + '</p><h3>' + esc(b.tieuDe) + '</h3><p>' + esc(b.chu) + '</p>' +
        '<div class="st-hang"><button class="nut-do-lon" id="c-mo-so-tay" type="button">' + esc(b.nutMo) + '</button>' +
        '<button class="nut-phu" id="c-nhac" type="button">' + bt('dong-ho') + esc(b.nutNhac) + '</button></div></div>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      $('c-mo-so-tay').addEventListener('click', function (e) { e.stopPropagation(); SoTay.moPhu($('c-choi')); });
      $('c-nhac').addEventListener('click', function (e) { e.stopPropagation(); nhacTienTao(b.nhac, this); });
      $('c-nut').addEventListener('click', tiep);
    },

    // Chọn đúng n câu (mặc định 3) rồi bấm Chốt: lưu danh sách id vào b.luu, hiện lời nhận xét (b.ket[kieu] theo NepMoi.kieuChon), chạm để đi tiếp
    'chon-nhieu': function (b, the) {
      var chon = [], n = b.so || 3;
      the.classList.add('hop-thoai');
      the.innerHTML = '<p class="goi-y-chon">' + esc(thay(b.goiY)) + '</p><div class="lua-chon chon-nhieu">' + b.lua.map(function (c) {
        return '<button type="button" class="nut-chon" data-id="' + esc(c.id) + '" aria-pressed="false">' + esc(thay(c.chu)) + '</button>';
      }).join('') + '</div><p class="cn-dem" aria-live="polite"></p><button class="nut-do-lon" id="c-nut" type="button" disabled>' + esc(b.nut) + '</button>';
      function dem() {
        the.querySelector('.cn-dem').textContent = (b.dem || '').replace('{n}', chon.length).replace('{tong}', n);
        $('c-nut').disabled = chon.length !== n;
      }
      the.querySelector('.chon-nhieu').addEventListener('click', function (e) {
        var x = e.target.closest('.nut-chon');
        if (!x || x.disabled) return;
        e.stopPropagation();
        var id = x.getAttribute('data-id'), k = chon.indexOf(id);
        if (k >= 0) chon.splice(k, 1); else if (chon.length < n) chon.push(id); else return;
        x.setAttribute('aria-pressed', String(k < 0));
        dem();
      });
      $('c-nut').addEventListener('click', function (e) {
        e.stopPropagation();
        if (chon.length !== n) return;
        datDuong(b.luu, chon.slice());
        var kieu = NepMoi.kieuChon(M.so, TrangThai.c1());
        if (b.luuKieu) datDuong(b.luuKieu, kieu);
        loiCho(the, null, thay(b.ket[kieu] || '') + (b.ketThem ? ' ' + thay(b.ketThem) : ''));
      });
      dem();
    },

    // Bà giới thiệu thanh Hòa khí (Ải 0): từ đây thanh nằm ở góc trên suốt chương
    'hoa-khi': function (b, the) {
      var s = TrangThai.c1(), K = C.hoaKhi;
      s.biet = true; TrangThai.luu(); veHoaKhi(true);
      the.innerHTML = '<div class="nhiem-vu the-hoa-khi"><p class="nhan-nho">' + esc(K.nhan) + '</p><h3>' + esc(K.ten) + '</h3>' + chamHoaKhi(s.hk) +
        '<p>' + esc(K.moTa) + '</p></div><button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      $('c-nut').addEventListener('click', tiep);
    },

    // Na hỏi "vì sao" cuối ải: chọn 1 trong 3 đáp án (xáo thứ tự). Đúng hay sai bà đều giải thích rồi đi tiếp.
    'na-hoi': function (b, the) {
      var s = TrangThai.c1(), thu = NepMoi.xao(b.dap.map(function (d, k) { return k; }));
      the.classList.add('hop-thoai');
      the.innerHTML = theTen('na') + '<p class="loi">' + esc(thay(b.cau)) + '</p><div class="lua-chon na-hoi">' + thu.map(function (k) {
        return '<button type="button" class="nut-chon" data-k="' + k + '">' + esc(thay(b.dap[k].chu)) + '</button>';
      }).join('') + '</div>' + chanThe(false);
      var dau = the.querySelector('.nut-chon');
      if (dau) dau.focus({ preventScroll: true });
      the.onclick = function (e) {
        var n = e.target.closest('.nut-chon');
        if (!n || n.disabled || !the.contains(n)) return;
        e.stopPropagation();
        var dung = !!b.dap[+n.getAttribute('data-k')].dung;
        s.na[M.so] = dung; TrangThai.luu();
        the.querySelectorAll('.nut-chon').forEach(function (x) {
          x.disabled = true;
          if (b.dap[+x.getAttribute('data-k')].dung) x.classList.add('dung'); else if (x === n) x.classList.add('sai');
        });
        if (dung && window.AmThanh) AmThanh.phat('dung');
        setTimeout(function () { datNguoi('ba', dung ? 'cuoi' : null); loiCho(the, 'ba', thay(b.giai)); }, 1100);
      };
    },

    // Lật thẻ vỡ lẽ: mặt trước là lựa chọn của người chơi (b.the[].theo: đường dẫn trong TrangThai.c1()), mặt sau là sự thật và nguồn.
    // Thẻ vào Góc vỡ lẽ ngay khi hiện, kể cả khi bấm Bỏ qua.
    'lat-the': function (b, the) {
      var s = TrangThai.c1(), V = C.voLe, ds = oVoLe(), k = 0;
      function giaTri(duong) { return String(duong || '').split('.').reduce(function (o, p) { return o == null ? o : o[p]; }, s); }
      function ve() {
        var x = b.the[k], o = ds.filter(function (d) { return d.ma === x.ma; })[0] || {}, chon = x.chon[giaTri(x.theo)] || x.chon.mac || '';
        var cuoi = k === b.the.length - 1;
        TrangThai.moVoLe(x.ma, chon);
        var mo = Object.keys(s.voLe).length;
        the.innerHTML = '<p class="nhan-nho">' + esc(V.nhan) + ' · ' + esc(C.soNep.moO.replace('{n}', o.moc)) + '</p>' +
          '<button type="button" class="the-lat" aria-pressed="false"><span class="tl-truoc"><small>' + esc(V.banChon) + '</small><b>' + esc(chon) + '</b>' +
            '<em>' + esc(V.chamLat) + '</em></span><span class="tl-sau"><small>' + esc(V.hoaRa) + '</small><b>' + esc(o.thatRa || '') + '</b>' +
            '<em>' + esc(V.daThem.replace('{n}', mo).replace('{tong}', ds.length)) + '</em></span></button>' +
          '<p class="tl-nguon" hidden>' + esc(V.nguon) + ': ' + (o.nguon || []).map(function (n) {
            return '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.ten) + '</a>';
          }).join(', ') + '</p>' +
          '<button class="nut-do-lon" id="c-nut" type="button">' + esc(V.boQua) + bt('mui-ten') + '</button>';
        var lat = the.querySelector('.the-lat'), nut = $('c-nut');
        lat.addEventListener('click', function (e) {
          e.stopPropagation();
          lat.setAttribute('aria-pressed', String(lat.getAttribute('aria-pressed') !== 'true'));
          the.querySelector('.tl-nguon').hidden = false;
          nut.innerHTML = esc(cuoi ? V.tiep : V.theSau) + bt('mui-ten');
          if (window.AmThanh) AmThanh.phat('tich');
        });
        nut.addEventListener('click', function (e) { e.stopPropagation(); if (cuoi) tiep(); else { k++; ve(); } });
        lat.focus({ preventScroll: true });
      }
      ve();
    },

    // Bà đóng Dấu cuối ải theo lựa chọn của người chơi (NepMoi.cham). Sổ Nếp ghi các dòng có nhãn phạm vi.
    // b.so: chấm cho ải khác (Ải 2 chấm lúc bà mở túi ở đầu Ải 3), sao trên bản đồ của ải đó cập nhật theo số dấu
    'cham-dau': function (b, the) {
      var so = b.so || M.so, co = NepMoi.cham(so, TrangThai.c1()).map(function (d) { return d.ma; });
      b.dau.forEach(function (d) { if (co.indexOf(d.ma) >= 0) TrangThai.nhanDau(d.loai, d.ma); });
      var ghi = b.ghi.filter(function (g) { return !g.neu || dungNeu(g.neu); });
      ghi.forEach(function (g) { TrangThai.ghiSo(thay(g.chu), g.nhan, so); });
      if (so !== M.so) {
        var ma = b.dau.map(function (d) { return d.ma; }), sao = Math.max(1, Math.round(3 * ma.filter(coDau).length / ma.length));
        T().sao[so] = Math.max(T().sao[so] || 0, sao); TrangThai.luu();
      }
      the.innerHTML = '<div class="trang-so cham-dau"><p class="nhan-nho">' + esc(C.soNep.tieuDe) + ' · ' + esc(b.nhan) + '</p><h3>' + esc(b.tieuDe) + '</h3>' +
        '<ul class="cd-dau">' + b.dau.map(function (d) {
          var D = C.dau[d.loai], c = co.indexOf(d.ma) >= 0;
          return '<li class="' + (c ? 'co' : 'chua') + '">' + conDau(D.ten, D.mau, c) + '<div><b>Dấu ' + esc(D.ten) + '</b><span>' + esc(c ? d.co : d.thieu) + '</span></div></li>';
        }).join('') + '</ul><ul class="so-dong cd-ghi">' + ghi.map(function (g) {
          return '<li><span class="nhan-so ns-' + esc(g.nhan) + '">' + esc(C.nhanSo[g.nhan] || g.nhan) + '</span>' + esc(thay(g.chu)) + '</li>';
        }).join('') + '</ul></div>' +
        '<button class="nut-do-lon" id="c-nut" type="button">' + esc(b.nut) + bt('mui-ten') + '</button>';
      if (co.length && window.AmThanh) AmThanh.phat('dung');
      nhaySo(600);
      $('c-nut').addEventListener('click', tiep);
    },

    // Màn qua ải (theo mockup màn 11): dấu đã nhận, bà khen mấy sao, xu và kim cương
    'ket-ai': function (b, the) {
      var t = T(), K = (NV().KH && NV().KH.chuong1) || {};
      var kq = t.ketQua;
      if (!kq || kq.so !== M.so) {
        var sao = b.chamSao ? (b.maDau ? Math.max(1, Math.round(3 * b.maDau.filter(coDau).length / b.maDau.length)) : TrangThai.saoTheoLoi(M.so)) : 0;
        var them = TrangThai.xongAi(M.so, sao, b.xuMoiSao || 0, b.kcBaSao || 0, b.xuCoDinh || 0);
        kq = t.ketQua = { so: M.so, sao: sao, xu: them.xu, kc: them.kc };
        TrangThai.luu();
      }
      var sau = M.so + 1, coSau = (K.choiDuoc || []).indexOf(sau) >= 0;
      var D = b.dau && C.dau[b.dau];
      var vl = TrangThai.c1().voLe, soVoLe = oVoLe().filter(function (o) { return o.moc === M.so && vl[o.ma] != null; }).length;
      var thuong = (kq.xu ? '<span>' + KhamPha.XU + '+' + kq.xu + ' xu</span>' : '') + (kq.kc ? '<span>' + KhamPha.KC + '+' + kq.kc + ' kim cương</span>' : '');
      the.innerHTML = '<div class="ket-ai"><p class="nhan-nho">Qua ải ' + M.so + '</p><h2>' + esc(C.soNep.cuaBan.replace('{ten}', 'bạn')) + '</h2>' +
        '<div class="ka-khung"><div class="ka-trai"><h3>' + esc(b.chuong) + '</h3><div class="ka-anh">' +
          '<img src="' + esc(b.anh) + '" alt="">' + '</div><p>' + esc(thay(b.chu)) + '</p></div>' +
        '<div class="ka-phai"><h3>' + esc(b.maDau || D ? b.daNhan : b.choDau || b.chuaDau) + '</h3>' +
          (b.maDau ? '<div class="ka-dau ka-nhieu">' + b.maDau.map(function (ma) { var D2 = C.dau[LOAI_DAU[ma.charAt(0)]]; return conDau(D2.ten, D2.mau, coDau(ma)); }).join('') + '</div>' :
            D ? '<div class="ka-dau">' + conDau(D.ten, D.mau, true) + '</div>' : '<div class="ka-dau ka-bia">' + hinhVat(b.choDau ? 'tui-le' : 'so-nep') + '</div>') +
          (b.chamSao ? '<p class="ka-sao">' + esc(b.baKhen[3 - kq.sao] || '') + '</p>' + KhamPha.hangSao(kq.sao) : '') +
          (thuong ? '<p class="ka-thuong">' + thuong + '</p>' : '<p class="ka-thuong nho">' + esc(b.daNhanThuong) + '</p>') +
          linkCamNang(b) +
          (soVoLe ? '<p class="ka-vo-le">' + esc(C.soNep.moVoLe.replace('{n}', soVoLe)) + '<button type="button" id="c-xem-vo-le">' + esc(C.soNep.xemVoLe) + '</button></p>' : '') +
          '<div class="hang-nut"><button type="button" class="nut-do-lon" id="c-sau">' + esc((coSau ? b.nutSau : b.nutVe).replace('{n}', sau)) + bt('mui-ten') + '</button>' +
          (coSau ? '<a class="nut-phu" href="#kham-pha/c1">' + esc(b.nutVe) + '</a>' : '') + '</div>' +
          (!coSau && sau < 7 && K.dangLam ? '<p class="ka-chua">' + esc(K.dangLam.replace('{n}', sau)) + '</p>' : '') +
        '</div></div>' + (b.sapToi ? theSapToi(b.sapToi) : '') + '</div>';
      if (soVoLe) $('c-xem-vo-le').addEventListener('click', function () { moSo(true); });
      $('c-sau').addEventListener('click', function () {
        if (!coSau) { location.hash = '#kham-pha/c1'; return; }
        TrangThai.vaoAi(sau, 0);
        moAi();
      });
    }
  };

  // Món đem hóa và món để riêng theo túi đồ lễ (TrangThai.c1().m2): bộ mũ đúng (hoặc bộ Na đi đổi), áo hia, vàng mã
  function monHoaVang(T) {
    var m2 = TrangThai.c1().m2 || { gio: [] }, gio = m2.gio || [], co = function (id) { return gio.indexOf(id) >= 0; };
    var mu = co('B') || !co('C') ? 'B' : 'C', hoa = [T.mon[mu]];
    if (co('D') || mu === 'B') hoa.push(T.mon.D);
    if (co('F')) hoa.push({ ten: (m2.vangMa === 5 ? T.namTap : T.motTap), anh: T.mon.F.anh });
    var rieng = ['A', 'E', 'G', 'H', 'I', 'J'].filter(function (id) { return co(id) && !(id === 'A' && mu === 'A'); }).map(function (id) {
      return { ten: T.mon[id].ten, anh: T.mon[id].anh, tranh: T.tranh.indexOf(id) >= 0 };
    });
    return { mon: hoa, tranh: rieng };
  }

  // Thẻ kết quả cuối chương thành ảnh JPG (1080×1350): danh hiệu, ba thanh Dấu, số điều đã vỡ lẽ
  function luuTheKetQua(b, n, top, vl, tongVl, nut) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), L = ['hieu', 'hoi', 'giu'];
    cv.width = 1080; cv.height = 1350;
    g.fillStyle = '#fdf6ea'; g.fillRect(0, 0, 1080, 1350);
    g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.strokeRect(44, 44, 992, 1262);
    g.textAlign = 'center';
    g.fillStyle = '#aa2605'; g.font = '700 34px system-ui, sans-serif'; g.fillText(b.anhNhan, 540, 150);
    g.fillStyle = '#3d1f0c'; g.font = '700 60px Lora, Georgia, serif'; g.fillText((T().player || {}).ten || '', 540, 270);
    g.fillStyle = C.dau[top].mau; g.font = '700 80px Lora, Georgia, serif'; g.fillText(b.danhHieu[top], 540, 400);
    g.textAlign = 'left';
    L.forEach(function (k, i) {
      var D = C.dau[k], y = 540 + i * 160;
      g.fillStyle = '#3d1f0c'; g.font = '700 44px system-ui, sans-serif'; g.fillText(D.ten + '  ' + n[k] + '/' + D.tong, 140, y);
      g.fillStyle = '#e8dcc6'; g.fillRect(140, y + 26, 800, 34);
      g.fillStyle = D.mau; g.fillRect(140, y + 26, Math.round(800 * Math.min(1, n[k] / D.tong)), 34);
    });
    g.textAlign = 'center';
    g.fillStyle = '#3d1f0c'; g.font = '600 44px system-ui, sans-serif'; g.fillText(b.nhanVoLe + ': ' + vl + '/' + tongVl, 540, 1100);
    g.fillStyle = '#8a6a52'; g.font = '500 32px system-ui, sans-serif'; g.fillText(b.anhChan, 540, 1230);
    nut.disabled = true;
    cv.toBlob(function (blob) {
      KeHoach.luuFile(b.tenFile, blob, 'image/jpeg').then(function (kq) {
        nut.disabled = false;
        NV().toast(kq === 'saved' ? b.daLuu : b.chuaLuu);
      });
    }, 'image/jpeg', 0.9);
  }
  // Lời nhắc .ics cho lần 23 tháng Chạp tới (n: { ten, gio, nhacTruoc, moTa, tenFile, daNhac })
  function nhacTienTao(n, nut) {
    var h = new Date(), a = AmLich.duongSangAm(h.getDate(), h.getMonth() + 1, h.getFullYear());
    var d = AmLich.amSangDuong(23, 12, a.nam, false);
    if (!d || new Date(d.nam, d.thang - 1, d.ngay) < new Date(h.getFullYear(), h.getMonth(), h.getDate())) d = AmLich.amSangDuong(23, 12, a.nam + 1, false);
    var hai = function (x) { return (x < 10 ? '0' : '') + x; };
    nut.disabled = true;
    KeHoach.luuIcs(n.tenFile, [{ id: 'tien-tao-' + d.nam, ten: n.ten, ngay: d.nam + '-' + hai(d.thang) + '-' + hai(d.ngay), gio: n.gio, nhac: n.nhacTruoc, moTa: n.moTa }])
      .then(function (kq) { nut.disabled = false; if (kq === 'saved') NV().toast(n.daNhac); });
  }

  var LOAI_DAU = { H: 'hieu', Q: 'hoi', G: 'giu' };
  function coDau(ma) { var d = T().dau; return ['hieu', 'hoi', 'giu'].some(function (k) { return d[k].indexOf(ma) >= 0; }); }

  function nhaySo(cho) {
    setTimeout(function () { var nut = $('c-mo-so'); if (!nut) return; nut.classList.remove('nhay'); void nut.offsetWidth; nut.classList.add('nhay'); }, cho || 0);
  }

  // Ảnh phóng to (album, nút Xem ảnh trong trò dọn bàn thờ). Chạm ra ngoài hoặc nút đóng để đóng.
  var anhDangMo = null;
  // coDiem: ảnh có điểm sáng (a.diem), chạm điểm nào thì Sổ Nếp ghi dòng của điểm đó; đủ hết thì ghi thêm dòng tổng (a.tong)
  function moAnh(a, chuThich, sau, coDiem) {
    dongAnh();
    var t = T(), diem = coDiem && a.diem ? a.diem : null;
    var daDiem = t.daDiem = t.daDiem || {}, da = daDiem[a.id] = daDiem[a.id] || [];
    function demDiem() { return diem ? '<span class="xa-dem">' + esc(C.diemSang.replace('{n}', da.length).replace('{tong}', diem.length)) + '</span>' : ''; }
    var lop = document.createElement('div');
    lop.className = 'xem-anh';
    lop.setAttribute('role', 'dialog');
    lop.setAttribute('aria-modal', 'true');
    lop.setAttribute('aria-label', a.ten);
    lop.innerHTML = '<figure><div class="xa-anh">' + BanTho.anh(a.kieu) +
        (diem ? diem.map(function (d) {
          return '<button type="button" class="xa-diem' + (da.indexOf(d.id) >= 0 ? ' da' : '') + '" data-d="' + esc(d.id) + '" style="left:' + d.x + '%;top:' + d.y + '%" aria-label="' + esc(d.ten) + '">' +
            '<i></i><span>' + esc(d.ten) + '</span></button>';
        }).join('') : '') + '</div><figcaption><b>' + esc(a.ten) + '</b>' +
      (a.moTa || chuThich ? '<span>' + esc(a.moTa || chuThich) + '</span>' : '') + demDiem() + '</figcaption>' +
      '<button type="button" class="nut-icon xa-dong" aria-label="Đóng ảnh">' + bt('dong') + '</button></figure>';
    $('c-choi').appendChild(lop);
    if (diem) lop.querySelector('.xa-anh').addEventListener('click', function (e) {
      var n = e.target.closest('.xa-diem');
      if (!n) return;
      e.stopPropagation();
      var d = diem.filter(function (o) { return o.id === n.getAttribute('data-d'); })[0];
      lop.querySelectorAll('.xa-diem.vua').forEach(function (o) { o.classList.remove('vua'); });
      n.classList.add('da', 'vua');
      if (da.indexOf(d.id) >= 0) return;
      da.push(d.id);
      TrangThai.ghiSo(thay(d.ghi), d.nhan || 'nha', M.so);
      if (d.manh) TrangThai.nhatManh(d.manh);
      if (da.length === diem.length && a.tong) TrangThai.ghiSo(thay(a.tong), 'nha', M.so);
      TrangThai.luu();
      NV().toast(C.daGhiSo.replace('{chu}', thay(da.length === diem.length && a.tong ? a.tong : d.ghi)));
      nhaySo(0);
      var dem = lop.querySelector('.xa-dem');
      if (dem) dem.outerHTML = demDiem();
    });
    var dong = function () { if (anhDangMo !== lop) return; anhDangMo = null; lop.remove(); if (sau) sau(); };
    lop.dong = dong;
    anhDangMo = lop;
    lop.addEventListener('click', function (e) { if (e.target === lop || e.target.closest('.xa-dong')) { e.stopPropagation(); dong(); } });
    lop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); dong(); } });
    lop.querySelector('.xa-dong').focus();
  }
  function dongAnh() { if (anhDangMo) { var l = anhDangMo; anhDangMo = null; l.remove(); } }
  function boTro() {
    var c = $('c-choi');
    if (c) c.querySelectorAll('.tro-ban-tho, .tro-game, .pip-huong').forEach(function (tro) { tro.remove(); });
    if (window.AmThanh) AmThanh.soi(false);
    if (hopHen) { clearTimeout(hopHen); hopHen = 0; }
  }
  var hopHen = 0;

  // ---------- Đồng hồ trong truyện (Ải 4: giờ ngọ) ----------
  function gioCuaBuoc(i) {
    for (var k = i; k >= 0; k--) {
      if (M.buoc[k].gioTheo && layDuong(M.buoc[k].gioTheo)) return layDuong(M.buoc[k].gioTheo);
      if (M.buoc[k].gio) return M.buoc[k].gio;
    }
    return null;
  }
  function datGio(g) {
    var el = $('c-gio');
    if (!el || !g || el.getAttribute('data-g') === g) return;
    el.setAttribute('data-g', g);
    el.innerHTML = bt('dong-ho') + '<b>' + esc(g) + '</b>';
    el.setAttribute('aria-label', C.thanhTren.gio + ' ' + g);
    el.classList.remove('doi'); void el.offsetWidth; el.classList.add('doi');
  }
  function veNutAm() {
    var n = $('c-am'), co = AmThanh.batKhong();
    n.innerHTML = bt(co ? 'loa' : 'loa-tat');
    n.setAttribute('aria-pressed', String(!co));
    n.setAttribute('aria-label', co ? C.thanhTren.tatAm : C.thanhTren.batAm);
  }

  // ---------- Trò nhỏ: khung phủ sân khấu và các hàm gọi lại ----------
  // Một lần chọn sai: tính một lỗi cho số sao. Ải có "motLoiMoiTro": mỗi trò (mỗi bước) chỉ tính tối đa một lỗi.
  function saiBuoc() {
    var t = T();
    if (M.motLoiMoiTro) {
      var ds = (t.loiTro = t.loiTro || {})[M.so] = t.loiTro[M.so] || [];
      if (ds.indexOf(buocDangVe) >= 0) return;
      ds.push(buocDangVe);
    }
    TrangThai.themLoi(M.so);
  }
  function moTro() {
    var tro = document.createElement('div');
    tro.className = 'tro-game';
    $('c-choi').appendChild(tro);
    return tro;
  }
  // Trạng thái đi chợ: dòng sổ chợ đã mua, tiền còn trong phong bì
  function choHienTai() {
    var t = T();
    if (!t.cho) t.cho = { da: [], con: C.soCho.phongBiDau };
    return t.cho;
  }
  function cbTro() {
    return {
      C: C,
      thay: thay,
      nguoi: function (ai) { var nv = C.nhanVat[ai] || {}; return { ten: thay(nv.ten || ''), mau: nv.mau || '#7b3f1d' }; },
      sai: saiBuoc,
      cho: choHienTai,
      // Hỏi Na: đổi xu lấy gợi ý. Trả về số xu còn lại, hoặc false nếu không đủ xu.
      hoi: function (gia) { return TrangThai.tieuXu(gia) ? T().xu : false; },
      tra: function (b) {
        var ch = choHienTai(), truoc = ch.con;
        if (ch.da.indexOf(b.dong) < 0) { ch.da.push(b.dong); ch.con = Math.max(0, ch.con - b.gia); }
        else truoc = ch.con + b.gia;                       // đã trả từ trước (mở lại giữa chừng): không trừ lần nữa
        if (b.tui) TrangThai.nhanTui(b.tui.id, b.tui.ten);
        TrangThai.luu();
        nhaySo(300);
        return truoc;
      },
      xong: function () { tiep(); },
      // Chương 1 bản làm lại (nep-moi.js)
      c1: function () { return TrangThai.c1(); },
      luu: function () { TrangThai.luu(); },
      ghiSo: function (chu, nhan) { var c = thay(chu); TrangThai.ghiSo(c, nhan, M.so); NV().toast(C.daGhiSo.replace('{chu}', c)); nhaySo(0); },
      nhanTui: function (id, ten) { TrangThai.nhanTui(id, ten); nhaySo(300); },
      matHoaKhi: function (n) { var con = TrangThai.matHoaKhi(n); veHoaKhi(true); NV().toast(C.hoaKhi.mat); return con; },
      xemAnh: function (a, sau) { moAnh(a, '', sau, true); }
    };
  }
  // Màn qua ải: liên kết sang trang cẩm nang liên quan (bước có "camNang": số trang)
  function linkCamNang(b) {
    var K = C.soNep.camNang;
    return b.camNang && K ? '<p class="ka-cam-nang"><a href="#thu-vien/' + esc(K.id) + '/' + b.camNang + '">' + bt('sach') + esc(K.chu.replace('{n}', b.camNang)) + '</a></p>' : '';
  }
  // Thẻ báo trước ải sau, đặt dưới màn qua ải
  function theSapToi(s) {
    return '<div class="ka-sap-toi"><div class="kst-anh"><img src="' + esc(s.nen) + '" alt="" loading="lazy"><img class="kst-nv" src="' + esc(s.nv) + '" alt=""></div>' +
      '<div class="kst-chu"><p class="nhan-nho">' + esc(s.nhan) + '</p><h3>' + esc(s.tieuDe) + '</h3><p>' + esc(thay(s.chu)) + '</p></div></div>';
  }

  // Bước bắt đầu câu chuyện (bỏ qua các màn hồ sơ): ngay sau thẻ tên, hoặc bước đầu tiên
  function buocDauTruyen() {
    for (var i = 0; i < M.buoc.length; i++) if (M.buoc[i].loai === 'the-ten') return i + 1;
    return 0;
  }

  // ---------- Sổ Nếp ----------
  // Xem lại cận cảnh vật của ông trong Túi đồ: dữ liệu vật nằm ở bước mo-hop của Ải 6
  function xemVatTui(id) {
    json('noi-dung/chang1/moc-6.json').then(function (m6) {
      var b = m6.buoc.filter(function (x) { return x.loai === 'mo-hop'; })[0];
      var v = b && b.vat.filter(function (x) { return x.id === id; })[0];
      if (v) KetChuong.xemVat(v, b.chu, thay, C.soNep.dongXem);
    });
  }
  function oVoLe() { return (NV().KH && NV().KH.thuVien && NV().KH.thuVien.the) || []; }
  // toiVoLe: mở sổ rồi cuộn tới Góc vỡ lẽ (nút ở màn qua ải)
  function moSo(toiVoLe) {
    var lop = $('so-lop-chung');
    if (!lop) return;
    var t = T(), p = t.player, S = C.soNep, D = C.dau;
    var html = '<div class="so-trang" role="dialog" aria-modal="true" aria-labelledby="c-so-tieu-de">' +
      '<div class="so-dau"><h2 id="c-so-tieu-de">' + esc(S.tieuDe) + '</h2><button class="nut-icon" id="c-dong-so" type="button" aria-label="' + esc(S.dong) + '">' + bt('dong') + '</button></div>';
    if (!p) {
      html += '<p class="mo-ta">Bạn chưa nhận Sổ Nếp. Bắt đầu Chương 1 để nhận sổ từ bà.</p></div>';
    } else {
      var vQue = C.vung[p.region] || C.vung.bac;
      var dm = T().dienMao, coKhung = dm && dm.mac && dm.mac.indexOf('khung-dai-dien') >= 0 && window.TrangThai && (TrangThai.coDo('khung-dai-dien'));
      html += '<div class="so-bia"><span class="sb-anh' + (coKhung ? ' co-khung' : '') + '">' + Avatar.ve(p.avatar, p.ten) + '</span><div><b>' + esc(thay(S.cuaBan)) + '</b>' +
        '<span>' + esc(S.queNoi.replace('{lang}', vQue.ten)) + (p.region !== t.ban ? ' · đang chơi bản ' + esc(thuongDau(C.vung[t.ban].ten)) : '') + '</span></div></div>';
      html += '<h3>' + esc(S.dauDaNhan) + '</h3><div class="dau-hang">' +
        ['hieu', 'hoi', 'giu'].map(function (k) {
          var n = t.dau[k].length;
          return '<div>' + conDau(D[k].ten, D[k].mau, n > 0) + '<span>Dấu ' + esc(D[k].ten) + ' · ' + n + '/' + D[k].tong + '</span></div>';
        }).join('') + '</div>';
      html += '<h3>' + esc(S.trangGhi) + '</h3>';
      html += t.so.length ? '<ul class="so-dong">' + t.so.map(function (d) {
        return '<li><span class="nhan-so ns-' + esc(d.nhan) + '">' + esc(C.nhanSo[d.nhan] || d.nhan) + '</span>' + esc(d.chu) + '</li>';
      }).join('') + '</ul>' : '<p class="mo-ta">' + esc(S.trong) + '</p>';
      // Trang sổ chợ của bà (nhận ở cuối Ải 1): dòng đã mua được gạch, kèm số tiền còn trong phong bì
      if (t.cho && t.cho.da.length) {
        var ch = choHienTai();
        html += '<div class="so-trang-cho">' + TroNho.giaySoCho({ C: C, cho: choHienTai }) +
          '<p class="so-phong-bi">' + hinhVat('phong-bi') + '<span>' + esc(C.soCho.phongBi) + ' · ' + esc(C.soCho.con.replace('{tien}', TroNho.tien(ch.con))) + '</span></p></div>';
      }
      if (t.tui && t.tui.length) {
        html += '<h3>' + esc(S.tuiDo) + '</h3><ul class="so-dong so-tui">' +
          t.tui.map(function (v) {
            var h = hinhVat(v.id), xem = (S.xemVat || []).indexOf(v.id) >= 0, trong = (h ? '<span class="so-vat">' + h + '</span>' : '') + esc(v.ten);
            return '<li>' + (xem ? '<button type="button" class="so-xem-vat" data-vat="' + esc(v.id) + '">' + trong + '<em>' + esc(S.nutXem) + '</em></button>' : trong) + '</li>';
          }).join('') + '</ul>';
      }
      // Góc vỡ lẽ: thẻ nào đã lật ở cuối ải thì ô đó mở; chạm ô đã mở để lật xem "Hóa ra" và nguồn
      var the10 = oVoLe(), vl = TrangThai.c1().voLe, daMo = the10.filter(function (o) { return vl[o.ma] != null; }).length;
      html += '<h3 id="c-so-vo-le">' + esc(S.gocVoLe) + ' · ' + daMo + '/' + the10.length + '</h3><p class="mo-ta">' + esc(S.gocVoLeMoTa) + '</p><div class="goc-vo-le">' +
        the10.map(function (o) {
          if (vl[o.ma] == null) return '<div>' + bt('khoa') + '<span>' + esc(S.moO.replace('{n}', o.moc)) + '</span></div>';
          return '<button type="button" class="vl" aria-expanded="false"><small>' + esc(S.moO.replace('{n}', o.moc)) + '</small>' +
            '<span class="vl-tuong"><b>' + esc(S.tuongLa) + ':</b> ' + esc(o.tuongLa) + '</span>' +
            (vl[o.ma] ? '<span class="vl-chon"><b>' + esc(S.banChon) + ':</b> ' + esc(vl[o.ma]) + '</span>' : '') +
            '<span class="vl-that"><b>' + esc(S.hoaRa) + ':</b> ' + esc(o.thatRa) +
              '<small>' + esc(S.nguon) + ': ' + esc((o.nguon || []).map(function (n) { return n.ten; }).join(', ')) + '</small></span></button>';
        }).join('') + '</div>';
      html += '</div>';
    }
    lop.innerHTML = html;
    lop.hidden = false;
    var veTruoc = document.activeElement;
    var dong = function () { lop.hidden = true; lop.innerHTML = ''; if (veTruoc && veTruoc.focus) veTruoc.focus(); };
    $('c-dong-so').addEventListener('click', dong);
    $('c-dong-so').focus();
    lop.onclick = function (e) {
      if (e.target === lop) { dong(); return; }
      var xv = e.target.closest('.so-xem-vat');
      if (xv) { xemVatTui(xv.getAttribute('data-vat')); return; }
      var o = e.target.closest('.vl');
      if (!o) return;
      var lat = !o.classList.contains('lat');
      lop.querySelectorAll('.vl.lat').forEach(function (n) { n.classList.remove('lat'); n.setAttribute('aria-expanded', 'false'); });
      o.classList.toggle('lat', lat);
      o.setAttribute('aria-expanded', String(lat));
    };
    if (toiVoLe === true && $('c-so-vo-le')) $('c-so-vo-le').scrollIntoView({ block: 'start' });
    lop.onkeydown = function (e) { if (e.key === 'Escape') dong(); };
  }

  // ---------- Bàn phím: Enter, phím cách, mũi tên phải để đi tiếp ----------
  document.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('dang-choi')) return;
    var lop = $('so-lop-chung');
    if (lop && !lop.hidden) return;
    var dich = e.target;
    if (dich && /^(INPUT|BUTTON|A|TEXTAREA|SELECT)$/.test(dich.tagName)) return;
    // Cảnh đi lại: mũi tên trái, phải để đi
    if (DI && DI.choDi && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      DI.choDi(null, viTriNv(DI.nv.toi) + (e.key === 'ArrowRight' ? 9 : -9));
      return;
    }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); bamTiep(); }
  });

  // ---------- Mở khu chơi ----------
  // Mở ải đang chơi (moc.dang) ở bước đã lưu; moc.buoc = -1 thì bắt đầu lại từ đầu câu chuyện
  function moAi() {
    var t = T();
    if (!M || M.so !== t.moc.dang) goc.innerHTML = '<p class="ghi dem">Đang mở câu chuyện…</p>';
    return tai(t.moc.dang).then(function () {
      if (t.moc.buoc < 0) { t.moc.buoc = buocDauTruyen(); t.loi[M.so] = 0; t.ketQua = null; if (t.loiTro) delete t.loiTro[M.so]; }
      t.moc.buoc = Math.max(0, Math.min(t.moc.buoc, M.buoc.length - 1));
      TrangThai.luu();
      veKhung();
      veBuoc();
    });
  }
  function mo() {
    goc.hidden = false;
    moAi().catch(function (loi) {
      if (window.console) console.error(loi);
      goc.innerHTML = '<p class="ghi dem">Không tải được câu chuyện. Hãy mở web qua máy chủ nhỏ như trong HUONG-DAN.md.</p>';
    });
  }
  function dong() {
    if (window.AmThanh) { AmThanh.nen(null); AmThanh.soi(false); }
    if (dangGo) dangGo.dung();
    choTiep = null;
    dongAnh();
    goc.hidden = true;
  }

  window.Choi = {
    mo: mo,
    dong: dong,
    // Mở Sổ Nếp từ ngoài game (trang Khám phá)
    moSoNgoai: function () { tai(0).then(moSo); },
    choiLaiTuDau: function () { TrangThai.datLai(); }
  };
})();
