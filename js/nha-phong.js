/*
  nha-phong.js — Tab Phòng của Nhà (#nha): bày đồ trang trí đã mua vào căn phòng.
    - Có tranh mới của nhóm: bay.anhBanh (bánh cá chép NHA-01), cho.<món>.anhDong (hộp trầu đóng nắp NHA-02).
    - Mỗi món có một chỗ đặt sẵn (khu.json → nha.phong.bay.cho: x, y theo % tranh phòng, w bề ngang, kieu "dat" (y là đáy) hoặc "treo" (y là đỉnh)).
    - Khay đồ đã mua dưới tranh: chạm để bày, chạm lần nữa để cất. Món đã bày lưu trên máy (TrangThai: nhaBay).
    - Chạm món đã bày (tt): chao (chú Tễu cúi chào), banh (khuôn cá chép hiện bánh), sang (hộp trầu ánh lên),
      dua (mành đung đưa, cả lúc vào phòng), sao (diều kêu một đoạn sáo), den (đèn kéo quân: đổi ngày, đêm). Món khác hiện tên.
    - Nút Ban ngày / Buổi tối; buổi tối đèn kéo quân sáng và chạy bóng.
    - Thử đặt trước khi mua: NhaPhong.thu(id) từ Tiệm, món hiện mờ ở đúng chỗ, có nút Mua và Thôi.
    - Lưu ảnh phòng: vẽ tranh phòng và các món lên canvas, lưu ảnh JPG (KeHoach.luuFile).
*/
(function () {
  'use strict';

  var dem = false, thuId = null;
  function esc(s) { return NV.esc(s); }
  function bt(t) { return NV.bt(t); }
  function T() { return TrangThai.lay(); }
  function dsBay() { var t = T(); if (!t.nhaBay) t.nhaBay = []; return t.nhaBay; }
  function am(ten) { if (window.AmThanh && AmThanh.phatNgay) AmThanh.phatNgay(ten); }

  // Bánh in từ khuôn cá chép (vẽ tạm, chờ tranh NHA-01)
  var BANH = '<svg viewBox="0 0 120 70" aria-hidden="true"><defs><radialGradient id="nb-g" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#f3d79b"/><stop offset="1" stop-color="#c98f45"/></radialGradient></defs>' +
    '<path d="M8 35c10-18 34-26 58-20 10 3 18 9 24 15l20-14-6 19 6 19-20-14c-6 6-14 12-24 15-24 6-48-2-58-20z" fill="url(#nb-g)" stroke="#9c6a2c" stroke-width="2"/>' +
    '<circle cx="28" cy="31" r="3.5" fill="#7a4d1c"/><path d="M44 22c6 8 6 18 0 26M56 21c6 9 6 19 0 28M68 23c5 8 5 16 0 24" fill="none" stroke="#a8742f" stroke-width="2" stroke-linecap="round"/></svg>';

  function laCo(S, d) { return d.coSan || TrangThai.coDo(d.id); }
  function hop(c) { return (c.kieu === 'treo' ? 'top:' + c.y + '%;' : 'top:' + c.y + '%;') + 'left:' + c.x + '%;width:' + c.w + '%'; }

  function ve(el, ctx) {
    var N = ctx.N, S = ctx.S, P = N.phong, B = P.bay, t = T(), bay = dsBay();
    var trangTri = S.do.filter(function (d) { return d.tab === 'trang-tri' && laCo(S, d); });
    var theoId = {}; S.do.forEach(function (d) { theoId[d.id] = d; });
    var thu = thuId && theoId[thuId] && !laCo(S, theoId[thuId]) ? theoId[thuId] : null;
    if (thuId && !thu && theoId[thuId] && bay.indexOf(thuId) < 0) { bay.push(thuId); TrangThai.luu(); }   // đã mua trong lúc thử: bày luôn
    if (!thu) thuId = null;
    var trenPhong = bay.filter(function (id) { return theoId[id] && B.cho[id] && laCo(S, theoId[id]); });
    if (thu && B.cho[thu.id]) trenPhong = trenPhong.concat(thu.id);

    var mon = trenPhong.map(function (id) {
      var d = theoId[id], c = B.cho[id];
      return '<button type="button" class="np-mon np-' + c.kieu + (c.tt ? ' tt-' + c.tt : '') + (thu && id === thu.id ? ' np-thu' : '') + '" data-mon="' + esc(id) + '" style="' + hop(c) + '" aria-label="' + esc(d.ten) + '">' +
        '<img src="' + esc(c.anhDong || d.anh) + '" alt="" draggable="false"></button>';   // anhDong: ảnh lúc đóng (hộp trầu), chạm thì mở
    }).join('');
    var coDen = trenPhong.indexOf('den-keo-quan') >= 0 && B.cho['den-keo-quan'];
    var den = coDen ? '<span class="np-den" style="left:' + coDen.x + '%;top:' + coDen.y + '%;width:' + coDen.w + '%" aria-hidden="true"><i></i></span>' : '';

    el.innerHTML = ctx.dau +
      // Ví và nút nằm trên tranh (không đè lên tranh, để chạm được cả đồ treo sát mép trên)
      '<div class="np-thanh"><span class="nha-tien">' + KhamPha.oTien(t) + '</span>' +
        '<div class="np-cong-cu"><button type="button" class="np-nut" id="np-dem" aria-pressed="' + dem + '">' + esc(dem ? B.ngay : B.toi) + '</button>' +
        '<button type="button" class="np-nut" id="np-luu">' + esc(B.luuAnh) + '</button></div></div>' +
      '<div class="nha-anh np-phong' + (dem ? ' dem' : '') + '" id="np-phong"><img class="np-nen" src="anh/nha/phong-1.webp" width="1920" height="1080" alt="' + esc(B.moTaAnh) + '">' +
        mon + '<span class="np-toi" aria-hidden="true"></span>' + den + '</div>' +
      (thu ? '<div class="np-thu-bang" role="status"><span>' + esc(B.dangThu.replace('{ten}', thu.ten)) + '</span>' +
        '<button type="button" class="nut-xanh" id="np-mua">' + esc(B.muaThu.replace('{gia}', thu.gia).replace('{tien}', S.tenTien[thu.tien])) + '</button>' +
        '<button type="button" class="nut-phu" id="np-thoi">' + esc(B.thoiThu) + '</button></div>' : '') +
      '<p class="nha-mo">' + esc(trangTri.length ? B.goiY : P.moTa) + '</p><h2 class="nha-h2">' + esc(P.doDaMua) + '</h2>' +
      (trangTri.length ? '<ul class="np-khay">' + trangTri.map(function (d) {
        var co = bay.indexOf(d.id) >= 0;
        return '<li><button type="button" class="np-khay-nut" data-bay="' + esc(d.id) + '" aria-pressed="' + co + '"><span class="td-o"><img src="' + esc(d.anh) + '" alt=""></span>' +
          '<span><b>' + esc(d.ten) + '</b><small>' + esc(co ? B.dangBay : B.nutBay) + '</small></span></button></li>';
      }).join('') + '</ul>' : '<p class="nha-trong">' + esc(P.chuaCo) + '</p>') +
      '<a class="nut-xanh" href="#shop">' + esc(P.cuaHang) + '</a></div>';

    var phong = el.querySelector('#np-phong');
    // Vào phòng: mành đung đưa như có người vừa bước qua
    var manh = phong.querySelector('.tt-dua');
    if (manh) { manh.classList.add('dong'); setTimeout(function () { manh.classList.remove('dong'); }, 1600); }

    el.onclick = function (e) {
      var n = e.target.closest('[data-bay], [data-mon], #np-dem, #np-luu, #np-mua, #np-thoi');
      if (!n || !el.contains(n)) return;
      if (n.id === 'np-dem') { dem = !dem; ve(el, ctx); return; }
      if (n.id === 'np-luu') { luuAnh(phong, trenPhong, theoId, B); return; }
      if (n.id === 'np-thoi') { thuId = null; ve(el, ctx); return; }
      if (n.id === 'np-mua') {
        if (!TrangThai.muaDo(thu.id, thu.gia, thu.tien)) { NV.toast(ctx.conThieu(thu)); return; }
        dsBay().push(thu.id); TrangThai.luu(); thuId = null;
        NV.toast(S.muaXong.replace('{ten}', thu.ten)); am('dung');
        ve(el, ctx); return;
      }
      if (n.hasAttribute('data-bay')) {
        var id = n.getAttribute('data-bay'), ds = dsBay(), i = ds.indexOf(id);
        if (i >= 0) ds.splice(i, 1); else ds.push(id);
        TrangThai.luu();
        ve(el, ctx);
        var moi = i < 0 && el.querySelector('.np-mon[data-mon="' + id + '"]');
        if (moi) { moi.classList.add('vao'); am('tich'); }
        var lai = el.querySelector('[data-bay="' + id + '"]'); if (lai) lai.focus({ preventScroll: true });
        return;
      }
      choiMon(n, theoId[n.getAttribute('data-mon')], B, el, ctx);
    };
  }

  // Chạm món đã bày
  function choiMon(n, d, B, el, ctx) {
    var c = B.cho[d.id] || {};
    function lop(ten, ms) { n.classList.remove(ten); void n.offsetWidth; n.classList.add(ten); setTimeout(function () { n.classList.remove(ten); }, ms); }
    if (c.tt === 'chao') { lop('dong', 1300); return; }
    if (c.tt === 'sang') {
      lop('dong', 1600); am('tich');
      if (c.anhDong) { var a = n.querySelector('img'); a.src = d.anh; setTimeout(function () { a.src = c.anhDong; }, 2200); }
      return;
    }
    if (c.tt === 'dua') { lop('dong', 1600); return; }
    if (c.tt === 'sao') { lop('dong', 2400); am('sao'); return; }
    if (c.tt === 'den') { dem = !dem; ve(el, ctx); return; }
    if (c.tt === 'banh') {
      if (n.parentNode.querySelector('.np-banh')) return;
      var b = document.createElement('span');
      b.className = 'np-banh';
      b.setAttribute('aria-hidden', 'true');
      b.style.left = (c.x - c.w * 0.9) + '%'; b.style.top = (c.y - c.w * 0.75) + '%'; b.style.width = (c.w * 0.85) + '%';
      b.innerHTML = B.anhBanh ? '<img src="' + esc(B.anhBanh) + '" alt="">' : BANH;   // có tranh NHA-01 thì dùng tranh
      n.parentNode.appendChild(b);
      am('dung');
      setTimeout(function () { b.remove(); }, 2600);
      return;
    }
    // Món không có tương tác riêng: hiện tên một lát
    var cu = n.parentNode.querySelector('.np-ten'); if (cu) cu.remove();
    var ten = document.createElement('span');
    ten.className = 'np-ten'; ten.textContent = d.ten;
    ten.style.left = c.x + '%'; ten.style.top = (c.kieu === 'treo' ? c.y : c.y - c.w * 1.6) + '%';
    n.parentNode.appendChild(ten);
    setTimeout(function () { ten.remove(); }, 1800);
  }

  // Lưu ảnh phòng: tranh nền + các món theo đúng chỗ, buổi tối thì phủ tối và đèn sáng
  function taiAnh(src) { return new Promise(function (r, h) { var i = new Image(); i.onload = function () { r(i); }; i.onerror = h; i.src = src; }); }
  function luuAnh(phong, ids, theoId, B) {
    var W = 1920, H = 1080, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    Promise.all([taiAnh('anh/nha/phong-1.webp')].concat(ids.map(function (id) { return taiAnh(theoId[id].anh); }))).then(function (anh) {
      g.drawImage(anh[0], 0, 0, W, H);
      ids.forEach(function (id, k) {
        var c = B.cho[id], w = W * c.w / 100, x = W * c.x / 100 - w / 2, y = H * c.y / 100 - (c.kieu === 'treo' ? 0 : w);
        g.save(); g.globalAlpha = id === thuId ? 0.6 : 1;
        g.shadowColor = 'rgba(40,20,5,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
        g.drawImage(anh[k + 1], x, y, w, w); g.restore();
      });
      if (dem) {
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(70,80,140)'; g.fillRect(0, 0, W, H); g.restore();
        var d = B.cho['den-keo-quan'];
        if (ids.indexOf('den-keo-quan') >= 0 && d) {
          var cx = W * d.x / 100, cy = H * d.y / 100 - W * d.w / 100 * 0.55, r = W * d.w / 100 * 2.2;
          var rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          rg.addColorStop(0, 'rgba(255,200,110,.75)'); rg.addColorStop(1, 'rgba(255,170,80,0)');
          g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rg; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
        }
      }
      cv.toBlob(function (blob) {
        if (!blob || !window.KeHoach) { NV.toast(B.khongLuu); return; }
        KeHoach.luuFile('Phong-Nep-Viet.jpg', blob, 'image/jpeg').then(function (kq) {
          if (kq === 'saved') NV.toast(B.daLuu); else if (kq === 'loi') NV.toast(B.khongLuu);
        });
      }, 'image/jpeg', 0.9);
    }).catch(function () { NV.toast(B.khongLuu); });
  }

  window.NhaPhong = {
    ve: ve,
    // Thử đặt từ Tiệm: món hiện mờ ở đúng chỗ trong phòng
    thu: function (id) { thuId = id; dem = false; location.hash = '#nha'; },
    coChoDat: function (cho, id) { return !!(cho && cho[id]); }
  };
})();
