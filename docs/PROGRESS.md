# STEM Lab: tiến độ

Cập nhật lần cuối: 23/12/2026

**Đang ở:** M3, xong rã luân phiên và bảng kỹ năng (nháp). **Việc kế tiếp:** M3.8, Huy duyệt và xác nhận cho đăng nội dung kỹ năng

## Cách dùng
- `[ ]` chưa làm, `[~]` đang làm, `[x]` xong, `[!]` bị kẹt, ghi rõ kẹt vì gì.
- Giao việc bằng mã, ví dụ: "làm M1.1 tới M1.3".
- Chỉ đánh `[x]` khi đã chạy kiểm tra và xem kết quả. Mốc chỉ xong khi **Huy duyệt**.
- Xong mỗi việc, Claude cập nhật file này và thêm một dòng vào nhật ký ở cuối.

## Tổng quan

| Mốc | Nội dung | Trạng thái | Cần có trước |
|---|---|---|---|
| Chuẩn bị | Bản thử, tài liệu | Xong | |
| M0 | Khung dự án, dữ liệu, trang 2D | Xong, Huy duyệt 23/12/2026 | |
| M1 | Phòng khối xám, điều khiển | Xong, Huy duyệt 23/12/2026 | M0 |
| M2 | Tương tác, khung chat | Chờ Huy duyệt | M1 |
| M3 | Robot (ba con, rã luân phiên) | Đang làm | M2, **ảnh robot từ Huy** |
| M4 | Màn hình lớn, dự án web | Đang làm: M4.1, M4.4, M4.5 xong; M4.2, M4.3 chờ ảnh | M2, **ảnh sản phẩm từ Huy** |
| M5 | NPC Huy dẫn đường | Đang làm: dựng hình, dẫn đường, hội thoại chặn hành động | M2, ngoại hình NPC. Đủ nhất khi xong M3 và M4 |
| M6 | Đồ họa, ánh sáng, âm thanh | Chưa | M3, M4, M5 |
| M7 | CV, kiểm thử, deploy | Chưa | Tất cả |

M3 và M4 không phụ thuộc nhau. Thiếu ảnh robot thì có thể làm M4 trước.

## Việc của Huy

| Việc | Cần trước | Xong |
|---|---|---|
| Gửi ảnh robot: trước, bên, sau, góc chéo, cận linh kiện | M3 | [~] Đã gửi một ảnh mỗi con (ảnh sản phẩm). Thiếu góc sau, cận linh kiện |
| Ghi tên linh kiện và phần tự làm | M3 | [ ] |
| Chọn 4 đến 6 kỹ năng robotics, mỗi cái một dòng "mình đã làm gì" | M3 | [ ] |
| Chụp 4 đến 8 ảnh sản phẩm thật mỗi dự án web, che thông tin riêng tư | M4 | [ ] |
| Điền tên, vai trò, tính năng, công nghệ, link từng dự án | M4 | [ ] |
| Chọn kỹ năng web cho sáu khối khi rã dự án (cửa sổ web, mã nguồn, cơ sở dữ liệu, sách, kính lúp, tên lửa) | M4 | [~] Đang dùng danh sách Claude gợi ý làm nháp (Huy đồng ý 24/12/2026), chờ Huy chốt |
| Tả ngoại hình NPC Huy | M5 | [x] Chọn mô tả trong tài liệu (24/12/2026): blouse trắng, kính bảo hộ trên tóc, tóc đen, quần tối |
| Chốt kiểu khung chat | M2 | [ ] |
| Gửi CV, email, link liên hệ | M7 | [ ] |
| Chọn tiếng Việt hay song ngữ | M0 | [x] Song ngữ, chọn trước khi vào |

## Chuẩn bị
- [x] Đọc brief, chốt hướng trải nghiệm
- [x] Bản thử HTML: phòng, robot nổ tung, slide, 3 mẫu nhân vật, 2 kiểu khung chat
- [x] Bộ tài liệu cho Claude

## M0. Khung dự án
- [x] M0.1 Kiểm tra repo có gì, báo Huy trước khi thay đổi. Chỉ có tài liệu và bản thử, chưa là git repo
- [x] M0.2 Dựng Vite, React, TypeScript, R3F và cây folder. R3F, drei đã cài, chưa vẽ cảnh 3D nào (làm từ M1)
- [x] M0.3 Đủ các lệnh `typecheck`, `lint`, `test`, `build`, `shots`. `shots` mới chụp màn chọn ngôn ngữ và trang 2D
- [x] M0.4 Kiểu dữ liệu và nội dung nháp trong `src/content/`, song ngữ. Cả 3 dự án là `draft`, chưa có robot, chưa có liên hệ
- [x] M0.5 Trang 2D tối giản đọc từ `src/content/`, có màn chọn ngôn ngữ trước khi vào và nút đổi ngôn ngữ
- [x] M0.6 **Huy duyệt**

## M1. Phòng và điều khiển
- [x] M1.1 Phòng khối xám, đúng tỉ lệ, có bàn và màn hình lớn. Phòng 12×10×3.8m theo bản thử, mọi khối nằm ở `src/world/layout.ts`. Cửa đang đóng, mở ở M1.5
- [x] M1.2 Đi bằng WASD và mũi tên, nhìn bằng chuột. Nhấn vào cảnh để khóa chuột, bị từ chối thì giữ chuột kéo để nhìn. Chưa có màn tạm dừng khi bấm Esc (M1.5)
- [x] M1.3 Va chạm tường và đồ vật, có test. Hộp va chạm tính từ cùng dữ liệu với hình vẽ. Test đi mãi theo 32 hướng ở 10 và 144 FPS không ra khỏi phòng
- [x] M1.3b Phòng dựng bằng Blender, ánh sáng nướng sẵn (Huy yêu cầu 23/12/2026). Xem mục "Phòng Blender" trong PROJECT_OVERVIEW
- [x] M1.4 Cần xoay tròn góc trái dưới và vùng vuốt nửa phải. Chọn điều khiển theo lần chạm hoặc phím gần nhất. Có test chạm hai ngón cùng lúc
- [x] M1.5 Màn ngoài cửa với nút "Mở cửa", cửa xoay vào trong. Tạm dừng (Esc, nút, mất khóa chuột, chuyển tab), trợ giúp (H, nút) theo thiết bị, đổi ngôn ngữ trong menu
- [x] M1.6 Đo FPS bằng GPU (`npm run perf`), thêm `?stats` để xem trên máy thật, chốt ngưỡng ở PROJECT_OVERVIEW mục 10. Có test giới hạn dung lượng và draw call
- [x] M1.7 **Huy thử trên máy tính và điện thoại thật**. FPS đạt (máy tính khoảng 144, điện thoại khoảng 60). Huy duyệt

## Khuôn viên trường (Huy yêu cầu 23/12/2026, ngoài mốc)
- [x] Sân trước cửa đi lại được 20×12m: cỏ, lối lát gạch, cây to có thảm học, hai ghế đá, cột đèn, rào cây
- [x] Cảnh xa: sân chơi (xích đu, cầu trượt, bập bênh, hố cát, bóng rổ), sân bóng, ba dãy nhà lớp học, vườn ngoài cửa sổ, đồi
- [x] 20 học sinh: ngồi học dưới cây, đọc sách và nói chuyện trên ghế, đi dạo (dừng khi người xem chắn đường), đu xích đu, bập bênh, đuổi bắt, chuyền bóng. Không đi xuyên qua học sinh trong sân
- [x] **Huy xem và nhận xét** (Huy đồng ý 23/12/2026)

## M2. Tương tác và khung chat
- [x] M2.1 Máy trạng thái thêm `robotView`, `screenView`, `focus`, `visited`. Vào xem thì nhả chuột, nút Quay lại khóa lại chuột. Menu mở từ chế độ xem thì đóng lại về chế độ xem
- [x] M2.2 Nhận vật đang nhìn (10 lần mỗi giây, ngoài useFrame). Chuột: gợi ý "E hoặc nhấn chuột". Cảm ứng: nút Xem góc phải
- [x] M2.3 Khung chat kiểu điện ảnh: chữ chạy, nhấn để hiện hết rồi sang câu, tự sang câu sau khi đọc, aria-live đọc cả câu. Lời thoại tạm (nháp): chào, chỉ cách đi theo thiết bị, giới thiệu hai khu
- [x] M2.4 Camera bay vào ra 0.9 giây, hủy giữa chừng thì quay ngược từ chỗ đang dừng. Màn dọc lùi camera để thấy đủ. Phần dưới khung hình chừa cho khung chat
- [x] M2.5 Test vào ra 10 lần cả khi camera đang bay, Esc, đổi tab khi đang xem, trợ giúp khi đang xem, cảm ứng, khung chat
- [ ] M2.6 **Huy duyệt**

## M3. Robot
- [x] M3.1 Huy gửi ảnh ba robot (23/12/2026): robot lắp gạch bánh xích, xe cảm biến bốn bánh, robot khung nhôm có hai càng (Huy sửa: hai bên là càng, không phải chân). Lưu ở `reference/robot-photos/`. Huy yêu cầu: ba con trên bàn, mỗi lần nhấn rã thì rã một con, luân phiên
- [x] M3.2 Đã liệt kê khối và chọn sáu mảnh chính mỗi con (xem `src/world/robots/*.ts`). Robot 3 sửa lại: hai càng, không phải chân
- [x] M3.3 Dựng khối ba con theo ảnh, ảnh so sánh ở `shots/compare-*.png`. Ba bệ trưng bày trên bàn. Khi chưa rã mỗi con gộp thành một mesh
- [x] M3.4 **Huy duyệt hình dáng** (23/12/2026)
- [~] M3.5 Thêm chi tiết, tách từng linh kiện. Đã tách linh kiện để rã; chi tiết thêm (dây, nhãn) làm khi Huy muốn
- [x] M3.6 Rã luân phiên: nút Rã (con kế tiếp), Rã con tiếp, Ráp lại. Esc ráp lại trước rồi mới ra. Hủy giữa chừng ráp đúng chỗ (test 10 lần). Tạm hiện tên sáu linh kiện chính
- [~] M3.7 Bảng kỹ năng: sáu kỹ năng Huy chọn, gắn vào sáu mảnh mỗi robot (`src/content/robots.ts`), nút DOM mở ra "mình đã làm gì". Đang nháp: chờ Huy xác nhận, link bằng chứng (chưa có nên ẩn)
- [ ] M3.8 **Huy duyệt**

## M4. Màn hình lớn
- [x] M4.1 Slide dự án trên màn hình lớn: mặt 3D là texture canvas để nhìn từ xa, nội dung đọc được là DOM (máy tính đè đúng lên mặt màn hình, điện thoại dọc đặt ngay dưới, điện thoại ngang đè lên màn hình và dừng trên thanh nút). Chuyển slide bằng nút và phím ←/→. Ba dự án đều nháp
- [ ] M4.2 Nhận ảnh sản phẩm từ Huy, kiểm tra thông tin riêng tư, nén ảnh. **Chờ ảnh**
- [ ] M4.3 "Xem kỹ hơn": bộ ảnh thật, phóng to, vuốt, chú thích. **Chờ ảnh**, chưa có thì không có nút
- [~] M4.4 "Rã dự án": slide vỡ thành 45 ô, sáu khối biểu tượng web bay ra (cửa sổ web, mã nguồn, cơ sở dữ liệu, sách, kính lúp, tên lửa). Hủy giữa chừng ráp đúng chỗ, Esc ráp lại trước rồi mới ra. Mỗi khối có bảng tên; nhấn vào khối 3D hoặc bảng tên thì camera zoom vào khối, bảng chi tiết DOM hiện bên cạnh (Huy yêu cầu 24/12/2026), Esc hoặc Quay lại thì lùi ra. Kỹ năng web dùng chung cho mọi dự án (`src/content/webSkills.ts`), đang là nháp theo gợi ý, chờ Huy chốt
- [x] M4.5 Ẩn nút khi thiếu ảnh hoặc link (link lọc qua `withUrl`, "Xem kỹ hơn" ẩn)
- [ ] M4.6 **Huy duyệt**

## M5. NPC Huy
- [x] M5.1 Dựng nhân vật theo mô tả trong tài liệu (Huy chọn 24/12/2026): low-poly, đầu to, blouse trắng, kính bảo hộ trên tóc, tóc đen. 4 draw call (`src/world/npc/huyModel.ts`)
- [ ] M5.2 **Huy duyệt ngoại hình**
- [x] M5.3 Đứng thở, đi nhún và đánh tay chân, nói thì giơ tay và gật gù. Chớp mắt ngẫu nhiên 2.5 tới 5 giây một lần; chữ đang chạy thì miệng mấp máy, chạy xong thì ngậm miệng cười. Làm bằng morph target trên mesh đầu, không thêm draw call. Chỉ tay về bàn robotics hoặc màn hình khi nói câu dẫn đường và khi đứng đợi người xem (chỉ 3.5 giây, nghỉ 2.5 giây), người xem tới nơi thì thôi
- [x] M5.4 Dẫn đường (Huy yêu cầu 24/12/2026): mở cửa thì chào, đi trước tới bàn robotics; rã đủ ba robot rồi bấm Quay lại thì dẫn sang màn hình dự án. Người xem tụt lại thì đợi, đi trước thì Huy vẫn đi tới, đứng chắn thì nhường. Mũi tên vàng trên sàn chỉ chỗ cần tới. Người xem tự sang màn hình trước thì Huy đi theo (`follow`), nói câu khác, rời màn hình thì rủ quay lại bàn robotics
- [~] M5.5 Hội thoại kiểu game (Huy yêu cầu 24/12/2026): đang có câu thì không đi, không nhìn, không bấm nút khác được; nhấn chuột, chạm hoặc Space/Enter/E để sang câu; câu cuối xong thì khóa chuột lại. Câu giới thiệu khu chỉ nói lần đầu. Thêm câu `lead_robot`, `robots_done`, `lead_screen` (nháp)
- [ ] M5.6 **Huy duyệt lời thoại**

## M6. Đồ họa
- [x] M6.1 Hoàn thiện phòng, bàn, đồ trang trí (24/12/2026): tủ ngăn kéo dưới tranh tường phải, kệ sách và móc treo hai áo blouse ở tường trước, tấm ốp và đồng hồ (không số) trên cửa, chậu cây trên bậu cửa sổ, hai ghế đẩu sau bàn robotics. Toàn đồ chung chung, không gắn kỹ năng hay thành tích. Vẫn một draw call cho phòng
- [~] M6.2 Ánh sáng và bóng: sàn bớt cam, hết vạch mảnh trên cửa (bỏ mặt khuất trong tường), bóng tròn dưới chân Huy (chung bộ bóng học sinh, không thêm draw call). Bóng đổ thời gian thực vẫn không dùng (ánh sáng nướng sẵn). Huy xem đã ổn (24/12/2026)
- [x] M6.3 Âm thanh (Huy chọn 24/12/2026: tự tạo bằng Web Audio, không file, không thư viện). **Bật sẵn** (Huy đổi ý 24/12/2026): tiếng bắt đầu từ cú nhấn chọn ngôn ngữ, tắt được trong menu tạm dừng. Tiếng bấm nút, lách tách khi chữ của Huy chạy, vút khi rã, cạch khi ráp, tiếng nền gió nhẹ, chim hót và học sinh vui chơi: **bản ghi âm thật** (Huy chọn 24/12/2026, sau khi tiếng tạo bằng code nghe giống gió) "Niños argentinos en una plaza" của Ariel Buttini, CC BY-SA 4.0, cắt 40 giây nối vòng, `public/audio/schoolyard.mp3` 196 KB, tải sau cú nhấn đầu tiên. Ghi nguồn trong bảng Cách điều khiển và `public/audio/CREDITS.md`. Trong phòng tiếng sân trường nhỏ và đục đi, trong phòng nhỏ hơn. Huy thấy hơi bé: đã nâng âm lượng gấp đôi, có bộ nén chống rè. Tab ẩn thì dừng. Nối ở một chỗ: `src/audio/SoundDirector.tsx`. **Huy nghe thử và nhận xét**
- [x] M6.4 Mức chất lượng thấp cho máy yếu: menu "Đồ họa: Tự động / Cao / Thấp". Thấp: độ phân giải 1, không vẽ học sinh ngoài sân (24 xuống khoảng 15 lần vẽ). Tự động: máy dưới 30 FPS liền 4 giây (bỏ 5 giây đầu) thì tự hạ xuống thấp tới hết phiên. `?quality=high|low` trên địa chỉ để chọn sẵn. Lightmap vẫn chọn theo thiết bị lúc tải trang
- [x] M6.5 Đo lại hiệu năng (`npm run perf`, GPU AMD tích hợp, bản build): máy tính giữ 60 FPS, khung chậm nhất 18 ms, 24 lần vẽ; điện thoại giả lập CPU ÷4 giữ 60, 23 lần vẽ (mức thấp 14). Vẫn cần Huy thử trên điện thoại thật
- [ ] M6.6 **Huy duyệt**

## M7. Hoàn thiện
- [ ] M7.1 CV và liên hệ, luôn mở được từ menu
- [ ] M7.2 Hoàn thiện trang 2D, tự chuyển khi không có WebGL
- [ ] M7.3 Chạy toàn bộ checklist review
- [ ] M7.4 Rà lại: không còn nội dung nháp hay bịa
- [ ] M7.5 3 đến 5 người dùng thử, ghi lại chỗ họ bị kẹt
- [ ] M7.6 Deploy lên Vercel khi Huy đồng ý
- [ ] M7.7 README: cách chạy, cách sửa nội dung

## Vấn đề đang mở

| Ngày | Vấn đề | Chờ ai |
|---|---|---|
| 23/12/2026 | Chưa chốt khung chat, đang dùng kiểu điện ảnh (đã dựng ở M2.3) | Huy |
| 23/12/2026 | Lời thoại đều là nháp, bản production chưa hiện câu nào. Huy duyệt ở M5 | Huy |
| 23/12/2026 | Mở menu giữa lúc Huy đang nói thì đóng menu câu đó chạy lại từ đầu | Claude |
| 23/12/2026 | Bản production hiện gần như trống (chỉ tên "Huy"), vì mọi nội dung còn `draft`. Đúng luật, sẽ đầy khi Huy xác nhận | Huy |
| 23/12/2026 | Font tải từ Google Fonts. Nếu muốn không gọi ra ngoài thì tự lưu font trong repo ở M7 | Huy |
| 23/12/2026 | Gói 3D nặng 1 MB (269 KB nén), Vite cảnh báo quá 500 KB. Vẫn dưới ngưỡng 5 MB, tải sau màn chọn ngôn ngữ. Xem lại ở M1.6 | Claude |
| 23/12/2026 | Ảnh chụp đầu tiên sau khi server vừa bật đôi khi lỗi "Unable to capture screenshot". Đã cho chạy lại 1 lần, chưa rõ gốc | Claude |
| 23/12/2026 | Màn dọc 390×844: khung nhìn hẹp, đứng ở cửa không thấy hết màn hình lớn. Người xem tự xoay được, chưa sửa | Claude |
| 23/12/2026 | R3F in cảnh báo `THREE.Clock` đã cũ. Lỗi bên trong thư viện, chờ R3F cập nhật | |
| 23/12/2026 | Ngưỡng draw call khi đi (20) đã dùng 18 sau khi có ba robot (mỗi con gộp một mesh) | Claude |
| 23/12/2026 | Ảnh robot là ảnh sản phẩm, mỗi con một góc. Phía sau và mặt dưới là đoán. Cần Huy xác nhận đây đúng là robot Huy làm, và phần Huy tự làm | Huy |
| 23/12/2026 | Dựng phòng Blender lần gần nhất mất 870 giây (thường 120). Có thể máy chạy pin, GPU tiết kiệm điện | |
| 23/12/2026 | Vite 8 không cho mở hai server dev cùng lúc. Đang có server chạy thì chụp bằng `BASE_URL=http://localhost:5173 npm run shots` | |
| 24/12/2026 | Chromium vẽ lệch một mảng nền khi khung `position: fixed` tự cuộn đè lên canvas WebGL (thấy ở 390×844). Đã tránh: khung ngoài `overflow: hidden`, phần cuộn nằm trong div con. Thêm bảng cuộn mới thì làm cùng kiểu | |

## Nhật ký

| Ngày | Việc | Kết quả |
|---|---|---|
| 23/12/2026 | Bản thử HTML | Huy đồng ý workflow, đổi sang tự điều khiển, NPC tên Huy |
| 23/12/2026 | Bộ tài liệu | Có 5 file, thêm "Xem kỹ hơn" và yêu cầu ảnh robot |
| 24/12/2026 | Tiếng sân trường thật | Thay tiếng học sinh tạo bằng code bằng bản ghi âm CC BY-SA (cắt, nối vòng bằng Blender `aud`, không cần ffmpeg). Bỏ tiếng cười, tiếng bóng giả. Test 157/157, trình duyệt 44/44. Ảnh bảng Cách điều khiển 1280×720, 390×844 đã xem |
| 24/12/2026 | M6.3, M6.4, M6.5 | Âm thanh tạo bằng code (mặc định tắt), mức đồ họa Tự động / Cao / Thấp, đo lại FPS. Test trình duyệt dùng `?quality=high` vì trình duyệt test vẽ bằng phần mềm (khoảng 20 FPS) làm Tự động hạ xuống thấp. Âm thanh đổi sang bật sẵn theo yêu cầu Huy. Test 154/154, trình duyệt 44/44. Ảnh menu 1280×720, 390×844 đã xem |
| 24/12/2026 | M6.1, M6.2 (một phần) | Thêm đồ đạc phòng, sửa sàn cam và vạch trên cửa, bóng dưới chân Huy. room.glb 392 KB (ngưỡng 400, sát), lightmap 529 / 158 KB. Tối đa 24 draw call, khoảng 32 nghìn tam giác. Test 141/141, trình duyệt 41/41 (trước khi đổi màu và chỗ ghế; sau đó chạy lại ảnh 1280, 390 và rã robot 390 đều qua). Ảnh 1280×720, 390×844 đã xem |
| 24/12/2026 | Huy đi theo | Người xem tới gần màn hình (dưới 2m) khi Huy còn dẫn tới bàn robotics thì Huy đi theo (`follow.ts`, `FollowWatcher`), câu giới thiệu đổi thành `follow_screen`; rời màn hình thì rủ quay lại (`lead_robot_back`), chỉ tay về bàn. Người xem đã đứng ở khu cần tới thì Huy không đứng đợi. Chỗ đứng cạnh màn hình dời sang bên phải (5.0, -2.0): bên trái lọt vào khung xem màn hình (điện thoại xoay ngang, và tay giơ lên khi nói ở 1280). Hai câu thoại mới đều nháp. Test 141/141, trình duyệt 41/41 (40 qua trong lần chạy đầy đủ; test vào ra 10 lần phải sửa để nhấn qua câu rủ quay lại, chạy lại file đó qua 7/7). Ảnh 1280×720, 390×844, 844×390 đã xem |
| 24/12/2026 | Huy chỉ tay | Chỉ tay về chỗ cần tới (`point.ts`), xoay người thêm nếu chỗ đó ở sau lưng, đầu vẫn nhìn người xem. Chỗ đứng cạnh bàn dời từ (-0.55, -0.45) sang (-0.35, -0.7) để người xem đi theo thấy rõ tay chỉ; đã kiểm tra bằng phép chiếu: không lọt vào khung xem robot và màn hình ở 4 tỉ lệ. Không thêm draw call. Test 132/132, trình duyệt 39/40 (1 chập chờn: shots 390×844 quá 10 giây chờ Huy bắt đầu đi, chạy lại thì qua) |
| 24/12/2026 | Huy chớp mắt, mấp máy miệng | Hai morph target trên mesh đầu (`HUY_MORPH`), vẫn 4 draw call (tối đa 24 khi đi). Miệng chỉ mấp máy khi chữ đang chạy (`speaking` trong store khung chat). Test 125/125, trình duyệt 39/39 |
| 24/12/2026 | Mép thảm, NPC Huy, hội thoại kiểu game, zoom khối web | Dời thảm về phía cửa (`RUG` trong layout.ts, dựng lại phòng 153 giây): điện thoại không còn thấy mép thảm khi xem màn hình. NPC Huy dẫn đường, hội thoại chặn hành động, rã đủ ba robot thì dẫn sang màn hình, nhấn khối web để zoom. Ngưỡng draw call khi đi nâng 20 lên 24 (Huy 4 + mũi tên 1), đo được tối đa 24. NPC 4.358 tam giác, cả cảnh tối đa khoảng 30 nghìn. Test 124/124, trình duyệt 39/39. Ảnh 4 cỡ đã xem |
| 24/12/2026 | M4.1, M4.4, M4.5 | Slide dự án, chuyển slide, rã dự án (45 ô, sáu khối), ẩn nút thiếu ảnh hoặc link. Test 114/114, trình duyệt 37/37. Ảnh slide và rã ở 1280×720, 700×600, 390×844, 844×390 đã xem |
| 24/12/2026 | Bảng sát mảnh, sửa chuột | Bảng kỹ năng đặt ngay cạnh mảnh, so le trên dưới (dọc: luân phiên hai bên). Sửa chuột quay mất kiểm soát: lọc cú nhảy lỗi, chuột thô, giảm độ nhạy. Test 104/104, trình duyệt 32/32 |
| 23/12/2026 | Bảng kỹ năng có đường kẻ | Bảng thành hai cột hai bên, đường trắng nối tới mảnh (Huy yêu cầu). Test 97/97, trình duyệt 31/31 |
| 23/12/2026 | M3.7 (nháp), camera lúc rã | Bảng kỹ năng từ sáu kỹ năng Huy chọn. Lúc rã camera ngẩng lên, mảnh bay cao phía trên bàn. Sửa tấm tối lơ lửng khi rời chế độ xem. Test 93/93, trình duyệt 31/31, FPS giữ 60 |
| 23/12/2026 | M3.6 | Rã luân phiên ba robot, khoảng 25 draw call khi rã, FPS giữ 60. Test 92/92, trình duyệt 31/31. Ảnh rã ở 3 cỡ đã xem |
| 23/12/2026 | M3.1 tới M3.3 | Ba robot dựng bằng code theo ảnh, đặt trên ba bệ. Tối đa 18 draw call. Test 79/79, trình duyệt 25/25 |
| 23/12/2026 | M2.1 tới M2.5 | Chế độ xem bàn robotics và màn hình, gợi ý tương tác, khung chat. Test 79/79, trình duyệt 22/22, FPS bản build giữ 60. Ảnh 3 cỡ đã xem |
| 23/12/2026 | Khuôn viên trường | Sân, cảnh xa, 20 học sinh. Tối đa 16 draw call, 19 nghìn tam giác. GLB 337 KB, lightmap phòng 417 KB, sân 428 KB (điện thoại 96 + 194 KB). FPS bản build giữ 60 cả máy tính và giả lập điện thoại. Test 62/62, trình duyệt 15/15 |
| 23/12/2026 | M1.7 (một phần) | Huy thử máy thật qua `?stats`: máy tính khoảng 144 FPS, điện thoại khoảng 60 FPS. Đạt ngưỡng |
| 23/12/2026 | M1.4 tới M1.6 | Cần xoay, mở cửa, tạm dừng, trợ giúp, đo hiệu năng. Test 50/50, test trình duyệt 15/15. FPS trên card tích hợp AMD: 337 thấp nhất (máy tính), 216 (giả lập điện thoại, CPU ÷4). Ảnh 3 cỡ đã xem |
| 23/12/2026 | Phòng Blender | Script Blender dựng phòng, sân, cửa, đồ trang trí, nướng ánh sáng bằng GPU (84 giây). 2 tới 5 draw call, 4.3 nghìn tam giác, không bóng thời gian thực. Tải: GLB 205 KB, lightmap 484 KB (điện thoại 163 KB). Test 40/40, ảnh 3 cỡ đã xem |
| 23/12/2026 | M1.1 tới M1.3 | Phòng khối xám, đi bằng phím, nhìn bằng chuột, va chạm. Test 30/30, test trình duyệt 3/3, 37 tới 57 draw call. Đã xem ảnh 5 góc ở 3 cỡ |
| 23/12/2026 | M0.2 tới M0.5 | Khung Vite + React + TS 6.0 + R3F, đủ 5 lệnh, dữ liệu song ngữ, màn chọn ngôn ngữ, trang 2D. typecheck, lint, test 11/11, build, shots đều qua. Đã xem ảnh 1280×720, 700×600, 390×844 |
