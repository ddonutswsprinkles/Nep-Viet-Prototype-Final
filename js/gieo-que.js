/*
  gieo-que.js — Tiện ích Gieo quẻ trên trang chủ: lắc ống quẻ, rơi ra một thẻ, hiện câu tục ngữ, lời bàn, việc nên làm hôm nay.
  Nội dung ở noi-dung/gieo-que.json (12 quẻ, không có quẻ xấu). Mỗi ngày gieo miễn phí một quẻ, gieo thêm tốn xu (TrangThai.tieuXu).
  Máy nhớ quẻ gần nhất trong ngày (localStorage).
*/
(function () {
  'use strict';

  var KHOA = 'nepviet.que';
  var Q = null, dangTai = null;
  var giamChuyenDong = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return NV.esc(s); }

  function ngayNay() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  // Quẻ đã gieo hôm nay (hoặc null)
  function homNay() {
    try {
      var v = JSON.parse(localStorage.getItem(KHOA) || 'null');
      return v && v.ngay === ngayNay() ? v : null;
    } catch (e) { return null; }
  }
  function luu(so) {
    var cu = homNay();
    try { localStorage.setItem(KHOA, JSON.stringify({ ngay: ngayNay(), so: so, lan: (cu ? cu.lan || 1 : 0) + 1 })); } catch (e) { /* trình duyệt chặn lưu */ }
  }
  function xu() { return window.TrangThai ? TrangThai.lay().xu || 0 : 0; }
  // Nút dưới hộp: chưa gieo hôm nay thì miễn phí, gieo rồi thì ghi giá xu
  function veNut(hop) {
    var nut = hop.querySelector('#gq-lac'), daGieo = !!homNay();
    nut.disabled = false;
    nut.innerHTML = daGieo ? esc(Q.nutThem.replace('{gia}', Q.gia)) : esc(Q.nutLac);
    hop.querySelector('.gq-xu').textContent = daGieo ? Q.coXu.replace('{xu}', xu()) : Q.mienPhi;
  }
  function tai() {
    if (!dangTai) dangTai = fetch('noi-dung/gieo-que.json').then(function (r) { return r.json(); }).then(function (d) { Q = d; });
    return dangTai;
  }

  // Ống quẻ tre (tranh UI-05_01 của nhóm); thẻ được gieo (UI-05_02) nhô lên từ sau ống và mang số quẻ
  function ongQue() {
    return '<span class="ong-que"><span class="the-roi"><img src="anh/ui/que.webp" alt="" draggable="false"><b class="so-the"></b></span>' +
      '<img class="oq-ong" src="anh/ui/ong-que.webp" alt="" draggable="false"></span>';
  }

  function veKetQua(hop, so) {
    var q = Q.que[so - 1];
    hop.querySelector('.gq-kq').innerHTML =
      '<p class="gq-so">' + esc(Q.nhanQue.replace('{so}', so)) + '</p><h3>' + esc(q.ten) + '</h3>' +
      '<blockquote>' + esc(q.tucNgu) + '</blockquote>' +
      '<p><b>' + esc(Q.nhanLoiBan) + '.</b> ' + esc(q.loiBan) + '</p>' +
      '<p class="gq-nen"><b>' + esc(Q.nhanNen) + ':</b> ' + esc(q.nen) + '</p>';
    hop.querySelector('.so-the').textContent = so;
    hop.classList.add('co-kq');
    veNut(hop);
    var phu = document.getElementById('ti-que-phu');
    if (phu) phu.textContent = (phu.getAttribute('data-mau') || '{so}').replace('{so}', so);
  }

  function lac(hop) {
    var nut = hop.querySelector('#gq-lac'), cu = homNay(), thieu = hop.querySelector('.gq-thieu');
    thieu.hidden = true;
    // Quẻ thứ hai trở đi trong ngày: trả xu
    if (cu) {
      if (!TrangThai.tieuXu(Q.gia)) { thieu.hidden = false; thieu.querySelector('a').focus(); return; }
      NV.toast(Q.daTru.replace('{gia}', Q.gia));
    }
    var so;
    do { so = 1 + Math.floor(Math.random() * Q.que.length); } while (cu && Q.que.length > 1 && so === cu.so);
    nut.disabled = true;
    nut.textContent = Q.dangLac;
    hop.classList.remove('co-kq', 'roi');
    hop.querySelector('.gq-kq').innerHTML = '';
    if (giamChuyenDong) { luu(so); veKetQua(hop, so); return; }
    hop.classList.add('dang-lac');
    setTimeout(function () {
      hop.classList.remove('dang-lac');
      hop.querySelector('.so-the').textContent = so;
      hop.classList.add('roi');
      setTimeout(function () { luu(so); veKetQua(hop, so); }, 650);
    }, 1200);
  }

  function mo() {
    tai().then(function () {
      var cu = homNay();
      var nen = NV.moHop('<div class="gieo-que"><h2>' + esc(Q.tieuDe) + '</h2><p class="gq-mo">' + esc(Q.moTa) + '</p>' +
        '<div class="gq-san"><button type="button" class="gq-ong" aria-label="' + esc(Q.nutLac) + '">' + ongQue() + '</button></div>' +
        '<div class="gq-kq" aria-live="polite"></div>' +
        '<p class="gq-thieu" hidden>' + esc(Q.thieuXu.replace('{gia}', Q.gia)) + ' <a href="#kham-pha" data-dong>' + esc(Q.nutKiemXu) + '</a></p>' +
        '<button type="button" class="nut-do-lon" id="gq-lac" data-dau>' + esc(Q.nutLac) + '</button><p class="gq-xu"></p></div>', 'hop-gieo-que', Q.tieuDe);
      var hop = nen.querySelector('.gieo-que');
      if (cu) { hop.classList.add('roi'); veKetQua(hop, cu.so); } else veNut(hop);
      hop.querySelector('#gq-lac').addEventListener('click', function () { lac(hop); });
      hop.querySelector('.gq-ong').addEventListener('click', function () { if (!hop.querySelector('#gq-lac').disabled) lac(hop); });
    }).catch(function () { NV.toast('Chưa mở được Gieo quẻ. Thử lại sau nhé.'); });
  }

  window.GieoQue = { mo: mo, homNay: homNay };
})();
