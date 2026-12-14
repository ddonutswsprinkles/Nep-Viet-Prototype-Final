/*
  so-tay.js — Sổ tay Nếp Chặng 1 (Ải 6, bản làm lại 14/12). Nội dung: noi-dung/cam-nang/so-tay.json, 10 thẻ vỡ lẽ ở khu.json → thuVien.the.
    4 tab: Bạn đã vỡ lẽ (thẻ đã lật ở cuối ải, mặt trước là lựa chọn của người chơi), Bẫy ở sạp hàng mã (10 món, lời anh Tú, sự thật,
    bạn có mua không, lọc, tiền mua thừa), Nếp nhà mình (dòng Sổ Nếp gom theo nhãn, ô "Nhà bạn thì sao?" lưu trên máy), Biết thêm (thẻ gập, có nguồn;
    ngày 23 tháng Chạp lần tới tự tính theo lịch âm).
    SoTay.moPhu(cha)                    mở Sổ tay phủ lên trong game
    SoTay.trang(el, dau, keo)           trang trong Thư viện (#thu-vien/so-tay-1)
*/
(function () {
  'use strict';
  var D = null, hua = null, KHOA = 'nepviet.sotay';
  function esc(s) { return NV.esc(s); }
  function tai() {
    if (!hua) hua = fetch('noi-dung/cam-nang/so-tay.json').then(function (r) { return r.json(); }).then(function (d) { D = d; return d; });
    return hua;
  }
  function tien(n) { return n.toLocaleString('vi-VN') + 'đ'; }
  function c1() { return TrangThai.c1(); }
  function ghiChu(gt) {
    try {
      if (gt === undefined) return localStorage.getItem(KHOA) || '';
      localStorage.setItem(KHOA, gt);
    } catch (e) { return ''; }
    return gt;
  }

  // ---------- 4 tab ----------
  function tabVoLe() {
    var V = D.voLe, ds = (NV.KH && NV.KH.thuVien && NV.KH.thuVien.the) || [], vl = c1().voLe, mo = ds.filter(function (o) { return vl[o.ma] != null; }).length;
    return '<p class="st-dem">' + esc(V.dem.replace('{n}', mo).replace('{tong}', ds.length)) + '</p><div class="st-the-ds">' + ds.map(function (o) {
      if (vl[o.ma] == null) return '<div class="st-the khoa">' + NV.bt('khoa') + '<span>' + esc(V.chua.replace('{n}', o.moc)) + '</span></div>';
      return '<div class="st-the"><button type="button" class="st-lat" aria-pressed="false">' +
        '<span class="st-truoc"><small>' + esc(V.tuongLa) + '</small><i>' + esc(o.tuongLa) + '</i><small>' + esc(V.banChon) + '</small><b>' + esc(vl[o.ma] || '') + '</b><em>' + esc(V.cham) + '</em></span>' +
        '<span class="st-sau"><small>' + esc(V.hoaRa) + '</small><b>' + esc(o.thatRa) + '</b></span></button>' +
        '<p class="st-nguon">' + esc(V.nguon) + ': ' + (o.nguon || []).map(function (n) { return '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.ten) + '</a>'; }).join(', ') + '</p></div>';
    }).join('') + '</div>';
  }
  function tabBay(loc) {
    var B = D.bay, m2 = c1().m2, gio = (m2 && m2.gio) || [], daDi = !!(m2 && m2.xong);
    function mua(x) { return gio.indexOf(x.id) >= 0; }
    function nham(x) { return mua(x) && (x.id === 'F' ? m2.vangMa === 5 : !x.nen && x.id !== 'C'); }
    var ds = B.mon.filter(function (x) { return loc === 'nham' ? nham(x) : loc === 'nen' ? x.nen : true; });
    return '<div class="st-loc" role="group">' + B.loc.map(function (l) {
      return '<button type="button" class="st-loc-nut" data-loc="' + l.id + '" aria-pressed="' + (l.id === loc) + '">' + esc(l.ten) + '</button>';
    }).join('') + '</div>' + (daDi ? '' : '<p class="st-dem">' + esc(B.chuaDi) + '</p>') +
      (ds.length ? '<div class="st-bay-ds">' + ds.map(function (x) {
        return '<div class="st-bay' + (nham(x) ? ' nham' : '') + '"><span class="st-bay-anh">' + '<img src="' + esc(x.anh) + '" alt="" loading="lazy"></span><div>' +
          '<p class="st-bay-ten"><b>' + esc(x.ten) + '</b> <span class="st-nhan" style="--mau:' + esc(x.mau) + '">' + esc(x.nhan) + '</span></p>' +
          '<p><small>' + esc(B.tuNoi) + ':</small> “' + esc(x.tu) + '”</p><p><small>' + esc(B.suThat) + ':</small> ' + esc(x.thatRa) + '</p>' +
          (daDi ? '<p class="st-ban">' + esc(mua(x) ? B.banMua + ' · ' + tien(x.gia * (x.id === 'F' ? (m2.vangMa || 1) : 1)) : B.banBo) + '</p>' : '') + '</div></div>';
      }).join('') + '</div>' : '<p class="st-dem">' + esc(B.khong) + '</p>') +
      (daDi && m2.thua != null ? '<p class="st-tong">' + esc(m2.thua ? B.tong.replace('{tien}', tien(m2.thua)) : B.tongKhong) + '</p>' : '');
  }
  function tabNep() {
    var N = D.nep, so = TrangThai.lay().so || [], nhan = N.nhan || {};
    var nhom = N.thuTu.map(function (k) { return { k: k, ds: so.filter(function (d) { return d.nhan === k; }) }; }).filter(function (g) { return g.ds.length; });
    return '<p class="st-dem">' + esc(N.moTa) + '</p>' + (nhom.length ? nhom.map(function (g) {
      return '<h4 class="st-nhom"><span class="nhan-so ns-' + g.k + '">' + esc(nhan[g.k] || g.k) + '</span></h4><ul class="so-dong">' + g.ds.map(function (d) {
        return '<li>' + esc(d.chu) + '</li>';
      }).join('') + '</ul>';
    }).join('') : '<p>' + esc(N.trong) + '</p>') +
      '<label class="st-nha-ban"><b>' + esc(N.nhaBan) + '</b><textarea rows="4" placeholder="' + esc(N.goiY) + '">' + esc(ghiChu()) + '</textarea></label>' +
      '<p class="st-luu"><button type="button" class="nut-phu st-luu-nut">' + esc(N.nutLuu) + '</button><small>' + esc(N.luuMay) + '</small></p>';
  }
  function ngay23() {
    var T = D.them, h = new Date(), a = AmLich.duongSangAm(h.getDate(), h.getMonth() + 1, h.getFullYear());
    var nay = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    var d = AmLich.amSangDuong(23, 12, a.nam, false);
    var nam = a.nam;
    if (!d || new Date(d.nam, d.thang - 1, d.ngay) < nay) { nam = a.nam + 1; d = AmLich.amSangDuong(23, 12, nam, false); }
    var tet = AmLich.amSangDuong(1, 1, nam + 1, false), d1 = new Date(d.nam, d.thang - 1, d.ngay), t1 = new Date(tet.nam, tet.thang - 1, tet.ngay);
    var f = function (x) { return x.ngay + '/' + x.thang + '/' + x.nam; };
    return T.ngay23.replace('{namAm}', AmLich.tenNam(nam)).replace('{thu}', T.thu[d1.getDay()]).replace('{ngay}', f(d))
      .replace('{namMoi}', AmLich.tenNam(nam + 1)).replace('{thuTet}', T.thu[t1.getDay()]).replace('{ngayTet}', f(tet))
      .replace('{n}', Math.round((t1 - d1) / 864e5));
  }
  function tabThem() {
    var T = D.them;
    return '<p class="st-dem">' + esc(T.moTa) + '</p>' + T.muc.map(function (m) {
      return '<details class="st-them"><summary>' + esc(m.tieuDe) + '</summary><p>' + esc(m.ngay23 ? ngay23() : m.chu) + '</p><p class="st-nguon">' +
        esc(D.voLe.nguon) + ': ' + (m.nguon.length ? m.nguon.map(function (n) { return '<a href="' + esc(n.url) + '" target="_blank" rel="noopener">' + esc(n.ten) + '</a>'; }).join(', ') : esc(m.nguonChu || '')) + '</p></details>';
    }).join('');
  }

  function ve(el, tab, loc) {
    tab = tab || 'vo-le';
    el.innerHTML = '<div class="st-tab" role="tablist">' + D.tab.map(function (t) {
      return '<button type="button" role="tab" class="st-tab-nut" data-tab="' + t.id + '" aria-selected="' + (t.id === tab) + '">' + esc(t.ten) + '</button>';
    }).join('') + '</div><div class="st-noi" role="tabpanel">' +
      (tab === 'bay' ? tabBay(loc || 'tat-ca') : tab === 'nep' ? tabNep() : tab === 'them' ? tabThem() : tabVoLe()) + '</div>';
    el.onclick = function (e) {
      var t = e.target.closest('.st-tab-nut'), l = e.target.closest('.st-loc-nut'), lat = e.target.closest('.st-lat'), luu = e.target.closest('.st-luu-nut');
      if (t) { e.stopPropagation(); ve(el, t.getAttribute('data-tab')); el.querySelector('.st-tab-nut[aria-selected="true"]').focus({ preventScroll: true }); return; }
      if (l) { e.stopPropagation(); ve(el, 'bay', l.getAttribute('data-loc')); return; }
      if (lat) { e.stopPropagation(); lat.setAttribute('aria-pressed', String(lat.getAttribute('aria-pressed') !== 'true')); return; }
      if (luu) { e.stopPropagation(); ghiChu(el.querySelector('.st-nha-ban textarea').value); NV.toast(D.nep.daLuu); }
    };
  }

  function moPhu(cha) {
    var lop = document.createElement('div');
    lop.className = 'st-phu';
    lop.setAttribute('role', 'dialog');
    lop.setAttribute('aria-modal', 'true');
    lop.innerHTML = '<div class="st-khung"><div class="st-dau"><h3></h3><button type="button" class="nut-phu st-dong"></button></div><div class="st-than"></div></div>';
    cha.appendChild(lop);
    function dong() { lop.remove(); }
    lop.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === lop || e.target.closest('.st-dong')) dong(); });
    lop.addEventListener('keydown', function (e) { if (e.key === 'Escape') dong(); });
    tai().then(function () {
      lop.querySelector('h3').textContent = D.tieuDe;
      lop.querySelector('.st-dong').textContent = D.dong;
      ve(lop.querySelector('.st-than'));
      lop.querySelector('.st-tab-nut').focus({ preventScroll: true });
    });
  }

  // dau: thanh đầu khu (điện thoại), keo: dòng đường dẫn về Thư phòng
  function trang(el, dau, keo) {
    el.innerHTML = dau + '<div class="tvt-dem st-trang">' + (keo || '') + '<h1 class="tvt-tieu-de"></h1><p class="st-mo-ta"></p><div class="st-than"></div></div>';
    tai().then(function () {
      el.querySelector('.st-trang .tvt-tieu-de').textContent = D.tieuDe;
      el.querySelector('.st-mo-ta').textContent = D.moTa;
      ve(el.querySelector('.st-trang .st-than'));
    });
  }

  window.SoTay = { moPhu: moPhu, trang: trang, tai: tai };
})();
