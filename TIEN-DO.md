# Nếp Việt · Tiến độ và bàn giao (cập nhật 08/12/2026)

File này để mở một cuộc trò chuyện mới với Claude mà không phải kể lại từ đầu. Chat mới: tải repo về, đọc file này và `HUONG-DAN.md`, rồi làm tiếp phần "Việc tiếp theo".

## 1. Dự án

- Prototype cho nhà đầu tư: cẩm nang tâm linh dân gian Việt Nam có game kể chuyện, ưu tiên điện thoại (mobile-first), có giao diện laptop.
- Web tĩnh: HTML, CSS, JS thuần, đổi trang bằng `#`. Nội dung chữ nằm trong `noi-dung/*.json`. Tiến độ người chơi lưu trên máy (localStorage).
- Chạy thử: `python3 -m http.server 8000` trong thư mục gốc repo, mở `http://localhost:8000`.
- Đăng web: đẩy lên nhánh `main`, GitHub Pages tự cập nhật sau khoảng 1–2 phút.
- **Mỗi lần đẩy main thì đồng bộ luôn trang artifacts "Nếp Việt"** (slug `0f38e8da-3b28-4a3a-9595-9d788b5651bc`, đang công khai): chỉ gửi các file đã đổi (`index.html`, `favicon.png`, `css/`, `js/`, `noi-dung/`, `anh/`), không gửi `tranh-goc/`, `tests/`, file `.md`. Đã chốt 08/12. Lấy danh sách file cần gửi bằng `git diff --name-only <commit đồng bộ gần nhất> HEAD`. **Đồng bộ gần nhất: commit `0c365c2`** (08/12).

## 2. Cách làm việc với chủ dự án (bắt buộc)

- Trả lời bằng tiếng Việt, ngắn gọn. Vai trò: chuyên gia game web và đối tác thiết kế sản phẩm: hỏi, phản biện thẳng, gợi ý.
- Mỗi lượt hỏi tối đa 3–5 câu, mỗi câu 2–4 lựa chọn kèm ưu, nhược ngắn; phương án mình khuyên ghi "(mình khuyên)".
- Sau mỗi câu trả lời của chủ dự án, đề xuất 2–3 ý tưởng mới. Luôn kết thúc bằng một câu hỏi hoặc các lựa chọn.
- **Không sửa web khi chưa hỏi rõ cách làm** (để tiết kiệm token và tránh hiểu sai ý). Không code khi đặc tả chưa chốt.
- Làm từng mốc nhỏ chạy được. Sau mỗi mốc: tóm tắt, cách kiểm tra, 2–3 cải tiến.
- Đổi hướng thì đánh giá ảnh hưởng trước.
- Chữ do Claude viết thêm phải ghi rõ "chờ duyệt" (trong `ghiChu` / `ghiChuCau` của file JSON).

## 3. Đã xong (khoảng 65% Chương 1)

- Trang chủ (bản đồ làng, post-it ngày âm, 8 ô Tiện ích), Thư viện, Cửa hàng, Nhà: phần lớn là trang giữ chỗ.
- Tiện ích chạy được: Lịch âm "Lịch làng Nếp" (`js/lich.js`, lịch xé từng tháng), Gieo quẻ (1 quẻ miễn phí mỗi ngày, quẻ thêm 5 xu, tranh UI-05), Lập kế hoạch (`js/ke-hoach.js`, tải file .ics).
- Khám phá: bản đồ các chương (vòng năm, 7 đảo) và đường ải Chương 1 (7 mốc; tranh luôn cao bằng khung để thấy đủ mốc).
- Game Chương 1 "Dấu nếp đầu xuân", chơi được từ Ải 0 tới Ải 4:
  - Ải 0 Nhập vai: avatar, hồ sơ, cảnh đi bộ ở cổng làng, nhận Sổ Nếp.
  - Ải 1 Dọn bàn thờ: album ảnh, trò lau và đặt lại 8 món, Dấu Hỏi Q1.
  - Ải 2 Sắm lễ: chợ làng đi bộ cùng Na; chọn bộ mũ, chọn 3 cá khỏe, chọn 3 loại quả; sổ chợ gạch món, phong bì trừ tiền; Hỏi Na 5 xu; Dấu Giữ G1.
  - Ải 3 Làm mâm: điểm sáng trên ảnh mâm, 4 trò nấu, bày mâm, ảnh mâm đăng nhóm gia đình; Dấu Hiểu H1.
  - Ải 4 Làm lễ: đón bác Cả, bảng kiểm 7 ô (2 ô bẫy), thắp nến và châm hương, khấn trong đầu, cắm hương theo thứ tự cả nhà, chờ hương tàn và bà kể chuyện ông Khôi (hộp đồ cũ lóe sáng), đồng hồ 10:30→11:00; Dấu Hiểu H2; nhận vàng mã.
- Ải 4 dùng tranh bàn thờ đủ lễ NEN-15 (bỏ bản ghép); bác Cả có 2 nét mặt. Trò luộc gà có nắp nồi và gà đổi màu khi chín.
- Âm thanh nền tạo bằng Web Audio (`js/am-thanh.js`), có nút loa tắt/bật.

## 4. Việc tiếp theo (theo thứ tự)

1. **Trang chủ laptop: xong (08/12).** Tranh bản đồ laptop mới (vẽ lại, không có chữ) ở `tranh-goc/ban-do/`; vùng chạm 4 đảo đo lại; nhãn Nếp Nhà, Thư viện, Shop do web vẽ (chữ ở `trang-chu.json` → `dao`). Logo mới (mũ đỏ, chữ 1 dòng, có bản cho màu tối) ở thanh trên điện thoại, menu laptop và biểu tượng tab.
2. **8 ảnh bổ sung: đã lắp (08/12).** Còn chờ nhóm sửa ảnh thờ trong `NEN-15` thành ông Khôi (giống ảnh album ở Ải 1: tóc ngắn, áo sơ mi, không râu). Có tranh thì lưu đè `tranh-goc/bo-sung/NEN-15.jpg` rồi chạy `python3 tests/xu_ly_tranh_bo_sung.py`; nếu bố cục đổi thì đo lại `NEN_BT`, `VUNG`, `CHO` trong `js/le-cung.js`. Sân sau `anh/nen/c1-san-sau.webp` và thùng rác `anh/vat/thung-rac.webp` đã nén sẵn cho Ải 5.
3. **Ải 5 Tiễn ông Táo** (đặc tả đã chốt):
   - Bối cảnh: chiều 23, ao làng và sân sau. Nhiệm vụ "Thả cá và hóa vàng đúng chỗ, đúng cách".
   - Bố và Na cùng đi bộ ra ao (cảnh đi lại, dùng lại cách của Ải 0 và Ải 2).
   - Chọn chỗ thả cá trên `NEN-17` (ao nhìn ngang): 3 điểm sáng, chạm điểm nào thì xem ảnh cận cảnh `NEN-18_01` (bến phía nam, đúng), `NEN-18_02` (góc gần cống), `NEN-18_03` (gần nhà văn hóa). Chọn sai: bố nói "Chỗ này nước đục, cá khó sống đấy cháu.", chọn lại, tính 1 lỗi.
   - Thả cá trên `NEN-19`: kéo túi cá (`anh/vat/tui-ca.webp`) tới sát mặt nước, vuốt để nghiêng cho 3 con cá tự bơi ra, rồi kéo túi tới thùng rác (`VAT-12_01` mới). Sai (đổ ào hoặc buông túi xuống ao): bố nói "Túi mà xuống ao thì ao khổ.", nhặt túi làm lại, tính 1 lỗi.
   - Sân sau `NEN-20`: bố nói "Bố chuẩn bị sẵn đồ rồi, con chọn chỗ hóa nhé". 3 chỗ: sân gạch có chậu sắt (đúng), cạnh đống củi khô (chậu nhựa), gần hiên nhà (rổ nhựa). Sai: "Chỗ đó không được.", tính 1 lỗi.
   - Hóa vàng trên `NEN-21` (chậu sắt cận cảnh, lửa do web làm): mỗi lần chạm thả một xấp, lửa bùng lên rồi nhỏ dần. Thả khi lửa còn to thì bố nhắc, không tính lỗi.
   - Kết: bà "Ông Táo về trời nhẹ nhàng rồi.", Dấu Giữ G2. Sổ Nếp ghi: "Cá thả ở bến phía nam ao làng, bỏ túi nilon mang về. Vàng mã hóa ở sân sau, xa nhà. Cần có sẵn chậu sắt và xô nước." Chấm sao như các ải khác.
   - Ý tưởng chưa duyệt: đầu Ải 5 mẹ đưa lại túi cá đã cất trong bếp (túi cá đã rời túi đồ ở cuối Ải 2).
4. **Ải 6 Kết chương** (chưa hỏi đặc tả): tối 23, bữa cơm (`anh/nen/c1-gian-nha-toi.webp`); bà đếm Dấu Nếp; mở hộp đồ cũ (`VAT-13`) với 3 vật (`VAT-14_01..03`, giấy để trắng, chữ do web viết); câu hỏi treo về chùa Đa ngày mùng Một; màn kết chương. Nội dung xem file "Hướng dẫn cách chơi Chặng 01" của nhóm.
5. Góc vỡ lẽ 9 ô trong Sổ Nếp (đang là ô khóa giữ chỗ). Đố nhanh hằng ngày (để mốc M5, làm cùng tiện ích Kiêng kỵ).
6. Âm thanh: đang là âm tạm; nếu nhóm thu tiếng thật (chợ quê, bếp củi, chuông) thì thay.

## 5. Chữ đang chờ duyệt

- 20 câu vui kiểu Gen Z ở bản đồ các chương (`noi-dung/khu.json` → `chuong1.cauVui`).
- Gợi ý việc trong Lập kế hoạch (`noi-dung/ke-hoach.json`), 12 quẻ Gieo quẻ (`noi-dung/gieo-que.json`).
- Câu nối Claude viết thêm ở Ải 2–4 (`ghiChuCau` trong từng `moc-*.json`), giá tiền đi chợ (`chung.json` → `soCho`), ngày lễ trên trang Lịch (`khu.json` → `lich.le`).

## 6. Các quyết định đã chốt (để khỏi hỏi lại)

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
- Bàn thờ trong album (Ải 1) và bàn thờ thật: dùng NEN-06 và 8 món VAT-01; NEN-04 nhìn xa giữ nguyên.

## 7. Kỹ thuật cần biết

- `js/game.js`: chạy kịch bản `noi-dung/chang1/moc-N.json`. Mỗi bước có `loai`; danh sách loại ở đầu file. Cảnh đi lại (`kieu: "di"`), máy quay `khung: [x, y, z]`.
- `js/ban-tho.js` (dọn bàn thờ, bày mâm), `js/tro-nho.js` (đi chợ, nấu), `js/le-cung.js` (Ải 4), `js/kham-pha.js` (bản đồ), `js/lich.js`, `js/ke-hoach.js`, `js/gieo-que.js`, `js/am-thanh.js`, `js/trang-thai.js` (lưu tiến độ: `TrangThai.lay()`).
- Mở khóa ải trên đường ải: `noi-dung/khu.json` → `chuong1.choiDuoc` (đang `[0,1,2,3,4]`).
- Kiểm tra tự động (Playwright + Chrome): `python3 tests/kiem_tra_m3b.py laptop` hoặc `dt`. Thêm `START=4` để nhảy thẳng tới Ải 4. Ảnh chụp lưu ở `tests/anh-chup/` (không đưa lên repo). Lỗi bình thường khi chạy trong máy không có mạng: tải font Google, favicon 404.
- Tranh gốc cho phần còn lại ở `tranh-goc/` (đợt 4 và 8 ảnh bổ sung). Tranh gốc đợt 1–3 không nằm trong repo; bản WebP đã dùng ở `anh/`.
