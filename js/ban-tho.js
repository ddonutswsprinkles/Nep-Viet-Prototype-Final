/*
  ban-tho.js — Bàn thờ nhà họ Lê và trò "Dọn bàn thờ" của Ải 1. Tranh của nhóm vẽ: NEN-06 (bàn thờ trống, đã cắt vùng mặt bàn),
  VAT-01 (7 món), ALB-01..03 (ảnh album).
    BanTho.anh(kieu, nho)  ảnh trong album: 'nam-ngoai', 'hai-nam' (bàn thờ bày đúng), 'ong-khoi' (ảnh cũ có ông)
    BanTho.choi(goc, b, cb) trò chơi: chạm món trên bàn thờ để nhấc xuống khay, vuốt để lau bụi, kéo đặt lại đúng chỗ như ảnh.
      cb.sai()        mỗi lần đặt sai (tính sao)
      cb.xemAnh(sau)  mở ảnh năm ngoái
      cb.thay(chu)    thay {ten}…
      cb.xong()       đặt đủ, người chơi bấm nút cuối
  Đáp án theo ảnh ALB-01: lọ hoa bên phải người đứng nhìn (đông bình tây quả, tính từ trong bàn thờ nhìn ra), chân nến hai bên,
  ảnh ông Khôi ở giữa phía sau, bát hương trước ảnh, chén nước trước bát hương, bút chì gác cạnh chân khung ảnh, đĩa hoa quả bên trái.
  Tranh NEN-06 và ALB-01, 02 của nhóm vẽ hoa bên trái nên đã lật ngang (08/12); tọa độ dưới đây theo tranh đã lật.
  Tọa độ theo % khung bàn thờ (1680×877): x là giữa món, y là đáy món (chỗ món chạm mặt bàn). w: bề ngang món theo % bề ngang khung; r: rộng chia cao của ảnh.
  BanTho.choi(goc, b, cb, cau) dùng chung cho trò bày mâm (Ải 3): cau = { nen, ty (rộng chia cao của nền), mon, trongKhay (món bắt đầu ở khay, đã sạch), lop }.
    Món của cau có thể ghi "tam": [x, y] (tâm món) thay cho "o": [x, đáy món], hợp với vật nhìn từ trên xuống như đĩa trên mâm.
*/
(function () {
  'use strict';

  function esc(s) { return window.NV ? NV.esc(s) : String(s); }
  var giamChuyenDong = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TY_BAN = 1680 / 877;     // rộng chia cao của khung bàn thờ

  // Tám món (đôi chân nến là hai món cùng nhóm, đặt chỗ nào trong hai chỗ cũng đúng)
  var MON = [
    { id: 'anh', anh: 'anh/vat/anh-ong.webp', ten: 'Ảnh ông Khôi', w: 22.8, r: 0.829, o: [50, 67.7], dau: [28, 70, -8] },
    { id: 'lo-hoa', anh: 'anh/vat/lo-hoa.webp', ten: 'Lọ hoa', w: 18.4, r: 0.764, o: [84.3, 70.8], dau: [60, 71, 6] },
    { id: 'nen-1', anh: 'anh/vat/nen.webp', nhom: 'nen', ten: 'Chân nến', w: 7.5, r: 0.481, o: [67.1, 71.5], dau: [44, 72, -12] },
    { id: 'nen-2', anh: 'anh/vat/nen.webp', nhom: 'nen', ten: 'Chân nến', w: 7.5, r: 0.481, o: [32.1, 71.5], dau: [9, 77, 9] },
    { id: 'bat-huong', anh: 'anh/vat/bat-huong.webp', ten: 'Bát hương', w: 10.75, r: 0.831, o: [50, 71.5], dau: [76, 75, 5] },
    { id: 'dia-qua', anh: 'anh/vat/dia-qua.webp', ten: 'Đĩa hoa quả', w: 16.35, r: 1.132, o: [16, 71.5], dau: [38, 80, -4] },
    { id: 'but-chi', anh: 'anh/vat/but-chi.webp', ten: 'Bút chì của ông Khôi', w: 7.2, r: 1.082, o: [38.9, 69.2], dau: [18, 79, -30] },
    { id: 'chen-nuoc', anh: 'anh/vat/chen-nuoc.webp', ten: 'Chén nước', w: 4.9, r: 1.005, o: [50, 76.2], dau: [89, 79, -14] }
  ];
  // Tâm món khi đứng ở chỗ đúng (để so với điểm thả)
  function tam(m, ty) { return [m.o[0], m.o[1] - (m.w / m.r) * (ty || TY_BAN) / 2]; }
  // Cấu hình mặc định: bàn thờ của Ải 1
  var BAN_THO = { nen: 'anh/game/ban-tho-trong.webp', ty: TY_BAN, mon: MON };
  function chuanHoa(cau) {
    cau = cau || BAN_THO;
    var ty = cau.ty || 1;
    cau.mon.forEach(function (m) { if (m.tam && !m.o) m.o = [m.tam[0], m.tam[1] + (m.w / m.r) * ty / 2]; });
    return cau;
  }


  // Đường dẫn đầy đủ cho ảnh dùng trong CSS (mask lớp bụi), để không bị hiểu theo thư mục css/
  function urlDu(duong) { try { return new URL(duong, location.href).href; } catch (e) { return duong; } }

  function viTri(m, x, y, xoay) {
    return 'left:' + x + '%;top:' + y + '%;width:' + m.w + '%;aspect-ratio:' + m.r + ';--xoay:' + (xoay || 0) + 'deg;z-index:' + Math.round(y * 10) +
      ';--anh:url("' + urlDu(m.anh) + '")';
  }

  // Ảnh trong album (tranh nhóm vẽ ALB-01..03)
  var TEN_ANH = { 'nam-ngoai': 'Bàn thờ Tết năm ngoái', 'hai-nam': 'Bàn thờ Tết hai năm trước', 'ong-khoi': 'Ông Khôi đứng cạnh bàn thờ, bút chì cài túi áo',
    'mam-nam-ngoai': 'Mâm cúng ông Táo năm ngoái: xôi gấc, gà luộc ở giữa, giò bên trái, canh bên phải, chén nước phía trước',
    'mam-hai-nam': 'Mâm cúng ông Táo hai năm trước, bày y hệt năm ngoái' };
  // kieu có thể kèm biến thể sau dấu ~ (bản làm lại Ải 1): 'nam-ngoai~can' chụp cận mất hai bên, 'hai-nam~loa' lóa đèn, 'ong-khoi~o' ảnh cũ ố một góc
  function anh(kieu, nho) {
    var p = String(kieu).split('~'), tep = p[0];
    return '<div class="anh-chup kieu-' + esc(tep) + (p[1] ? ' bien-' + esc(p[1]) : '') + (nho ? ' nho' : '') + '"><img src="anh/album/' + esc(tep) + '.webp" alt="' + esc(TEN_ANH[tep] || '') + '"' +
      (nho ? ' loading="lazy"' : '') + ' draggable="false"></div>';
  }

  // ---------- Trò dọn bàn thờ ----------
  function choi(goc, b, cb, cau) {
    cau = chuanHoa(cau);
    var G = b.chu || {}, CAC = cau.mon, TY = cau.ty || 1;
    var ds = CAC.map(function (m) { return { m: m, o: 'ban', bui: cau.trongKhay ? 0 : 1, el: null }; });
    var choCho = {};        // chỗ đã có món: id chỗ → id món
    var chon = null;        // món đang được chọn (bấm, không kéo)
    var dat = 0;

    goc.innerHTML = '<div class="bt-tren"><p class="bt-goi-y" id="bt-goi-y" aria-live="polite"></p><span class="bt-dem" id="bt-dem"></span>' +
      '<button type="button" class="bt-xem" id="bt-xem">' + esc(G.xemAnh || 'Xem ảnh') + '</button></div>' +
      '<div class="bt-giua"><div class="ban-tho bt-choi' + (cau.lop ? ' ' + cau.lop : '') + '" id="bt-ban" style="--ty:' + TY + '">' +
        '<img class="bt-nen" src="' + esc(cau.nen) + '" alt="" draggable="false"><div class="bt-cho" id="bt-cho"></div></div></div>' +
      '<div class="bt-khay-vung"><div class="bt-khay" id="bt-khay" aria-label="' + esc(G.khay || 'Khay') + '"><span class="bt-khay-ten">' + esc(G.khay || 'Khay') + '</span></div></div>' +
      '<div class="bt-me" id="bt-me" hidden><span class="ten-nv" style="background:#aa2605">' + esc(G.tenMe || 'Mẹ Mai') + '</span><p></p></div>' +
      '<div class="bt-xong" id="bt-xong" hidden><p>' + esc(G.xong || '') + '</p><button type="button" class="nut-do-lon" id="bt-nut-xong">' + esc(G.nutXong || 'Tiếp') + '</button></div>';
    var ban = goc.querySelector('#bt-ban'), khay = goc.querySelector('#bt-khay'), cho = goc.querySelector('#bt-cho');

    // Chỗ đặt (chỉ hiện khi đang chọn một món bằng cách bấm, để dùng được bằng bàn phím)
    cho.innerHTML = CAC.map(function (m) {
      var t = tam(m, TY);
      return '<button type="button" class="o-dat" data-cho="' + m.id + '" style="left:' + t[0] + '%;top:' + t[1] + '%" aria-label="Đặt vào chỗ này" tabindex="-1"></button>';
    }).join('');

    ds.forEach(function (d) {
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'bt-mon' + (d.bui ? ' co-bui' : ' sach');
      el.innerHTML = '<img src="' + d.m.anh + '" alt="" draggable="false">';
      el.setAttribute('aria-label', d.m.ten);
      d.el = el;
      ganMon(d);
      if (cau.trongKhay) { veVaoKhay(d, true); return; }
      el.style.cssText = viTri(d.m, d.m.dau[0], d.m.dau[1], d.m.dau[2]);
      el.style.setProperty('--b', '1');
      ban.appendChild(el);
    });
    capNhat();

    function capNhat() {
      var coBui = ds.some(function (d) { return d.o === 'khay' && d.bui > 0; });
      var coSach = ds.some(function (d) { return d.o === 'khay' && d.bui <= 0; });
      var conBan = ds.some(function (d) { return d.o === 'ban'; });
      goc.querySelector('#bt-goi-y').textContent = coSach ? G.dat : coBui ? G.lau : conBan ? G.nhac : '';
      goc.querySelector('#bt-dem').textContent = (G.dem || '{n}/{tong}').replace('{n}', dat).replace('{tong}', ds.length);
      khay.classList.toggle('trong', !ds.some(function (d) { return d.o === 'khay'; }));
    }

    function veVaoKhay(d, dauTien) {
      d.o = 'khay';
      d.el.classList.remove('chon');
      d.el.style.cssText = 'aspect-ratio:' + d.m.r + ';--anh:url("' + urlDu(d.m.anh) + '")';
      d.el.style.setProperty('--b', d.bui.toFixed(2));
      d.el.classList.add('trong-khay');
      khay.appendChild(d.el);
      if (!giamChuyenDong && !dauTien) { d.el.classList.remove('roi'); void d.el.offsetWidth; d.el.classList.add('roi'); }
    }

    function lau(d, bot) {
      if (d.bui <= 0) return;
      d.bui = Math.max(0, d.bui - bot);
      d.el.style.setProperty('--b', d.bui.toFixed(2));
      if (d.bui <= 0) {
        d.el.classList.remove('co-bui');
        d.el.classList.add('sach', 'lap-lanh');
        d.el.setAttribute('aria-label', d.m.ten + ', đã sạch, kéo đặt lên bàn thờ');
        setTimeout(function () { d.el.classList.remove('lap-lanh'); }, 900);
        capNhat();
      }
    }

    function boChon() {
      if (chon) chon.el.classList.remove('chon');
      chon = null;
      ban.classList.remove('dang-chon');
      cho.querySelectorAll('.o-dat').forEach(function (o) { o.tabIndex = -1; });
    }
    function chonMon(d) {
      if (chon === d) { boChon(); return; }
      boChon();
      chon = d;
      d.el.classList.add('chon');
      ban.classList.add('dang-chon');
      cho.querySelectorAll('.o-dat').forEach(function (o) { o.tabIndex = choCho[o.getAttribute('data-cho')] ? -1 : 0; o.hidden = !!choCho[o.getAttribute('data-cho')]; });
    }

    // Đặt món d vào điểm (x, y) theo % bàn thờ: chỗ trống gần nhất phải là chỗ của món (hoặc chỗ cùng nhóm)
    function danhGia(d, x, y) {
      var tot = null, gan = 1e9, ty = ban.clientHeight / Math.max(1, ban.clientWidth);
      CAC.forEach(function (m) {
        if (choCho[m.id]) return;
        var t = tam(m, TY), kc = Math.hypot(x - t[0], (y - t[1]) * ty);
        if (kc < gan) { gan = kc; tot = m; }
      });
      boChon();
      var dung = tot && gan <= 9 && (tot.id === d.m.id || (d.m.nhom && tot.nhom === d.m.nhom));
      if (dung) {
        choCho[tot.id] = d.m.id;
        d.o = 'dung';
        d.el.classList.remove('trong-khay', 'roi');
        d.el.style.cssText = viTri(d.m, tot.o[0], tot.o[1], 0);
        d.el.classList.add('da-dat');
        d.el.setAttribute('aria-label', d.m.ten + ', đã đặt đúng chỗ');
        d.el.tabIndex = -1;
        ban.appendChild(d.el);
        dat++;
        capNhat();
        if (dat === ds.length) xongHet();
        return;
      }
      cb.sai();
      d.el.classList.remove('lac'); void d.el.offsetWidth; d.el.classList.add('lac');
      meNoi(G.sai);
    }

    var henMe = 0;
    function meNoi(chu) {
      var me = goc.querySelector('#bt-me');
      me.querySelector('p').textContent = cb.thay(chu);
      me.hidden = false;
      clearTimeout(henMe);
      henMe = setTimeout(function () { me.hidden = true; }, 3200);
    }

    function xongHet() {
      ban.classList.add('xong');
      goc.querySelector('#bt-goi-y').textContent = '';
      var x = goc.querySelector('#bt-xong');
      setTimeout(function () {
        x.hidden = false;
        var nut = goc.querySelector('#bt-nut-xong');
        nut.focus();
        nut.addEventListener('click', function () { cb.xong(); }, { once: true });
      }, giamChuyenDong ? 0 : 900);
    }

    function ganMon(d) {
      var el = d.el, dang = null;
      el.addEventListener('pointerdown', function (e) {
        if (d.o === 'dung' || d.o === 'ban') return;
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (loi) { /* trình duyệt cũ */ }
        dang = { x: e.clientX, y: e.clientY, id: e.pointerId, di: 0, bong: null, lx: e.clientX, ly: e.clientY };
      });
      el.addEventListener('pointermove', function (e) {
        if (!dang || e.pointerId !== dang.id) return;
        var buoc = Math.hypot(e.clientX - dang.lx, e.clientY - dang.ly);
        dang.lx = e.clientX; dang.ly = e.clientY;
        dang.di = Math.max(dang.di, Math.hypot(e.clientX - dang.x, e.clientY - dang.y));
        if (d.bui > 0) { lau(d, buoc / 260); el.classList.add('dang-lau'); return; }       // còn bụi: vuốt để lau
        if (dang.di < 6) return;
        if (!dang.bong) {                                                               // đã sạch: kéo cái bóng lên bàn thờ
          boChon();
          var w = ban.clientWidth * d.m.w / 100;
          dang.bong = el.cloneNode(true);
          dang.bong.className = 'bt-mon sach bt-bong-keo';
          dang.bong.style.cssText = 'width:' + w + 'px;aspect-ratio:' + d.m.r;
          document.body.appendChild(dang.bong);
          el.classList.add('dang-keo');
        }
        dang.bong.style.left = e.clientX + 'px';
        dang.bong.style.top = e.clientY + 'px';
      });
      function tha(e) {
        if (!dang || e.pointerId !== dang.id) return;
        var g = dang;
        dang = null;
        el.classList.remove('dang-lau', 'dang-keo');
        if (g.bong) {
          g.bong.remove();
          var r = ban.getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
            danhGia(d, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
          }
          el.chanDen = Date.now() + 400;
        } else if (g.di >= 6) el.chanDen = Date.now() + 400;
      }
      el.addEventListener('pointerup', tha);
      el.addEventListener('pointercancel', tha);
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        if (el.chanDen && Date.now() < el.chanDen) return;           // cú bấm ngay sau khi kéo hoặc vuốt: bỏ qua
        if (d.o === 'ban') { veVaoKhay(d); capNhat(); el.focus({ preventScroll: true }); return; }   // nhấc xuống khay
        if (d.o === 'khay' && d.bui > 0) { lau(d, 0.34); return; }                                  // bấm để lau từng chút
        if (d.o === 'khay') chonMon(d);                                                              // chọn, rồi chạm chỗ trên bàn thờ
      });
    }

    ban.addEventListener('click', function (e) {
      if (!chon) return;
      var o = e.target.closest('.o-dat'), r = ban.getBoundingClientRect();
      if (o) { var m = CAC.filter(function (k) { return k.id === o.getAttribute('data-cho'); })[0], t = tam(m, TY); danhGia(chon, t[0], t[1]); return; }
      danhGia(chon, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    });
    goc.querySelector('#bt-xem').addEventListener('click', function () { cb.xemAnh(function () { goc.querySelector('#bt-xem').focus(); }); });
    goc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && chon) boChon(); });
  }

  window.BanTho = { anh: anh, choi: choi, MON: MON, tam: tam };
})();
