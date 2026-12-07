/*
  avatar.js — Vẽ avatar người chơi bằng SVG, ghép từ 6 mục, mỗi mục 3 lựa chọn.
  avatar = { gioi, da, mat, toc, ao, pk }, mỗi giá trị là 0, 1 hoặc 2.
  Tên các lựa chọn hiển thị nằm trong noi-dung/chang1/moc-0.json.
*/
(function () {
  'use strict';

  var VIEN = '#441b00', TOC = '#2b1a10';
  var DA = ['#f6d5b8', '#e3b089', '#b57d55'];
  var VAI = [75, 62, 68];                       // nửa bề ngang vai: nam, nữ, không nêu
  var MAY = [3.4, 2.2, 2.8];                    // độ dày lông mày

  var MAT = [                                    // khuôn mặt: tròn, trái xoan, vuông
    'M60 90C60 62 78 48 100 48C122 48 140 62 140 90C140 116 122 134 100 134C78 134 60 116 60 90Z',
    'M63 86C63 60 80 48 100 48C120 48 137 60 137 86C137 112 120 136 100 138C80 136 63 112 63 86Z',
    'M61 84C61 58 79 48 100 48C121 48 139 58 139 84L138 108C136 124 122 134 100 135C78 134 64 124 62 108Z'
  ];

  function net(d, fill, them) {
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + VIEN + '" stroke-width="2.2" stroke-linejoin="round"' + (them || '') + '/>';
  }

  function than(a) {
    var s = VAI[a.gioi], L = 100 - s, R = 100 + s;
    var d = 'M' + L + ' 202C' + L + ' 172 ' + (L + 18) + ' 152 82 148L118 148C' + (R - 18) + ' 152 ' + R + ' 172 ' + R + ' 202Z';
    var o = '';
    if (a.ao === 0) {          // áo len đỏ
      o = net(d, '#aa2605') + '<path d="M82 148Q100 163 118 148" fill="none" stroke="#7d1a03" stroke-width="6" stroke-linecap="round"/>';
      for (var x = L + 12; x < R - 6; x += 9) o += '<path d="M' + x + ' 188V200" stroke="#7d1a03" stroke-width="2" stroke-linecap="round"/>';
    } else if (a.ao === 1) {   // áo khoác xanh
      o = net(d, '#0a433a') + '<path d="M86 148L100 172L114 148Z" fill="#f6e7cc" stroke="' + VIEN + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M86 148L100 172L90 202M114 148L100 172L110 202" fill="none" stroke="#2c7a68" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M100 172V202" stroke="#d9a441" stroke-width="1.6"/>';
    } else {                   // áo phao kem
      o = net(d, '#efe3c8') + '<path d="M' + (L + 8) + ' 168Q100 176 ' + (R - 8) + ' 168M' + (L + 4) + ' 186Q100 194 ' + (R - 4) + ' 186" fill="none" stroke="#c9b48a" stroke-width="2"/>' +
        net('M82 146Q100 157 118 146L118 136Q100 146 82 136Z', '#e2d2ad');
    }
    return o;
  }

  function tocSau(a) {
    if (a.toc === 1) return net('M128 58C158 64 164 112 148 142C142 120 138 100 130 86Z', TOC);
    if (a.toc === 2) return net('M54 96C50 52 78 36 100 36C122 36 150 52 146 96L146 128C140 133 134 133 130 128L70 128C66 133 60 133 54 128Z', TOC);
    return '';
  }

  function tocTruoc(a) {
    if (a.toc === 0) return net('M58 92C54 56 78 38 102 40C126 40 146 56 142 92C138 76 132 66 122 62C108 70 88 70 70 64C64 70 60 80 58 92Z', TOC) +
      '<path d="M88 47Q84 56 80 62" fill="none" stroke="#5a3a24" stroke-width="2" stroke-linecap="round"/>';
    if (a.toc === 1) return net('M58 94C54 56 80 38 102 40C128 40 148 58 142 94C136 72 124 60 104 58C92 62 78 66 66 72C61 78 59 86 58 94Z', TOC) +
      '<circle cx="134" cy="60" r="4.5" fill="#aa2605" stroke="' + VIEN + '" stroke-width="1.5"/>';
    return net('M60 81C60 55 80 42 100 42C120 42 140 55 140 81L140 84C120 79 80 79 60 84Z', TOC);
  }

  function matMui(a) {
    var o = '';
    if (a.mat === 0) {
      o = '<circle cx="84" cy="95" r="4.6" fill="' + TOC + '"/><circle cx="116" cy="95" r="4.6" fill="' + TOC + '"/>' +
        '<circle cx="85.6" cy="93.4" r="1.4" fill="#fff"/><circle cx="117.6" cy="93.4" r="1.4" fill="#fff"/>';
    } else if (a.mat === 1) {
      o = '<path d="M78 96Q84 89 90 96M110 96Q116 89 122 96" fill="none" stroke="' + TOC + '" stroke-width="3" stroke-linecap="round"/>';
    } else {
      o = '<ellipse cx="84" cy="95" rx="5.6" ry="3.6" fill="' + TOC + '"/><ellipse cx="116" cy="95" rx="5.6" ry="3.6" fill="' + TOC + '"/>';
    }
    var w = MAY[a.gioi];
    o += '<path d="M76 84Q84 79 92 83M108 83Q116 79 124 84" fill="none" stroke="' + TOC + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    o += '<circle cx="77" cy="107" r="6" fill="#e8846a" opacity=".32"/><circle cx="123" cy="107" r="6" fill="#e8846a" opacity=".32"/>';
    o += '<path d="M99 101Q102 104 99 107" fill="none" stroke="' + VIEN + '" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>';
    if (a.gioi === 1) o += '<path d="M93 114Q100 121 107 114Q100 117 93 114Z" fill="#c0452c" stroke="#8f2a14" stroke-width="1.6" stroke-linejoin="round"/>';
    else o += '<path d="M92 114Q100 121 108 114" fill="none" stroke="' + VIEN + '" stroke-width="2.6" stroke-linecap="round"/>';
    return o;
  }

  function khan() {
    return net('M77 141C90 154 110 154 123 141L127 154C110 167 90 167 73 154Z', '#d9a441') +
      net('M104 158L117 197L104 199L97 160Z', '#d9a441') +
      '<path d="M80 149C93 159 107 159 120 149M107 172L111 186" fill="none" stroke="#aa2605" stroke-width="2.2" stroke-linecap="round"/>';
  }

  function kinh() {
    return '<g fill="rgba(255,255,255,.18)" stroke="' + VIEN + '" stroke-width="2.4"><circle cx="84" cy="95" r="10.5"/><circle cx="116" cy="95" r="10.5"/></g>' +
      '<path d="M94.5 93Q100 89.5 105.5 93M73.5 93L62 90M126.5 93L138 90" fill="none" stroke="' + VIEN + '" stroke-width="2.2" stroke-linecap="round"/>';
  }

  var dem = 0;
  // Trả về chuỗi SVG. nhan: chữ đọc cho trình đọc màn hình.
  function ve(a, nhan) {
    a = a || { gioi: 0, da: 1, mat: 0, toc: 0, ao: 0, pk: 0 };
    var id = 'avt' + (++dem);
    var da = DA[a.da];
    return '<svg class="avatar" viewBox="0 0 200 200" role="img" aria-label="' + (nhan || 'Avatar của bạn') + '">' +
      '<defs><clipPath id="' + id + '"><circle cx="100" cy="100" r="98"/></clipPath></defs>' +
      '<circle cx="100" cy="100" r="98" fill="#f1dcb5"/>' +
      '<g clip-path="url(#' + id + ')">' +
        '<path d="M0 150Q100 120 200 150V200H0Z" fill="#e7c995" opacity=".6"/>' +
        tocSau(a) + than(a) +
        net('M88 116H112V152Q100 158 88 152Z', da) +
        (a.pk === 0 ? khan() : '') +
        '<circle cx="60" cy="95" r="7.5" fill="' + da + '" stroke="' + VIEN + '" stroke-width="2.2"/><circle cx="140" cy="95" r="7.5" fill="' + da + '" stroke="' + VIEN + '" stroke-width="2.2"/>' +
        net(MAT[a.mat], da) + matMui(a) + tocTruoc(a) +
        (a.pk === 1 ? kinh() : '') +
      '</g>' +
      '<circle cx="100" cy="100" r="98" fill="none" stroke="' + VIEN + '" stroke-width="3"/>' +
      '</svg>';
  }

  function ngauNhien() {
    function r() { return Math.floor(Math.random() * 3); }
    return { gioi: r(), da: r(), mat: r(), toc: r(), ao: r(), pk: r() };
  }

  window.Avatar = { ve: ve, ngauNhien: ngauNhien, MUC: ['gioi', 'da', 'mat', 'toc', 'ao', 'pk'] };
})();
