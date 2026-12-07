/*
  le-cung.js — Các trò của Ải 4 Làm lễ.
    Le.kiemLe(goc, b, cb)     bảng kiểm trước khi thắp hương: 5 ô đúng và 2 ô bẫy lấy từ Sổ Nếp. Chạm ô bẫy tính một lỗi.
    Le.thapHuong(goc, b, cb)  chạm thắp hai ngọn nến, rồi kéo nén hương chạm lửa nến cho bén
    Le.khan(goc, b, cb)       lặng một nhịp để khấn trong đầu: tiếng chuông, không có ô gõ chữ
    Le.camHuong(goc, b, cb)   cắm nén hương vào bát hương, rồi cả nhà lần lượt thắp theo thứ tự
    Le.pipHuong(n, giay, chu) khung nhỏ góc màn: bát hương với n nén đang cháy dần trong giay giây
  Bàn thờ đủ lễ hiện là bản GHÉP TẠM: tranh NEN-06 nguyên khung, 8 món của Ải 1 đặt đúng chỗ, mâm của Ải 3 đặt trên khay phía trước,
  bộ mũ và xấp vàng mã. Khi nhóm vẽ lại NEN-15 cho khớp nhà họ Lê thì thay tranh và bỏ phần ghép.
  cb: { C, thay(chu), nguoi(ai), sai(), xong() } như tro-nho.js.
*/
(function () {
  'use strict';

  var H = TroNho._;
  var esc = function (s) { return NV.esc(s); };
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function am(ten) { if (window.AmThanh) AmThanh.phat(ten); }

  // Món trên bàn thờ: tọa độ của Ải 1 tính theo khung đã cắt (x 15–85%, y 5–70% của NEN-06), đổi sang tranh nguyên khung
  function monBanTho() {
    return BanTho.MON.map(function (m) {
      return { id: m.id, anh: m.anh, ten: m.ten, x: 15 + m.o[0] * 0.7, y: 5 + m.o[1] * 0.65, w: m.w * 0.7, r: m.r };
    });
  }
  // Mâm của Ải 3 (cùng chỗ đặt với trò bày mâm), nhìn từ trên xuống rồi đặt nghiêng
  var MAM = [
    { anh: 'anh/vat/mam-xoi.webp', w: 20.9, tam: [43, 37.5] }, { anh: 'anh/vat/mam-ga.webp', w: 20.9, tam: [53.6, 50] },
    { anh: 'anh/vat/mam-gio.webp', w: 17.9, tam: [21.4, 50] }, { anh: 'anh/vat/mam-canh.webp', w: 18.5, tam: [77.4, 50] },
    { anh: 'anh/vat/mam-chen.webp', w: 9.5, tam: [50, 73.3] }
  ];
  var CHO = {                     // chỗ của từng nhóm đồ lễ trên bàn thờ ghép (% tranh), để chạm và làm sáng
    mam: [50, 88], qua: [73.8, 45], mu: [19, 88], nuoc: [50, 52], huong: [50, 40]
  };

  // Bàn thờ đủ lễ (bản ghép). lop: lớp thêm; them: HTML đặt thêm lên trên (điểm chạm…)
  function banDuLe(b, lop, them) {
    var mon = monBanTho().map(function (m) {
      var nhom = m.id === 'dia-qua' ? 'qua' : m.id === 'chen-nuoc' ? 'nuoc' : (m.id === 'bat-huong' || m.id.indexOf('nen') === 0) ? 'huong' : '';
      var nen = m.id.indexOf('nen') === 0;
      return '<' + (nen ? 'button type="button"' : 'span') + ' class="tg-vat le-mon le-' + m.id + (nen ? ' le-nen' : '') + '" data-nhom="' + nhom + '"' +
        (nen ? ' data-nen="' + m.id + '" aria-label="' + esc(b.chu && b.chu.tenNen || 'Ngọn nến') + '"' : '') + ' style="' + H.viTri(m) + '">' +
        H.anhVat(m.anh) + (nen ? '<i class="le-lua" aria-hidden="true"></i>' : '') + (m.id === 'bat-huong' ? '<span class="le-bat"></span>' : '') +
        '</' + (nen ? 'button' : 'span') + '>';
    }).join('');
    var mam = '<div class="le-mam" data-nhom="mam" style="left:50%;top:99%;width:33%"><div class="le-mam-mat">' + H.anhVat('anh/game/mam-dong.webp') +
      MAM.map(function (d) { return '<img class="le-dia" src="' + d.anh + '" alt="" style="left:' + d.tam[0] + '%;top:' + d.tam[1] + '%;width:' + d.w + '%">'; }).join('') +
      '</div></div>';
    var mu = '<span class="tg-vat le-mon" data-nhom="mu" style="' + H.viTri({ x: 19, y: 98, w: 17, r: 1.458 }) + '">' + H.anhVat('anh/vat/mu-dung.webp') + '</span>' +
      '<span class="tg-vat le-mon" data-nhom="mu" style="' + H.viTri({ x: 81, y: 98, w: 11, r: 1.224 }) + '">' + H.anhVat('anh/vat/vang-ma.webp') + '</span>';
    return H.bang({ nen: 'anh/game/ban-tho-ca.webp', ty: 16 / 9, catDt: [18, 82] }, 'le-ban ' + (lop || ''), mon + mam + mu + (them || ''));
  }
  function sang(goc, nhom) {
    goc.querySelectorAll('[data-nhom="' + nhom + '"]').forEach(function (el) {
      el.classList.remove('le-sang'); void el.offsetWidth; el.classList.add('le-sang');
    });
  }
  function theXong(goc, G, cb, lop) {
    var x = goc.querySelector('.tg-xong');
    x.innerHTML = '<div class="tg-xong-the ' + (lop || '') + '"><p class="tg-loi">' + esc(cb.thay(G.xong)) + '</p>' +
      '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
    x.hidden = false;
    var nut = x.querySelector('.tg-nut-xong');
    nut.focus({ preventScroll: true });
    nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
  }

  // ---------- Bảng kiểm ----------
  function kiemLe(goc, b, cb) {
    var G = b.chu, O = b.o, tong = O.filter(function (o) { return o.dung; }).length, da = 0;
    var diem = O.map(function (o, k) {
      if (!o.dung) return '';
      var c = CHO[o.nhom];
      return '<button type="button" class="le-diem" data-k="' + k + '" style="left:' + c[0] + '%;top:' + c[1] + '%" aria-label="' + esc(o.chu) + '"><i></i></button>';
    }).join('');
    H.khung(goc, 'le le-kiem', '<span class="bt-dem le-dem" aria-live="polite"></span>', banDuLe(b, '', diem),
      '<div class="le-bang" role="group" aria-label="' + esc(G.tenBang) + '"><b class="le-bang-ten">' + esc(G.tenBang) + '</b>' + O.map(function (o, k) {
        return '<button type="button" class="le-o" data-k="' + k + '" aria-pressed="false"><span class="le-hop" aria-hidden="true"></span><span>' + esc(o.chu) + '</span></button>';
      }).join('') + '</div>');
    function capNhat() {
      H.goiY(goc, da < tong ? G.goiY : '');
      goc.querySelector('.le-dem').textContent = G.dem.replace('{n}', da).replace('{tong}', tong);
    }
    capNhat();
    function chon(k) {
      var o = O[k], o1 = goc.querySelector('.le-o[data-k="' + k + '"]');
      if (o.dung) {
        sang(goc, o.nhom);
        if (o1.classList.contains('da')) return;
        o1.classList.add('da');
        o1.setAttribute('aria-pressed', 'true');
        var d = goc.querySelector('.le-diem[data-k="' + k + '"]');
        if (d) d.classList.add('da');
        da++;
        am('tich');
        capNhat();
        if (da === tong) { H.imNoi(goc); H.sau(900, function () { am('dung'); theXong(goc, G, cb); }); }
        return;
      }
      // Ô bẫy: người nhà nhắc, gạch ô đó; mỗi ô chỉ tính lỗi một lần
      H.noi(goc, cb, o.ai, o.sai);
      if (o1.classList.contains('gach')) return;
      cb.sai();
      o1.classList.add('gach');
      H.lac(o1);
    }
    goc.addEventListener('click', function (e) {
      var el = e.target.closest('.le-o, .le-diem');
      if (!el || !goc.contains(el)) return;
      e.stopPropagation();
      chon(+el.getAttribute('data-k'));
    });
  }

  // ---------- Kéo nén hương (cái bóng đi theo ngón tay, đầu nén ở trên) ----------
  function keoHuong(nut, khiDi, khiTha) {
    var dang = null;
    nut.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { nut.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
      dang = { id: e.pointerId, x: e.clientX, y: e.clientY, di: 0, bong: null };
    });
    nut.addEventListener('pointermove', function (e) {
      if (!dang || e.pointerId !== dang.id) return;
      dang.di = Math.max(dang.di, Math.hypot(e.clientX - dang.x, e.clientY - dang.y));
      if (dang.di < 6) return;
      if (!dang.bong) {
        dang.bong = document.createElement('span');
        dang.bong.className = 'le-bong' + (nut.classList.contains('chay') ? ' chay' : '');
        dang.bong.innerHTML = '<img src="anh/vat/huong.webp" alt=""><i class="le-dom"></i>';
        document.body.appendChild(dang.bong);
        nut.classList.add('dang-keo');
      }
      dang.bong.style.left = e.clientX + 'px';
      dang.bong.style.top = e.clientY + 'px';
      var r = dang.bong.getBoundingClientRect();
      khiDi(r.left + r.width / 2, r.top + 4, dang.bong);           // đầu nén hương
    });
    function tha(e) {
      if (!dang || e.pointerId !== dang.id) return;
      var g = dang;
      dang = null;
      nut.classList.remove('dang-keo');
      if (g.bong) {
        var r = g.bong.getBoundingClientRect();
        g.bong.remove();
        nut.chanDen = Date.now() + 350;
        khiTha(r.left + r.width / 2, r.top + 4, r.bottom);
      }
    }
    nut.addEventListener('pointerup', tha);
    nut.addEventListener('pointercancel', tha);
  }
  function nutHuong(chay) {
    return '<button type="button" class="le-que-huong' + (chay ? ' chay' : '') + '"><img src="anh/vat/huong.webp" alt="" draggable="false"><i class="le-dom"></i><i class="le-khoi-nho"><b></b><b></b></i></button>';
  }

  // ---------- Thắp nến, châm hương ----------
  function thapHuong(goc, b, cb) {
    var G = b.chu, sang2 = 0, buoc = 'nen';
    H.khung(goc, 'le le-thap', '', banDuLe(b, 'le-chua-thap'), '<div class="le-tay"><span class="le-tay-ten">' + esc(G.tay) + '</span>' + nutHuong(false) + '</div>');
    var nut = goc.querySelector('.le-que-huong');
    nut.setAttribute('aria-label', G.tenHuong);
    H.goiY(goc, G.nen);
    goc.querySelectorAll('.le-nen').forEach(function (n) {
      n.addEventListener('click', function (e) {
        e.stopPropagation();
        if (n.classList.contains('chay')) return;
        n.classList.add('chay');
        am('lua');
        sang2++;
        if (sang2 === 2) { buoc = 'chau'; H.goiY(goc, G.chau); nut.classList.add('goi'); }
      });
    });
    function bat() {
      if (buoc !== 'chau') return;
      buoc = 'xong';
      nut.classList.remove('goi');
      nut.classList.add('chay');
      am('lua');
      H.goiY(goc, '');
      H.sau(1100, function () { theXong(goc, G, cb); });
    }
    function ganLua(x, y) {
      var gan = false;
      goc.querySelectorAll('.le-nen.chay .le-lua').forEach(function (l) {
        var r = l.getBoundingClientRect();
        if (Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < Math.max(34, r.width * 1.6)) gan = true;
      });
      return gan;
    }
    keoHuong(nut, function (x, y, bong) {
      if (buoc === 'chau' && ganLua(x, y)) { bong.classList.add('chay'); bat(); }
    }, function () {});
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      if (nut.chanDen && Date.now() < nut.chanDen) return;
      if (buoc === 'nen') { H.lac(nut); H.goiY(goc, G.nenTruoc); return; }
      bat();                                                     // chạm không kéo (bàn phím): tự châm
    });
  }

  // ---------- Khấn ----------
  function khan(goc, b, cb) {
    var G = b.chu;
    goc.className = 'tro-game le-khan';
    goc.innerHTML = '<div class="lk-giua"><span class="lk-tho" aria-hidden="true"></span>' + nutHuong(true).replace('button type="button"', 'span').replace('</button>', '</span>') +
      '<p class="lk-chu">' + esc(cb.thay(G.chu)) + '</p><p class="lk-phu">' + esc(cb.thay(G.phu)) + '</p>' +
      '<button type="button" class="nut-do-lon lk-nut" hidden>' + esc(G.nut) + '</button></div>';
    am('chuong');
    var nut = goc.querySelector('.lk-nut');
    H.sau(4200, function () { nut.hidden = false; nut.focus({ preventScroll: true }); });
    nut.addEventListener('click', function (e) { e.stopPropagation(); am('chuong'); cb.xong(); }, { once: true });
  }

  // ---------- Cắm hương, cả nhà thắp theo thứ tự ----------
  function camHuong(goc, b, cb) {
    var G = b.chu, daCam = false;
    var thuTu = b.thuTu;               // [{ai, ten?, x}] người chơi đứng đầu
    H.khung(goc, 'le le-cam', '', H.bang({ nen: 'anh/game/bat-huong-gan.webp', ty: 16 / 9, catDt: [20, 80] }, 'le-bat-gan',
      '<span class="tg-dich le-cat"><b>' + esc(G.cat) + '</b></span>'),
      '<ol class="le-thu-tu" aria-label="' + esc(G.thuTu) + '">' + thuTu.map(function (t, k) {
        var nv = t.ai === 'toi' ? null : cb.C.nhanVat[t.ai];
        return '<li data-k="' + k + '"><span class="lt-mat">' + (nv ? '<img src="' + esc(nv.dau) + '" alt="">' : (window.Avatar ? Avatar.ve((TrangThai.lay().player || {}).avatar) : '')) +
          '</span><small>' + esc(cb.thay(t.ten || (nv && nv.ten) || '')) + '</small></li>';
      }).join('') + '</ol><div class="le-tay"><span class="le-tay-ten">' + esc(G.tay) + '</span>' + nutHuong(true) + '</div>');
    var lop = goc.querySelector('.tg-lop'), cat = goc.querySelector('.le-cat'), nut = goc.querySelector('.le-que-huong');
    nut.setAttribute('aria-label', G.cam);
    H.goiY(goc, G.cam);
    function cam(x, ai, moi) {
      var q = document.createElement('span');
      q.className = 'le-huong' + (moi ? ' moi' : '');
      q.style.left = x + '%';
      q.innerHTML = '<img src="anh/vat/huong.webp" alt=""><i class="le-dom"></i><i class="le-khoi-nho"><b></b><b></b></i>';
      lop.appendChild(q);
      void ai;
    }
    function camXong(x) {
      if (daCam) return;
      daCam = true;
      nut.closest('.le-tay').classList.add('trong');
      cat.classList.add('xong');
      cam(Math.max(36, Math.min(66, x)), 'toi', true);
      am('tich');
      H.goiY(goc, G.caNha);
      var ds = goc.querySelectorAll('.le-thu-tu li');
      ds[0].classList.add('da');
      thuTu.slice(1).forEach(function (t, k) {
        H.sau(1100 + k * 1000, function () {
          cam(t.x, t.ai, true);
          ds[k + 1].classList.add('da');
          am('tich');
          if (k === thuTu.length - 2) H.sau(900, function () { H.goiY(goc, ''); theXong(goc, G, cb); });
        });
      });
    }
    keoHuong(nut, function (x, y) {
      var r = cat.getBoundingClientRect();
      cat.classList.toggle('gan', x > r.left && x < r.right && y > r.top - 30 && y < r.bottom);
    }, function (x, y, day) {
      var r = cat.getBoundingClientRect(), l = lop.getBoundingClientRect();
      cat.classList.remove('gan');
      if (x > r.left && x < r.right && day > r.top && y < r.bottom) camXong((x - l.left) / l.width * 100);
    });
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      if (nut.chanDen && Date.now() < nut.chanDen) return;
      camXong(50);
    });
  }

  // ---------- Khung nhỏ: hương cháy dần ----------
  function pipHuong(n, giay, chu) {
    var el = document.createElement('div');
    el.className = 'pip-huong';
    el.style.setProperty('--giay', (giam ? 0.5 : giay) + 's');
    var xs = [36, 42, 48, 55, 61, 67].slice(0, n);
    el.innerHTML = '<div class="ph-khung"><img src="anh/game/bat-huong-gan.webp" alt="">' + xs.map(function (x) {
      return '<span class="le-huong ph-que" style="left:' + x + '%"><img src="anh/vat/huong.webp" alt=""><i class="le-dom"></i><i class="le-khoi-nho"><b></b><b></b></i></span>';
    }).join('') + '</div><p aria-live="polite">' + esc(chu) + '</p>';
    return el;
  }

  window.Le = { kiemLe: kiemLe, thapHuong: thapHuong, khan: khan, camHuong: camHuong, pipHuong: pipHuong };
})();
