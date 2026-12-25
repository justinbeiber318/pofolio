# STEM Lab: hướng dẫn review code

Dùng khi Huy bảo "review", và để Claude tự soát trước khi báo xong.

## Cách review
1. Xem phạm vi: `git status`, `git diff`. Huy chỉ file nào thì review file đó.
2. Đọc cả file bị sửa và nơi gọi tới nó, không chỉ đọc phần diff.
3. Chạy `npm run typecheck`, `lint`, `test`, `build`.
4. Có đổi hình ảnh hay điều khiển thì chạy `npm run shots` và mở ảnh ra xem.
5. Với mỗi lỗi nghi ngờ, tìm cách tái hiện hoặc chỉ ra đường chạy cụ thể dẫn tới lỗi. Không chứng minh được thì ghi là "nghi ngờ".
6. Viết báo cáo theo mẫu ở cuối.

**Khi Huy chỉ bảo review thì không sửa code.** Báo cáo trước, Huy đồng ý mới sửa.

## Mức độ

| Mức | Nghĩa | Ví dụ |
|---|---|---|
| **Chặn** | Không được giao | Kẹt điều khiển, trắng màn hình, thông tin bịa, lộ khóa bí mật |
| **Nên sửa** | Lỗi thật nhưng vẫn dùng được | Rò bộ nhớ, bảng đè nhau ở một cỡ màn hình |
| **Góp ý** | Dễ đọc, dễ bảo trì hơn | Đặt tên, tách hàm |

Đừng độn góp ý cho dài. Không có lỗi thì nói không có lỗi và đã kiểm tra những gì.

## Checklist

### Nội dung
- [ ] Không có kỹ năng, số liệu, công nghệ hay link chưa được Huy xác nhận mang nhãn `published`.
- [ ] Mục `draft` không lọt vào bản production.
- [ ] Không có nội dung viết cứng trong component.
- [ ] Link thiếu thì nút bị ẩn.
- [ ] "Xem kỹ hơn" chỉ chứa ảnh thật của đúng dự án. Dự án chưa có ảnh thì không hiện nút.
- [ ] Ảnh đã che tên, điểm học sinh, email, tài khoản.
- [ ] Robot dựng theo ảnh thật và đã được Huy duyệt hình dáng.

### Trạng thái và camera
- [ ] Mọi đường thoát (Hủy rã, Esc, menu, đổi tab) đều trả lại camera, chuột và di chuyển.
- [ ] Bấm rã rồi hủy liên tục 10 lần, robot vẫn về đúng vị trí.
- [ ] Mở menu rồi đóng thì về đúng trạng thái trước.
- [ ] Đóng "Xem kỹ hơn" thì về đúng slide đang xem. Esc chỉ đóng lớp trên cùng, không thoát luôn màn hình lớn.
- [ ] Đang giữ W mà mở bảng hoặc chuyển tab: phím không bị kẹt, xử lý `blur` và `visibilitychange`.
- [ ] Trình duyệt từ chối khóa chuột thì vẫn chơi được bằng cách kéo chuột.

### Điều khiển
- [ ] Dùng `event.code`. Bật bộ gõ Telex vẫn đi được bằng WASD.
- [ ] Đi chéo không nhanh hơn đi thẳng.
- [ ] Tốc độ như nhau ở 30, 60 và 144 FPS.
- [ ] Phím mũi tên không cuộn trang. Không chặn phím khi đang ở ô nhập hay nút bấm.
- [ ] Cảm ứng: vừa đi vừa nhìn được cùng lúc, có xử lý `pointercancel`, nhả tay thì dừng.
- [ ] Không xuyên tường, bàn, màn hình, kể cả khi FPS tụt.

### 3D và hiệu năng
- [ ] `useFrame` không `setState`, không tạo object mới, không gọi `getBoundingClientRect`.
- [ ] Geometry, material, texture dùng lại. Thứ tự tạo bằng tay thì có `dispose()`.
- [ ] Event listener, timer, `requestAnimationFrame` đều được dọn khi unmount. Chạy đúng trong StrictMode.
- [ ] `delta` được giới hạn, để quay lại tab không bị nhảy hình.
- [ ] Số draw call nằm trong ngưỡng, đo bằng `gl.info.render.calls`.
- [ ] GLB hỏng hoặc thiếu thì có robot thay thế, không sập cả phòng.

### Giao diện
- [ ] Xem ở 1280×720, 700×600, 390×844, 844×390.
- [ ] Bảng kỹ năng không đè nhau, không bị nút, khung chat hay cần xoay che hoặc chặn click.
- [ ] Lớp phủ trong suốt có `pointer-events: none`, chỉ nút con nhận click.
- [ ] NPC và lời thoại không che vật đang xem.
- [ ] Ảnh trong "Xem kỹ hơn" không méo, không bị cắt, đọc được chữ trên điện thoại khi phóng to.
- [ ] Dấu tiếng Việt hiện đủ. Thử với "Kỹ năng lập trình điều khiển chuyển động".
- [ ] Có xử lý vùng tai thỏ (`env(safe-area-inset-*)`).

### Trợ năng
- [ ] Nút là `<button>` thật, có tên, có viền focus.
- [ ] Mở bảng thì focus vào bảng, đóng thì trả focus về chỗ cũ.
- [ ] `prefers-reduced-motion`: bỏ rung, bỏ xoay, chuyển cảnh ngay.
- [ ] Trang 2D có đủ nội dung như bản 3D.
- [ ] Máy không có WebGL thì tự sang trang 2D.

### Bảo mật
- [ ] Không có khóa, mật khẩu hay dữ liệu riêng tư trong code, ảnh, video và lịch sử git.
- [ ] Link mở tab mới có `rel="noopener noreferrer"`.
- [ ] Không thu thập dữ liệu người xem.

## Mẫu báo cáo

```md
## Kết quả: Đạt / Cần sửa / Chặn

Phạm vi: ...
Đã chạy: typecheck (qua), lint (qua), test (12/12), build (qua), ảnh chụp (đã xem 3 cỡ)

### Chặn
1. **Kẹt chuột sau khi hủy rã** `src/world/burst/RobotBurst.tsx:84`
   - Tái hiện: rã robot, bấm Esc khi mảnh đang bay.
   - Vì sao: ...
   - Cách sửa: ...

### Nên sửa
### Góp ý

### Chưa kiểm tra được
- Chưa thử trên iPhone thật.
```
