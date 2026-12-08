/*
  am-thanh.js — Âm thanh nền nhẹ cho game, tạo bằng Web Audio (không cần file âm thanh). Đây là âm thanh TẠM:
  khi có bản thu thật (tiếng chợ, tiếng bếp…) thì thay phần nen() bằng file.
    AmThanh.nen(kieu)   đổi nền theo cảnh: 'lang' (gió, chim), 'san', 'cho' (tiếng người xa), 'bep' (lửa lách tách),
                        'nha' (phòng yên), 'toi' (dế), null (tắt)
    AmThanh.phat(ten)   tiếng ngắn: 'chuong' (chuông lúc khấn), 'dung', 'tich', 'lua', 'tim'
    AmThanh.soi(co)     tiếng nước sôi lục bục, bật hoặc tắt
    AmThanh.batKhong(), AmThanh.datBat(co)   nút tắt âm thanh (lưu trên máy)
  Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên nền chỉ bắt đầu khi người chơi đã bấm.
*/
(function () {
  'use strict';

  var KHOA = 'nepviet.amthanh', TO = 0.75;
  var ctx = null, chu = null, nhieu = null, nenMuon = null, nenDang = null, soiDang = null;
  var bat = true;
  try { bat = localStorage.getItem(KHOA) !== '0'; } catch (e) { /* trình duyệt chặn lưu */ }

  function tao() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    chu = ctx.createGain();
    chu.gain.value = bat ? TO : 0;
    chu.connect(ctx.destination);
    // Tiếng ồn trắng 2 giây, dùng lại cho gió, tiếng người, lửa
    nhieu = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = nhieu.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  function sanSang() { return ctx && ctx.state === 'running' && bat; }
  // Lần chạm đầu tiên: mở âm thanh, chạy nền đang chờ
  ['pointerdown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      if (!document.body.classList.contains('dang-choi')) return;
      if (!tao()) return;
      if (ctx.state === 'suspended') ctx.resume().then(function () { if (nenMuon && !nenDang) chayNen(nenMuon); });
      else if (nenMuon && !nenDang) chayNen(nenMuon);
    }, { passive: true, capture: true });
  });

  function nguonNhieu() { var s = ctx.createBufferSource(); s.buffer = nhieu; s.loop = true; s.loopStart = Math.random(); return s; }
  function loc(kieu, tan, q) { var f = ctx.createBiquadFilter(); f.type = kieu; f.frequency.value = tan; if (q) f.Q.value = q; return f; }
  function khuech(v) { var g = ctx.createGain(); g.gain.value = v; return g; }
  function ngau(a, b) { return a + Math.random() * (b - a); }

  // Một lớp tiếng ồn lọc, âm lượng nhấp nhô chậm (gió, tiếng phòng, tiếng chợ xa)
  function lopNhieu(kieu, tan, q, v, lfo, ra) {
    var s = nguonNhieu(), f = loc(kieu, tan, q), g = khuech(v);
    s.connect(f); f.connect(g); g.connect(ra);
    if (lfo) {
      var o = ctx.createOscillator(), og = khuech(v * 0.6);
      o.frequency.value = lfo; o.connect(og); og.connect(g.gain); o.start();
      s.onended = function () { try { o.stop(); } catch (e) { /* đã dừng */ } };
    }
    s.start();
    return s;
  }
  // Lặp ngẫu nhiên một tiếng ngắn (chim, tiếng người, lửa lách tách) cho tới khi nền bị tắt
  function lap(nen, ham, tu, toi) {
    (function hen() {
      nen.hen.push(setTimeout(function () { if (nenDang === nen && sanSang()) ham(nen.ra); hen(); }, ngau(tu, toi)));
    })();
  }
  function chim(ra, v) {
    var t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 3), goc = ngau(2400, 3600);
    for (var i = 0; i < n; i++) {
      var o = ctx.createOscillator(), g = khuech(0), t0 = t + i * ngau(0.09, 0.16);
      o.type = 'sine';
      o.frequency.setValueAtTime(goc, t0);
      o.frequency.exponentialRampToValueAtTime(goc * ngau(1.2, 1.5), t0 + 0.05);
      o.frequency.exponentialRampToValueAtTime(goc * 0.9, t0 + 0.1);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || 0.025, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o.connect(g); g.connect(ra); o.start(t0); o.stop(t0 + 0.13);
    }
  }
  function tiengNguoi(ra) {               // tiếng nói chuyện xa: tiếng ồn qua bộ lọc giọng, lên xuống
    var t = ctx.currentTime, s = nguonNhieu(), f = loc('bandpass', ngau(350, 950), 6), g = khuech(0), dai = ngau(0.15, 0.45);
    f.frequency.linearRampToValueAtTime(ngau(300, 1000), t + dai);
    g.gain.linearRampToValueAtTime(ngau(0.05, 0.12), t + 0.05); g.gain.linearRampToValueAtTime(0, t + dai);
    s.connect(f); f.connect(g); g.connect(ra); s.start(t); s.stop(t + dai + 0.05);
  }
  function lachTach(ra) {
    var t = ctx.currentTime, s = nguonNhieu(), f = loc('highpass', ngau(1500, 4000)), g = khuech(0);
    g.gain.setValueAtTime(ngau(0.04, 0.14), t); g.gain.exponentialRampToValueAtTime(0.0001, t + ngau(0.01, 0.04));
    s.connect(f); f.connect(g); g.connect(ra); s.start(t); s.stop(t + 0.06);
  }
  function de(ra) {                       // dế kêu: ba nhịp ngắn ở 4,5 kHz
    var t = ctx.currentTime;
    for (var i = 0; i < 3; i++) {
      var o = ctx.createOscillator(), g = khuech(0), t0 = t + i * 0.07;
      o.frequency.value = 4500; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.012, t0 + 0.01); g.gain.linearRampToValueAtTime(0, t0 + 0.045);
      o.connect(g); g.connect(ra); o.start(t0); o.stop(t0 + 0.05);
    }
  }

  function chayNen(kieu) {
    if (!kieu || !tao() || ctx.state !== 'running') return;
    var ra = khuech(0);
    ra.connect(chu);
    ra.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);
    var nen = { kieu: kieu, ra: ra, nguon: [], hen: [] };
    nenDang = nen;
    if (kieu === 'lang' || kieu === 'san') {
      nen.nguon.push(lopNhieu('lowpass', 520, 0, 0.035, 0.08, ra));
      lap(nen, function (o) { chim(o); }, 2500, 7000);
    } else if (kieu === 'cho') {
      nen.nguon.push(lopNhieu('bandpass', 700, 0.7, 0.05, 0.15, ra));
      lap(nen, tiengNguoi, 120, 520);
      lap(nen, function (o) { chim(o, 0.015); }, 5000, 11000);
    } else if (kieu === 'bep') {
      nen.nguon.push(lopNhieu('lowpass', 160, 0, 0.06, 0.2, ra));
      lap(nen, lachTach, 60, 420);
    } else if (kieu === 'nha') {
      nen.nguon.push(lopNhieu('lowpass', 260, 0, 0.018, 0.05, ra));
      lap(nen, function (o) { chim(o, 0.008); }, 7000, 16000);
    } else if (kieu === 'toi') {
      nen.nguon.push(lopNhieu('lowpass', 220, 0, 0.015, 0.05, ra));
      lap(nen, de, 700, 1600);
    }
  }
  function dungNen() {
    var nen = nenDang;
    nenDang = null;
    if (!nen) return;
    nen.hen.forEach(clearTimeout);
    var t = ctx.currentTime;
    nen.ra.gain.cancelScheduledValues(t);
    nen.ra.gain.setValueAtTime(nen.ra.gain.value, t);
    nen.ra.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(function () { nen.nguon.forEach(function (s) { try { s.stop(); } catch (e) { /* đã dừng */ } }); nen.ra.disconnect(); }, 900);
  }

  function nenMoi(kieu) {
    nenMuon = kieu || null;
    if (nenDang && nenDang.kieu === nenMuon) return;
    if (nenDang) dungNen();
    if (nenMuon && ctx && ctx.state === 'running') chayNen(nenMuon);
  }

  // Tiếng ngắn
  function not(tan, t0, dai, v, kieu) {
    var o = ctx.createOscillator(), g = khuech(0);
    o.type = kieu || 'sine'; o.frequency.value = tan;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
    o.connect(g); g.connect(chu); o.start(t0); o.stop(t0 + dai + 0.05);
  }
  function phat(ten) {
    if (!sanSang()) return;
    var t = ctx.currentTime;
    if (ten === 'chuong') {                                 // chuông đồng: các bội âm tắt dần
      [[1, 0.16, 4.5], [2.76, 0.07, 3], [5.4, 0.035, 2], [8.93, 0.02, 1.2]].forEach(function (p) { not(440 * p[0], t, p[2], p[1]); });
    } else if (ten === 'dung') {
      not(784, t, 0.5, 0.07); not(1175, t + 0.09, 0.6, 0.06);
    } else if (ten === 'tich') {
      not(1320, t, 0.18, 0.04);
    } else if (ten === 'tim') {
      var o = ctx.createOscillator(), g = khuech(0);
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(980, t + 0.08);
      g.gain.linearRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      o.connect(g); g.connect(chu); o.start(t); o.stop(t + 0.2);
    } else if (ten === 'sao') {                             // sáo diều: vài nốt ngũ cung, có rung
      [[587, 0, .38], [659, .34, .38], [784, .68, .55], [880, 1.18, .38], [784, 1.52, .8]].forEach(function (n) {
        var o = ctx.createOscillator(), rung = ctx.createOscillator(), sau = ctx.createGain(), g = khuech(0), t0 = t + n[1];
        o.frequency.value = n[0]; rung.frequency.value = 5.5; sau.gain.value = 7;
        rung.connect(sau); sau.connect(o.frequency);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.06); g.gain.setValueAtTime(0.05, t0 + n[2] * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[2]);
        o.connect(g); g.connect(chu); o.start(t0); rung.start(t0); o.stop(t0 + n[2] + 0.05); rung.stop(t0 + n[2] + 0.05);
      });
    } else if (ten === 'lua') {                             // quẹt lửa: tiếng xèo ngắn
      var s = nguonNhieu(), f = loc('bandpass', 2600, 1.2), gg = khuech(0);
      gg.gain.linearRampToValueAtTime(0.12, t + 0.03); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      f.frequency.exponentialRampToValueAtTime(900, t + 0.4);
      s.connect(f); f.connect(gg); gg.connect(chu); s.start(t); s.stop(t + 0.5);
    }
  }
  // Nước sôi lục bục
  function soi(co) {
    if (!co) { if (soiDang) { clearTimeout(soiDang); soiDang = null; } return; }
    if (soiDang || !tao()) return;
    (function bot() {
      if (sanSang()) {
        var t = ctx.currentTime, o = ctx.createOscillator(), g = khuech(0), f0 = ngau(180, 520);
        o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.8, t + 0.05);
        g.gain.linearRampToValueAtTime(ngau(0.02, 0.05), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        o.connect(g); g.connect(chu); o.start(t); o.stop(t + 0.08);
      }
      soiDang = setTimeout(bot, ngau(40, 140));
    })();
  }

  function datBat(co) {
    bat = !!co;
    try { localStorage.setItem(KHOA, bat ? '1' : '0'); } catch (e) { /* trình duyệt chặn lưu */ }
    if (!tao()) return;
    if (ctx.state === 'suspended') ctx.resume();
    chu.gain.cancelScheduledValues(ctx.currentTime);
    chu.gain.linearRampToValueAtTime(bat ? TO : 0, ctx.currentTime + 0.3);
    if (bat && nenMuon && !nenDang) chayNen(nenMuon);
  }

  // Phát tiếng ngắn ngoài game (Nhà): gọi trong lúc người chơi chạm, tự mở âm thanh nếu chưa mở
  function phatNgay(ten) {
    if (!bat || !tao()) return;
    if (ctx.state === 'suspended') ctx.resume().then(function () { phat(ten); }); else phat(ten);
  }
  window.AmThanh = { nen: nenMoi, phat: phat, phatNgay: phatNgay, soi: soi, datBat: datBat, batKhong: function () { return bat; } };
})();
