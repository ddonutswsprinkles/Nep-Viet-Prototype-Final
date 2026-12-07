const A = require('../nep-viet/js/am-lich.js');
const tet = [[2024,2,10],[2025,1,29],[2026,2,17],[2027,2,6]];
for (const [y,m,d] of tet) { const r = A.duongSangAm(d,m,y); console.log(`${d}/${m}/${y} ->`, r, A.tenNam(r.nam)); }
console.log('25/7/2025 (mong doi 1/6 nhuan):', A.duongSangAm(25,7,2025));
console.log('6/10/2025 (mong doi 15/8):', A.duongSangAm(6,10,2025));
console.log('hom nay 4/12/2026:', A.duongSangAm(4,12,2026));
console.log('Tet Dinh Mui:', A.amSangDuong(1,1,2027,false));
console.log('23 thang Chap nam Binh Ngo:', A.amSangDuong(23,12,2026,false));
console.log('1/6 nhuan 2025 -> duong:', A.amSangDuong(1,6,2025,true));
// khu hoi: moi ngay trong 2024-2027 doi qua doi lai phai khop
let loi = 0, n = 0;
for (let t = Date.UTC(2024,0,1); t <= Date.UTC(2027,11,31); t += 864e5) {
  const dt = new Date(t); const d = dt.getUTCDate(), m = dt.getUTCMonth()+1, y = dt.getUTCFullYear();
  const a = A.duongSangAm(d,m,y); const b = A.amSangDuong(a.ngay,a.thang,a.nam,a.nhuan); n++;
  if (!b || b.ngay!==d || b.thang!==m || b.nam!==y) loi++;
}
console.log('khu hoi', n, 'ngay, loi:', loi);
