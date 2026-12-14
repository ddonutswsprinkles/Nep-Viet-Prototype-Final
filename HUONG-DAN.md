# Nếp Việt · prototype (Chương 1 bản làm lại: Ải 0–6 chơi trọn)

## Cấu trúc thư mục

```
nep-viet/
├── index.html            Khung trang: các khu và thanh tab
├── css/
│   ├── giao-dien.css     Màu sáng/tối, chữ, nút, thanh tab
│   ├── cac-khu.css       Kiểu riêng: bản đồ, post-it, lịch, shop, màn mở cổng
│   ├── game.css          Khu chơi game và Sổ Nếp
│   ├── ket-chuong.css    Ải 6 (đếm dấu, mở hộp, Hết chương) và Góc vỡ lẽ
│   ├── thu-vien-tiem.css Thư viện (thư phòng, trang đọc) và Cửa hàng (tiệm, quà thật)
│   └── rong.css          Giao diện laptop (từ 900px): menu trên, bản đồ ngang, hai thẻ
├── js/
│   ├── am-lich.js        Đổi ngày dương ↔ âm (giờ Việt Nam)
│   ├── trang-thai.js     Lưu tiến độ chơi trên máy người chơi
│   ├── avatar.js         Vẽ avatar từ 6 mục, mỗi mục 3 lựa chọn
│   ├── game.js           Chạy kịch bản từng ải, Sổ Nếp
│   ├── ban-tho.js        Trò dọn bàn thờ (Ải 1) và bày mâm (Ải 3): kéo thả theo ảnh
│   ├── tro-nho.js        Trò đi chợ (chọn mũ, cá, quả; sổ chợ, phong bì) và bốn trò nấu
│   ├── le-cung.js, tien-tao.js   Ải 4 Làm lễ; Ải 5 chọn chỗ, thả cá, hóa vàng
│   ├── ket-chuong.js     Ải 6 mở hộp đồ cũ của ông
│   ├── kham-pha.js       Bản đồ vòng năm, đường ải Chương 1
│   ├── gieo-que.js, ke-hoach.js   Tiện ích Gieo quẻ, Lập kế hoạch
│   └── app.js            Tải nội dung, vẽ các khu, chuyển khu theo #
├── anh/                  Tranh cắt từ mockup (WebP)
│   ├── ban-do-lang-nep.webp   Bản đồ làng Nếp (đã xóa dòng chữ tiêu đề)
│   ├── ba-trao-so-nep.webp    Bà trao Sổ Nếp (trang Khám phá)
│   ├── ca-chep.webp           Cá chép trên thẻ Chương 1
│   ├── so-nep.webp, cong-lang.webp   Ảnh sản phẩm Shop
│   ├── nep-nha.webp           Căn nhà nhỏ (Phòng của bạn)
│   ├── tam/                   Tranh tạm cho Mốc 0, cắt từ mockup; thay bằng tranh của nhóm
│   └── rong/                  Tranh cho laptop: bản đồ ngang, thẻ Chương 1, thẻ Nếp Việt bảo nhỏ (đã xóa chữ in sẵn)
└── noi-dung/             ← CHỮ BẠN DUYỆT VÀ SỬA Ở ĐÂY
    ├── trang-chu.json    Tiêu đề lớn, post-it, thẻ Chương 1, tiện ích
    ├── khu.json          Khám phá, Lịch, Shop, Thư viện, Phòng của bạn
    └── chang1/
        ├── chung.json    Nhân vật, ba loại Dấu, nhãn Sổ Nếp, sổ chợ và giá tiền, dữ liệu theo miền
        └── moc-0.json … moc-6.json    Kịch bản Ải 0 đến Ải 6, từng bước một
```

## Chạy thử trên máy

Web đọc nội dung từ file `.json`, nên phải mở qua một máy chủ nhỏ, không bấm đúp vào `index.html`.

**Cách 1 (dễ nhất):** mở thư mục `nep-viet` bằng VS Code, cài tiện ích **Live Server**, bấm chuột phải vào `index.html` rồi chọn *Open with Live Server*.

**Cách 2:** mở Terminal trong thư mục `nep-viet` và gõ:

```
python3 -m http.server 8000
```

Sau đó mở trình duyệt vào `http://localhost:8000`. Muốn xem khổ điện thoại thì bấm F12, rồi bấm biểu tượng điện thoại (Toggle device toolbar).

## Sửa nội dung

1. Mở file trong `noi-dung/`.
2. Chỉ sửa chữ **bên trong dấu ngoặc kép**. Giữ nguyên tên trường bên trái dấu hai chấm, giữ dấu phẩy cuối dòng.
3. Mỗi phần có `"trangThai": "cho-duyet"`. Khi duyệt xong thì đổi thành `"da-duyet"`.
4. Lưu file rồi tải lại trang.

Nếu trang hiện "Không tải được nội dung" thì file JSON đang sai cú pháp, thường do thiếu dấu phẩy hoặc thiếu ngoặc kép. Dán nội dung vào jsonlint.com để tìm dòng lỗi.

## Đưa lên mạng với tên miền riêng (không bắt buộc)

Kéo thả cả thư mục `nep-viet` vào app.netlify.com/drop, hoặc tạo dự án mới trên Vercel. Không cần cài gì thêm.

## Sửa kịch bản game

Mỗi mốc là một file trong `noi-dung/chang1/`. Trong `moc-0.json`, mục `buoc` là danh sách các bước, chạy từ trên xuống:

- `"loai": "noi"` là một câu thoại: `"ai"` là người nói (`ba`, `na`, `bo`, `me`), `"chu"` là lời.
- `"loai": "ke"` là lời kể. Thêm `"canh": "san-nha"` vào bất kỳ bước nào để đổi tranh nền từ bước đó.
- `{ten}` tự thay bằng tên người chơi đã điền.
- Muốn thêm câu thì chép một dòng `noi` có sẵn, dán xuống dưới và sửa chữ.

### Tranh, máy quay và hiệu ứng

Tranh của từng cảnh khai báo ở mục `canh` đầu file. Tranh nên là 16:9, rộng từ 2400px. Tranh phủ kín màn, nên mép tranh có thể bị cắt; giữ nhân vật và vật quan trọng ở khoảng giữa.

- Thay tranh thật: chép tranh vào `anh/canh/`, đổi `"anh"` của cảnh đó. Tranh tạm hiện là `anh/tam/c0-*.webp`.
- `"khung": [x, y, z]` là máy quay. Máy nhìn vào điểm `x`%, `y`% của tranh và phóng `z` lần. `z` = 1 là thấy cả tranh trên laptop.
  - Đặt `khung` ở mục `canh` thì đó là khung mặc định của cảnh.
  - Đặt `khung` ở một bước thì tới bước đó máy quay lia tới, mất khoảng 2 giây.
  - Điện thoại dựng đứng chỉ thấy một dải dọc của tranh, nên trên điện thoại máy quay chủ yếu lia ngang tới điểm `x`.
- `"tienCanh"`: ảnh PNG nền trong suốt (lá, cột, mái hiên ở sát người xem). Lớp này trượt nhanh hơn tranh nền, tạo chiều sâu.
- `"hieuUng"`: chọn trong `la-roi` (lá rơi), `nang` (vệt nắng), `bui` (bụi sáng bay).
- `"khoi": [x, y]`: khói hương bay lên từ điểm đó.
- Máy đặt chế độ giảm chuyển động thì không có hiệu ứng và máy quay đứng yên.

### Cảnh đi lại (nhân vật tách lớp đi trên tranh nền)

Cảnh có `"kieu": "di"` là cảnh đi lại. Tranh nền vẽ không có người; nhân vật là ảnh tách nền đặt lên trên.

- Ở mục `canh`:
  - `dat`: mặt đất ở bao nhiêu % chiều cao tranh, tức chỗ chân nhân vật chạm đất.
  - `diTu`, `diDen`: khoảng được đi (% bề ngang tranh).
  - `dien`: chỗ đứng lúc mở cảnh, ví dụ `"na": { "x": 84, "hien": false }`.
- Ảnh nhân vật khai báo ở `noi-dung/chang1/chung.json`, mục `nhanVat.<tên>.hinh`.
  - `dung`: ảnh đứng.
  - `di`: các khung bước chân.
  - `huong`: 1 nếu nhân vật nhìn sang phải, -1 nếu nhìn sang trái.
  - `cao`: chiều cao theo % chiều cao tranh.
  - `ty`: rộng chia cao.
  - Ảnh tạm nằm trong `anh/nv/`. Có ảnh mới thì lưu đè cùng tên.
- Các bước dùng trong cảnh đi lại:
  - `"loai": "di"`: chờ người chơi đi tới `toi` (% tranh), hoặc tới cạnh một người nếu ghi `"den": "na"`. Thêm `"an": true` thì người chơi khuất dần ở cuối (đi qua cổng).
  - `"loai": "cham"` với `vat.nhat: true`: người chơi đi tới, cúi nhặt, vật bay vào Sổ Nếp.
  - `"loai": "noi"`, `"ke"`, `"chon"`: lời hiện thành bong bóng trên đầu người nói, lời kể hiện ở trên.
  - `"dien"` ở bất kỳ bước nào: `"na": { "tu": 84, "x": 50, "chay": true, "hien": true, "nhay": true, "nhin": "toi", "an": true }`.
  - Đổi nét mặt người đang đứng trong cảnh: `"bac-ca": { "cam": "xem-lich" }` (tên trong `nhanVat.<tên>.cam`); `"cam": ""` thì về ảnh đứng thường.
- Người chơi chạm vào đường để đi. Trên laptop có thể dùng phím mũi tên trái, phải.
- Khung bước chân hiện là ảnh tạm tạo bằng `tests/khung_di.py` (dạng chân ra). Có khung đi thật của nhóm thì thêm vào `di`.

### Vật chạm và vật kéo

- `"loai": "cham"`: dấu sáng đặt bằng `vat.x`, `vat.y` (% tranh).
- `"loai": "keo"`: người chơi kéo `vat` tới `dich`.
  - `vat.anh` là ảnh PNG của vật. Chưa có ảnh thì `vat.hinh` dùng hình vẽ tạm (hiện có `so-nep`).
  - `vat.rong` là bề ngang vật theo % bề ngang tranh.
  - `sau` là lời hiện ra khi kéo xong.
  - `nutThay` là nút cho ai không kéo được. Chọn vật rồi bấm Enter cũng được.

### Trò đi chợ và làm mâm (Ải 2, Ải 3)

- `"loai": "chon-do"`: chọn đồ ở quầy. `mon` là các món bày trên quầy (`x`, `y` là giữa và đáy món, `w` là bề ngang, theo % tranh). Món đúng có `"dung": true`. `can` là số món phải chọn, `gia` là tiền trả, `dong` là dòng sổ chợ được gạch khi mua xong.
- `"loai": "chon-ca"`: chậu cá. Mỗi con trong `ca` có đường bơi (`tam`, `rx`, `ry`, tốc độ `w`). Con yếu ghi `"yeu": "nghieng"` (bơi nghiêng) hoặc `"yeu": "day"` (nằm sát đáy).
- `"loai": "nau"`: một trong bốn món `xoi`, `ga`, `gio`, `canh`. Chữ hướng dẫn nằm trong `chu`.
  - Luộc gà: thả gà thì nắp tự đậy, rung khi sôi rồi tự mở; gà nhạt màu lúc sống, vàng dần khi nổi lên. Nồi và nắp (`anh/vat/noi.webp`, `noi-nap.webp`) cắt cùng khung nên đặt chồng là khít.
- `"loai": "bay-mam"`: như dọn bàn thờ, món bắt đầu ở bàn bếp. `tam` của từng món là chỗ đúng trên mâm (% tranh mâm).
- `catDt: [x0, x1]`: trên điện thoại chỉ hiện dải ngang `x0`–`x1` của tranh trò chơi, để món to hơn.
- Giá tiền và số tiền trong phong bì sửa ở `chung.json`, mục `soCho` (đang là giá tạm, chờ duyệt).
- Mỗi lần chọn sai (bộ mũ, cá yếu, quả ngoài sổ, bày sai chỗ) tính một lỗi: 0 lỗi 3 sao, 1–2 lỗi 2 sao, nhiều hơn 1 sao. Bốn trò nấu không tính lỗi.
- `"motLoiMoiTro": true` ở đầu file ải (đang bật cho Ải 2): mỗi trò chỉ tính tối đa một lỗi, dù chọn sai mấy lần.
- `"hoiNa"` ở trò đi chợ: câu gợi ý của Na. Lần đầu hỏi trong mỗi trò tốn 5 xu (sửa ở `chung.json`, mục `hoiNa`), hỏi lại thì miễn phí. Gợi ý không làm giảm sao.
- `"loai": "anh-moi"`: cô Thu đăng ảnh mâm người chơi vừa bày vào nhóm của nhà, cả nhà thả tim (`tha`) và bình luận (`binhLuan`).
- `"boTui": ["chau-nuoc", "khan"]` ở bất kỳ bước nào: các đồ này rời túi đồ khi tới bước đó (đồ đã dùng xong).

### Ải 4 Làm lễ

- `"dongHo": true` ở đầu file ải: thanh trên có đồng hồ trong truyện. Bước nào có `"gio": "10:45"` thì đồng hồ đổi sang giờ đó.
- `"loai": "kiem-le"`: bảng kiểm. Mỗi ô trong `o` có `nhom`, `chu`; ô đúng có `"dung": true`, ô bẫy có `ai` (người nhắc) và `sai` (lời nhắc). Chạm ô bẫy tính một lỗi, mỗi ô chỉ tính một lần.
- `"loai": "thap-huong"`, `"khan"`, `"cam-huong"`: thắp hai nến và châm hương, lặng một nhịp để khấn, cắm hương rồi cả nhà thắp theo `thuTu`.
- `"loai": "huong-tan"`: khung nhỏ góc màn có hương cháy trong `giay` giây; bà kể từng câu trong `loi`; câu có `"hop": [x, y, z]` thì máy quay lia tới hộp đồ cũ (`hopO`) và hộp lóe sáng.
- Bàn thờ đủ lễ trong bảng kiểm và lúc thắp nến là tranh NEN-15 (`anh/game/ban-tho-du-le.webp`), đã lật ngang để lọ hoa ở bên phải người đứng nhìn (đông bình tây quả). Trong `js/le-cung.js`: `NEN_BT` là đầu bấc hai nến (chỗ đặt lửa), `VUNG` là vùng sáng của từng nhóm đồ lễ, `CHO` là điểm chạm trong bảng kiểm (đều tính theo % tranh). Thay tranh khác bố cục thì đo lại ba biến này.
- Nén tranh bổ sung: `python3 tests/xu_ly_tranh_bo_sung.py` (đọc `tranh-goc/bo-sung/`, ghi WebP vào `anh/`).

### Ải 5 Tiễn ông Táo

- `"loai": "chon-cho"`: tranh có các điểm sáng `diem` (mỗi điểm `x`, `y` theo % tranh, `ten`, `moTa`; điểm đúng có `"dung": true`, điểm sai có `sai` là lời nhắc). Điểm có `anh` (hoặc cả bước có `"xemTruoc": true`) thì chạm vào mở thẻ xem cận cảnh trước khi chọn. Chọn sai tính một lỗi, mỗi chỗ chỉ tính một lần.
- `"loai": "tha-ca"`: `tui` (vị trí và cỡ túi cá), `dich` (vùng sát mặt nước), `nuoc` (các ô `[x1, y1, x2, y2]` là mặt ao: buông túi ở đó là làm rơi túi), `rac` (thùng rác), `anhCa`, `nhanhQua` (vuốt nhanh hơn số này, tính bằng px/ms, là đổ ào). Có nút thay cho thao tác kéo, vuốt.
- `"loai": "hoa-vang"`: `chau` (tâm chậu, chỗ lửa cháy), `xo` (xô nước), `mon` (các món thả theo thứ tự trong khay). Lửa to thì bố nhắc đợi, không tính lỗi; thả hết thì xô nước mới bấm được.
- Nén tranh Ải 5: `python3 tests/xu_ly_tranh_ai5.py` (NEN-17, NEN-18_01..03, NEN-19, NEN-21 → `anh/nen/`, `anh/game/`).

### Ải 6 Kết chương

- `"loai": "dem-dau"`: Sổ Nếp mở, bà đếm dấu. `dau` là danh sách dấu theo thứ tự ải (`ma`, `loai`, `ai`); dấu chưa nhận hiện nét đứt. Cuối thẻ là tổng dấu, tổng sao Ải 1–5 và lời bà (`ba`).
- `"loai": "mo-hop"`: `hop` (ảnh hộp, chỗ đặt `x`, `y` là giữa và đáy hộp, `w` bề ngang theo % tranh, `khoa` là chỗ ổ khóa theo % ảnh hộp). Có tranh hộp đóng thì thêm `"anhDong"`. `vat` là 3 vật: `giay` (tiêu đề và các dòng chữ tay; `gach: true` là dòng đã gạch, `nhoe` là chữ bị nhòe), `lat: true` (có nút Lật; có tranh mặt dưới thì thêm `"anhDay"`), `ai` và `loi` (câu người nhà nói khi đặt vật lại). Xem đủ 3 vật thì cả 3 vào Túi đồ.
- Túi đồ trong Sổ Nếp: vật có mã trong `chung.json` → `soNep.xemVat` hiện nút Xem kỹ, mở lại thẻ cận cảnh như lúc mở hộp.
- `"loai": "ket-chuong"`: màn Hết chương. `xu`, `kc` là quà xong chương, chỉ nhận lần đầu. `vat` là các vật hiện trong mục "Ông để lại cho bạn". `sapToi` là thẻ nhá chương sau. `voLe` là dòng đếm ô Góc vỡ lẽ đã mở, kèm nút xem trong Sổ.
- Chữ trên giấy dùng phông Patrick Hand (Google Fonts); máy không tải được phông thì hiện phông viết tay có sẵn.

### Chương 1 bản làm lại (14/12)

Ải 1 và Ải 2 làm theo bản thiết kế Chặng 1 của nhóm. Trò nằm ở `js/nep-moi.js`, dữ liệu trong `moc-1.json` (bước `kiem-ban-tho`: tọa độ bàn thờ Na dọn `na`, đúng nếp `dung`, đồ thêm `them`, 6 chỗ `cho`) và `moc-2.json` (bước `sap-hang`: 10 món `mon`, 10 chỗ đặt `cho`, tranh, ông Khang, anh Tú). Câu Na hỏi là bước `na-hoi` (đáp án đúng có `"dung": true`), thẻ vỡ lẽ là `lat-the` (mặt trước lấy theo lựa chọn đã lưu, ví dụ `"theo": "m1.v.4"`), bà đóng Dấu là `cham-dau` (điều kiện ở `NepMoi.cham` trong `js/nep-moi.js`). Mở khóa ải: `khu.json` → `chuong1.choiDuoc`.

Ải 3, Ải 4 (đợt 2): `mo-tui` (nhãn từng món ở `nhan`, món ở `mon`, câu bà ở `ba`), `chon-moi` (mỗi lựa chọn trong `lua`: `id` lưu vào `luu`; `khoa` là đường dẫn phải đúng mới mở, chữ khi khóa ở `chung.json` → `loiBaKhoa`; `hk` số nấc Hòa khí mất; `loi` các câu đáp, `ai: null` là lời kể; `dienThoai` là màn hình điện thoại giả, đọc tới cuối thì đặt `dienThoai.luu`), `xep-o` (ô ở `o`, thẻ ở `the` với ô đúng `o` và lời `dung`, `sai`), `chon-nhieu` (lời nhận xét `ket.dung|tai|gan`). Điều kiện Dấu ở `NepMoi.cham`.

Ải 5, Ải 6 (đợt 3): `hoa-vang` có `theoTui` (tên, ảnh 10 món; `tranh` là các món Tránh), `xem-cho` (3 chỗ ở `diem`, `phu` là ảnh ghép lên tranh), `ngoai-doi` (tin thật ở `tin`), `dem-dau-moi` (danh hiệu, lời kết theo Hòa khí ở `ketHk`, chữ trên thẻ ảnh), `so-tay` (nút mở Sổ tay, lời nhắc .ics ở `nhac`). Nội dung Sổ tay sửa ở `noi-dung/cam-nang/so-tay.json`.

### Góc vỡ lẽ

- 10 thẻ ở `noi-dung/khu.json` → `thuVien.the`: `ma` (số thẻ), `moc` (ải lật thẻ), `tuongLa`, `thatRa` (hóa ra), `nguon` (tên và link).
- Ô mở khi người chơi lật thẻ ở cuối ải (bước `lat-the`, kể cả khi bấm Bỏ qua). Màn qua ải ghi "Mở N ô Góc vỡ lẽ". Trong Sổ, chạm ô đã mở để lật: hiện Hóa ra, Bạn đã chọn và nguồn.

### Âm thanh

- `js/am-thanh.js` tạo âm thanh nền bằng trình duyệt, không cần file: `lang`, `san`, `cho`, `bep`, `nha`, `toi`. Mỗi cảnh chọn nền bằng `"amThanh"` trong mục `canh`.
- Tiếng ngắn: chuông lúc khấn, thắp lửa, nước sôi, mua đúng, thả tim.
- Nút loa trên thanh trên của game để tắt hoặc bật; máy nhớ lựa chọn. Đây là âm thanh tạm, có bản thu thật thì thay.

## Thử lại từ đầu

- Tiến độ lưu trên máy người chơi. Muốn chơi lại: vào **Khám phá**, bấm **Làm lại từ đầu**.
- Màn mở cổng chỉ hiện một lần mỗi phiên. Muốn xem lại: đóng tab rồi mở lại link.

## Thay tranh

Muốn thay tranh thì lưu đè file cùng tên trong `anh/`. Bản đồ cần giữ đúng bố cục để các vùng chạm khớp với đảo; nếu đổi bố cục thì sửa vị trí:
- Điện thoại (`anh/ban-do-lang-nep.webp`): `.diem-…` trong `css/cac-khu.css` (tính theo % khung tranh). Tên đảo vẽ sẵn trong tranh, muốn đổi chữ thì phải sửa tranh.
- Laptop (`anh/rong/ban-do-rong.webp`, tranh không có chữ): `DIEM_RONG` (vùng chạm) và `NHAN_DAO_RONG` (tâm nhãn) trong `js/app.js`. Chữ trên nhãn sửa ở `noi-dung/trang-chu.json`, mục `dao`.

## Logo

- `anh/logo/nep-viet.webp` (chữ nâu) và `nep-viet-toi.webp` (chữ kem, màu tối), `favicon.png` (hình mũ), `anh/logo/apple-touch-icon.png`.
- Tạo lại từ logo gốc `tranh-goc/logo/logo-nep-viet.png` và tranh bản đồ `tranh-goc/ban-do/ban-do-rong.png`: `python3 tests/xu_ly_logo_ban_do.py`.

## Thư viện và Cửa hàng

Chữ và danh sách nằm ở `noi-dung/khu.json`, mục `thuVien` và `shop`. Giao diện ở `css/thu-vien-tiem.css`.

- **Thư viện:** `chuong` là các chương và mã bài của từng chương; `bai` là các bài. Mỗi bài có `ten` (tên ở cuộn thư), `tieuDe` (tiêu đề trang đọc), `anh` (tranh lớn), `anhNho` (ô nhỏ, bỏ trống thì dùng `anh`), `doan` (các đoạn, mỗi đoạn có `tieuDe` và `chu`). Bài có `doan` rỗng thì hiện "Đang viết". Trang đọc mở ở `#thu-vien/<mã bài>`.
- **Cửa hàng:** `do` là các món: `tab` (`trang-tri` hoặc `trang-phuc`), `gia`, `tien` (`xu` hoặc `kc`), `nhan` (Hiếm, Tết…), `moTa`, `bo` (bộ sưu tập), `o` (chỗ mặc), `coSan: true` nếu có sẵn. `boSuuTap` là 5 bộ: `look` (ảnh mặc trọn bộ), `noiBat` (món đáng sưu tầm), `ke`, `nguon`. Ảnh: `python3 tests/xu_ly_cua_hang.py` (đọc `tranh-goc/cua-hang/`). Mua xong thì món lưu trên máy người chơi (`TrangThai.muaDo`). Trang quà thật ở `#shop/qua-that`, chữ ở `quaThat` (`\n` trong tiêu đề là chỗ xuống dòng).
- **Cẩm nang:** mỗi chặng một file `noi-dung/cam-nang/chang-N.json` (tên, phụ đề, `trang`). Mỗi trang có `ten`, `anh`, `choi` (số ải liên quan, có thì cuối trang có nút chơi) và `khoi`: `bang` (mục, các dòng), `buoc`, `lich` (`luc`, `viec`, `lech` số ngày so với 23 tháng Chạp, `gio`, `tenKeHoach`), `ngay23` (câu có `{thu}`, `{ngay}` web tự điền), `danh-sach` (ô đánh dấu), `van-khan` (các bản, nút Sao chép), `hoi-dap`, `luu-y`. Ô tiện ích có `toi` (đường dẫn) và `phu` (dòng nhỏ) thì mở thẳng trang cẩm nang (`trang-chu.json` → `tienIch`). Bước `ket-ai`, `ket-chuong` có `"camNang": số trang` thì màn qua ải có dòng đọc thêm (mã cuốn ở `chung.json` → `soNep.camNang`). Thêm cuốn mới: tạo file, thêm bài `"loai": "cam-nang"`, `"tep"` vào `khu.json` → `thuVien.bai` và mã bài vào chương. Chữ giao diện ở `thuVien.camNang`.
- Thư viện: bài có `ai` (số ải ở Chương 1) thì hiện "Mới" khi người chơi qua ải đó mà chưa mở bài, cuối bài có nút chơi ải. Cửa hàng: món chưa đủ tiền ghi "Còn thiếu N xu" (chữ ở `conThieu`).
- **Nhà · Phòng:** chỗ đặt từng món ở `nha.phong.bay.cho` (`x`, `y` theo % tranh phòng, `w` bề ngang %, `kieu` `dat` thì `y` là đáy, `treo` thì `y` là đỉnh, `tt` là tương tác: `chao`, `banh`, `sang`, `dua`, `sao`, `den`). Món nào chưa có chỗ thì không bày được và Tiệm không hiện nút Thử đặt. Món đang bày lưu ở `TrangThai.nhaBay`.
- **Nhà:** `nha.phong` (căn phòng, đồ trang trí đã mua) và `nha.dienMao` (Tủ đồ). Món mặc là các món tab `trang-phuc` của Cửa hàng, `o` là chỗ mặc (`ao`, `khan`, `khung`). Có ảnh lớp đồ thì thêm `"lop": "anh/nv/lop-<món>.webp"` vào món đó; có tranh nhân vật không khăn thì thêm `"anhKhongDo"` vào `nha.dienMao`.
- Ảnh tạm cắt từ mockup: `python3 tests/cat_tam_mockup.py`. Có ảnh gốc thì lưu đè cùng tên trong `anh/thu-vien/`, `anh/shop/`.

## Banner sự kiện và chat Hỏi Nếp Việt

- **Banner sự kiện** trên trang chủ (thay thẻ Chương 1): chữ ở `noi-dung/trang-chu.json`, mục `suKien` (`nhan`, `ten`, `nut`, `anh`); thẻ hiện khi chạm ở `suKien.sapMo`. Đổi sự kiện khác thì sửa chữ và ảnh ở đây. Nút Nhắc tôi: `suKien.sapMo.nhac` (ngày, tháng âm, giờ, `nhacTruoc` là số phút báo trước). File .ics dùng chung hàm `KeHoach.luuIcs` của Lập kế hoạch.
- **Chat Hỏi Nếp Việt**: chữ ở `noi-dung/chat.json`.
  - `loiDan`: lời dặn gửi cho AI ở đầu mỗi lần hỏi (giọng, độ dài, điều không được nói). `{homNay}` tự thay bằng ngày dương và âm.
  - `cauSoanSan`: câu trả lời soạn sẵn, dùng trên GitHub Pages và khi AI không chạy. Mỗi câu có `hoi` (hiện ở nút gợi ý), `tuKhoa` (viết thường, không dấu, khớp trọn từ), `tra`. `goiY` là số thứ tự 3 câu hiện thành nút gợi ý.
  - AI chỉ chạy trên trang artifacts của Claude (trang đã khai báo quyền hỏi Claude). Trên GitHub Pages chat ghi rõ là câu soạn sẵn và đưa link `linkAi`.

## Giao diện laptop

Màn hình từ 900px trở lên (laptop, máy tính) dùng menu ở trên, bản đồ ngang và hai thẻ theo mockup laptop. Điện thoại vẫn dùng bản đồ dọc và thanh tab dưới. Chữ trên tranh laptop sửa ở mục `rong` trong `noi-dung/trang-chu.json`.

## Ảnh mới của nhóm

- Đợt 5 (08/12) nằm ở `tranh-goc/dot-5/`. Nén lại: `python3 tests/xu_ly_tranh_5.py` (cả 4 ảnh Ải 6 lấy từ `tranh-goc/dot-4/`). NEN-15 nằm ở `tranh-goc/bo-sung/`, nén bằng `tests/xu_ly_tranh_bo_sung.py`.
- `tests/cat_tam_mockup.py` không còn cắt ảnh tạm (đã có ảnh gốc), để khỏi ghi đè.

## M3b có gì

- Ải 2 Sắm lễ: đi bộ qua chợ làng cùng Na, gặp ông Khang và bà Hòe. Chọn bộ mũ, chọn 3 con cá khỏe (chạm từng con để xem kỹ), chọn 3 loại quả theo sổ chợ. Sổ chợ gạch từng món đã mua bằng nét bút, phong bì của mẹ trừ tiền sau mỗi lần trả và vừa khít ở cuối. Bà đóng Dấu Giữ.
- Ải 3 Làm mâm: xem ảnh mâm trong album cô Thu, chạm điểm sáng để ghi vào Sổ Nếp. Bốn trò nấu (trộn gấc rồi đồ xôi, luộc rồi vớt gà, cắt giò, nêm canh nhạt), rồi bày mâm theo ảnh. Bà đóng Dấu Hiểu. Màn qua ải có thẻ báo trước "Bác Cả sắp đến".
- Sổ Nếp có trang Sổ chợ của bà và số tiền còn trong phong bì.

## M3 có gì

- Đầu Mốc 0 là cảnh đi lại: chạm đường để đi, nhặt lá đa đỏ, Na chạy ra từ cổng làng, chạm Na để nói chuyện, chọn cho Na chiếc lá hay giữ lại, rồi đi theo Na qua cổng.
- Game kể bằng tranh phủ kín màn. Máy quay lia và phóng theo từng câu, đổi cảnh thì tranh hiện dần và máy đẩy nhẹ vào.
- Tranh thở rất nhẹ. Có lá rơi, vệt nắng, bụi sáng, khói hương tùy cảnh.
- Bước kéo thả đầu tiên: đỡ Sổ Nếp từ tay bà. Thả trượt thì sổ trượt về chỗ cũ. Chạm mà không kéo thì sổ nhích gợi ý.
- Laptop: tranh chiếm cả màn hình, thẻ thoại nổi ở giữa phía dưới. Màn hồ sơ có tranh cổng làng mờ phía sau.
- Tranh hiện là tranh tạm cắt từ mockup. Có tranh đợt 1 của nhóm thì chỉ cần thay file và chỉnh lại `khung`.

## M2 có gì

- Màn mở cổng làng khoảng 3 giây khi vào trang chủ, có nút Bỏ qua.
- Chạm đảo trên bản đồ: nhãn nảy lên, mặt nước gợn rồi mới chuyển khu. Nhãn Khám phá có vòng sáng gợi ý cho tới lần chạm đầu.
- Game Mốc 0 · Về nhà: tạo avatar, hồ sơ 30 giây (chọn miền Trung hoặc Nam thì thấy phần sắp mở), thẻ tên, gặp Na, bố mẹ, bà; nhận Sổ Nếp và ba con dấu; giao việc Mốc 1.
- Sổ Nếp: bìa có avatar, bốn con dấu, Hòa khí, các dòng đã ghi có nhãn, Góc vỡ lẽ 9 ô.
- Tắt web mở lại vẫn chơi tiếp đúng bước đang dở.

## M1 có gì

- Trang chủ: bản đồ làng Nếp theo mockup (chạm vào đảo để vào khu), thẻ Chương 1, post-it hôm nay với ngày âm tính thật (nội dung nên/kiêng vẫn là mẫu), ô tìm kiếm (chưa chạy), lưới tiện ích.
- Lịch: ngày âm hôm nay, số ngày còn lại tới 23 tháng Chạp và Tết.
- Khám phá: tranh bà trao Sổ Nếp, thẻ Chương 1 với 8 chấm tiến độ, nút "Bắt đầu câu chuyện" (game chạy từ M2).
- Shop, Thư viện (Góc vỡ lẽ), Phòng của bạn: trang giữ chỗ, ghi rõ mốc nào sẽ làm.
- Màu sáng và tối tự đổi theo máy.

Lịch âm đã được kiểm tra với Tết 2024–2027, tháng 6 nhuận năm 2025 và Trung thu 2025. Đổi qua đổi lại 1.461 ngày (2024–2027) cũng không lệch ngày nào.
