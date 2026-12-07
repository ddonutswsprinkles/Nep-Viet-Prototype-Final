/*
  tro-nho.js — Các trò nhỏ của Ải 2 (Sắm lễ) và Ải 3 (Làm mâm). Tranh nhóm vẽ đợt 2.
    TroNho.chonDo(goc, b, cb)  chọn đồ ở quầy (bộ mũ, hoa quả): chạm chọn đủ số món theo sổ chợ rồi trả tiền
    TroNho.chonCa(goc, b, cb)  chậu cá nhìn từ trên: chạm từng con để xem kỹ, chọn 3 con bơi khỏe rồi mua
    TroNho.nau(goc, b, cb)     nấu cùng mẹ: xôi gấc, gà luộc, giò, canh. Mỗi món 1–3 thao tác, không thua, không bấm giờ.
  cb = {
    C          dữ liệu chung (chung.json): soCho, nhanVat
    thay(chu)  thay {ten}…
    nguoi(ai)  { ten, mau } của người nói
    sai()      tính một lỗi cho số sao của ải
    cho()      trạng thái đi chợ { da: ['mu', …], con: số tiền còn trong phong bì }
    tra(b)     đã mua đúng: gạch dòng b.dong trong sổ chợ, trừ b.gia, cất b.tui vào túi đồ. Trả về số tiền trước khi trả.
    xong()     sang bước sau
  }
  Tọa độ món: % bảng chơi; x là giữa món, y là đáy món; w là bề ngang theo % bề ngang bảng; r là rộng chia cao của ảnh.
*/
(function () {
  'use strict';

  function esc(s) { return window.NV ? NV.esc(s) : String(s); }
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tien(n) { return String(Math.max(0, n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'; }
  function anhVat(duong, lop) { return '<img' + (lop ? ' class="' + lop + '"' : '') + ' src="' + esc(duong) + '" alt="" draggable="false">'; }
  function viTri(m) {
    return 'left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;aspect-ratio:' + m.r + ';z-index:' + Math.round(m.y * 10);
  }
  function am(ten, co) { if (window.AmThanh) { if (ten === 'soi') AmThanh.soi(co); else AmThanh.phat(ten); } }
  function lac(el) { el.classList.remove('lac'); void el.offsetWidth; el.classList.add('lac'); }
  function sau(ms, f) { return setTimeout(f, giam ? Math.min(ms, 60) : ms); }

  // ---------- Khung chung: thanh trên, bảng chơi giữa, thanh dưới, lời người nói, thẻ xong ----------
  function khung(goc, lop, tren, ban, duoi) {
    goc.className = 'tro-game ' + lop;
    goc.innerHTML = '<div class="bt-tren tg-tren"><p class="bt-goi-y tg-goi-y" aria-live="polite"></p>' + tren + '</div>' +
      '<div class="bt-giua tg-giua">' + ban + '</div>' +
      '<div class="tg-duoi">' + duoi + '</div>' +
      '<div class="bt-me tg-noi" hidden role="status"><span class="ten-nv"></span><p></p></div>' +
      '<div class="tg-xong" hidden></div><div class="tg-phu" hidden></div>';
  }
  // Bảng chơi: tranh nền và các món nằm trong .tg-lop (tọa độ % theo cả tranh).
  // b.catDt = [x0, x1]: trên điện thoại chỉ thấy dải ngang x0–x1 của tranh, để món to hơn.
  function bang(b, lop, trong, ty) {
    var c = b.catDt, kieu = '--ty:' + (ty || b.ty || 16 / 9);
    if (c) kieu += ';--x0-dt:' + (c[0] / 100) + ';--rong-dt:' + ((c[1] - c[0]) / 100);
    return '<div class="tg-ban' + (lop ? ' ' + lop : '') + '" style="' + kieu + '"><div class="tg-lop">' + anhVat(b.nen, 'tg-nen') + trong + '</div></div>';
  }
  function goiY(goc, chu) { goc.querySelector('.tg-goi-y').textContent = chu || ''; }
  function noi(goc, cb, ai, chu, giu) {
    var el = goc.querySelector('.tg-noi'), n = cb.nguoi(ai), ten = el.querySelector('.ten-nv');
    ten.textContent = n.ten;
    ten.style.background = n.mau;
    el.querySelector('p').textContent = cb.thay(chu);
    el.hidden = false;
    clearTimeout(el.hen);
    if (!giu) el.hen = setTimeout(function () { el.hidden = true; }, 3600);
  }
  function imNoi(goc) { var el = goc.querySelector('.tg-noi'); clearTimeout(el.hen); el.hidden = true; }

  // ---------- Sổ chợ và phong bì ----------
  function giaySoCho(cb, moi, nho) {
    var S = cb.C.soCho, da = cb.cho().da;
    return '<div class="so-cho-giay' + (nho ? ' nho' : '') + '"><b>' + esc(S.tieuDe) + '</b><ol>' + S.dong.map(function (d) {
      var xong = da.indexOf(d.id) >= 0;
      return '<li class="' + (xong ? 'da' : '') + (d.id === moi ? ' moi' : '') + '"><span>' + esc(d.chu) + '</span>' +
        (nho ? '' : '<small>' + esc(S.muaO.replace('{noi}', d.noi)) + '</small>') + '</li>';
    }).join('') + '</ol></div>';
  }
  function thanhCho(cb, b) {
    var S = cb.C.soCho, H = cb.C.hoiNa;
    return (b && b.hoiNa ? '<button type="button" class="tg-chip tg-hoi-na">' + anhVat(cb.C.nhanVat.na.dau) + esc(H.nut) + ' · ' + H.gia + ' xu</button>' : '') +
      '<button type="button" class="tg-chip tg-mo-so">' + anhVat('anh/vat/so-cho.webp') + esc(S.nut) + '</button>' +
      '<span class="tg-chip tg-phong-bi" title="' + esc(S.phongBi) + '">' + anhVat('anh/vat/phong-bi.webp') + '<b class="tg-tien">' + tien(cb.cho().con) + '</b></span>';
  }
  function ganSoCho(goc, cb) {
    goc.querySelector('.tg-mo-so').addEventListener('click', function (e) {
      e.stopPropagation();
      var phu = goc.querySelector('.tg-phu'), nut = this;
      phu.innerHTML = '<div class="tg-phu-the">' + giaySoCho(cb) + '<button type="button" class="nut-phu tg-dong-phu">' + esc(cb.C.soCho.dong2 || 'Đóng sổ') + '</button></div>';
      phu.hidden = false;
      var dong = function () { phu.hidden = true; phu.innerHTML = ''; nut.focus({ preventScroll: true }); };
      phu.querySelector('.tg-dong-phu').focus({ preventScroll: true });
      phu.onclick = function (ev) { ev.stopPropagation(); if (ev.target === phu || ev.target.closest('.tg-dong-phu')) dong(); };
      phu.onkeydown = function (ev) { if (ev.key === 'Escape') dong(); };
    });
  }
  // Hỏi Na: lần đầu trong mỗi trò đổi xu lấy gợi ý, hỏi lại thì Na nhắc lại miễn phí. chiRa() trả về món nên làm sáng lên.
  function ganHoiNa(goc, cb, b, chiRa) {
    var nut = goc.querySelector('.tg-hoi-na'), H = cb.C.hoiNa, daHoi = false;
    if (!nut) return;
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!daHoi) {
        var con = cb.hoi(H.gia);
        if (con === false) { noi(goc, cb, 'na', H.thieu); return; }
        daHoi = true;
        nut.classList.add('da-hoi');
        nut.innerHTML = anhVat(cb.C.nhanVat.na.dau) + esc(H.hoiLai) + '<b class="tg-tru-xu" aria-hidden="true">−' + H.gia + ' xu</b>';
        nut.setAttribute('aria-label', H.daTra.replace('{gia}', H.gia).replace('{con}', con));
      }
      noi(goc, cb, 'na', b.hoiNa);
      var el = chiRa && chiRa();
      if (el) { el.classList.remove('na-chi'); void el.offsetWidth; el.classList.add('na-chi'); setTimeout(function () { el.classList.remove('na-chi'); }, 3600); }
    });
  }

  // Số tiền trong phong bì đếm lùi
  function demTien(el, tu, den) {
    if (!el) return;
    if (giam) { el.textContent = tien(den); return; }
    var t0 = performance.now(), T = 900;
    (function vong(t) {
      var k = Math.min(1, (t - t0) / T), v = Math.round((tu + (den - tu) * (1 - Math.pow(1 - k, 3))) / 1000) * 1000;
      el.textContent = tien(v);
      if (k < 1) requestAnimationFrame(vong);
    })(t0);
  }
  // Mua xong: người bán nói, gói đồ, sổ chợ gạch dòng vừa mua, phong bì trừ tiền
  function muaXong(goc, cb, b, G) {
    imNoi(goc);
    am('dung');
    var truoc = cb.tra(b), sauTra = cb.cho().con, S = cb.C.soCho, n = cb.nguoi(b.ai);
    var x = goc.querySelector('.tg-xong');
    x.innerHTML = '<div class="tg-xong-the"><span class="ten-nv" style="background:' + esc(n.mau) + '">' + esc(n.ten) + '</span>' +
      '<p class="tg-loi">' + esc(cb.thay(G.dung)) + '</p>' +
      '<div class="tg-xong-hang"><span class="tg-xong-vat">' + anhVat(b.tui.anh) + '<small>' + esc(b.tui.ten) + '</small></span>' + giaySoCho(cb, b.dong, true) + '</div>' +
      '<p class="tg-tra">' + anhVat('anh/vat/phong-bi.webp') + '<span>' + esc(S.daTra.replace('{tien}', tien(b.gia))) + '</span>' +
      '<b class="tg-con">' + esc(S.con.replace('{tien}', tien(truoc))) + '</b></p>' +
      (sauTra === 0 && cb.cho().da.length >= S.dong.length ? '<p class="tg-vua-du">' + esc(S.vuaDu) + '</p>' : '') +
      '<button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
    x.hidden = false;
    var con = x.querySelector('.tg-con'), chip = goc.querySelector('.tg-tien');
    sau(500, function () {
      demTien(chip, truoc, sauTra);
      if (giam) { con.textContent = S.con.replace('{tien}', tien(sauTra)); return; }
      var t0 = performance.now();
      (function vong(t) {
        var k = Math.min(1, (t - t0) / 900), v = Math.round((truoc + (sauTra - truoc) * (1 - Math.pow(1 - k, 3))) / 1000) * 1000;
        con.textContent = S.con.replace('{tien}', tien(v));
        if (k < 1) requestAnimationFrame(vong);
      })(t0);
    });
    var nut = x.querySelector('.tg-nut-xong');
    nut.focus({ preventScroll: true });
    nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
  }

  // ---------- Chọn đồ ở quầy ----------
  function chonDo(goc, b, cb) {
    var G = b.chu, can = b.can || 1, chon = [];
    khung(goc, 'tg-cho tg-chon-do', thanhCho(cb, b),
      bang(b, '', b.mon.map(function (m, k) {
        return '<button type="button" class="tg-mon" data-k="' + k + '" style="' + viTri(m) + '" aria-pressed="false" aria-label="' + esc(m.ten) + '">' +
          anhVat(m.anh) + '<i class="tg-dau-chon" aria-hidden="true"></i></button>';
      }).join('')),
      '<span class="tg-dem" aria-live="polite"></span><button type="button" class="nut-do-lon tg-nut" disabled>' + esc(G.nut) + ' · ' + tien(b.gia) + '</button>');
    ganSoCho(goc, cb);
    var ban = goc.querySelector('.tg-ban'), nut = goc.querySelector('.tg-nut');
    ganHoiNa(goc, cb, b, function () {
      var k = b.mon.map(function (m, i) { return i; }).filter(function (i) { return b.mon[i].dung && chon.indexOf(i) < 0; })[0];
      return k == null ? null : ban.querySelector('[data-k="' + k + '"]');
    });
    function capNhat() {
      goiY(goc, G.goiY);
      goc.querySelector('.tg-dem').textContent = G.daChon.replace('{n}', chon.length).replace('{can}', can);
      nut.disabled = chon.length !== can;
      ban.querySelectorAll('.tg-mon').forEach(function (el) {
        var co = chon.indexOf(+el.getAttribute('data-k')) >= 0;
        el.classList.toggle('chon', co);
        el.setAttribute('aria-pressed', String(co));
      });
    }
    capNhat();
    ban.addEventListener('click', function (e) {
      var el = e.target.closest('.tg-mon');
      if (!el) return;
      e.stopPropagation();
      var k = +el.getAttribute('data-k'), i = chon.indexOf(k);
      if (i >= 0) chon.splice(i, 1);
      else if (can === 1) chon = [k];
      else if (chon.length < can) chon.push(k);
      else { lac(el); goiY(goc, G.du.replace('{can}', can)); return; }
      capNhat();
    });
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      var sai = chon.filter(function (k) { return !b.mon[k].dung; });
      if (sai.length) {
        cb.sai();
        noi(goc, cb, b.ai, G.sai);
        chon = chon.filter(function (k) { return sai.indexOf(k) < 0; });
        capNhat();
        sai.forEach(function (k) { lac(ban.querySelector('[data-k="' + k + '"]')); });
        return;
      }
      nut.disabled = true;
      ban.querySelectorAll('.tg-mon').forEach(function (el) { if (!el.classList.contains('chon')) el.classList.add('mo-di'); });
      muaXong(goc, cb, b, G);
    });
  }

  // ---------- Chậu cá ----------
  // Cá khỏe bơi vòng quanh chậu; con yếu "nghieng" bơi chậm, nghiêng một bên; con yếu "day" nằm im sát đáy.
  function chonCa(goc, b, cb) {
    var G = b.chu, chon = [], xem = -1, hen = 0;
    var CA = b.ca.map(function (c, k) {
      var yeu = c.yeu || '';
      return {
        c: c, k: k, yeu: yeu, dung: false,
        // đường bơi: tâm (cx, cy), bán kính (rx, ry), tốc độ góc, pha
        cx: c.tam ? c.tam[0] : 48, cy: c.tam ? c.tam[1] : 44, rx: c.rx || 26, ry: c.ry || 20,
        w: (c.w || 0.34) * (k % 2 ? -1 : 1), p: c.pha != null ? c.pha : k * 1.3
      };
    });
    khung(goc, 'tg-cho tg-chon-ca', thanhCho(cb, b),
      bang(b, 'tg-chau', '<i class="tg-lan" aria-hidden="true"></i>' + CA.map(function (f) {
        return '<button type="button" class="tg-ca' + (f.yeu ? ' yeu-' + f.yeu : '') + '" data-k="' + f.k + '" aria-pressed="false" aria-label="' +
          esc(G.tenCa.replace('{n}', f.k + 1)) + '">' + anhVat(f.yeu ? 'anh/vat/ca-yeu.webp' : 'anh/vat/ca-khoe.webp') + '<i class="tg-luoi" aria-hidden="true"></i></button>';
      }).join(''), 1),
      '<span class="tg-dem" aria-live="polite"></span><button type="button" class="nut-do-lon tg-nut" disabled>' + esc(G.nut) + ' · ' + tien(b.gia) + '</button>');
    ganSoCho(goc, cb);
    var ban = goc.querySelector('.tg-ban'), nut = goc.querySelector('.tg-nut'), phu = goc.querySelector('.tg-phu');
    CA.forEach(function (f) { f.el = ban.querySelector('[data-k="' + f.k + '"]'); });
    ganHoiNa(goc, cb, b, function () {
      var f = CA.filter(function (o) { return !o.yeu && chon.indexOf(o.k) < 0; })[0];
      return f ? f.el : null;
    });

    function datCa(f, t) {
      var x, y, g;
      if (f.yeu === 'day') { x = f.cx; y = f.cy; g = 200 + Math.sin(t * 0.8 + f.p) * 4; }
      else {
        var a = f.p + t * f.w, dx = -Math.sin(a) * f.rx * f.w, dy = Math.cos(a) * f.ry * f.w;
        x = f.cx + Math.cos(a) * f.rx + (f.yeu ? 0 : Math.sin(t * 2.1 + f.k) * 0.8);
        y = f.cy + Math.sin(a) * f.ry;
        g = Math.atan2(dy, dx) * 180 / Math.PI + 90 + (f.yeu === 'nghieng' ? 38 + Math.sin(t * 1.4) * 6 : Math.sin(t * 6 + f.k) * 5);
      }
      f.el.style.left = x.toFixed(2) + '%';
      f.el.style.top = y.toFixed(2) + '%';
      f.el.style.setProperty('--g', g.toFixed(1) + 'deg');
    }
    // Mỗi con có đồng hồ riêng: con đang được xem thì đứng yên, xem xong bơi tiếp từ chỗ cũ
    var t0 = performance.now();
    CA.forEach(function (f) { f.lech = 0; });
    function vong(now) {
      if (!goc.isConnected) return;
      CA.forEach(function (f) { if (xem !== f.k) datCa(f, (now - t0 - f.lech) / 1000); });
      hen = requestAnimationFrame(vong);
    }
    CA.forEach(function (f) { datCa(f, 0); });
    if (!giam) hen = requestAnimationFrame(vong);

    function capNhat() {
      goiY(goc, G.goiY);
      goc.querySelector('.tg-dem').textContent = G.daChon.replace('{n}', chon.length).replace('{can}', 3);
      nut.disabled = chon.length !== 3;
      CA.forEach(function (f) {
        var co = chon.indexOf(f.k) >= 0;
        f.el.classList.toggle('chon', co);
        f.el.setAttribute('aria-pressed', String(co));
      });
    }
    capNhat();

    // Chạm một con: thẻ xem kỹ (ảnh to, tình trạng), chọn hoặc bỏ chọn
    function moXem(f) {
      xem = f.k;
      f.dungTu = performance.now();
      f.el.classList.add('dang-xem');
      var co = chon.indexOf(f.k) >= 0;
      phu.innerHTML = '<div class="tg-phu-the tg-xem-ca"><span class="tg-ca-to' + (f.yeu ? ' yeu-' + f.yeu : '') + '">' +
        anhVat(f.yeu ? 'anh/vat/ca-yeu.webp' : 'anh/vat/ca-khoe.webp') + '</span>' +
        '<div><b>' + esc(G.tenCa.replace('{n}', f.k + 1)) + '</b><p>' + esc(G[f.yeu || 'khoe']) + '</p>' +
        '<div class="hang-nut"><button type="button" class="nut-do-lon tg-chon-ca-nay">' + esc(co ? G.boChon : G.chonCon) + '</button>' +
        '<button type="button" class="nut-phu tg-dong-phu">' + esc(G.xemCon) + '</button></div></div></div>';
      phu.hidden = false;
      phu.querySelector('.tg-chon-ca-nay').focus({ preventScroll: true });
      phu.onclick = function (e) {
        e.stopPropagation();
        if (e.target.closest('.tg-chon-ca-nay')) {
          var i = chon.indexOf(f.k);
          if (i >= 0) chon.splice(i, 1);
          else if (chon.length < 3) chon.push(f.k);
          else { goiY(goc, G.du); dongXem(); lac(f.el); return; }
          capNhat();
          dongXem();
          return;
        }
        if (e.target === phu || e.target.closest('.tg-dong-phu')) dongXem();
      };
      phu.onkeydown = function (e) { if (e.key === 'Escape') dongXem(); };
    }
    function dongXem() {
      var f = CA[xem];
      xem = -1;
      if (f) f.lech += performance.now() - f.dungTu;
      phu.hidden = true;
      phu.innerHTML = '';
      if (f) { f.el.classList.remove('dang-xem'); f.el.focus({ preventScroll: true }); }
    }
    ban.addEventListener('click', function (e) {
      var el = e.target.closest('.tg-ca');
      if (!el) return;
      e.stopPropagation();
      moXem(CA[+el.getAttribute('data-k')]);
    });
    nut.addEventListener('click', function (e) {
      e.stopPropagation();
      var yeu = chon.filter(function (k) { return CA[k].yeu; });
      if (yeu.length) {
        cb.sai();
        noi(goc, cb, b.ai, G.sai);
        chon = chon.filter(function (k) { return !CA[k].yeu; });
        capNhat();
        yeu.forEach(function (k) { lac(CA[k].el); });
        return;
      }
      nut.disabled = true;
      cancelAnimationFrame(hen);
      CA.forEach(function (f) { f.el.classList.add(chon.indexOf(f.k) >= 0 ? 'vot' : 'o-lai'); });
      sau(650, function () { muaXong(goc, cb, b, G); });
    });
  }

  // ---------- Nấu cùng mẹ ----------
  var MON_NAU = ['xoi', 'ga', 'gio', 'canh'];
  var RO_TY = 1.522;
  var ANH_MAM = { xoi: 'anh/vat/mam-xoi.webp', ga: 'anh/vat/mam-ga.webp', gio: 'anh/vat/mam-gio.webp', canh: 'anh/vat/mam-canh.webp' };

  function nau(goc, b, cb) {
    var G = b.chu, thu = MON_NAU.indexOf(b.mon);
    var theo = MON_NAU.map(function (m, k) {
      return '<span class="tg-mon-nho' + (k < thu ? ' xong' : k === thu ? ' dang' : '') + '">' + anhVat(ANH_MAM[m]) + '</span>';
    }).join('');
    khung(goc, 'tg-nau tg-nau-' + b.mon, '<span class="tg-theo" aria-label="' + esc(G.mon.replace('{n}', thu + 1)) + '">' + theo + '</span>',
      bang(b, '', ''),
      '<span class="tg-dem">' + esc(G.mon.replace('{n}', thu + 1)) + ' · ' + esc(G.ten) + '</span><button type="button" class="nut-phu tg-nut-thay" hidden></button>');
    var ban = goc.querySelector('.tg-lop'), thay = goc.querySelector('.tg-nut-thay');
    function dat(id, anh, x, y, w, r, lop) {
      var el = document.createElement(lop && lop.indexOf('nut') >= 0 ? 'button' : 'span');
      if (el.tagName === 'BUTTON') el.type = 'button';
      el.className = 'tg-vat ' + id + (lop ? ' ' + lop : '');
      el.style.cssText = viTri({ x: x, y: y, w: w, r: r });
      el.innerHTML = anhVat(anh);
      ban.appendChild(el);
      return el;
    }
    // Nút thay cho thao tác vuốt, kéo (bàn phím, trình đọc màn hình)
    function nutThay(chu, lam) {
      thay.hidden = !chu;
      thay.textContent = chu || '';
      thay.onclick = chu ? function (e) { e.stopPropagation(); lam(); } : null;
    }
    function khoi(el, n) {
      var k = document.createElement('i');
      k.className = 'tg-khoi';
      k.innerHTML = new Array((n || 3) + 1).join('<b></b>');
      el.appendChild(k);
      return k;
    }
    function xongMon() {
      nutThay(null);
      goiY(goc, '');
      var x = goc.querySelector('.tg-xong');
      x.innerHTML = '<div class="tg-xong-the tg-xong-mon"><span class="tg-mam">' + anhVat(ANH_MAM[b.mon]) + '</span><div><h3>' + esc(G.ten) + '</h3>' +
        '<p>' + esc(cb.thay(G.xong)) + '</p></div><button type="button" class="nut-do-lon tg-nut-xong">' + esc(G.nutXong) + '</button></div>';
      x.hidden = false;
      am('soi', false);
      am('dung');
      goc.querySelector('.tg-mon-nho.dang').classList.add('xong');
      var nut = x.querySelector('.tg-nut-xong');
      nut.focus({ preventScroll: true });
      nut.addEventListener('click', function (e) { e.stopPropagation(); cb.xong(); }, { once: true });
    }
    ({ xoi: xoi, ga: ga, gio: gio, canh: canh })[b.mon]();

    // Xôi gấc: xoay ngón tay trên rá gạo để trộn gấc, rồi chạm chõ để đồ
    function xoi() {
      dat('gac', 'anh/vat/qua-gac.webp', 13, 80, 12, 0.873);
      var ra = dat('ra', 'anh/vat/gao-nep.webp', 40, 84, 32, 1.396, 'nut');
      ra.insertAdjacentHTML('beforeend', anhVat('anh/vat/xoi-tron.webp', 'tg-tron') +
        '<svg class="tg-vong" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="tien" cx="50" cy="50" r="44"/></svg>' +
        '<i class="tg-xoay" aria-hidden="true"></i>');
      ra.setAttribute('aria-label', G.tron);
      var tron = ra.querySelector('.tg-tron'), vong = ra.querySelector('.tien'), dang = null, d = 0, xongTron = false;
      function len(them) {
        if (xongTron) return;
        d = Math.min(1, d + them);
        tron.style.opacity = d.toFixed(2);
        vong.style.strokeDashoffset = (276.5 * (1 - d)).toFixed(1);
        ra.classList.add('dang-tron');
        clearTimeout(ra.hen);
        ra.hen = setTimeout(function () { ra.classList.remove('dang-tron'); }, 250);
        if (d >= 1) { xongTron = true; sau(350, buocDo); }
      }
      goiY(goc, G.tron);
      nutThay(G.nutTron, function () { len(0.25); });
      function goc2(e) { var r = ra.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height * 0.55, e.clientX - r.left - r.width / 2); }
      ra.addEventListener('pointerdown', function (e) {
        if (xongTron) return;
        e.preventDefault();
        try { ra.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
        dang = { id: e.pointerId, a: goc2(e), di: 0, x: e.clientX, y: e.clientY };
      });
      ra.addEventListener('pointermove', function (e) {
        if (!dang || e.pointerId !== dang.id) return;
        var a = goc2(e), da = a - dang.a;
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        dang.a = a;
        dang.di = Math.max(dang.di, Math.hypot(e.clientX - dang.x, e.clientY - dang.y));
        len(Math.abs(da) / (Math.PI * 2 * 2.2));             // khoảng hai vòng tay là trộn đều
      });
      function tha(e) { if (dang && e.pointerId === dang.id) { ra.chanDen = dang.di > 8 ? Date.now() + 300 : 0; dang = null; } }
      ra.addEventListener('pointerup', tha);
      ra.addEventListener('pointercancel', tha);
      ra.addEventListener('click', function (e) { e.stopPropagation(); if (!ra.chanDen || Date.now() > ra.chanDen) len(0.25); });

      function buocDo() {
        ra.classList.add('do-vao');
        ra.disabled = true;
        var cho = dat('cho', 'anh/vat/cho-xoi.webp', 42, 88, 18, 0.782, 'nut hien-ra');
        cho.setAttribute('aria-label', G.do);
        goiY(goc, G.do);
        nutThay(null);
        var daDo = false;
        cho.addEventListener('click', function (e) {
          e.stopPropagation();
          if (daDo) return;
          daDo = true;
          cho.classList.add('dang-do');
          am('soi', true);
          khoi(cho, 4);
          goiY(goc, G.dangDo);
          sau(2000, xongMon);
        });
        cho.focus({ preventScroll: true });
      }
    }

    // Gà luộc: chạm thả gà vào nồi, chờ chín, kéo gà ra rổ cho ráo
    function ga() {
      var noiEl = dat('noi', 'anh/vat/noi.webp', 46, 90, 28, 1.077);       // nồi mở nắp (VAT-09_05b), nắp riêng (VAT-09_05b_nap) cắt cùng khung
      noiEl.insertAdjacentHTML('beforeend', anhVat('anh/vat/noi-nap.webp', 'tg-nap'));
      noiEl.style.pointerEvents = 'none';            // gà nằm sau miệng nồi vẫn chạm, kéo được
      var ro = document.createElement('span');
      ro.className = 'tg-dich';
      ro.style.cssText = 'left:76%;top:57%';
      ro.innerHTML = '<b>' + esc(G.ro) + '</b>';
      var gaEl = dat('ga', 'anh/vat/ga-luoc.webp', 76, 68, 19, 1.212, 'nut song');   // 'song': gà nhạt màu như gà sống, chín thì vàng dần
      gaEl.setAttribute('aria-label', G.tha);
      goiY(goc, G.tha);
      var buoc = 'tha';
      gaEl.addEventListener('click', function (e) {
        e.stopPropagation();
        if (gaEl.chanDen && Date.now() < gaEl.chanDen) return;
        if (buoc === 'tha') thaGa();
        else if (buoc === 'vot') ra();
      });
      function thaGa() {
        buoc = 'cho';
        gaEl.classList.add('bay');
        gaEl.style.left = '46%';
        gaEl.style.top = '62%';
        gaEl.style.zIndex = '1';
        sau(650, function () { gaEl.classList.add('chim'); });
        goiY(goc, G.dangLuoc);
        // Nắp tự đậy, rung khi sôi, rồi tự mở; gà nổi lên và vàng dần
        sau(800, function () { noiEl.classList.add('day-nap'); });
        sau(1150, function () {
          khoi(noiEl, 4);
          noiEl.classList.add('dang-soi');
          am('soi', true);
        });
        sau(3000, function () {
          am('soi', false);
          noiEl.classList.remove('dang-soi');
          noiEl.classList.add('mo-nap');
        });
        sau(3450, function () {
          buoc = 'vot';
          gaEl.classList.remove('chim', 'song');
          gaEl.classList.add('noi-len');
          gaEl.style.top = '58%';
          dat('ro-tre', 'anh/vat/ro-tre.webp', 76, 72, 25, RO_TY, 'hien-ra');   // rổ tre để ráo (tranh CH-04_23)
          ban.appendChild(ro);
          gaEl.setAttribute('aria-label', G.vot);
          goiY(goc, G.vot);
          nutThay(G.nutVot, ra);
          keo();
        });
      }
      // Kéo gà tới rổ. Thả gần rổ là xong; thả xa thì gà về chỗ cũ. Chạm không kéo: gà tự sang rổ.
      function keo() {
        var dang = null;
        gaEl.addEventListener('pointerdown', function (e) {
          if (buoc !== 'vot') return;
          e.preventDefault();
          try { gaEl.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
          dang = { id: e.pointerId, x: e.clientX, y: e.clientY, di: 0 };
          gaEl.classList.add('dang-keo');
        });
        gaEl.addEventListener('pointermove', function (e) {
          if (!dang || e.pointerId !== dang.id) return;
          var dx = e.clientX - dang.x, dy = e.clientY - dang.y;
          dang.di = Math.max(dang.di, Math.hypot(dx, dy));
          gaEl.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
          ro.classList.toggle('gan', gan());
        });
        function gan() {
          var a = gaEl.getBoundingClientRect(), t = ro.getBoundingClientRect();
          return Math.hypot(a.left + a.width / 2 - t.left - t.width / 2, a.top + a.height * 0.6 - t.top - t.height / 2) < Math.max(t.width, 60);
        }
        function tha(e) {
          if (!dang || e.pointerId !== dang.id) return;
          var g = dang;
          dang = null;
          gaEl.classList.remove('dang-keo');
          if (g.di >= 8) gaEl.chanDen = Date.now() + 350;
          if (g.di >= 8 && gan()) { ra(); return; }
          gaEl.style.translate = '';
          ro.classList.remove('gan');
        }
        gaEl.addEventListener('pointerup', tha);
        gaEl.addEventListener('pointercancel', tha);
      }
      function ra() {
        if (buoc !== 'vot') return;
        buoc = 'xong';
        nutThay(null);
        gaEl.style.translate = '';
        gaEl.classList.remove('noi-len');
        gaEl.classList.add('bay');
        gaEl.style.left = '76%';
        gaEl.style.top = '66%';
        gaEl.style.zIndex = '710';
        ro.classList.add('xong');
        sau(900, xongMon);
      }
    }

    // Giò: vuốt dọc khối giò để cắt khoanh (4 nhát), rồi xếp ra đĩa
    function gio() {
      var el = dat('gio', 'anh/vat/khoi-gio.webp', 71, 70, 27, 1.217, 'nut');
      var CAN = G.soNhat || 4, nhat = [], dang = null;
      el.setAttribute('aria-label', G.cat);
      el.insertAdjacentHTML('beforeend', '<i class="tg-vuot" aria-hidden="true"></i>');
      function capNhat() { goiY(goc, G.cat + ' ' + G.con.replace('{n}', CAN - nhat.length)); }
      capNhat();
      nutThay(G.nutCat, function () { catO(null); });
      function catO(x) {
        if (nhat.length >= CAN) return;
        if (x == null) x = 22 + nhat.length * (56 / (CAN - 1));
        x = Math.max(14, Math.min(86, x));
        if (nhat.some(function (v) { return Math.abs(v - x) < 9; })) {    // trùng nhát cũ: dời sang chỗ còn trống
          for (var k = 0; k < CAN; k++) { var v = 22 + k * (56 / (CAN - 1)); if (!nhat.some(function (o) { return Math.abs(o - v) < 9; })) { x = v; break; } }
        }
        nhat.push(x);
        var vet = document.createElement('i');
        vet.className = 'tg-vet';
        vet.style.left = x + '%';
        el.appendChild(vet);
        el.classList.remove('nay'); void el.offsetWidth; el.classList.add('nay');
        capNhat();
        if (nhat.length >= CAN) {
          nutThay(null);
          el.disabled = true;
          sau(550, function () {
            el.classList.add('thanh-dia');
            dat('dia-gio', 'anh/vat/dia-gio.webp', 71, 72, 27, 1.134, 'hien-ra');
            sau(700, xongMon);
          });
        }
      }
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
        var r = el.getBoundingClientRect();
        dang = { id: e.pointerId, x: e.clientX, y: e.clientY, cao: r.height, trai: r.left, rong: r.width, da: false };
      });
      el.addEventListener('pointermove', function (e) {
        if (!dang || e.pointerId !== dang.id || dang.da) return;
        var dy = e.clientY - dang.y, dx = Math.abs(e.clientX - dang.x);
        if (dy > Math.max(28, dang.cao * 0.3) && dx < dy) {
          dang.da = true;
          el.chanDen = Date.now() + 350;
          catO((dang.x - dang.trai) / dang.rong * 100);
        }
      });
      function tha(e) { if (dang && e.pointerId === dang.id) dang = null; }
      el.addEventListener('pointerup', tha);
      el.addEventListener('pointercancel', tha);
      el.addEventListener('click', function (e) { e.stopPropagation(); if (!el.chanDen || Date.now() > el.chanDen) catO(null); });
    }

    // Canh: chạm hũ muối để nêm một chút. Nêm thêm thì bà nhắc, không tính lỗi.
    function canh() {
      var el = dat('canh', 'anh/vat/noi-canh.webp', 42, 90, 38, 1.296);
      el.insertAdjacentHTML('beforeend', '<button type="button" class="tg-muoi" aria-label="' + esc(G.nem) + '"><i></i></button>');
      var muoi = el.querySelector('.tg-muoi'), lan = 0;
      goiY(goc, G.nem);
      muoi.addEventListener('click', function (e) {
        e.stopPropagation();
        lan++;
        if (lan > 1) { noi(goc, cb, 'ba', G.them); return; }
        muoi.classList.add('da-nem');
        var hat = document.createElement('i');
        hat.className = 'tg-hat-muoi';
        hat.innerHTML = '<b></b><b></b><b></b><b></b><b></b>';
        el.appendChild(hat);
        khoi(el, 3);
        sau(900, function () {
          goiY(goc, G.daNem);
          nutThay(G.nutNem, function () { thay.disabled = true; xongMon(); });
          thay.classList.add('chinh');
          thay.focus({ preventScroll: true });
        });
      });
      muoi.focus({ preventScroll: true });
    }
  }

  window.TroNho = { chonDo: chonDo, chonCa: chonCa, nau: nau, tien: tien, giaySoCho: giaySoCho,
    // Dùng chung cho các trò của Ải 4 (le-cung.js)
    _: { khung: khung, bang: bang, goiY: goiY, noi: noi, imNoi: imNoi, anhVat: anhVat, viTri: viTri, sau: sau, lac: lac } };
})();
