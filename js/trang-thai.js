/*
  trang-thai.js — Lưu tiến độ chơi ngay trên máy người chơi (localStorage).
  Không cần tài khoản. Xóa dữ liệu trình duyệt thì tiến độ mất.

  Cấu trúc (khớp mục "Biến trạng thái" trong bản đặc tả):
    player  : tên gọi ở nhà, avatar (6 mục), quê nội
    ban     : bản đang chơi (prototype chỉ có "bac")
    moc     : ải đang chơi (dang), bước đang đứng trong ải (buoc, -1 = từ đầu câu chuyện), các ải đã xong (xong)
    dau     : các Dấu Nếp đã nhận theo ba loại Hiểu, Hỏi, Giữ (mã như 'Q1')
    manh    : (không dùng nữa) ô Góc vỡ lẽ nay mở theo ải đã qua (moc.xong)
    so      : các dòng trong Sổ Nếp {chu, nhan, moc}
    vat     : đồ nhặt được trên đường {id, ten}
    xu, kc  : số xu và kim cương
    sao     : số sao cao nhất của từng ải {"1": 3}
    loi     : số lần chọn sai trong lượt đang chơi của từng ải
    tui     : túi đồ {id, ten} (chậu nước, sổ chợ, phong bì…)
    doDo    : mã các món đã mua ở Tiệm làng Nếp (bình đào, áo ngũ thân…)
    dienMao : món đang mặc trong Tủ đồ {mac: ['khan-vang']}; null là chưa lưu lần nào
    nhaBay  : mã các món trang trí đang bày trong phòng (Nhà · tab Phòng)
    daDoc   : mã các bài đã mở ở Thư viện (để bỏ nhãn "Mới")
*/
(function () {
  'use strict';

  var KHOA = 'nepviet.choi.v1';

  function moi() {
    return {
      v: 3,
      player: null,
      ban: 'bac',
      moc: { dang: 0, buoc: 0, xong: [] },
      dau: { hieu: [], hoi: [], giu: [] },
      manh: [],
      so: [],
      vat: [],
      xu: 0,
      kc: 0,
      sao: {},
      loi: {},
      tui: [],
      doDo: [],
      dienMao: null,
      nhaBay: [],
      daDoc: [],
      c1: c1Moi()
    };
  }
  // Chương 1 bản làm lại (14/12): hk Hòa khí 0–3, biet đã giới thiệu Hòa khí, m1…m6 lựa chọn từng ải,
  // na[so] trả lời đúng câu "vì sao" của Na, voLe[ma] chữ mặt trước của thẻ vỡ lẽ đã lật
  function c1Moi() { return { hk: 3, biet: false, na: {}, voLe: {} }; }
  // Khóa tiến độ Chương 1 cũ: đổi sang bản làm lại thì xóa các khóa này, giữ hồ sơ, avatar, xu, đồ đã mua, Nhà
  var KHOA_CHUONG = ['moc', 'dau', 'manh', 'so', 'vat', 'sao', 'loi', 'tui', 'cho', 'ketQua', 'loiTro', 'daDiem', 'daXemAnh', 'chon'];

  var tt = null;

  function doc() {
    try {
      var s = localStorage.getItem(KHOA);
      if (s) {
        var d = JSON.parse(s);
        var m = moi();
        if (d && d.v === 3) {
          Object.keys(m).forEach(function (k) { if (d[k] === undefined) d[k] = m[k]; });
          return d;
        }
        // Bản lưu v2 (Chương 1 cốt truyện cũ): xóa tiến độ chương, giữ phần còn lại
        if (d && d.v === 2) {
          KHOA_CHUONG.forEach(function (k) { delete d[k]; });
          Object.keys(m).forEach(function (k) { if (d[k] === undefined) d[k] = m[k]; });
          d.v = 3;
          return d;
        }
        // Bản lưu cũ (v1, câu chuyện 8 mốc): giữ hồ sơ và avatar, tiến độ chơi lại theo kịch bản mới
        if (d && d.v === 1) {
          m.player = d.player || null;
          if (d.avatarNhap) m.avatarNhap = d.avatarNhap;
          return m;
        }
      }
    } catch (e) { /* trình duyệt chặn lưu: chơi tạm trong phiên này */ }
    return moi();
  }

  function luu() {
    try { localStorage.setItem(KHOA, JSON.stringify(tt)); } catch (e) { /* bỏ qua */ }
  }

  function lay() { if (!tt) tt = doc(); return tt; }

  function themKhongTrung(ds, ma) { if (ds.indexOf(ma) < 0) ds.push(ma); }

  window.TrangThai = {
    lay: lay,
    luu: luu,
    // Xóa toàn bộ tiến độ (nút "Làm lại từ đầu")
    datLai: function () { tt = moi(); luu(); return tt; },
    daBatDau: function () { var t = lay(); return !!t.player || t.moc.buoc > 0; },
    // Ải đầu tiên chưa xong (0–6): ải "đang tới" trên bản đồ
    aiHienTai: function () { var t = lay(); for (var i = 0; i < 7; i++) if (t.moc.xong.indexOf(i) < 0) return i; return 7; },
    // Vào một ải: lượt mới thì xóa đếm lỗi và kết quả lượt trước
    vaoAi: function (so, buoc) {
      var t = lay();
      if (t.moc.dang !== so || buoc != null) {
        t.moc.dang = so; t.moc.buoc = buoc || 0; t.loi[so] = 0; t.ketQua = null; if (t.loiTro) delete t.loiTro[so];
      }
      luu();
    },
    // Tiêu xu (Gieo quẻ thêm, cửa hàng). Không đủ thì không trừ, trả về false.
    tieuXu: function (n) { var t = lay(); if ((t.xu || 0) < n) return false; t.xu -= n; luu(); return true; },
    // Tiệm làng Nếp: mua món id giá gia, trả bằng xu hoặc kim cương (tien: 'xu' | 'kc'). Không đủ thì không trừ, trả về false.
    coDo: function (id) { return (lay().doDo || []).indexOf(id) >= 0; },
    luuDienMao: function (mac) { var t = lay(); t.dienMao = { mac: mac.slice() }; luu(); },
    docBai: function (id) { var t = lay(); if (!t.daDoc) t.daDoc = []; if (t.daDoc.indexOf(id) < 0) { t.daDoc.push(id); luu(); } },
    muaDo: function (id, gia, tien) {
      var t = lay(), k = tien === 'kc' ? 'kc' : 'xu';
      if (!t.doDo) t.doDo = [];
      if (t.doDo.indexOf(id) >= 0) return true;
      if ((t[k] || 0) < gia) return false;
      t[k] -= gia; t.doDo.push(id); luu(); return true;
    },
    themLoi: function (so, n) { var t = lay(); t.loi[so] = (t.loi[so] || 0) + (n || 1); luu(); return t.loi[so]; },
    // Sao theo số lần sai: không sai 3 sao, sai 1–2 lần 2 sao, nhiều hơn 1 sao
    saoTheoLoi: function (so) { var n = lay().loi[so] || 0; return n === 0 ? 3 : n <= 2 ? 2 : 1; },
    // loai: 'hieu' | 'hoi' | 'giu'; ma: ví dụ 'H1'
    nhanDau: function (loai, ma) { var t = lay(); themKhongTrung(t.dau[loai], ma); luu(); },
    nhatManh: function (ma) { var t = lay(); themKhongTrung(t.manh, ma); luu(); },
    // nhan: 'bia' | 'ca' | 'pho' | 'vung' | 'nha' | 'ngoai' | 'kiem'
    // Thưởng khi xong một ải: chỉ cộng phần tăng thêm so với lần tốt nhất trước đó
    // xuCoDinh, kcCoDinh: quà cố định chỉ nhận lần đầu xong (Ải 6 không chấm sao)
    xongAi: function (so, sao, xuMoiSao, kcBaSao, xuCoDinh, kcCoDinh) {
      var t = lay(), cu = t.sao[so] || 0, them = { xu: 0, kc: 0, laLanDau: t.moc.xong.indexOf(so) < 0 };
      if (xuCoDinh || kcCoDinh) { if (them.laLanDau) { them.xu = xuCoDinh || 0; them.kc = kcCoDinh || 0; } }
      else if (sao > cu) {
        them.xu = (sao - cu) * xuMoiSao;
        if (sao === 3) them.kc = kcBaSao;
      }
      if (sao > cu) t.sao[so] = sao;
      if (them.laLanDau) t.moc.xong.push(so);
      t.xu += them.xu; t.kc += them.kc;
      luu();
      return them;
    },
    boTui: function (ids) { var t = lay(); t.tui = t.tui.filter(function (v) { return ids.indexOf(v.id) < 0; }); luu(); },
    nhanTui: function (id, ten) {
      var t = lay();
      for (var i = 0; i < t.tui.length; i++) if (t.tui[i].id === id) return;
      t.tui.push({ id: id, ten: ten }); luu();
    },
    c1: function () { var t = lay(); if (!t.c1) t.c1 = c1Moi(); return t.c1; },
    // Thẻ vỡ lẽ đã lật (mã 1–10), chu: lựa chọn của người chơi ở mặt trước
    moVoLe: function (ma, chu) { var c = this.c1(); c.voLe[ma] = chu || ''; luu(); },
    // Mất n nấc Hòa khí (không dưới 0). Trả về số nấc còn lại.
    matHoaKhi: function (n) { var c = this.c1(); c.hk = Math.max(0, c.hk - (n || 1)); luu(); return c.hk; },
    ghiSo: function (chu, nhan, moc) {
      var t = lay();
      for (var i = 0; i < t.so.length; i++) if (t.so[i].chu === chu && t.so[i].moc === moc) return;
      t.so.push({ chu: chu, nhan: nhan, moc: moc });
      luu();
    }
  };
})();
