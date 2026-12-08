/*
  ke-hoach.js — Lập kế hoạch (thay thẻ Nếp Việt bảo nhỏ). Trang #ke-hoach và thẻ tóm tắt trên trang chủ.
    Gợi ý việc cho dịp sắp tới theo lịch âm (noi-dung/ke-hoach.json), thêm lịch hẹn riêng, đánh dấu xong, dự chi,
    tải file .ics để lịch điện thoại tự nhắc. Lưu trên máy (localStorage 'nepviet.kehoach').
*/
(function () {
  'use strict';

  var KHOA = 'nepviet.kehoach';
  var K = null, dipChon = null;
  function esc(s) { return NV.esc(s); }
  function bt(t) { return NV.bt(t); }

  var THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var THANG = ['Một', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Mười Hai'];

  function doc() { try { return JSON.parse(localStorage.getItem(KHOA) || '[]') || []; } catch (e) { return []; } }
  function ghi(ds) { try { localStorage.setItem(KHOA, JSON.stringify(ds)); } catch (e) { /* trình duyệt chặn lưu */ } }
  function maMoi() { return 'kh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function chuoi(d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); }
  function ngayCua(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function homNay() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function soNgay(a, b) { return Math.round((b - a) / 864e5); }
  function tien(n) { return (n || 0).toLocaleString('vi-VN') + ' đ'; }
  function chuAm(d) {
    var a = AmLich.duongSangAm(d.getDate(), d.getMonth() + 1, d.getFullYear());
    var n = a.ngay === 15 ? 'rằm' : a.ngay <= 10 ? 'mùng ' + a.ngay : String(a.ngay);
    return n + ' tháng ' + AmLich.tenThang(a.thang);
  }

  // Ngày dương của dịp (ngày âm) gần nhất từ hôm nay trở đi
  function ngayDip(dip) {
    var h = homNay(), a = AmLich.duongSangAm(h.getDate(), h.getMonth() + 1, h.getFullYear());
    for (var nam = a.nam - 1; nam <= a.nam + 1; nam++) {
      var s = AmLich.amSangDuong(dip.ngay, dip.thang, nam, false);
      if (!s) continue;
      var d = new Date(s.nam, s.thang - 1, s.ngay);
      if (d >= h) return d;
    }
    return null;
  }
  function cacDip() {
    if (!K) return [];
    return K.dip.map(function (d) { return { dip: d, ngay: ngayDip(d) }; })
      .filter(function (o) { return o.ngay; })
      .sort(function (a, b) { return a.ngay - b.ngay; });
  }

  function sapXep(ds) { return ds.slice().sort(function (a, b) { return (a.ngay + a.gio).localeCompare(b.ngay + b.gio); }); }
  function luc(m) { var d = ngayCua(m.ngay), g = (m.gio || '00:00').split(':'); d.setHours(+g[0], +g[1]); return d; }
  function sapToi() {
    var bay = new Date();
    return sapXep(doc()).filter(function (m) { return !m.xong && luc(m) >= bay; })[0] || null;
  }

  // ---------- Thẻ trên trang chủ ----------
  // Thêm việc thứ k của dịp o ({dip, ngay}) vào danh sách. Trả về false nếu đã có.
  function themViecDip(o, k) {
    var v = o.dip.viec[k], d = new Date(o.ngay); d.setDate(d.getDate() + v.lech);
    var ma = o.dip.id + '-' + o.ngay.getFullYear() + '-' + k, cu = doc();
    if (cu.some(function (m) { return m.goiY === ma; })) return false;
    cu.push({ id: maMoi(), ten: v.ten, ngay: chuoi(d), gio: v.gio, nhac: 60, chi: v.chi || 0, xong: false, goiY: ma });
    ghi(cu);
    return true;
  }
  function soDaThem(o) {
    var ds = doc();
    return o.dip.viec.filter(function (v, k) { var ma = o.dip.id + '-' + o.ngay.getFullYear() + '-' + k; return ds.some(function (m) { return m.goiY === ma; }); }).length;
  }
  // Thẻ trên trang chủ: đếm ngày tới dịp gần nhất, lịch hẹn sắp tới, nút thêm nhanh các việc gợi ý của dịp đó
  function theTrangChu() {
    if (!K) return '';
    var T = K.trangChu, m = sapToi(), o = cacDip()[0], dong = '', dem = '', them = null;
    if (o) {
      var n = soNgay(homNay(), o.ngay);
      var tenDip = o.dip.tenTrongCau || o.dip.ten;      // tên đặt giữa câu (viết thường chữ đầu nếu cần)
      dem = n === 0 ? esc(T.homNay.replace('{dip}', tenDip)) : '<b>' + esc(T.conNgay.replace('{n}', n)) + '</b> ' + esc(T.toiDip.replace('{dip}', tenDip));
      var con = o.dip.viec.length - soDaThem(o);
      them = { dip: o.dip.id, con: con, chu: con > 0 ? T.themNhanh.replace('{n}', con) : T.daDu };
    }
    if (m) {
      var d = ngayCua(m.ngay);
      dong = '<b>' + esc(T.sapToi) + '</b> ' + esc(m.gio + ' · ' + d.getDate() + '/' + (d.getMonth() + 1)) + ' · ' + esc(m.ten);
    }
    return { dem: dem, dong: dong, them: them, nut: m ? T.xem : T.nut };
  }
  function themNhanh(dipId) {
    var o = cacDip().filter(function (x) { return x.dip.id === dipId; })[0], n = 0;
    if (!o) return 0;
    o.dip.viec.forEach(function (v, k) { if (themViecDip(o, k)) n++; });
    return n;
  }
  function conChu(d) {
    var n = soNgay(homNay(), d);
    return n === 0 ? K.goiY.homNay : K.goiY.con.replace('{n}', n);
  }

  // ---------- Trang Lập kế hoạch ----------
  function ve(goc, dau) {
    if (!K) { goc.innerHTML = dau + '<p class="ghi dem">Đang mở…</p>'; return; }
    var ds = sapXep(doc()), dips = cacDip();
    if (!dipChon || !dips.some(function (o) { return o.dip.id === dipChon; })) dipChon = dips[0] && dips[0].dip.id;
    var chon = dips.filter(function (o) { return o.dip.id === dipChon; })[0];
    var G = K.goiY, F = K.form, L = K.danhSach;

    // Gợi ý: chọn dịp, mỗi việc có nút Thêm
    var goiY = '';
    if (chon) {
      var viec = chon.dip.viec.map(function (v, k) {
        var d = new Date(chon.ngay); d.setDate(d.getDate() + v.lech);
        var ma = chon.dip.id + '-' + chon.ngay.getFullYear() + '-' + k, co = ds.some(function (m) { return m.goiY === ma; });
        return '<li><span class="gy-luc">' + esc(THU[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + ' · ' + v.gio) + '</span>' +
          '<span class="gy-ten">' + esc(v.ten) + (v.chi ? '<small>' + esc(tien(v.chi)) + '</small>' : '') + '</span>' +
          '<button type="button" class="gy-them" data-them="' + k + '"' + (co ? ' disabled' : '') + '>' + (co ? bt('dau-tich') + esc(G.daThem) : '+ ' + esc(G.themMot)) + '</button></li>';
      }).join('');
      goiY = '<section class="kh-goi-y"><h2>' + esc(G.tieuDe) + '</h2><div class="gy-chip" role="tablist">' +
        dips.map(function (o) {
          return '<button type="button" role="tab" aria-selected="' + (o.dip.id === dipChon) + '" data-dip="' + esc(o.dip.id) + '">' +
            '<b>' + esc(o.dip.ten) + '</b><span>' + esc(chuAm(o.ngay) + ' · ' + conChu(o.ngay)) + '</span></button>';
        }).join('') + '</div><ul class="gy-ds">' + viec + '</ul>' +
        '<div class="gy-chan"><button type="button" class="nut-phu" id="gy-het">' + esc(G.themHet.replace('{n}', chon.dip.viec.length)) + '</button>' +
        '<p>' + esc(G.ghiChu) + '</p></div></section>';
    }

    // Danh sách: nhóm theo tháng, rồi theo ngày
    var html = '', thangTruoc = '', ngayTruoc = '', tong = 0, xong = 0;
    ds.forEach(function (m) {
      var d = ngayCua(m.ngay), th = d.getFullYear() + '-' + d.getMonth();
      tong += m.chi || 0;
      if (m.xong) xong++;
      if (th !== thangTruoc) {
        if (thangTruoc) html += '</ul>';
        html += '<h3 class="kh-thang">Tháng ' + THANG[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + '</h3>';
        thangTruoc = th; ngayTruoc = '';
        html += '<ul class="kh-ds">';
      }
      if (m.ngay !== ngayTruoc) {
        html += '<li class="kh-ngay">' + esc(THU[d.getDay()] + ' · ' + hai(d.getDate()) + '.' + hai(d.getMonth() + 1) + '.' + d.getFullYear() + ' · ' + chuAm(d)) + '</li>';
        ngayTruoc = m.ngay;
      }
      html += '<li class="kh-muc' + (m.xong ? ' xong' : '') + (luc(m) < new Date() && !m.xong ? ' qua' : '') + '">' +
        '<button type="button" class="kh-tich" data-tich="' + esc(m.id) + '" aria-pressed="' + !!m.xong + '" aria-label="' + esc(m.xong ? L.boDanhDau : L.danhDau) + '">' + bt('dau-tich') + '</button>' +
        '<span class="kh-gio">' + esc(m.gio) + '</span><span class="kh-ten">' + esc(m.ten) + (m.chi ? '<small>' + esc(tien(m.chi)) + '</small>' : '') + '</span>' +
        '<button type="button" class="kh-xoa" data-xoa="' + esc(m.id) + '" aria-label="' + esc(L.xoa + ': ' + m.ten) + '">' + bt('dong') + '</button></li>';
    });
    if (thangTruoc) html += '</ul>';
    // Bố cục theo mockup 05: lịch hẹn bên trái, form bên phải; dự chi và tải .ics ở dưới, rồi gợi ý cho dịp sắp tới
    var danhSach = '<section class="kh-the kh-danh-sach">' + (ds.length ? html : '<p class="kh-trong">' + esc(L.trong) + '</p>') + '</section>';
    var chan = ds.length ? '<section class="kh-chan"><p class="kh-tong"><span>' + esc(L.duChi) + ': <b>' + esc(tien(tong)) + '</b></span><span>' +
        esc(L.viecXong.replace('{n}', xong).replace('{tong}', ds.length)) + '</span></p>' +
        '<div class="kh-tai"><button type="button" class="nut-phu" id="kh-tai">' + bt('lich') + esc(K.taiVe.nut) + '</button><p>' + esc(K.taiVe.goiY) + '</p></div></section>' : '';

    var h = homNay();
    var form = '<section class="kh-the kh-form"><h2>' + esc(F.tieuDe) + '</h2><form id="kh-form">' +
      '<label>' + esc(F.ten) + '<input name="ten" required maxlength="80" placeholder="' + esc(F.tenGoiY) + '"></label>' +
      '<div class="kh-hai"><label>' + esc(F.ngay) + '<input name="ngay" type="date" required value="' + chuoi(h) + '"></label>' +
      '<label>' + esc(F.gio) + '<input name="gio" type="time" required value="08:00"></label></div>' +
      '<div class="kh-hai"><label>' + esc(F.nhac) + '<select name="nhac">' + F.nhacChon.map(function (o) {
        return '<option value="' + o.phut + '"' + (o.phut === 30 ? ' selected' : '') + '>' + esc(o.ten) + '</option>';
      }).join('') + '</select></label>' +
      '<label>' + esc(F.chi) + '<input name="chi" type="number" min="0" step="1000" inputmode="numeric" placeholder="' + esc(F.chiGoiY) + '"></label></div>' +
      '<button type="submit" class="nut-do-lon">' + esc(F.nut) + '</button></form></section>';

    goc.innerHTML = '<div class="chi-dt">' + dau + '</div><div class="tvt-dem ke-hoach"><p class="tvt-keo rong-only">' + esc(K.nhan) + '</p>' +
      '<h1 class="tvt-tieu-de">' + esc(K.tieuDe) + '</h1><p class="kh-mo">' + esc(K.moTa) + '</p>' +
      '<div class="kh-luoi">' + danhSach + form + '</div>' + chan + goiY + '</div>';

    // Sự kiện
    goc.querySelectorAll('[data-dip]').forEach(function (n) {
      n.addEventListener('click', function () { dipChon = n.getAttribute('data-dip'); ve(goc, dau); goc.querySelector('[data-dip="' + dipChon + '"]').focus(); });
    });
    function themGoiY(k) { return themViecDip(chon, k); }
    goc.querySelectorAll('[data-them]').forEach(function (n) {
      n.addEventListener('click', function () { themGoiY(+n.getAttribute('data-them')); ve(goc, dau); });
    });
    var het = goc.querySelector('#gy-het');
    if (het) het.addEventListener('click', function () { chon.dip.viec.forEach(function (v, k) { themGoiY(k); }); ve(goc, dau); });
    goc.querySelectorAll('[data-tich]').forEach(function (n) {
      n.addEventListener('click', function () {
        var cu = doc(), id = n.getAttribute('data-tich');
        cu.forEach(function (m) { if (m.id === id) m.xong = !m.xong; });
        ghi(cu); ve(goc, dau);
        var lai = goc.querySelector('[data-tich="' + id + '"]'); if (lai) lai.focus();
      });
    });
    goc.querySelectorAll('[data-xoa]').forEach(function (n) {
      n.addEventListener('click', function () {
        var id = n.getAttribute('data-xoa');
        ghi(doc().filter(function (m) { return m.id !== id; }));
        ve(goc, dau);
      });
    });
    goc.querySelector('#kh-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, ten = f.ten.value.trim();
      if (!ten) return;
      var cu = doc();
      cu.push({ id: maMoi(), ten: ten, ngay: f.ngay.value, gio: f.gio.value, nhac: +f.nhac.value, chi: Math.max(0, Math.round(+f.chi.value || 0)), xong: false });
      ghi(cu);
      NV.toast(F.daLuu.replace('{ten}', ten));
      ve(goc, dau);
    });
    var tai = goc.querySelector('#kh-tai');
    if (tai) tai.addEventListener('click', taiIcs);
  }

  // ---------- File lịch .ics cho điện thoại ----------
  function icsChu(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  // ds: [{id, ten, ngay 'YYYY-MM-DD', gio 'HH:MM', nhac (phút báo trước, một số hoặc danh sách), moTa}]
  function taoIcs(ds) {
    var dau = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var dong = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nep Viet//Lap ke hoach//VI', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Nếp Việt'];
    ds.forEach(function (m) {
      dong.push('BEGIN:VEVENT', 'UID:' + m.id + '@nepviet', 'DTSTAMP:' + dau,
        'DTSTART:' + m.ngay.replace(/-/g, '') + 'T' + m.gio.replace(':', '') + '00', 'DURATION:PT1H', 'SUMMARY:' + icsChu(m.ten));
      if (m.moTa) dong.push('DESCRIPTION:' + icsChu(m.moTa));
      [].concat(m.nhac || []).forEach(function (phut) {
        if (phut) dong.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsChu(m.ten), 'TRIGGER:-PT' + phut + 'M', 'END:VALARM');
      });
      dong.push('END:VEVENT');
    });
    dong.push('END:VCALENDAR');
    return dong.join('\r\n') + '\r\n';
  }
  // Lưu file .ics. Trên trang artifacts của Claude, trang không tự tải file được nên dùng quyền "downloads"
  // (người xem bấm đồng ý); nơi khác (GitHub Pages, máy) thì tải bằng thẻ <a download>.
  var taiVe = null;
  function layTaiVe() {
    if (!taiVe) taiVe = window.claude && typeof window.claude.use === 'function'
      ? Promise.race([window.claude.use('downloads').catch(function () { return null; }), new Promise(function (r) { setTimeout(function () { r(null); }, 8000); })])
      : Promise.resolve(null);
    return taiVe;
  }
  setTimeout(layTaiVe, 0);
  function taiThuong(ten, chu, loai) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(chu instanceof Blob ? chu : new Blob([chu], { type: loai || 'text/calendar;charset=utf-8' }));
    a.download = ten;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    return Promise.resolve('saved');
  }
  // Trả về Promise: 'saved' khi đã lưu, 'declined' khi người xem không đồng ý, 'loi' khi không lưu được
  // Lưu một file bất kỳ (chuỗi hoặc Blob); loai là kiểu file khi tải bằng thẻ <a download>
  function luuFile(ten, du, loai) {
    return layTaiVe().then(function (d) {
      if (!d) return taiThuong(ten, du, loai);
      return d.save({ filename: ten, data: du }).then(function () { return 'saved'; }, function (e) { return e && e.code === 'declined' ? 'declined' : 'loi'; });
    });
  }
  function luuIcs(ten, ds) { return luuFile(ten, taoIcs(ds)); }
  function taiIcs() {
    var bay = new Date();
    var ds = sapXep(doc()).filter(function (m) { return !m.xong && luc(m) >= bay; });
    if (!ds.length) { NV.toast(K.taiVe.trong); return; }
    luuIcs('Ke-hoach-Nep-Viet.ics', ds.map(function (m) {
      return { id: m.id, ten: m.ten, ngay: m.ngay, gio: m.gio, nhac: m.nhac, moTa: m.chi ? 'Dự chi ' + tien(m.chi) : '' };
    })).then(function (kq) { if (kq === 'loi') NV.toast(K.taiVe.loi); });
  }

  // Thêm một việc từ nơi khác (trang Lịch âm). Trả về false nếu đã có việc cùng tên cùng ngày.
  function them(viec) {
    var cu = doc(), ngay = chuoi(viec.ngay);
    if (cu.some(function (m) { return m.ten === viec.ten && m.ngay === ngay; })) return false;
    cu.push({ id: maMoi(), ten: viec.ten, ngay: ngay, gio: viec.gio || '08:00', nhac: 60, chi: 0, xong: false });
    ghi(cu);
    return true;
  }

  window.KeHoach = {
    them: them,
    luuIcs: luuIcs,
    luuFile: luuFile,
    datNoiDung: function (d) { K = d; },
    ve: ve,
    theTrangChu: theTrangChu,
    themNhanh: themNhanh
  };
})();
