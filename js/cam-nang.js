/*
  cam-nang.js — Cuốn cẩm nang trong Thư viện (#thu-vien/<mã cuốn>/<số trang>).
  Nội dung từng cuốn ở file riêng (bài có "loai": "cam-nang", "tep": "noi-dung/cam-nang/chang-1.json").
  Mỗi trang có tranh, tên và các khối (khoi):
    bang       mục và nội dung (một dòng là đoạn, nhiều dòng là danh sách); kieu "nen-tranh" tô màu Nên, Nên tránh, Nhớ
    buoc       các bước đánh số; bước có toiTrang thì thành liên kết sang trang đó
    lich       việc theo ngày giờ quanh 23 tháng Chạp; nút thêm cả danh sách vào Lập kế hoạch (lech: số ngày so với 23)
    ngay23     web tự tính ngày dương của 23 tháng Chạp sắp tới ({thu}, {ngay})
    danh-sach  ô chạm để đánh dấu, lưu trên máy (localStorage 'nepviet.camnang')
    van-khan   các bản văn khấn, nút Sao chép
    hoi-dap    câu hỏi mở ra xem trả lời
    luu-y      dòng lưu ý
  Trang có "choi": số ải thì cuối trang có nút chơi ải liên quan.
*/
(function () {
  'use strict';

  var KHOA = 'nepviet.camnang', cache = {};
  var THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  function esc(s) { return NV.esc(s); }
  function bt(t) { return NV.bt(t); }
  function docDanh() { try { return JSON.parse(localStorage.getItem(KHOA) || '{}') || {}; } catch (e) { return {}; } }
  function ghiDanh(d) { try { localStorage.setItem(KHOA, JSON.stringify(d)); } catch (e) { /* trình duyệt chặn lưu */ } }
  function tai(tep) {
    if (!cache[tep]) cache[tep] = fetch(tep).then(function (r) { if (!r.ok) throw new Error(tep); return r.json(); });
    return cache[tep];
  }
  // 23 tháng Chạp sắp tới (đã qua thì sang năm âm sau), trả về Date
  function ngay23() {
    var d = new Date(), homNay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var a = AmLich.duongSangAm(d.getDate(), d.getMonth() + 1, d.getFullYear());
    var x = AmLich.amSangDuong(23, 12, a.nam, false), ra = x && new Date(x.nam, x.thang - 1, x.ngay);
    if (!ra || ra < homNay) { x = AmLich.amSangDuong(23, 12, a.nam + 1, false); ra = new Date(x.nam, x.thang - 1, x.ngay); }
    return ra;
  }

  function veKhoi(k, b, C) {
    switch (k.loai) {
      case 'bang':
        return '<dl class="cn-bang' + (k.kieu ? ' cn-' + esc(k.kieu) : '') + '">' + k.dong.map(function (d) {
          return '<div class="cn-dong' + (d.kieu ? ' cn-' + esc(d.kieu) : '') + '"><dt>' + esc(d.muc) + '</dt><dd>' +
            (d.chu.length > 1 ? '<ul>' + d.chu.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(d.chu[0]) + '</p>') + '</dd></div>';
        }).join('') + '</dl>';
      case 'buoc':
        return (k.tieuDe ? '<h3 class="cn-h3">' + esc(k.tieuDe) + '</h3>' : '') + '<ol class="cn-buoc">' + k.muc.map(function (m) {
          return '<li>' + (m.toiTrang ? '<a href="#thu-vien/' + esc(b.id) + '/' + m.toiTrang + '">' + esc(m.chu) + '</a>' : esc(m.chu)) + '</li>';
        }).join('') + '</ol>';
      case 'lich':
        return '<ol class="cn-lich">' + k.dong.map(function (d) { return '<li><b>' + esc(d.luc) + '</b><span>' + esc(d.viec) + '</span></li>'; }).join('') + '</ol>' +
          (window.KeHoach ? '<button type="button" class="nut-phu cn-them-kh">' + bt('lich') + esc(C.themKeHoach.replace('{n}', k.dong.length)) + '</button>' : '');
      case 'ngay23':
        var d = ngay23();
        return '<p class="cn-ngay23">' + bt('lich') + '<span>' + esc(k.chu.replace('{thu}', THU[d.getDay()]).replace('{ngay}', d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear())) + '</span></p>';
      case 'danh-sach':
        var da = docDanh()[b.id + '/' + k.id] || [];
        return '<section class="cn-ds" data-ds="' + esc(k.id) + '"><h3 class="cn-h3">' + esc(k.tieuDe) + '</h3><p class="cn-ds-dem" aria-live="polite">' +
          esc(C.daDanh.replace('{n}', da.length).replace('{tong}', k.muc.length)) + '</p><ul>' + k.muc.map(function (m) {
            var co = da.indexOf(m.id) >= 0;
            return '<li><button type="button" role="checkbox" aria-checked="' + co + '" data-muc="' + esc(m.id) + '"><i aria-hidden="true"></i>' + esc(m.chu) + '</button></li>';
          }).join('') + '</ul></section>';
      case 'van-khan':
        return k.ban.map(function (v, i) {
          return '<section class="cn-vk"><h3 class="cn-h3">' + esc(v.ten) + '</h3><div class="cn-vk-chu">' + v.dong.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
            '<button type="button" class="nut-phu cn-chep" data-vk="' + i + '">' + esc(C.saoChep) + '</button></section>';
        }).join('');
      case 'hoi-dap':
        return '<div class="cn-hd">' + k.muc.map(function (m) { return '<details><summary>' + esc(m.hoi) + '</summary><p>' + esc(m.dap) + '</p></details>'; }).join('') + '</div>';
      case 'luu-y':
        return '<p class="cn-luu-y"><b>' + esc(C.luuY) + '</b> ' + esc(k.chu) + '</p>';
    }
    return '';
  }

  // el: khung Thư viện; b: bài (cuốn); T: KH.thuVien; c: chương chứa cuốn; n: số trang; dauKhu: đầu trang điện thoại của app.js
  function ve(el, b, T, c, n, dauKhu) {
    var C = T.camNang;
    el.innerHTML = '<div class="chi-dt">' + dauKhu(T.nhanThuPhong, '#thu-vien') + '</div><div class="tvt-dem"><p class="doc-cho">' + esc(C.dangMo) + '</p></div>';
    tai(b.tep).then(function (D) {
      var tong = D.trang.length;
      n = Math.max(1, Math.min(tong, n || 1));
      var t = D.trang[n - 1], KH = NV.KH, ai = t.choi != null && KH.chuong1.ai[t.choi];
      var duong = '#thu-vien/' + b.id + '/';
      TrangThai.docBai(b.id);
      el.innerHTML = '<div class="chi-dt">' + dauKhu(T.nhanThuPhong, '#thu-vien') + '</div><div class="tvt-dem cn">' +
        '<p class="tvt-keo"><a href="#thu-vien">' + esc(T.nhanThuPhong) + '</a> <span aria-hidden="true">/</span> ' + esc(c ? T.tenChuong.replace('{so}', c.so).replace('{ten}', c.ten) : '') + '</p>' +
        '<h1 class="tvt-tieu-de">' + esc(D.ten) + '</h1><p class="cn-phu">' + esc(D.phuDe) + '</p>' +
        '<div class="cn-khung"><nav class="cn-muc" aria-label="' + esc(C.mucLuc) + '"><h2>' + esc(C.mucLuc) + '</h2><ol>' + D.trang.map(function (o, i) {
          return '<li><a href="' + duong + (i + 1) + '"' + (i + 1 === n ? ' aria-current="page"' : '') + '><span>' + (i + 1) + '</span>' + esc(o.ten) + '</a></li>';
        }).join('') + '</ol></nav>' +
        '<article class="cn-trang"><div class="cn-anh"><img src="' + esc(t.anh) + '" alt=""></div>' +
          '<p class="cn-so">' + esc(C.trang.replace('{n}', n).replace('{tong}', tong)) + '</p><h2>' + esc(t.ten) + '</h2>' +
          t.khoi.map(function (k) { return veKhoi(k, b, C); }).join('') +
          (ai ? '<a class="nut-xanh nut-vien cn-choi" href="#kham-pha/c1">' + esc(T.choiAi.replace('{so}', t.choi).replace('{ten}', ai.ten)) + '</a>' : '') +
          '<div class="cn-lat">' + (n > 1 ? '<a class="nut-phu" href="' + duong + (n - 1) + '">' + esc(C.truoc) + '</a>' : '<span></span>') +
            (n < tong ? '<a class="nut-xanh" href="' + duong + (n + 1) + '">' + esc(C.sau) + '</a>' : '<a class="nut-xanh" href="#thu-vien">' + esc(T.veThuPhong) + '</a>') + '</div>' +
        '</article></div></div>';
      var hien = el.querySelector('.cn-muc [aria-current]');
      if (hien && hien.scrollIntoView) hien.scrollIntoView({ block: 'nearest', inline: 'center' });
      var cuon = el.closest('.man') || document.scrollingElement;
      if (cuon) cuon.scrollTop = 0;

      el.onclick = function (e) {
        var nut = e.target.closest('.cn-them-kh, .cn-chep, [data-muc]');
        if (!nut || !el.contains(nut)) return;
        if (nut.classList.contains('cn-them-kh')) {
          var k = t.khoi.filter(function (x) { return x.loai === 'lich'; })[0], g = ngay23(), them = 0;
          k.dong.forEach(function (d) {
            var ngay = new Date(g.getFullYear(), g.getMonth(), g.getDate() + (d.lech || 0));
            if (KeHoach.them({ ten: d.tenKeHoach || d.viec, ngay: ngay, gio: d.gio })) them++;
          });
          NV.toast(them ? C.daThemKeHoach.replace('{n}', them) : C.daCoKeHoach);
        } else if (nut.classList.contains('cn-chep')) {
          var vk = t.khoi.filter(function (x) { return x.loai === 'van-khan'; })[0].ban[+nut.getAttribute('data-vk')];
          var chep = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(vk.dong.join('\n')) : Promise.reject();
          chep.then(function () { NV.toast(C.daSaoChep); }, function () { NV.toast(C.khongSaoChep); });
        } else {
          var ds = nut.closest('[data-ds]'), khoa = b.id + '/' + ds.getAttribute('data-ds'), luu = docDanh(), da = luu[khoa] || [];
          var id = nut.getAttribute('data-muc'), co = da.indexOf(id) < 0;
          da = co ? da.concat(id) : da.filter(function (x) { return x !== id; });
          luu[khoa] = da; ghiDanh(luu);
          nut.setAttribute('aria-checked', String(co));
          ds.querySelector('.cn-ds-dem').textContent = C.daDanh.replace('{n}', da.length).replace('{tong}', ds.querySelectorAll('[data-muc]').length);
        }
      };
    }).catch(function () {
      el.innerHTML = '<div class="tvt-dem"><p class="doc-cho">' + esc(C.loi) + '</p></div>';
    });
  }

  window.CamNang = { ve: ve };
})();
