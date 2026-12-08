/*
  kham-pha.js — Khu Khám phá.
    #kham-pha      bản đồ vòng năm: 7 đảo theo dịp lễ, kéo ngang để xem. Chỉ Chương 1 mở.
    #kham-pha/c1   đường ải Chương 1: 7 mốc tròn nối zigzag, ghim avatar đứng ở ải đang tới.
  Chữ lấy từ noi-dung/khu.json (banDo, chuong1). Tiến độ lấy từ trang-thai.js.
*/
(function () {
  'use strict';

  function NV() { return window.NV; }
  function esc(s) { return NV().esc(s); }
  function bt(t) { return NV().bt(t); }
  var giamChuyenDong = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Hình nhỏ vẽ bằng mã ----------
  var XU = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e2a93b" stroke="#9a6412" stroke-width="1.6"/>' +
    '<circle cx="12" cy="12" r="6.6" fill="none" stroke="#fbe3a2" stroke-width="1.3"/><rect x="9.6" y="9.6" width="4.8" height="4.8" fill="#9a6412" transform="rotate(45 12 12)"/></svg>';
  var KC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11l4 5.2L12 21 2.5 9.2z" fill="#5fb7c9" stroke="#1f6f80" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M2.5 9.2h19M9 4l3 17M15 4l-3 17M6.5 4L9 9.2 12 4l3 5.2L17.5 4" fill="none" stroke="#e8fbff" stroke-width="1" opacity=".8"/></svg>';
  var SAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.6 6.4 19.8l1.3-6.2L3 9.3l6.3-.7z"/></svg>';
  function oTien(t) {
    return '<span class="o-tien"><span class="ot ot-xu" title="Xu">' + XU + '<b>' + (t.xu || 0) + '</b></span>' +
      '<span class="ot ot-kc" title="Kim cương">' + KC + '<b>' + (t.kc || 0) + '</b></span></span>';
  }
  function hangSao(n) {
    var o = '<span class="hang-sao" role="img" aria-label="' + n + ' trên 3 sao">';
    for (var i = 0; i < 3; i++) o += '<i' + (i < n ? ' class="co"' : '') + '>' + SAO + '</i>';
    return o + '</span>';
  }

  // Người nói câu vui ở dưới bản đồ: Na có ảnh, người khác là ô tròn có chữ
  function anhNguoi(ai, C) {
    var nv = (C && C.nhanVat && C.nhanVat[ai]) || MAC_DINH[ai] || {};
    if (nv.anh) return '<span class="cv-anh tron"><img src="' + esc(nv.anh) + '" alt=""></span>';
    return '<span class="cv-anh tron chu" style="background:' + esc(nv.mau || '#7b3f1d') + '">' + esc(nv.chu || '') + '</span>';
  }
  var MAC_DINH = {
    na: { ten: 'Bé Na', anh: 'anh/nv/dau-na.webp' }, ba: { ten: 'Bà Thìn', anh: 'anh/nv/dau-ba.webp' },
    bo: { ten: 'Bố Hải', anh: 'anh/nv/dau-bo.webp' }, me: { ten: 'Mẹ Mai', anh: 'anh/nv/dau-me.webp' }, thu: { ten: 'Cô Thu', anh: 'anh/nv/dau-thu.webp' },
    'bac-ca': { ten: 'Bác Cả', anh: 'anh/nv/dau-bac-ca.webp' }, 'ong-khang': { ten: 'Ông Khang', anh: 'anh/nv/dau-ong-khang.webp' }, 'ba-hoe': { ten: 'Bà Hòe', anh: 'anh/nv/dau-ba-hoe.webp' }
  };
  var cauTruoc = -1;
  function cauVui(K) {
    var ds = K.cauVui || [];
    if (!ds.length) return '';
    var k;
    do { k = Math.floor(Math.random() * ds.length); } while (ds.length > 1 && k === cauTruoc);
    cauTruoc = k;
    var c = ds[k], nv = MAC_DINH[c.ai] || {};
    return '<button type="button" class="cau-vui" id="kp-cau-vui" aria-label="Câu tiếp theo">' + anhNguoi(c.ai) +
      '<span class="cv-chu"><b>' + esc(nv.ten || '') + '</b><span>' + esc(c.chu) + '</span></span></button>';
  }

  // ---------- Bản đồ vòng năm ----------
  function veVongNam(goc, KH, t) {
    var B = KH.banDo;
    var dao = B.dao.map(function (d) {
      var mo = d.so === 1, sap = d.so === 2 && t.moc.xong.indexOf(6) >= 0;   // xong Chương 1 thì đảo Chương 2 báo "Sắp mở"
      var ten = '<span class="dao-ten"><b>' + esc(d.ten) + '</b><small>' + esc(d.ngay) + (d.chuong ? ' · ' + esc(d.chuong) : '') + '</small>' +
        (mo ? '<em>' + esc(B.dangMo) + bt('mui-ten') + '</em>' : sap ? '<em>' + esc(B.sapMo) + '</em>' : '<em class="khoa">' + bt('khoa') + esc(B.khoa.replace('{n}', d.so - 1)) + '</em>') + '</span>';
      var kieu = 'left:' + d.x + '%;top:' + d.yb + '%;width:' + d.w + '%';
      var anh = '<img class="dao-anh" src="anh/ban-do/dao-' + d.so + '.webp" alt="" draggable="false">';
      return mo ? '<a class="dao mo" href="#kham-pha/c1" style="' + kieu + '"><i class="dao-diem"></i>' + anh + ten + '</a>'
        : '<button type="button" class="dao khoa" data-dao="' + d.so + '" style="' + kieu + '">' + anh + ten + '</button>';
    }).join('');
    goc.innerHTML = '<div class="kp kp-nam">' +
      '<div class="vn-cuon" id="kp-cuon" tabindex="0" aria-label="' + esc(B.tieuDe) + '"><div class="vn-dai">' +
        '<img class="vn-song" src="anh/ban-do/song.webp" width="3600" height="1125" alt="Bản đồ bảy đảo theo các dịp lễ trong năm, sông uốn qua" draggable="false">' + dao +
      '</div></div>' +
      '<div class="kp-tren">' + oTien(t) + '<h1 class="kp-nhan">' + esc(B.tieuDe) + '</h1><span class="kp-tren-phai"></span></div>' +
      '<p class="kp-keo">' + esc(B.keoXem) + bt('mui-ten') + '</p>' +
      cauVui(KH.chuong1) + '</div>';
    var cuon = goc.querySelector('#kp-cuon');
    keoCuon(cuon);
    // Màn hẹp: cuộn sẵn tới đảo đang mở cho khỏi bị cắt nhãn
    requestAnimationFrame(function () {
      var dai = cuon.firstChild, mo = B.dao[0];
      if (dai.clientWidth > cuon.clientWidth) cuon.scrollLeft = Math.max(0, dai.clientWidth * mo.x / 100 - cuon.clientWidth / 2);
    });
    goc.querySelectorAll('.dao.khoa').forEach(function (n) {
      n.addEventListener('click', function () { NV().toast(n.getAttribute('data-dao') === '2' && t.moc.xong.indexOf(6) >= 0 ? B.sapMoChu : B.sapCo); });
    });
  }

  // Kéo chuột để cuộn ngang, lăn chuột dọc cũng cuộn ngang
  function keoCuon(el) {
    var dang = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dang = { x: e.clientX, trai: el.scrollLeft, di: 0 };
    });
    window.addEventListener('pointermove', function (e) {
      if (!dang) return;
      dang.di = Math.max(dang.di, Math.abs(e.clientX - dang.x));
      el.scrollLeft = dang.trai - (e.clientX - dang.x);
      if (dang.di > 4) el.classList.add('dang-keo');
    });
    window.addEventListener('pointerup', function () {
      if (!dang) return;
      var di = dang.di;
      dang = null;
      setTimeout(function () { el.classList.remove('dang-keo'); }, 0);
      if (di > 6) { var chan = function (ev) { ev.preventDefault(); ev.stopPropagation(); }; el.addEventListener('click', chan, { capture: true, once: true }); setTimeout(function () { el.removeEventListener('click', chan, true); }, 50); }
    });
    el.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });
  }

  // ---------- Đường ải Chương 1 ----------
  // Mốc riêng của Ải 0 (cổng làng) và Ải 6 (hộp đồ cũ): tranh nhóm vẽ KP-10
  var ANH_MOC = { 0: 'anh/ban-do/moc-cong.webp', 6: 'anh/ban-do/moc-hop.webp' };

  function veChuong1(goc, KH, t) {
    var K = KH.chuong1, hienTai = TrangThai.aiHienTai();
    var av = (t.player && t.player.avatar) || t.avatarNhap || null;
    var moc = K.ai.map(function (a, so) {
      var xong = t.moc.xong.indexOf(so) >= 0, dang = so === hienTai, lop = xong ? 'xong' : dang ? 'dang' : 'khoa';
      var choiDuoc = K.choiDuoc.indexOf(so) >= 0;
      var p = K.moc[so], vt = 'left:' + p[0] + '%;top:' + p[1] + '%';
      var nhan = 'Ải ' + so + ' · ' + a.ten + (xong ? ', đã qua' : dang ? ', đang tới' : ', chưa mở');
      return '<div class="moc-ai ' + lop + (ANH_MOC[so] ? ' moc-rieng' : '') + (choiDuoc ? '' : ' chua-lam') + (p[0] > 70 ? ' nhan-trai' : '') + '" style="' + vt + '">' +
        (dang ? '<span class="ghim-av" aria-hidden="true">' + Avatar.ve(av, 'Bạn') + '</span>' : '') +
        '<button type="button" class="nut-ai" data-ai="' + so + '" aria-label="' + esc(nhan) + '">' +
          (ANH_MOC[so] ? '<img class="moc-anh" src="' + ANH_MOC[so] + '" alt="" draggable="false"><span class="na-so nho">' + so + '</span>' : '<span class="na-so">' + so + '</span>') +
          (lop === 'khoa' ? '<span class="na-khoa">' + bt('khoa') + '</span>' : '') + '</button>' +
        (xong && so !== 0 && so !== 6 ? hangSao(t.sao[so] || 0) : '') +
        (dang ? '<button type="button" class="nhan-ai" data-ai="' + so + '"><b>Ải ' + so + ' · ' + esc(a.ten) + '</b><span>' +
          esc(choiDuoc ? (t.moc.dang === so && t.moc.buoc > 0 ? K.choiTiep : K.batDau) : K.dangLam.replace('{n}', so).replace(', có ở bản sau.', '')) + bt('mui-ten') + '</span></button>' : '') +
        '</div>';
    }).join('');
    goc.innerHTML = '<div class="kp kp-c1"><div class="c1-mo" aria-hidden="true"></div>' +
      '<div class="c1-cuon" id="c1-cuon"><div class="c1-dai" id="c1-dai"><img class="c1-nen" src="anh/ban-do/duong-c1.webp" width="2000" height="1125" alt="Làng quê nhìn từ trên cao, con đường đất đi từ cổng làng qua nhà bà, chợ và ao" draggable="false">' +
        moc + '</div></div>' +
      '<div class="kp-tren">' + oTien(t) + '<h1 class="kp-nhan">' + esc(K.nhan) + ' · ' + esc(K.ten) + '</h1>' +
        '<span class="kp-tren-phai"><button type="button" class="kp-nut" id="kp-so">' + bt('so') + '<span>' + esc(K.moSo) + '</span></button>' +
        '<button type="button" class="kp-nut chi-icon" id="kp-them" aria-label="Thêm" aria-expanded="false">' + BA_CHAM + '</button></span></div>' +
      '<a class="kp-lui" href="#kham-pha">' + bt('ve') + esc(K.veBanDo) + '</a>' +
      '<div class="kp-hoi" id="kp-hoi" hidden><p>' + esc(K.hoiLamLai) + '</p><div class="hang-nut">' +
        '<button type="button" class="nut-phu" id="kp-thoi">' + esc(K.thoi) + '</button>' +
        '<button type="button" class="nut-phu nut-xoa" id="kp-xoa">' + esc(K.dongY) + '</button></div></div>' +
      '<div class="kp-menu" id="kp-menu" hidden><button type="button" id="kp-lai">' + esc(K.lamLai) + '</button></div>' +
      '<button type="button" class="kp-do-nhanh" id="kp-do-nhanh">' + bt('lich') + esc(K.doNhanh) + '</button>' +
      '</div>';                                           // câu vui chỉ có ở bản đồ các chương, không có ở đường ải

    goc.querySelectorAll('[data-ai]').forEach(function (n) {
      n.addEventListener('click', function () { vaoAi(+n.getAttribute('data-ai'), K, t, hienTai); });
    });
    goc.querySelector('#kp-so').addEventListener('click', function () { Choi.moSoNgoai(); });
    var them = goc.querySelector('#kp-them'), menu = goc.querySelector('#kp-menu'), hoi = goc.querySelector('#kp-hoi');
    them.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      them.setAttribute('aria-expanded', String(!menu.hidden));
    });
    goc.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('#kp-menu, #kp-them')) { menu.hidden = true; them.setAttribute('aria-expanded', 'false'); } });
    goc.querySelector('#kp-lai').addEventListener('click', function () { menu.hidden = true; hoi.hidden = false; goc.querySelector('#kp-thoi').focus(); });
    goc.querySelector('#kp-thoi').addEventListener('click', function () { hoi.hidden = true; });
    goc.querySelector('#kp-xoa').addEventListener('click', function () { TrangThai.datLai(); NV().toast(K.daXoa); ve(goc, 'c1'); });
    goc.querySelector('#kp-do-nhanh').addEventListener('click', function () { NV().toast(K.doNhanhSapCo); });
    // Tranh đường ải phủ kín khung; màn hẹp (điện thoại) thì kéo ngang, mở ra là thấy mốc đang tới
    var cuon = goc.querySelector('#c1-cuon'), dai = goc.querySelector('#c1-dai'), daCuon = false;
    function coKhung() {
      if (!document.contains(dai)) { window.removeEventListener('resize', coKhung); return; }
      // Tranh luôn cao đúng bằng khung để thấy đủ 7 mốc (từ cổng làng tới hộp đồ cũ). Màn hẹp: kéo ngang để xem.
      // Màn rộng hơn tranh: tranh nằm giữa, hai bên là chính tranh ấy làm mờ.
      var w = cuon.clientWidth, h = cuon.clientHeight, ty = 2000 / 1125;
      var H = h, W = H * ty;
      dai.style.width = W + 'px';
      dai.style.height = H + 'px';
      dai.style.marginTop = '0px';
      dai.style.marginLeft = Math.max(0, (w - W) / 2) + 'px';
      if (!daCuon && W > w) {
        daCuon = true;
        var p = K.moc[Math.min(hienTai, 6)];
        cuon.scrollLeft = Math.max(0, W * p[0] / 100 - w / 2);
      }
    }
    coKhung();
    window.addEventListener('resize', coKhung);
    keoCuon(cuon);
  }
  var BA_CHAM = '<svg class="bt" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>' +
    '<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>';

  // Bấm một mốc: ải đã qua thì chơi lại, ải đang tới thì chơi (tiếp), ải chưa mở thì nhắc
  function vaoAi(so, K, t, hienTai) {
    if (so > hienTai) { NV().toast(K.chuaToi.replace('{n}', hienTai)); return; }
    if (K.choiDuoc.indexOf(so) < 0) { NV().toast(K.dangLam.replace('{n}', so)); return; }
    var xong = t.moc.xong.indexOf(so) >= 0;
    if (xong) TrangThai.vaoAi(so, -1);                    // -1: game.js tự tìm bước đầu câu chuyện (bỏ qua màn hồ sơ)
    else TrangThai.vaoAi(so);                             // cùng ải thì chơi tiếp, khác ải thì bắt đầu ải này
    location.hash = '#choi';
  }

  function ve(goc, phu) {
    var KH = NV().KH, t = TrangThai.lay();
    if (!KH || !KH.banDo) return;
    goc.classList.add('khu-ban-do');
    if (phu === 'c1') veChuong1(goc, KH, t); else veVongNam(goc, KH, t);
    // Chạm câu vui: đổi sang người khác nói câu khác
    function doiCau() {
      var cu = goc.querySelector('#kp-cau-vui'), hop = document.createElement('div');
      hop.innerHTML = cauVui(KH.chuong1);
      var nut = hop.firstChild;
      cu.replaceWith(nut);
      nut.addEventListener('click', doiCau);
      if (!giamChuyenDong) nut.classList.add('moi');
      nut.focus();
    }
    var cv = goc.querySelector('#kp-cau-vui');
    if (cv) cv.addEventListener('click', doiCau);
  }

  window.KhamPha = { ve: ve, oTien: oTien, hangSao: hangSao, XU: XU, KC: KC };
})();
