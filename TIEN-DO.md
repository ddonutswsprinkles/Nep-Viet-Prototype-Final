# Nếp Việt · Tiến độ và bàn giao (cập nhật 08/12/2026)

File này để mở một cuộc trò chuyện mới với Claude mà không phải kể lại từ đầu. Chat mới: tải repo về, đọc file này và `HUONG-DAN.md`, rồi làm tiếp phần "Việc tiếp theo".

## 1. Dự án

- Prototype cho nhà đầu tư: cẩm nang tâm linh dân gian Việt Nam có game kể chuyện, ưu tiên điện thoại (mobile-first), có giao diện laptop.
- Web tĩnh: HTML, CSS, JS thuần, đổi trang bằng `#`. Nội dung chữ nằm trong `noi-dung/*.json`. Tiến độ người chơi lưu trên máy (localStorage).
- Chạy thử: `python3 -m http.server 8000` trong thư mục gốc repo, mở `http://localhost:8000`.
- Đăng web: đẩy lên nhánh `main`, GitHub Pages tự cập nhật sau khoảng 1–2 phút.
- **Mỗi lần đẩy main thì đồng bộ luôn trang artifacts "Nếp Việt"** (slug `0f38e8da-3b28-4a3a-9595-9d788b5651bc`, đang công khai): chỉ gửi các file đã đổi (`index.html`, `favicon.png`, `css/`, `js/`, `noi-dung/`, `anh/`), không gửi `tranh-goc/`, `tests/`, file `.md`. Đã chốt 08/12. Lấy danh sách file cần gửi bằng `git diff --name-only <commit đồng bộ gần nhất> HEAD`. **Đồng bộ gần nhất: commit `bf36a4f`** (08/12, bản artifacts `1796696427-0bf5`).

## 2. Cách làm việc với chủ dự án (bắt buộc)

- Trả lời bằng tiếng Việt, ngắn gọn. Vai trò: chuyên gia game web và đối tác thiết kế sản phẩm: hỏi, phản biện thẳng, gợi ý.
- Mỗi lượt hỏi tối đa 3–5 câu, mỗi câu 2–4 lựa chọn kèm ưu, nhược ngắn; phương án mình khuyên ghi "(mình khuyên)".
- Sau mỗi câu trả lời của chủ dự án, đề xuất 2–3 ý tưởng mới. Luôn kết thúc bằng một câu hỏi hoặc các lựa chọn.
- **Không sửa web khi chưa hỏi rõ cách làm** (để tiết kiệm token và tránh hiểu sai ý). Không code khi đặc tả chưa chốt.
- Làm từng mốc nhỏ chạy được. Sau mỗi mốc: tóm tắt, cách kiểm tra, 2–3 cải tiến.
- Đổi hướng thì đánh giá ảnh hưởng trước.
- Chữ do Claude viết thêm phải ghi rõ "chờ duyệt" (trong `ghiChu` / `ghiChuCau` của file JSON).

## 3. Tiến độ tổng (08/12)

| Phần | Tình trạng | Còn thiếu |
|---|---|---|
| Game Chương 1 (7 ải: 0–6) | Chơi được Ải 0–5 (6/7 ải, khoảng 85%) | Ải 6 Kết chương (chưa có đặc tả); tranh bờ ao để đi bộ (mục 5) |
| Chương 2–7 | Chỉ có đảo khóa trên bản đồ vòng năm | Kịch bản, tranh, trò chơi: chưa bắt đầu |
| Sổ Nếp | Chạy: dấu, dòng ghi, sổ chợ | Góc vỡ lẽ 9 ô còn là ô khóa giữ chỗ |
| Trang chủ | Xong: bản đồ điện thoại và laptop, post-it ngày âm, 8 ô Tiện ích, logo mới | Thẻ "Mở chương" thành banner sự kiện (ý tưởng, chưa chốt) |
| Tiện ích | Chạy 3/8: Lịch âm, Gieo quẻ, Lập kế hoạch | 5 ô "Sắp có" (M5): Văn khấn, Kiêng kỵ, Mâm lễ, Truyền thuyết, Hồ sơ huyền học |
| Thư viện | Xong theo mockup 13, 14 (08/12): thư phòng, 3 chương, 6 cuộn thư, trang đọc; nhãn "Mới" khi qua ải liên quan, nút chơi ải liên quan | Chữ 5 bài (nhóm gửi), ảnh gốc (mục 5) |
| Cửa hàng | Xong (08/12): 30 món nhóm gửi (`tranh-goc/cua-hang/`): 10 món trang trí bày trên kệ gỗ, 5 bộ trang phục có ảnh mặc trọn bộ, mục Giao diện (khăn vàng, khung đại diện); banner quạt đền Trần; mua bằng xu, "Còn thiếu N xu"; trang quà thật | Ảnh gốc quà thật; đặt trước quà thật (M7) |
| Ảnh xem trước link | `thumb.jpg` 1200×630 (bản đồ, logo, câu mời) cho trang artifacts và Zalo, Messenger | |
| Nhà | Xong theo mockup 21 (08/12): tab Phòng (đồ đã mua) và Diện mạo (Tủ đồ: món đã có gom theo bộ, mặc đủ 4 món thì hiện ảnh mặc trọn bộ, nút Mặc cả bộ); khung đại diện bọc avatar ở bìa Sổ Nếp | Ảnh từng món riêng lẻ (mục 5); bày đồ trong phòng |
| Lập kế hoạch | Xong theo mockup 05 (08/12), giữ dự chi, gợi ý theo dịp và tải .ics (có nhắc trước). Thẻ trên trang chủ đếm "Còn N ngày tới…" và có nút thêm nhanh việc gợi ý | |
| Hỏi Nếp Việt (chat AI) | Chưa làm | Mốc M5 |
| Âm thanh | Âm tạm tạo bằng Web Audio | Bản thu thật nếu nhóm có |

### Game Chương 1 "Dấu nếp đầu xuân" đã chơi được

- Ải 0 Nhập vai: avatar, hồ sơ, cảnh đi bộ ở cổng làng, nhận Sổ Nếp.
- Ải 1 Dọn bàn thờ: album ảnh, trò lau và đặt lại 8 món, Dấu Hỏi Q1.
- Ải 2 Sắm lễ: chợ làng đi bộ cùng Na; chọn bộ mũ, chọn 3 cá khỏe, chọn 3 loại quả; sổ chợ gạch món, phong bì trừ tiền; Hỏi Na 5 xu; Dấu Giữ G1.
- Ải 3 Làm mâm: điểm sáng trên ảnh mâm, 4 trò nấu (luộc gà có nắp nồi, gà vàng dần khi chín), bày mâm, ảnh mâm đăng nhóm gia đình; Dấu Hiểu H1.
- Ải 4 Làm lễ: đón bác Cả (2 nét mặt), bảng kiểm 7 ô (2 ô bẫy) trên tranh bàn thờ NEN-15, thắp nến và châm hương, khấn trong đầu, cắm hương theo thứ tự cả nhà, chờ hương tàn và bà kể chuyện ông Khôi, đồng hồ 10:30→11:00; Dấu Hiểu H2; nhận vàng mã.
- Ải 5 Tiễn ông Táo (08/12): mẹ đưa túi cá trong bếp; bố và Na đi bộ ra ao (đang đi trên tranh sân trước, xem mục 5); chọn bến trên tranh ao NEN-17 (xem ảnh cận cảnh từng chỗ); thả cá trên NEN-19 (kéo túi sát mặt nước, vuốt chậm để nghiêng, cá tự bơi ra, bỏ túi vào thùng rác); chọn chỗ hóa ở sân sau; hóa bộ mũ rồi 3 xấp vàng mã trong chậu sắt (lửa bùng rồi nhỏ dần, tro đọng lại), dội xô nước cho tắt; bà "Ông Táo về trời nhẹ nhàng rồi."; Dấu Giữ G2.

## 4. Việc tiếp theo (theo thứ tự)

1. **Ải 6 Kết chương** (chưa hỏi đặc tả): tối 23, bữa cơm (`anh/nen/c1-gian-nha-toi.webp`); bà đếm Dấu Nếp; mở hộp đồ cũ (`VAT-13`) với 3 vật (`VAT-14_01..03`, giấy để trắng, chữ do web viết); câu hỏi treo về chùa Đa ngày mùng Một; màn kết chương. Nội dung xem file "Hướng dẫn cách chơi Chặng 01" của nhóm.
2. Góc vỡ lẽ 9 ô trong Sổ Nếp (đang là ô khóa giữ chỗ). Đố nhanh hằng ngày (để mốc M5, làm cùng tiện ích Kiêng kỵ).
3. Âm thanh: đang là âm tạm; nếu nhóm thu tiếng thật (chợ quê, bếp củi, chuông) thì thay.

## 5. Ảnh cần nhóm vẽ và gửi lại

Khổ ghi dưới đây gấp đôi khổ trên mockup 1440px để nét trên màn đẹp. Ảnh tạm hiện tại cắt từ mockup bằng `tests/cat_tam_mockup.py`; có ảnh gốc thì lưu đè đúng tên file ở cột cuối.

**Game**

| Mã | Ảnh | Khổ | Mô tả | File |
|---|---|---|---|---|
| NEN-15 (sửa) | Bàn thờ đủ lễ | giữ nguyên 2400×1350 | Chỉ sửa ảnh thờ thành ông Khôi giống ảnh album Ải 1: tóc ngắn bạc, áo sơ mi, không râu, không khăn xếp. Giữ nguyên mọi chỗ khác để khỏi đo lại (web tự lật ngang tranh, nhóm không cần đổi chỗ lọ hoa). | `tranh-goc/bo-sung/NEN-15.jpg` |
| NEN-17b (mới) | Bờ ao làng để đi bộ | 2400×1200 | Đường đất ven ao nhìn ngang như NEN-17 nhưng chừa một dải đường đi phía trước (khoảng 1/4 dưới tranh trống, không có vật che), để bố và Na đi dọc bờ tới bến phía nam. Không chữ, không người. Hiện đang tạm cho đi bộ trên tranh sân trước. | `anh/nen/c1-bo-ao.webp` |

Ải 6 sẽ báo thêm tranh sau khi chốt đặc tả.

**Thư viện**

| Mã | Ảnh | Khổ | Mô tả | File |
|---|---|---|---|---|
| TV-01 | Banner thư phòng | 2688×520 | Thư phòng gỗ nhà Bắc Bộ: hai kệ sách hai bên (sách đóng chỉ, cuộn thư buộc dây, hộp gỗ), cửa sổ ở giữa nhìn ra ao sen, cầu đá, mái ngói. Không có chữ. | `anh/thu-vien/thu-phong.webp` |
| TV-02_01 | Cá chép tiễn Táo Quân | 1240×1146 | Cá chép đỏ vàng uốn mình giữa sóng nước xanh thẫm (như mockup, cần bản gốc). | `anh/thu-vien/ca-chep.webp` |
| TV-02_02 | Ngày giỗ trong mỗi gia đình | 1240×1146 | Mâm cơm giỗ trên bàn gỗ: bát cơm, đôi đũa, đĩa thức ăn, nén hương. | `anh/thu-vien/ngay-gio.webp` |
| TV-02_03 | Chuyện chiếc bánh chưng | 1240×1146 | Bánh chưng gói lá dong, buộc lạt, một chiếc cắt lộ nhân đậu thịt, trên mẹt tre. | `anh/thu-vien/banh-chung.webp` |
| TV-02_04 | Chén trà mời khách | 1240×1146 | Ấm trà men lam, chén nhỏ trên khay gỗ, cửa sổ gỗ phía sau. | `anh/thu-vien/chen-tra.webp` |
| TV-02_05 | Đèn sáng đêm rằm | 1240×1146 | Trăng tròn, đèn lồng, lá tre. Lưu ý: bài nằm ở Chương 3 Rằm tháng Giêng, nên tránh đèn ông sao (của Trung thu). | `anh/thu-vien/den-ram.webp` |
| TV-02_06 | Mâm quả nhà mình | 1240×1146 | Mâm ngũ quả. Lưu ý: ảnh mockup là mâm miền Nam (dừa, đu đủ, mãng cầu, xoài), còn làng Nếp ở Bắc Bộ: nhóm chọn mâm nào. | `anh/thu-vien/mam-qua.webp` |

Mỗi bài chỉ cần một tranh, giữ vật chính ở giữa: web tự lấy ô nhỏ ở danh sách từ tranh này (khi có tranh thì sửa `anhNho` trong `khu.json` trỏ về cùng file).

**Cửa hàng:** nhóm đã gửi đủ 30 món, ảnh mặc trọn bộ, banner và kệ gỗ (08/12). Còn: ảnh gốc bộ quà Cờ hội (QT-01, 1650×1666, đang cắt tạm từ mockup 04), ảnh khăn vàng và khung đại diện nền trong suốt 800×800 (đang cắt tạm từ mockup 21).

**Nhà · Tủ đồ** (không bắt buộc: mặc đủ bộ đã có ảnh trọn bộ; các lớp dưới đây chỉ cần nếu muốn mặc lẻ từng món)

| Mã | Ảnh | Khổ | Mô tả | File |
|---|---|---|---|---|
| NV-01_0 | Nhân vật không khăn | 690×1520 (gấp đôi khung `mit.webp` 345×760), PNG nền trong suốt | Đúng dáng, đúng chỗ đứng như `mit.webp` nhưng không quàng khăn vàng, để cởi khăn thì hình đổi theo. | `anh/nv/mit-khong-khan.webp` (khai báo `anhKhongDo` trong `khu.json` → `nha.dienMao`) |
| NV-01_02 | Lớp khăn vàng | 690×1520, PNG nền trong suốt | Chỉ vẽ chiếc khăn vàng, khớp cổ nhân vật. | `anh/nv/lop-khan-vang.webp` |

Khung đại diện là đồ giao diện, không mặc lên người, nên không cần lớp.

## 6. Chữ đang chờ duyệt

- Thư viện, Cửa hàng: tên bài, tên món, giá và chữ lấy từ mockup của nhóm (`khu.json` → `thuVien`, `shop`); chữ 5 bài còn lại chờ nhóm gửi.
- 20 câu vui kiểu Gen Z ở bản đồ các chương (`noi-dung/khu.json` → `chuong1.cauVui`).
- Gợi ý việc trong Lập kế hoạch (`noi-dung/ke-hoach.json`), 12 quẻ Gieo quẻ (`noi-dung/gieo-que.json`).
- Câu nối Claude viết thêm ở Ải 2–4 (`ghiChuCau` trong từng `moc-*.json`), giá tiền đi chợ (`chung.json` → `soCho`), ngày lễ trên trang Lịch (`khu.json` → `lich.le`).

## 7. Các quyết định đã chốt (để khỏi hỏi lại)

- Menu laptop: Trang chủ, Khám phá, Thư viện, Cửa hàng, Nhà (không có "Tiện ích"). Điện thoại: tab Tiện ích cuộn tới mục Tiện ích trên trang chủ.
- Câu vui (hộp thoại nhân vật) chỉ ở bản đồ các chương, không ở đường ải.
- Người chơi ẩn trong cảnh đi bộ (máy quay là mắt người chơi).
- Chấm sao: 0 lỗi 3 sao, 1–2 lỗi 2 sao, nhiều hơn 1 sao. Ải 2 tính tối đa 1 lỗi mỗi trò. Bốn trò nấu không tính lỗi.
- Ải 2: câu "Hai mũ ông, một mũ bà" của ông Khang nói sau khi chọn đúng (lệch file, đã chốt).
- Ải 4: bảng kiểm thêm 2 ô bẫy "Cá chép kho", "Thanh long" (lệch file, đã chốt); giờ ngọ chỉ là mốc truyện.
- Nhãn Khám phá vẽ trên bản đồ trang chủ: chỉ bỏ ở tranh laptop (có nút "Vào khám phá", vòng sáng gợi ý ở nút); tranh điện thoại giữ nhãn và vòng sáng. Không tự xóa chữ bằng code (bị nhòe), nhóm gửi tranh sạch.
- Tranh bản đồ laptop không có chữ: web tự vẽ nhãn Nếp Nhà (nền xám, ổ khóa), Thư viện, Shop; nhãn nảy khi chạm.
- Logo: mũ đỏ + chữ "Nếp Việt" một dòng cắt từ logo gốc (`tranh-goc/logo/`), bản chữ kem cho màu tối; dùng ở thanh trên điện thoại, menu laptop, biểu tượng tab (hình mũ). Không đặt ở màn mở cổng.
- Ải 4 bàn thờ: dùng nguyên tranh NEN-15 (mâm vẽ sẵn, không ghép mâm của Ải 3). Web chỉ thêm lửa nến, vùng sáng và điểm chạm. Ảnh thờ phải là ông Khôi (nhóm sửa tranh).
- Luộc gà: nắp tự đậy, rung khi sôi, tự mở; gà sống nhạt màu, chín thì vàng dần. Không thêm thao tác.
- Bác Cả: NV-09_02 (xem lịch) lúc hỏi giờ ở sân trước, NV-09_03 (cười) lúc "Xong rồi.". Hộp nhắc ô bẫy chỉ có tên, không có hình.
- Thư viện: chia theo chương của game (Chương 1 Dấu nếp đầu xuân, Chương 2 Mùng Một chùa Đa, Chương 3 Rằm tháng Giêng), mỗi chương 2 bài lấy từ mockup; mở hết, không khóa. Chữ bài do nhóm gửi; bài chưa có chữ hiện "Đang viết". Góc vỡ lẽ 9 thẻ chỉ còn trong Sổ Nếp.
- Cửa hàng: 30 món của nhóm (tên, giá demo, nhãn theo `tranh-goc/cua-hang/Danh-muc.csv`); bỏ bình đào, tranh cá đôi, đèn lụa, áo ngũ thân; giữ khăn vàng (có sẵn) và khung đại diện ở mục Giao diện. Mua thật bằng xu, lưu trên máy (`TrangThai.muaDo`). Tủ đồ: mỗi chỗ mặc (áo, quần, đai, đầu, khoác, vai, khăn, cầm tay, khung) một món; mặc đủ 4 món của một bộ thì hiện ảnh mặc trọn bộ. Quà thật là mẫu đề xuất: nút "Chọn sản phẩm" mở thẻ "Đặt trước sắp mở".
- Ải 5 (08/12): mẹ đưa túi cá ở bếp; hóa bộ mũ trước rồi 3 xấp vàng mã, cuối cùng dội xô nước; tranh NEN-17 không có lối đi nên cảnh đi bộ tạm làm trên tranh sân trước, NEN-17 dùng làm bảng chọn bến (chờ tranh NEN-17b).
- **Cốt truyện Chương 1 giữ như cũ** (đã chốt 08/12): không làm theo file "NẾP VIỆT Chặng 1. Giữ lửa tiễn táo.xlsx" của nhóm.
- Lập kế hoạch (mockup 05): lịch hẹn bên trái, form bên phải, dự chi và tải .ics ở dưới, gợi ý theo dịp ở cuối; "Nhắc trước" thành lời nhắc trong file .ics.
- Nhà: 2 tab Phòng (`#nha`) và Diện mạo (`#nha/dien-mao`). Tủ đồ dùng tranh nhân vật người chơi; mỗi món đồ nhóm vẽ thành lớp trong suốt khớp khung tranh nhân vật. Món mặc lấy từ Cửa hàng (tab Trang phục), mỗi chỗ (áo, khăn, khung) một món.
- Thư viện: bài gắn ải (`ai` trong `khu.json`); qua ải đó mà chưa mở bài thì cuộn thư hiện "Mới". Cuối bài có nút chơi ải liên quan (mở đường ải Chương 1); bài của chương chưa mở thì nút dẫn về bản đồ các chương.
- Mockup mới vẫn có mục "Tiện ích" trên menu laptop và logo cũ: giữ menu không có Tiện ích và logo mới. Nút "Hỏi Nếp Việt" để mốc M5.
- Bàn thờ trong album (Ải 1) và bàn thờ thật: dùng NEN-06 và 8 món VAT-01; NEN-04 nhìn xa giữ nguyên.
- Đông bình tây quả (chốt 08/12): người đứng nhìn vào thấy lọ hoa bên phải, đĩa quả bên trái. Tranh nhóm vẽ ngược nên web lật ngang NEN-06 (`ban-tho-trong`), ALB-01, 02 (`nam-ngoai`, `hai-nam`), NEN-15 (`ban-tho-du-le`, lật trong `tests/xu_ly_tranh_bo_sung.py`) và bút chì; tọa độ Ải 1 (`js/ban-tho.js`) và Ải 4 (`js/le-cung.js`) đã soi gương theo. Ảnh ông Khôi ALB-03 và NEN-04 giữ nguyên.

## 8. Kỹ thuật cần biết

- `js/game.js`: chạy kịch bản `noi-dung/chang1/moc-N.json`. Mỗi bước có `loai`; danh sách loại ở đầu file. Cảnh đi lại (`kieu: "di"`), máy quay `khung: [x, y, z]`.
- `js/ban-tho.js` (dọn bàn thờ, bày mâm), `js/tro-nho.js` (đi chợ, nấu), `js/le-cung.js` (Ải 4), `js/tien-tao.js` (Ải 5: chọn chỗ, thả cá, hóa vàng), `js/kham-pha.js` (bản đồ), `js/lich.js`, `js/ke-hoach.js`, `js/gieo-que.js`, `js/am-thanh.js`, `js/trang-thai.js` (lưu tiến độ: `TrangThai.lay()`).
- Mở khóa ải trên đường ải: `noi-dung/khu.json` → `chuong1.choiDuoc` (đang `[0,1,2,3,4,5]`).
- Kiểm tra tự động (Playwright + Chrome): `python3 tests/kiem_tra_m3b.py laptop` hoặc `dt`. Thêm `START=5` để nhảy thẳng tới Ải 5. Ảnh chụp lưu ở `tests/anh-chup/` (không đưa lên repo). Lỗi bình thường khi chạy trong máy không có mạng: tải font Google, favicon 404.
- Thư viện và Cửa hàng: `js/app.js` (`veThuVien`, `veBaiDoc`, `veShop`, `veQuaThat`, `xemDo`), `css/thu-vien-tiem.css`. Nhà: `veNha`, `ganNha` trong `js/app.js`, `css/ke-hoach-nha.css` (cùng Lập kế hoạch). Ảnh bìa: `python3 tests/anh_bia.py`. Trang đọc `#thu-vien/<id bài>`, trang quà thật `#shop/qua-that`. Mockup gốc ở `tranh-goc/mockup/`.
- Tranh gốc cho phần còn lại ở `tranh-goc/` (đợt 4 và 8 ảnh bổ sung). Tranh gốc đợt 1–3 không nằm trong repo; bản WebP đã dùng ở `anh/`.
