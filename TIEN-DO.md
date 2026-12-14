# Nếp Việt · Tiến độ và bàn giao (cập nhật 14/12/2026)

File này để mở một cuộc trò chuyện mới với Claude mà không phải kể lại từ đầu. Chat mới: tải repo về, đọc file này và `HUONG-DAN.md`, rồi làm tiếp phần "Việc tiếp theo".

## 1. Dự án

- Prototype cho nhà đầu tư: cẩm nang tâm linh dân gian Việt Nam có game kể chuyện, ưu tiên điện thoại (mobile-first), có giao diện laptop.
- Web tĩnh: HTML, CSS, JS thuần, đổi trang bằng `#`. Nội dung chữ nằm trong `noi-dung/*.json`. Tiến độ người chơi lưu trên máy (localStorage).
- Chạy thử: `python3 -m http.server 8000` trong thư mục gốc repo, mở `http://localhost:8000`.
- Đăng web: đẩy lên nhánh `main`, GitHub Pages tự cập nhật sau khoảng 1–2 phút.
- **Mỗi lần đẩy main thì đồng bộ luôn trang artifacts "Nếp Việt"** (slug `0f38e8da-3b28-4a3a-9595-9d788b5651bc`, đang công khai): chỉ gửi các file đã đổi (`index.html`, `favicon.png`, `css/`, `js/`, `noi-dung/`, `anh/`), không gửi `tranh-goc/`, `tests/`, file `.md`. Đã chốt 08/12. Lấy danh sách file cần gửi bằng `git diff --name-only <commit đồng bộ gần nhất> HEAD`. **Đồng bộ gần nhất: commit `dfe2c9a`** (14/12, bản artifacts `1797240424-9f5e`).
- **Làm bằng tài khoản Claude khác** (chốt 08/12): chỉ đẩy main, **không đồng bộ artifacts**, xem web ở GitHub Pages https://ddonutswsprinkles.github.io/Nep-Viet-Prototype-Final/. Trang artifacts chỉ tài khoản Claude đã tạo ra nó mới cập nhật được. Khi quay lại tài khoản đó thì đồng bộ một lượt phần chênh từ commit đồng bộ gần nhất ở trên tới HEAD (cách lấy danh sách file như trên), rồi ghi lại commit đồng bộ mới.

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
| Game Chương 1 (7 ải: 0–6) | **Đang làm lại theo cốt truyện mới** (bản thiết kế Chặng 1 của nhóm, chốt 14/12). Đợt 1 xong (14/12): hệ thống chung, Ải 0 (giao việc mới, Hòa khí), Ải 1 Bàn thờ Na đã dọn, Ải 2 Sạp hàng mã. Đợt 2 xong (14/12): Ải 3 Mâm cho ông Táo, Ải 4 Thầy cúng đến muộn. Đợt 3 xong (14/12): Ải 5 Ao không như mọi năm, Ải 6 Sổ tay Nếp; **chơi trọn Ải 0–6** | Chữ Claude viết đợt 2, 3 chờ duyệt (DUYET.md mục O, P) |
| Chương 2–7 | Chỉ có đảo khóa trên bản đồ vòng năm | Kịch bản, tranh, trò chơi: chưa bắt đầu |
| Sổ Nếp | Chạy: 16 dấu (Hiểu 5, Hỏi 5, Giữ 6), dòng ghi có nhãn phạm vi (Cả nước, Phổ biến, Tùy vùng, Nhà mình, Đã kiểm, Các nguồn khác nhau), Túi đồ, Góc vỡ lẽ 10 thẻ (mở khi lật thẻ ở cuối ải; hiện Tưởng là, Bạn đã chọn, Hóa ra, nguồn) | Sổ tay 4 tab (đợt 3) |
| Trang chủ | Xong: bản đồ điện thoại và laptop, post-it ngày âm, 8 ô Tiện ích, logo mới; banner sự kiện Khai ấn đền Trần thay thẻ Chương 1 (chạm hiện thẻ Sắp mở, nút sang quà Cờ hội); ô Lịch âm "D-N tới ông Táo" (08/12); thẻ Sắp mở có nút Nhắc tôi (file .ics đêm 14 tháng Giêng, báo trước 1 ngày và 2 giờ); nút chat ẩn khi đang cuộn trang | Làm sự kiện đền Trần thật (chưa có đặc tả) |
| Tiện ích | Chạy 5/8: Lịch âm, Gieo quẻ, Lập kế hoạch; Văn khấn và Mâm lễ mở trang 7, trang 5 của Cẩm nang Chặng 1 (08/12) | 3 ô "Sắp có" (M5): Kiêng kỵ, Truyền thuyết, Hồ sơ huyền học |
| Thư viện | Xong theo mockup 13, 14 (08/12): thư phòng, 3 chương, 6 cuộn thư, trang đọc; cuốn Cẩm nang Chặng 1 "Giữ lửa tiễn Táo" 10 trang ở đầu Chương 1 (mục lục, lật trang, ô đánh dấu đi chợ, thêm việc vào Lập kế hoạch, sao chép văn khấn, hỏi đáp); nhãn "Mới" khi qua ải liên quan, nút chơi ải liên quan | Chữ 5 bài (nhóm gửi). Ảnh gốc TV-01, TV-02_01..06 đã lắp (08/12) |
| Cửa hàng | Xong (08/12): 30 món nhóm gửi (`tranh-goc/cua-hang/`): 10 món trang trí bày trên kệ gỗ, 5 bộ trang phục có ảnh mặc trọn bộ, mục Giao diện (khăn vàng, khung đại diện); banner quạt đền Trần; mua bằng xu, "Còn thiếu N xu"; trang quà thật | Đặt trước quà thật (M7). Ảnh gốc khăn vàng, khung, QT-01 đã lắp (08/12) |
| Ảnh xem trước link | `thumb.jpg` 1200×630 (bản đồ, logo, câu mời) cho trang artifacts và Zalo, Messenger | |
| Nhà | Xong theo mockup 21 (08/12): tab Phòng (đồ đã mua) và Diện mạo (Tủ đồ: món đã có gom theo bộ, mặc đủ 4 món thì hiện ảnh mặc trọn bộ, nút Mặc cả bộ); khung đại diện bọc avatar ở bìa Sổ Nếp | Lớp khăn vàng đã lắp (nền Tủ đồ là NV-01_0, xem mục 5). Bày đồ trong phòng xong (08/12): chỗ đặt sẵn cho 10 món, chạm để bày, tương tác theo mô tả của nhóm, ban ngày / buổi tối, lưu ảnh phòng, thử đặt từ Tiệm | Tranh NHA-01, NHA-02 (mục 5) |
| Lập kế hoạch | Xong theo mockup 05 (08/12), giữ dự chi, gợi ý theo dịp và tải .ics (có nhắc trước; trên trang artifacts dùng quyền tải file `downloads`, người xem bấm đồng ý). Thẻ trên trang chủ đếm "Còn N ngày tới…" và có nút thêm nhanh việc gợi ý | |
| Hỏi Nếp Việt (chat AI) | Chạy (08/12): nút tròn ở mọi trang trừ lúc chơi game, hộp chat nhỏ có 3 câu gợi ý. Trên trang artifacts Claude trả lời (người xem bấm đồng ý lần đầu); trên GitHub Pages trả lời bằng 15 câu soạn sẵn (8 câu Claude viết, 7 câu Hỏi nhanh đáp gọn của cẩm nang) kèm link bản có AI | |
| Âm thanh | Âm tạm tạo bằng Web Audio | Bản thu thật nếu nhóm có |

### Game Chương 1 "Dấu nếp đầu xuân" bản làm lại (14/12)

Làm theo bản thiết kế "Chặng 1 · Dấu nếp đầu xuân" của nhóm (trang artifacts nhóm gửi 14/12): người chơi không chép ảnh hay sổ mà tự phân biệt điều cả nước giống nhau, điều khác theo vùng, nếp riêng của nhà; hỏi đúng người; tỉnh táo trước người bán. Đúng sai chỉ báo ở cuối ải. Ba loại Dấu chấm ở cuối ải (16 dấu cả chặng). Thanh Hòa khí 3 nấc (mất nấc khi làm đúng mà gạt người nhà đi; chỉ đổi lời thoại, không làm thua). Na hỏi "vì sao" cuối mỗi ải. Thẻ vỡ lẽ lật ở cuối ải, vào Góc vỡ lẽ.

- Ải 0 Nhập vai: giữ bản cũ; thêm bà giới thiệu Hòa khí (thanh hiện ở góc trên từ đây), giao việc mới "Kiểm lại bàn thờ Na đã dọn · Bà chỉ trả lời được 3 câu".
- Ải 1 Bàn thờ Na đã dọn: Na khoe video, cô Thu cắm bó hương; album 3 ảnh không đủ để chép (năm ngoái chụp cận, hai năm trước lóa đèn, ảnh cũ có ông ố một góc, điểm sáng lọ hoa bên phải là mảnh vỡ lẽ); lau bụi (vuốt, kéo bát hương thì bật về và bà nhắc); kiểm 6 chỗ (Giữ nguyên, Sửa lại, Bỏ đi, nhãn số xáo mỗi lần), 3 lượt hỏi bà; bà xem lại từng chỗ, bàn thờ tự về đúng nếp; Na hỏi; lật thẻ 1, 2; bà đóng Dấu H1 Q1 G1; sao theo số dấu.
- Ải 2 Sạp hàng mã: sổ chợ nhòe, bố đã mua cá; anh Tú bán, ông Khang ngồi góc sạp; 10 món (xáo chỗ), giỏ không giới hạn tiền, vàng mã 1 hay 5 tập, mũ đỏ hay vàng (gấp đôi); tranh Táo quân trên vách phóng to; hỏi ông Khang 1 lần (hiện câu anh Tú và câu ông Khang cạnh nhau); trả tiền không báo đúng sai; Na hỏi; lật thẻ 3; 40 xu. Dấu Ải 2 (H2 Q2 G2) bà đóng khi mở túi ở đầu Ải 3.
- Ải 3 Mâm cho ông Táo (đợt 2): bà mở túi đồ lễ (từng món lên mâm hoặc vào khay riêng với nhãn Cần, Không sai nhưng thừa, Tùy vùng, Tránh; tính tiền mua thừa; thiếu bộ hai ông một bà thì Na đi đổi, thiếu áo hia thì bà nhắc), bà đóng Dấu Ải 2, lật thẻ 4, 5; bày ở đâu (bếp, ban thờ riêng, trên nhà); nói lý do với mẹ (chỉ khi chọn trên nhà; "vì bà bảo" mất 1 nấc Hòa khí); điện thoại cô Thu (tin nhắn quán xác nhận mâm 8 món, bài VOV diễn đạt lại, vuốt tới cuối mới tính đã đọc); chốt mâm 4 lựa chọn, lối thứ ba mở khi đã đọc hết bài; cảnh bàn thờ đã bày lễ; Na hỏi; lật thẻ 6, 7; Dấu H3 Q3 G3.
- Ải 4 Thầy cúng đến muộn (đợt 2): đồng hồ 11:00, 11:10 thầy gọi; xếp 5 câu nói vào 3 ô, hỏi bà 1 lần, chốt rồi mới hiện đúng sai; chốt cách làm lễ (đợi thầy thì đồng hồ 13:15), điện thoại cô Thu mở lối thứ ba bác Cả khấn; chọn đúng 3/6 ý khấn; thắp hương, cắm hương giữ bản cũ; lúc hương cháy hiện 3 câu khấn (người khấn theo lựa chọn) rồi lời bà kể về ông Khôi và hộp trên tủ; Na hỏi; lật thẻ 8, 9; bác Cả "Xong rồi."; Dấu Q4 Q5 H4.
- Ải 5 Ao không như mọi năm (đợt 3): hóa vàng trước ở sân sau (món theo túi đồ lễ; đồ không phải cho ông Táo ở khay "Để riêng", chạm thì bố chặn lại, chạm đồ Tránh mất Dấu G6; mua 5 tập vàng mã thì bố ho, Na cay mắt); bà dặn thả bến nam; bố đưa túi cá; đi dọc bờ ao; bến nam nước đục, con cá yếu đã chết; xem 3 chỗ (bến nam có cá chết dạt bờ, bến sông dưới chân cầu có thuyền chờ vớt, hồ chùa làng), xem đủ mới chọn; chốt chỗ thả (nút Hỏi bố mở lối thứ ba: hồ chùa, gọi video cho bà); thả 2 cá giữ thao tác bản cũ; xử lý con cá chết; thẻ Ngoài đời 3 tin thật; Na hỏi; lật thẻ 10; Dấu G4 G5 G6 H5.
- Ải 6 Sổ tay Nếp (đợt 3): bữa cơm tối; bà đếm Dấu theo 3 loại (Hiểu 5, Hỏi 5, Giữ 6), danh hiệu theo loại cao nhất (Người hiểu nếp, Người hỏi đến cùng, Người giữ lửa), lời kết theo Hòa khí, nút Lưu thẻ thành ảnh (JPG 1080×1350); hộp của ông giữ nguyên bản cũ; Sổ Nếp mở thành Sổ tay 4 tab (Bạn đã vỡ lẽ, Bẫy ở sạp hàng mã có lọc và tiền mua thừa, Nếp nhà mình có ô "Nhà bạn thì sao?" lưu trên máy, Biết thêm 11 mục có nguồn, ngày 23 tháng Chạp lần tới tự tính); nút Nhắc tôi trước 23 tháng Chạp lần tới (.ics, báo trước 3 ngày và 1 ngày); màn Hết chương. Sổ tay cũng ở Thư viện (`#thu-vien/so-tay-1`, cuộn thư thứ hai của Chương 1).
- Tiến độ lưu bản cũ (v2) tự đổi sang v3: xóa tiến độ Chương 1, giữ hồ sơ, avatar, xu, kim cương, đồ đã mua, Nhà.

## 4. Việc tiếp theo (theo thứ tự)

1. Chờ duyệt chữ mục O, P; nhóm đối chiếu phần diễn đạt lại bài VOV, VnExpress (O8, O11).
2. (Đã xong 14/12, giữ để tra) Đợt 3: Ải 5 Ao không như mọi năm (hóa vàng trước, ao đục, 3 chỗ thả mới, cá chết, thẻ Ngoài đời), Ải 6 Sổ tay Nếp (đếm 16 dấu theo 3 loại, danh hiệu, lời kết theo Hòa khí, hộp của ông giữ nguyên, Sổ tay 4 tab trong Thư viện), rà cả chương, mở lại `choiDuoc` đủ 0–6.
3. Chương 2 "Mùng Một, chùa Đa": khóa, chờ chủ dự án.

## 5. Ảnh cần nhóm vẽ và gửi lại

Khổ ghi dưới đây gấp đôi khổ trên mockup 1440px để nét trên màn đẹp. Ảnh tạm hiện tại cắt từ mockup bằng `tests/cat_tam_mockup.py`; có ảnh gốc thì lưu đè đúng tên file ở cột cuối.

**Game:** đủ tranh cho Chương 1. Đợt 6 (08/12, `tranh-goc/dot-6/`): VAT-13b hộp đóng, VAT-14_02b mặt dưới thước, KC-01 thẻ Chương 2, đã lắp (`tests/xu_ly_tranh_5.py`; hộp mở và hộp đóng cắt chung một khung).

Đã lắp 08/12 (đợt 5, `tranh-goc/dot-5/`, nén bằng `tests/xu_ly_tranh_5.py`): NEN-15 sửa ảnh thờ ông Khôi (bố cục giữ nguyên, không phải đo lại), NEN-17b bờ ao, TV-01, TV-02_01..06, khăn vàng, khung đại diện, QT-01, NV-01_0, NV-01_02.

**Nhà · Phòng** (web đang vẽ tạm; có tranh thì lưu file rồi thêm trường ghi ở cột cuối, trong `khu.json` → `nha.phong.bay`)

| Mã | Ảnh | Khổ | Mô tả | File |
|---|---|---|---|---|
| NHA-01 | Bánh in khuôn cá chép | 400×240, PNG nền trong suốt | Chiếc bánh hình cá chép in từ khuôn gỗ (món SHOP-03), vàng nâu, nhìn hơi nghiêng như đặt trên bàn. Hiện cạnh khuôn khi chạm. | `anh/nha/banh-ca-chep.webp` (thêm `"anhBanh"`) |
| NHA-02 | Hộp trầu đóng nắp | 960×960, PNG nền trong suốt, cùng khung ảnh hộp trầu ở Tiệm | Hộp trầu khảm ốc lúc đóng nắp. Bày ra là hộp đóng, chạm thì đổi sang ảnh mở nắp đang có. | `anh/nha/hop-trau-dong.webp` (thêm `"anhDong"` vào `cho.hop-trau-kham-oc`) |
| NHA-03 (không bắt buộc) | Đèn kéo quân lúc thắp | 960×960, PNG, cùng khung SHOP-08 | Chụp đèn sáng ấm, bóng người ngựa in trên giấy. Hiện tại web tự làm sáng và vẽ bóng chạy. | `anh/nha/den-keo-quan-sang.webp` |
| NHA-04 (không bắt buộc) | Diều sáo treo dưới xà | 1600×800, PNG nền trong suốt | Diều tre và bộ sáo nhìn từ dưới lên, treo ngang theo xà nhà, khớp phối cảnh phòng. Hiện dùng ảnh Tiệm (nhìn thẳng). | `anh/nha/dieu-treo.webp` |

**Nhà · Tủ đồ:** NV-01_0 nhóm vẽ khác nét với nhân vật `mit.webp` (chibi hơn). Tủ đồ nay dùng NV-01_0 làm nền và vẽ khăn vàng thành lớp, để cởi khăn không bị đổi nét. Nếu nhóm muốn giữ nét `mit.webp` thì vẽ lại NV-01_0 và NV-01_02 theo đúng khung `mit.webp`.

## 6. Duyệt chữ

- **08/12: chủ dự án đã duyệt hết** chữ đang chờ (danh sách A–I gồm trang chủ, chat, Góc vỡ lẽ, câu game Ải 0–6, giá đi chợ, quà chương, câu vui, 12 quẻ, gợi ý Lập kế hoạch, ngày lễ, chữ lấy từ mockup). Mọi file trong `noi-dung/` đã đổi `trangThai` thành `da-duyet`; chữ "chờ duyệt" ở chân trang và màn mở đầu game đã bỏ.
- J, K, L: đã duyệt 08/12. Chờ duyệt: `DUYET.md` mục M (bày đồ trong phòng).
- Còn đánh dấu mẫu: phần Nên/Kiêng của post-it trên trang chủ (`trang-chu.json` → `postit.lichXua`, `laMau: true`) là nội dung mẫu cố định, chưa tính theo ngày; chủ dự án chọn giữ chữ mẫu, bỏ nhãn "chờ duyệt" (08/12).
- Chữ Claude viết từ nay: ghi "chờ duyệt" trong ghi chú của file nội dung và thêm dòng có mã vào `DUYET.md`.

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
- Ải 6 (chốt 08/12): Sổ mở, dấu hiện dần, tổng dấu và sao, quà xong chương một lần; tay bà bó bột nên người chơi mở khóa hộp, chạm 3 vật (thước có nút Lật, chữ khắc mờ không đọc được, để dành Chương 2), 3 vật vào Túi đồ; màn Hết chương nhá Chương 2, nút về bản đồ các chương.
- Túi đồ (08/12): vật trong `soNep.xemVat` (`chung.json`) có nút Xem kỹ, mở lại thẻ cận cảnh của bước `mo-hop` Ải 6 (`KetChuong.xemVat`).
- Góc vỡ lẽ (chốt 08/12): qua ải nào thì ô của ải đó tự mở (tính cả ải đã qua từ trước, theo `moc.xong`); màn qua ải ghi "Mở N ô Góc vỡ lẽ" kèm nút xem trong Sổ; ô hiện "Tưởng là…", chạm thì ô giãn cả hàng, hiện "Thật ra…".
- Trang chủ (chốt 08/12): banner sự kiện "Khai ấn đền Trần" (nhãn "Sự kiện · Rằm tháng Giêng", tranh quạt đền Trần của Cửa hàng) thay thẻ Chương 1; sự kiện chưa làm nên chạm vào chỉ hiện thẻ "Sự kiện sắp mở" có nút sang quà Cờ hội (`#shop/qua-that`). Chỉ ô Lịch âm đổi sang "D-N tới ông Táo", đúng ngày hiện "D-Day ông Táo"; thẻ Lập kế hoạch và trang Lịch giữ câu "Còn N ngày".
- Hỏi Nếp Việt (chốt 08/12): nút tròn góc dưới phải ở mọi trang, ẩn khi chơi game. AI thật chỉ trên trang artifacts (trang khai báo capability `sample` và `downloads`, runtime contract 0.2.107); GitHub Pages là web tĩnh nên dùng câu soạn sẵn (khớp từ khóa không dấu, trọn từ). AI lỗi hoặc người xem không cho phép thì cũng về câu soạn sẵn.
- Thư viện · Cẩm nang (chốt 08/12): mỗi chặng nhóm gửi thành một cuốn cẩm nang ở đầu nhóm chương (`noi-dung/cam-nang/chang-N.json`, bài `loai: cam-nang` trong `khu.json`), giữ nguyên trang và mục của file nhóm, đường dẫn `#thu-vien/cam-nang-N/<trang>`. Phần làm theo thì tương tác. Giữ tên chương của game và 2 bài cũ. Chỗ lệch: sửa ô vỡ lẽ 4, 6 cho khớp cẩm nang; game giữ thứ tự thả cá rồi hóa vàng. Chặng 2 "Nén hương thắp ấm", Chặng 3 "Bước nếp qua cửa" chờ nhóm gửi chữ. Nối cẩm nang (08/12): ô Văn khấn, Mâm lễ mở trang 7, 5; màn qua ải có dòng "Đọc thêm trong Cẩm nang · trang n" (`camNang` ở bước ket-ai, ket-chuong; Ải 0→1, 1→4, 2→5, 3→6, 4→7, 5→8, Hết chương→1); chat thêm 7 câu Hỏi nhanh đáp gọn.
- Nhà · Phòng (chốt 08/12): mỗi món trang trí có một chỗ đặt sẵn hợp với mô tả của nhóm, chạm trong khay để bày hoặc cất, lưu trên máy (`TrangThai.nhaBay`). Chạm món đã bày làm đủ tương tác theo mô tả; nút Ban ngày / Buổi tối; tạm dùng ảnh Tiệm (tranh cần vẽ ở mục 5). Thêm: thử đặt món chưa mua từ Tiệm (hiện mờ, mua ngay trong phòng), lưu ảnh phòng (JPG; trên artifacts dùng quyền downloads). Ví và nút nằm trên tranh, không đè lên tranh.
- Chương 2 (08/12): giữ khóa, chưa cho chơi. Đặc tả chưa chốt; 4 câu còn treo: nguồn kịch bản (Claude đề xuất khung hay chờ nhóm viết), lời giải câu hỏi treo ở chùa Đa, các trò chơi chính, số ải.
- **Cốt truyện Chương 1 giữ như cũ** (đã chốt 08/12): không làm theo file "NẾP VIỆT Chặng 1. Giữ lửa tiễn táo.xlsx" của nhóm.
- Lập kế hoạch (mockup 05): lịch hẹn bên trái, form bên phải, dự chi và tải .ics ở dưới, gợi ý theo dịp ở cuối; "Nhắc trước" thành lời nhắc trong file .ics.
- Nhà: 2 tab Phòng (`#nha`) và Diện mạo (`#nha/dien-mao`). Tủ đồ dùng tranh nhân vật người chơi; mỗi món đồ nhóm vẽ thành lớp trong suốt khớp khung tranh nhân vật. Món mặc lấy từ Cửa hàng (tab Trang phục), mỗi chỗ (áo, khăn, khung) một món.
- Thư viện: bài gắn ải (`ai` trong `khu.json`); qua ải đó mà chưa mở bài thì cuộn thư hiện "Mới". Cuối bài có nút chơi ải liên quan (mở đường ải Chương 1); bài của chương chưa mở thì nút dẫn về bản đồ các chương.
- Mockup mới vẫn có mục "Tiện ích" trên menu laptop và logo cũ: giữ menu không có Tiện ích và logo mới.
- Bàn thờ trong album (Ải 1) và bàn thờ thật: dùng NEN-06 và 8 món VAT-01; NEN-04 nhìn xa giữ nguyên.
- Đông bình tây quả (chốt 08/12): người đứng nhìn vào thấy lọ hoa bên phải, đĩa quả bên trái. Tranh nhóm vẽ ngược nên web lật ngang NEN-06 (`ban-tho-trong`), ALB-01, 02 (`nam-ngoai`, `hai-nam`), NEN-15 (`ban-tho-du-le`, lật trong `tests/xu_ly_tranh_bo_sung.py`) và bút chì; tọa độ Ải 1 (`js/ban-tho.js`) và Ải 4 (`js/le-cung.js`) đã soi gương theo. Ảnh ông Khôi ALB-03 và NEN-04 giữ nguyên.

- Chương 1 làm lại (chốt 14/12): ải nào xong thì thay ngay, ải chưa làm khóa "đang làm lại"; chỉ miền Bắc, sống cùng gia đình (Trung, Nam vẫn "sắp mở", chưa hỏi ở trọ); chờ đủ 22 ảnh mới làm (đã đủ 14/12, `tranh-goc/dot-7/`); điện thoại cô Thu và thẻ "Ngoài đời" giữ tên báo, tên nhà nghiên cứu thật, diễn đạt lại, có link nguồn.
- Các chỗ vênh trong bản thiết kế, chốt theo đề xuất của Claude (14/12): Ải 1 mảnh vỡ lẽ là ảnh cũ có ông (lọ hoa bên phải), giữ điều kiện chấm; Ải 1 Dấu Hỏi chỉ khi hỏi ở chỗ chân hương, có câu nhắc để dành lượt; Ải 2 bỏ phong bì, chỉ hiện tổng tiền; Ải 2 màn qua ải ghi "Bà sẽ mở túi và đóng Dấu ở đầu Ải 3", vẫn cộng xu; Ải 3 thiếu áo hia thì bà nhắc (câu chờ duyệt); Ải 3 thêm câu mẹ đề xuất lễ ngọt (chờ duyệt); Ải 4 thẻ cầm lịch đổi thành bác Cả; Ải 4 "Hỏi bà trước khi chốt" ở bước xếp thẻ; Ải 5 hồ là "chùa làng Nếp", khác chùa Đa; Ải 5 đồ "Tránh" kéo được vào chậu nhưng bố chặn lại và nhắc.

## 8. Kỹ thuật cần biết

- Chương 1 làm lại: trò ở `js/nep-moi.js` (`NepMoi.kiemBanTho`, `NepMoi.sapHang`, quy tắc chấm Dấu `NepMoi.cham`), CSS `css/nep-moi.css`. Bước mới trong `game.js`: `kiem-ban-tho`, `sap-hang`, `mo-tui`, `xep-o` (trò ở `nep-moi.js`), `hoa-khi`, `na-hoi`, `lat-the`, `cham-dau` (có `so` để chấm ải khác), `chon-moi` (lựa chọn có hệ quả: lưu theo đường dẫn, ô khóa `khoa`, mất nấc `hk`, giờ `gio`, câu đáp `loi`, nút điện thoại giả `dienThoai`), `chon-nhieu` (chọn đúng n câu), `xem-cho` (Ải 5), `ngoai-doi`, `dem-dau-moi`, `so-tay` (Ải 6); `hoa-vang` có `theoTui` (món theo túi đồ lễ, khay để riêng), `tha-ca` có `soCa`; `chon-moi` có `hoi` (nút hỏi người nhà mở lối thứ ba) và `boTui` trong lựa chọn; dòng ghi của `cham-dau` có `neu`. Sổ tay: `js/so-tay.js`, `noi-dung/cam-nang/so-tay.json` (ghi chú ở trình duyệt: localStorage `nepviet.sotay`); bước nào có `neu` thì chỉ hiện khi thỏa điều kiện; `gioTheo` lấy giờ đồng hồ từ lựa chọn; `huong-tan` có `khanTheo` (phụ đề lời khấn đã chọn); `ket-ai` thêm `maDau` (sao theo số dấu) và `choDau` (chưa đóng dấu). Trạng thái chương ở `TrangThai.c1()`: `hk` Hòa khí, `biet`, `na[so]`, `voLe[ma]`, `m1`, `m2`… Thẻ vỡ lẽ ở `khu.json` → `thuVien.the` (10 thẻ có nguồn). Ảnh album có biến thể `kieu~can|loa|o` (`BanTho.anh`). Kiểm tra: `python3 tests/kiem_tra_c1_moi.py dt` hoặc `laptop` (Ải 0 → 6, Sổ Nếp, bản đồ, Sổ tay trong Thư viện; `START=3` hoặc `START=5` nhảy thẳng tới ải đó). `tests/kiem_tra_m3b.py` là kiểm tra của cốt truyện cũ, không còn chạy với Ải 1–2 mới.

- `js/game.js`: chạy kịch bản `noi-dung/chang1/moc-N.json`. Mỗi bước có `loai`; danh sách loại ở đầu file. Cảnh đi lại (`kieu: "di"`), máy quay `khung: [x, y, z]`.
- `js/ban-tho.js` (dọn bàn thờ, bày mâm), `js/tro-nho.js` (đi chợ, nấu), `js/le-cung.js` (Ải 4), `js/tien-tao.js` (Ải 5: chọn chỗ, thả cá, hóa vàng), `js/ket-chuong.js` + `css/ket-chuong.css` (Ải 6 mở hộp; màn đếm dấu, Hết chương, Góc vỡ lẽ vẽ trong `game.js`), `js/kham-pha.js` (bản đồ), `js/lich.js`, `js/ke-hoach.js`, `js/gieo-que.js`, `js/am-thanh.js`, `js/trang-thai.js` (lưu tiến độ: `TrangThai.lay()`).
- Mở khóa ải trên đường ải: `noi-dung/khu.json` → `chuong1.choiDuoc` (đang `[0,1,2,3,4,5,6]`).
- Kiểm tra tự động (Playwright + Chrome): `python3 tests/kiem_tra_m3b.py laptop` hoặc `dt` chơi trọn Ải 0–6, rồi xem bản đồ các chương và Góc vỡ lẽ (mỗi máy khoảng 5 phút). Thêm `START=5` để nhảy thẳng tới Ải 5. Ảnh chụp lưu ở `tests/anh-chup/` (không đưa lên repo). Lỗi bình thường khi chạy trong máy không có mạng: tải font Google, favicon 404.
- Nhà · Phòng: `js/nha-phong.js`, `css/nha-phong.css`, chỗ đặt và chữ ở `khu.json` → `nha.phong.bay`. Kiểm tra: `python3 tests/kiem_tra_nha_phong.py laptop` hoặc `dt`. Tiếng sáo diều: `AmThanh.phatNgay('sao')` (phát được ngoài game). Lưu file chung: `KeHoach.luuFile(ten, du, loai)`.
- Cẩm nang trong Thư viện: `js/cam-nang.js`, `css/cam-nang.css`, nội dung `noi-dung/cam-nang/`. Kiểm tra: `python3 tests/kiem_tra_cam_nang.py laptop` hoặc `dt`. Ô đánh dấu lưu ở localStorage `nepviet.camnang`.
- Banner sự kiện: `veTrangChu`, `veDauRong` trong `js/app.js`, chữ `trang-chu.json` → `suKien`. Chat: `js/hoi-nep-viet.js`, `noi-dung/chat.json`; cả hai dùng `css/su-kien-chat.css`. Kiểm tra: `python3 tests/kiem_tra_trang_chu.py laptop` hoặc `dt` (banner, thẻ Sắp mở, ô D-, chat soạn sẵn, chat AI với `window.claude` giả lập).
- Thư viện và Cửa hàng: `js/app.js` (`veThuVien`, `veBaiDoc`, `veShop`, `veQuaThat`, `xemDo`), `css/thu-vien-tiem.css`. Nhà: `veNha`, `ganNha` trong `js/app.js`, `css/ke-hoach-nha.css` (cùng Lập kế hoạch). Ảnh bìa: `python3 tests/anh_bia.py`. Trang đọc `#thu-vien/<id bài>`, trang quà thật `#shop/qua-that`. Mockup gốc ở `tranh-goc/mockup/`.
- Tranh gốc cho phần còn lại ở `tranh-goc/` (đợt 4 và 8 ảnh bổ sung). Tranh gốc đợt 1–3 không nằm trong repo; bản WebP đã dùng ở `anh/`.
