/*
  am-lich.js — Đổi ngày dương sang ngày âm (và ngược lại) theo giờ Việt Nam (UTC+7).
  Viết lại theo thuật toán âm lịch Việt Nam công bố mã nguồn mở của Hồ Ngọc Đức.
  Chỉ tính ngày, tháng, năm âm và tháng nhuận. Can Chi của ngày, Trực, nên/kiêng
  sẽ thêm ở mốc M5, sau khi bạn chọn nguồn lịch vạn niên.
*/
(function (goc) {
  var PI = Math.PI;
  var MUI_GIO = 7; // giờ Việt Nam
  function INT(d) { return Math.floor(d); }

  // Số ngày Julius của một ngày dương
  function jdTuNgay(dd, mm, yy) {
    var a = INT((14 - mm) / 12);
    var y = yy + 4800 - a;
    var m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  // Ngày dương từ số ngày Julius
  function ngayTuJd(jd) {
    var a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    var d = INT((4 * c + 3) / 1461);
    var e = c - INT((1461 * d) / 4);
    var m = INT((5 * e + 2) / 153);
    var ngay = e - INT((153 * m + 2) / 5) + 1;
    var thang = m + 3 - 12 * INT(m / 10);
    var nam = b * 100 + d - 4800 + INT(m / 10);
    return [ngay, thang, nam];
  }

  // Thời điểm trăng mới thứ k (tính từ 1/1/1900)
  function trangMoi(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    return Jd1 + C1 - deltat;
  }

  // Kinh độ mặt trời (radian) tại một số ngày Julius
  function kinhDoMatTroi(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    return L - PI * 2 * INT(L / (PI * 2));
  }

  function cungMatTroi(soNgay) { return INT(kinhDoMatTroi(soNgay - 0.5 - MUI_GIO / 24) / PI * 6); }
  function ngayTrangMoi(k) { return INT(trangMoi(k) + 0.5 + MUI_GIO / 24); }

  // Ngày bắt đầu tháng 11 âm của năm yy
  function thang11(yy) {
    var off = jdTuNgay(31, 12, yy) - 2415021;
    var k = INT(off / 29.530588853);
    var nm = ngayTrangMoi(k);
    if (cungMatTroi(nm) >= 9) nm = ngayTrangMoi(k - 1);
    return nm;
  }

  // Vị trí tháng nhuận sau tháng 11
  function viTriThangNhuan(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    var cu = 0, i = 1;
    var cung = cungMatTroi(ngayTrangMoi(k + i));
    do {
      cu = cung;
      i++;
      cung = cungMatTroi(ngayTrangMoi(k + i));
    } while (cung !== cu && i < 14);
    return i - 1;
  }

  // Dương → âm. Trả về { ngay, thang, nam, nhuan }
  function duongSangAm(dd, mm, yy) {
    var soNgay = jdTuNgay(dd, mm, yy);
    var k = INT((soNgay - 2415021.076998695) / 29.530588853);
    var dauThang = ngayTrangMoi(k + 1);
    if (dauThang > soNgay) dauThang = ngayTrangMoi(k);
    var a11 = thang11(yy), b11 = a11, namAm;
    if (a11 >= dauThang) {
      namAm = yy;
      a11 = thang11(yy - 1);
    } else {
      namAm = yy + 1;
      b11 = thang11(yy + 1);
    }
    var ngayAm = soNgay - dauThang + 1;
    var chenh = INT((dauThang - a11) / 29);
    var nhuan = false;
    var thangAm = chenh + 11;
    if (b11 - a11 > 365) {
      var viTri = viTriThangNhuan(a11);
      if (chenh >= viTri) {
        thangAm = chenh + 10;
        if (chenh === viTri) nhuan = true;
      }
    }
    if (thangAm > 12) thangAm -= 12;
    if (thangAm >= 11 && chenh < 4) namAm -= 1;
    return { ngay: ngayAm, thang: thangAm, nam: namAm, nhuan: nhuan };
  }

  // Âm → dương. Trả về { ngay, thang, nam } hoặc null nếu không có ngày đó
  function amSangDuong(ngayAm, thangAm, namAm, nhuan) {
    var a11, b11;
    if (thangAm < 11) {
      a11 = thang11(namAm - 1);
      b11 = thang11(namAm);
    } else {
      a11 = thang11(namAm);
      b11 = thang11(namAm + 1);
    }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    var off = thangAm - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      var viTri = viTriThangNhuan(a11);
      var thangNhuan = viTri - 2;
      if (thangNhuan < 0) thangNhuan += 12;
      if (nhuan && thangAm !== thangNhuan) return null;
      if (nhuan || off >= viTri) off += 1;
    } else if (nhuan) {
      return null;
    }
    var r = ngayTuJd(ngayTrangMoi(k + off) + ngayAm - 1);
    return { ngay: r[0], thang: r[1], nam: r[2] };
  }

  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  // Tên năm âm lịch, ví dụ 2027 → "Đinh Mùi"
  function tenNam(namAm) { return CAN[(namAm + 6) % 10] + ' ' + CHI[(namAm + 8) % 12]; }

  var TEN_THANG = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
  function tenThang(thangAm) { return TEN_THANG[thangAm - 1]; }

  var api = { duongSangAm: duongSangAm, amSangDuong: amSangDuong, tenNam: tenNam, tenThang: tenThang };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else goc.AmLich = api;
})(this);
