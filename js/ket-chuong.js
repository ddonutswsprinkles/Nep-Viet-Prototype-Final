/*
  ket-chuong.js — Trò của Ải 6 Kết chương.
    KetChuong.xemVat(v, G, thay, nutDong)  thẻ xem cận cảnh một vật, mở riêng ngoài trò (Túi đồ trong Sổ Nếp).
    KetChuong.moHop(goc, b, cb)  hộp đồ cũ của ông. Tay bà bó bột nên người chơi mở giúp: chạm khóa đồng thì nắp mở, 3 vật nổi lên.
                                 Chạm từng vật để xem cận cảnh: giấy có chữ do web viết (b.vat[].giay), thước có nút Lật để xem
                                 mặt dưới (chữ khắc mờ, cố ý không đọc được, để dành Chương 2). Xem đủ thì cả 3 vật vào Túi đồ.
  Hộp: b.hop.anh (hộp mở, VAT-13). Khi nhóm gửi VAT-13b thì thêm b.hop.anhDong (hộp đóng) để lúc mở khóa đổi ảnh.
  Thước: khi nhóm gửi VAT-14_02b thì thêm anhDay vào vật đó; chưa có thì web lật ảnh và vẽ tạm nét khắc.
  cb: { C, thay(chu), nguoi(ai), xong() } như tro-nho.js.
*/
(function () {
  'use strict';

  var H = TroNho._;
  var esc = function (s) { return NV.esc(s); };
  function am(ten) { if (window.AmThanh) AmThanh.phat(ten); }

  // Nét khắc mờ ở mặt dưới thước (tạm, chờ VAT-14_02b)
  var KHAC = '<svg class="kc-khac" viewBox="0 0 220 26" aria-hidden="true"><path d="' +
    'M8 20c2-6 3-12 6-14M10 12h7M22 6c-2 5-1 11 3 14M30 8c4 1 6 4 4 8s-5 4-6 2M44 20l3-13 4 12M46 15h4' +
    'M62 7c-3 4-3 9 0 13M70 8v12c3 0 5-2 5-6M84 20c1-5 4-11 8-13M88 14l6 5M104 6c3 4 3 10 0 14' +
    'M118 9c5-2 8 3 4 6l-4 4h7M136 7l2 13 4-9 4 9 2-13M158 20c-2-5 0-12 5-13M166 12c3 0 5 3 3 6M180 8l1 12M186 10c4 3 4 7 0 10M200 9c-3 3-2 9 2 11' +
    '"/></svg>';

  // Chữ viết tay trên tờ giấy (v.giay: tieuDe, dong[{chu, gach, nhoe}])
  function giay(v, thay) {
    var g = v.giay;
    if (!g) return '';
    return '<div class="kc-chu">' + (g.tieuDe ? '<b>' + esc(thay(g.tieuDe)) + '</b>' : '') + g.dong.map(function (d) {
      return '<p' + (d.gach ? ' class="gach"' : '') + '>' + esc(thay(d.chu)) +
        (d.nhoe ? '<span class="nhoe" role="img" aria-label="' + esc(d.nhoe) + '"></span>' : '') + '</p>';
    }).join('') + '</div>';
  }

  // Thẻ xem cận cảnh một vật: ảnh (chữ tay vẽ đè), tên, mô tả, nút Lật (thước) và nút đóng
  function theXem(v, G, thay, nutDong) {
    return '<div class="tg-phu-the tt-xem kc-xem" role="dialog" aria-modal="true" aria-label="' + esc(v.ten) + '">' +
      '<div class="kc-can' + (v.anhDay ? ' co-day' : '') + '" data-id="' + esc(v.id) + '"><img src="' + esc(v.anh) + '" alt="' + esc(v.ten) + '">' + giay(v, thay) +
        (v.lat && !v.anhDay ? KHAC : '') + '</div>' +
      '<div class="tt-xem-chu"><b>' + esc(v.ten) + '</b><p>' + esc(thay(v.moTa)) + '</p>' +
      '<div class="hang-nut">' + (v.lat ? '<button type="button" class="nut-phu kc-lat" aria-pressed="false">' + esc(G.lat) + '</button>' : '') +
      '<button type="button" class="nut-do-lon kc-dat">' + esc(nutDong) + '</button></div></div></div>';
  }
  function ganLat(the, v, G) {
    var lat = the.querySelector('.kc-lat');
    if (!lat) return;
    lat.onclick = function (e) {
      e.stopPropagation();
      var can = the.querySelector('.kc-can'), dangLat = !can.classList.contains('lat');
      can.classList.toggle('lat', dangLat);
      if (v.anhDay) can.querySelector('img').src = dangLat ? v.anhDay : v.anh;
      lat.setAttribute('aria-pressed', String(dangLat));
      lat.textContent = dangLat ? G.latLai : G.lat;
      am('tich');
    };
  }
  // Xem lại một vật ngoài trò (Túi đồ trong Sổ Nếp): lớp phủ riêng, đóng bằng nút, Esc hoặc chạm ra ngoài
  function xemVat(v, G, thay, nutDong) {
    var lop = document.createElement('div'), veTruoc = document.activeElement;
    lop.className = 'kc-lop';
    lop.innerHTML = theXem(v, G, thay, nutDong);
    document.body.appendChild(lop);
    ganLat(lop, v, G);
    var dong = function () { lop.remove(); if (veTruoc && veTruoc.focus) veTruoc.focus(); };
    lop.querySelector('.kc-dat').onclick = function (e) { e.stopPropagation(); dong(); };
    lop.addEventListener('click', function (e) { if (e.target === lop) { e.stopPropagation(); dong(); } });
    lop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); dong(); } });
    lop.querySelector('.kc-dat').focus({ preventScroll: true });
  }

  function theXong(goc, G, cb) {
    var x = goc.querySelector('.tg-xong');
    x.innerHTML = '<div class="tg-xong-the"><p class="tg-loi">' + esc(cb.thay(G.xong)) + '</p>' +
      '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
    x.hidden = false;
    var nut = x.querySelector('.tg-nut-xong');
    nut.focus({ preventScroll: true });
    nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
  }

  function moHop(goc, b, cb) {
    var G = b.chu, h = b.hop, da = {}, mo = false, dangXem = -1;
    var vat = b.vat.map(function (v, k) {
      return '<button type="button" class="kc-vat" data-k="' + k + '" style="left:' + v.x + '%;top:' + v.y + '%;width:' + v.w + '%;--tre:' + (k * 0.2).toFixed(1) + 's"' +
        ' aria-label="' + esc(v.ten) + '" disabled><img src="' + esc(v.anh) + '" alt="" draggable="false"><i></i></button>';
    }).join('');
    var hop = '<div class="kc-hop' + (h.anhDong ? '' : ' tam-dong') + '" style="left:' + h.x + '%;top:' + h.y + '%;width:' + h.w + '%">' +
      '<img class="kc-hop-anh" src="' + esc(h.anhDong || h.anh) + '" alt="' + esc(h.ten) + '" draggable="false">' +
      '<button type="button" class="kc-khoa" style="left:' + h.khoa[0] + '%;top:' + h.khoa[1] + '%" aria-label="' + esc(G.khoa) + '"><i></i></button></div>';
    H.khung(goc, 'tt kc', '', H.bang(b, 'kc-ban', hop + vat), '');
    H.goiY(goc, G.goiY);
    var phu = goc.querySelector('.tg-phu');
    function dem() { return G.goiYXem.replace('{n}', Object.keys(da).length).replace('{tong}', b.vat.length); }

    function moKhoa() {
      if (mo) return;
      mo = true;
      am('tich');
      var hp = goc.querySelector('.kc-hop');
      hp.classList.add('mo');
      if (h.anhDong) hp.querySelector('.kc-hop-anh').src = h.anh;
      goc.querySelector('.kc-khoa').remove();
      H.noi(goc, cb, b.ai || 'ba', G.moXong);
      H.sau(700, function () {
        am('chuong');
        goc.querySelector('.kc-ban').classList.add('hien-vat');
        goc.querySelectorAll('.kc-vat').forEach(function (n) { n.disabled = false; });
        H.goiY(goc, dem());
        goc.querySelector('.kc-vat').focus({ preventScroll: true });
      });
    }

    function xem(k) {
      var v = b.vat[k];
      dangXem = k;
      H.imNoi(goc);
      phu.innerHTML = theXem(v, G, cb.thay, G.dat);
      phu.hidden = false;
      ganLat(phu, v, G);
      phu.querySelector('.kc-dat').onclick = function (e) { e.stopPropagation(); dong(k); };
      phu.onkeydown = function (e) { if (e.key === 'Escape') { e.stopPropagation(); dong(k); } };
      phu.querySelector('.kc-dat').focus({ preventScroll: true });
    }

    function dong(k) {
      var v = b.vat[k], moi = !da[k];
      dangXem = -1;
      phu.hidden = true; phu.innerHTML = ''; phu.onkeydown = null;
      da[k] = true;
      var n = goc.querySelector('.kc-vat[data-k="' + k + '"]');
      n.classList.add('da');
      H.goiY(goc, dem());
      if (moi && v.loi) H.noi(goc, cb, v.ai || 'ba', v.loi);
      if (Object.keys(da).length < b.vat.length) { n.focus({ preventScroll: true }); return; }
      if (goc.querySelector('.kc-ban').classList.contains('cat')) return;
      goc.querySelector('.kc-ban').classList.add('cat');           // 3 vật bay vào Sổ Nếp
      b.vat.forEach(function (o) { TrangThai.nhanTui(o.id, o.ten); });
      var nut = document.getElementById('c-mo-so');
      if (nut) { nut.classList.remove('nhay'); void nut.offsetWidth; nut.classList.add('nhay'); }
      H.sau(2600, function () { H.imNoi(goc); theXong(goc, G, cb); });
    }

    goc.addEventListener('click', function (e) {
      if (e.target.closest('.kc-khoa')) { e.stopPropagation(); moKhoa(); return; }
      var n = e.target.closest('.kc-vat');
      if (!n || n.disabled || !goc.contains(n)) return;
      e.stopPropagation();
      xem(+n.getAttribute('data-k'));
    });
    phu.addEventListener('click', function (e) {            // chạm ra ngoài thẻ: đặt vật lại
      if (e.target === phu && dangXem >= 0) { e.stopPropagation(); dong(dangXem); }
    });
    goc.querySelector('.kc-khoa').focus({ preventScroll: true });
  }

  window.KetChuong = { moHop: moHop, xemVat: xemVat };
})();
