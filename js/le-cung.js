/*
  le-cung.js — Các trò của Ải 4 Làm lễ.
    Le.kiemLe(goc, b, cb)     bảng kiểm trước khi thắp hương: 5 ô đúng và 2 ô bẫy lấy từ Sổ Nếp. Chạm ô bẫy tính một lỗi.
    Le.thapHuong(goc, b, cb)  chạm thắp hai ngọn nến, rồi kéo nén hương chạm lửa nến cho bén
    Le.khan(goc, b, cb)       lặng một nhịp để khấn trong đầu: tiếng chuông, không có ô gõ chữ
    Le.camHuong(goc, b, cb)   cắm nén hương vào bát hương, rồi cả nhà lần lượt thắp theo thứ tự
    Le.pipHuong(n, giay, chu) khung nhỏ góc màn: bát hương với n nén đang cháy dần trong giay giây
  Bàn thờ đủ lễ là tranh NEN-15 (anh/game/ban-tho-du-le.webp) vẽ sẵn mâm, hoa quả, bộ mũ, vàng mã và hai nến chưa thắp.
  Web chỉ đặt thêm: lửa nến, vùng sáng khi kiểm đồ lễ, điểm chạm. Đổi tranh thì đo lại NEN_BT và CHO.
  Tranh đã lật ngang (08/12) cho hoa bên phải người đứng nhìn (đông bình tây quả); tọa độ theo tranh đã lật.
  cb: { C, thay(chu), nguoi(ai), sai(), xong() } như tro-nho.js.
*/
(function () {
  'use strict';

  var H = TroNho._;
  var esc = function (s) { return NV.esc(s); };
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function am(ten) { if (window.AmThanh) AmThanh.phat(ten); }

  // Chỗ trên tranh NEN-15 (% tranh). Nến: [x, y] là đầu bấc. Vùng sáng: [x, y, rộng, cao] tính từ tâm.
  var NEN_BT = [{ id: 'nen-trai', x: 37.5, y: 37.2 }, { id: 'nen-phai', x: 62.9, y: 37.2 }];
  var VUNG = {
    mam: [65, 85, 40, 28], qua: [27, 44, 13, 15], mu: [29.5, 83, 28, 26], nuoc: [50, 53.6, 5, 6], huong: [50, 44, 31, 19]
  };
  var CHO = {                     // điểm chạm của từng nhóm đồ lễ trong bảng kiểm (% tranh)
    mam: [65, 84], qua: [27, 44], mu: [29.5, 82], nuoc: [50, 54.5], huong: [62.9, 41]   // hương: chấm ở nến phải, để khỏi chồng chén nước trên điện thoại
  };

  // Bàn thờ đủ lễ. lop: lớp thêm; them: HTML đặt thêm lên trên (điểm chạm…)
  function banDuLe(b, lop, them) {
    var vung = Object.keys(VUNG).map(function (k) {
      var v = VUNG[k];
      return '<span class="le-vung" data-nhom="' + k + '" style="left:' + v[0] + '%;top:' + v[1] + '%;width:' + v[2] + '%;height:' + v[3] + '%"></span>';
    }).join('');
    var nen = NEN_BT.map(function (n) {
      return '<button type="button" class="le-nen" data-nen="' + n.id + '" aria-label="' + esc(b.chu && b.chu.tenNen || 'Ngọn nến') + '" style="left:' + n.x + '%;top:' + n.y + '%">' +
        '<i class="le-lua" aria-hidden="true"></i></button>';
    }).join('');
    return H.bang({ nen: 'anh/game/ban-tho-du-le.webp', ty: 16 / 9, catDt: [15, 84] }, 'le-ban ' + (lop || ''), vung + nen + (them || ''));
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
