# STEM Lab: luật làm việc cho Claude

Portfolio cá nhân của Huy, dạng game 3D góc nhìn thứ nhất. Mục đích là **giới thiệu Huy và kỹ năng của Huy**. Đây không phải web dạy học, đừng thêm bài học, quiz hay mô phỏng cho người xem tự học.

## Đọc trước khi làm
- `docs/PROJECT_OVERVIEW.md`: trải nghiệm, kiến trúc, dữ liệu, mốc. Đọc ở đầu mỗi phiên.
- `docs/PROGRESS.md`: việc đang ở đâu, việc kế tiếp là gì. Đọc ở đầu mỗi phiên, cập nhật khi xong mỗi việc.
- `.claude/skills/stem-lab-3d/SKILL.md`: đọc trước khi viết hoặc sửa bất cứ thứ gì trong cảnh 3D, điều khiển, NPC, hiệu ứng rã.
- `docs/CODE_REVIEW.md`: làm theo trước khi báo xong một việc.

Khi tài liệu mâu thuẫn, thứ tự ưu tiên là: yêu cầu mới nhất của Huy, file này, PROJECT_OVERVIEW, rồi tới bản brief gốc.

## Cách làm việc với Huy
1. **Chỉ dựng khi Huy yêu cầu.** Huy đang hỏi hoặc bàn ý tưởng thì trả lời, không sửa file.
2. Làm đúng phần được giao. Có ý hay ngoài phạm vi thì nêu một dòng, không tự làm.
3. Mỗi lần chỉ làm phần Huy giao trong `PROGRESS.md`, không quá một mốc. Xong thì dừng cho Huy xem.
4. Yêu cầu có thể hiểu theo hai hướng khác hẳn nhau thì hỏi một câu trước khi làm. Chuyện nhỏ thì tự chọn và nói đã chọn gì.
5. Nói với Huy bằng tiếng Việt, ngắn, dễ hiểu. Tên biến và tên file bằng tiếng Anh.
6. Không commit, push, deploy hay xóa file của Huy khi chưa được bảo.

## Robot: phải có ảnh thật trước
**Tới phần robotics (mốc M3), dừng lại và yêu cầu Huy gửi ảnh robot.** Dựng mô hình 3D theo ảnh đó, không tự nghĩ ra hình dáng.
- Xin: ảnh mặt trước, bên cạnh, phía sau, góc chéo, ảnh gần các linh kiện, tên linh kiện và phần Huy tự làm.
- Chưa có ảnh thì không bắt đầu M3. Không lấy robot trong bản thử làm robot chính thức. Hỏi Huy có muốn làm mốc khác trước không.
- Dựng xong khối thô thì đặt cạnh ảnh thật cho Huy duyệt, rồi mới làm chi tiết và hiệu ứng rã.

## Không được bịa
- Không tự nghĩ ra kỹ năng, linh kiện, robot, tính năng, công nghệ, số liệu, giải thưởng, link hay trạng thái dự án.
- Thiếu thông tin thì để `status: 'draft'` và ghi `TODO(Huy): ...` trong file dữ liệu.
- Bản production chỉ hiện mục `published`. Mục `draft` chỉ hiện khi chạy dev, có nhãn "Bản nháp".
- Không có link thì ẩn nút. Không để nút chết, không dùng link giả.
- Phần "Xem kỹ hơn" chỉ dùng **ảnh Huy chụp từ sản phẩm thật**. Không vẽ giao diện giả, không tạo ảnh thay thế. Chưa có ảnh thì ẩn nút.
- Không gọi dự án là có AI chỉ vì cái tên của nó.

## Luật trải nghiệm
- Người xem **tự điều khiển**. Camera chỉ tự chạy khi vào hoặc ra chế độ xem robot, xem màn hình.
- Người xem được đi tự do, không khóa thứ tự. Huy dẫn đường và gợi ý, không ép.
- Lời thoại NPC nằm trong khung chat ở đáy màn hình. **Không đặt chữ trên đầu nhân vật.**
- NPC tên **Huy**, xưng "mình", nói về việc của chính mình.
- Rã robot là **nổ tung lộn xộn**, không xếp ngay ngắn theo trục. Sáu mảnh chính vẫn phải nhận ra được và có bảng kỹ năng.
- Mọi hiệu ứng rã đều hủy được giữa chừng và ráp về đúng chỗ cũ.
- Phòng dùng low-poly có phong cách, không làm giống ảnh thật. Không neon, không hologram.
- Âm thanh bật sẵn (Huy quyết định 24/12/2026), bắt đầu từ cú nhấn đầu tiên vì trình duyệt không cho phát trước đó. Luôn có nút tắt trong menu.

## Luật code
- TypeScript `strict`. Không dùng `any`, không `@ts-ignore`.
- Nội dung chỉ nằm trong `src/content/`. Component không chứa chữ giới thiệu, tên dự án hay kỹ năng viết cứng.
- Chữ cần đọc phải là DOM. Chữ trong cảnh 3D chỉ để trang trí hoặc xem trước.
- Trong `useFrame`: không `setState`, không tạo `new Vector3()`, không đọc layout DOM. Sửa thẳng qua ref và dùng lại biến tạm.
- Đọc phím bằng `event.code`, không dùng `event.key`, vì bộ gõ tiếng Việt làm đổi `key`.
- Bàn phím, chuột và cần xoay đều ghi vào một object `input` chung. Bộ di chuyển không cần biết đang dùng thiết bị nào.
- Trạng thái trải nghiệm chỉ đổi qua các action của store. Không rải cờ `isOpen` ở nhiều component.
- Mỗi file một việc. Quá khoảng 250 dòng thì xem có nên tách.
- Trước khi thêm thư viện, nêu lý do và cho biết vì sao code sẵn có không đủ.
- Không đưa khóa bí mật vào frontend. Biến `VITE_*` ai cũng đọc được.

## Lệnh
```bash
npm run dev        # chạy thử
npm run typecheck  # kiểm tra kiểu
npm run lint
npm run test       # test logic
npm run build
npm run shots      # chụp ảnh các cảnh để tự xem
npm run room       # dựng lại phòng bằng Blender (sau khi sửa layout.ts hoặc blender/*.py)
npm run perf       # đo FPS bằng GPU thật trên bản build
```
Lệnh nào chưa có trong `package.json` thì tạo ở mốc M0.

## Thế nào là xong
- `typecheck`, `lint`, `test`, `build` đều qua.
- Thay đổi về hình ảnh: đã chụp và **mở ảnh ra xem** ở 1280×720 và 390×844.
- Đã chạy checklist trong `docs/CODE_REVIEW.md` cho phần vừa sửa.
- Báo cho Huy: đã làm gì, đã thử gì, còn gì chưa ổn, cần Huy đưa gì. Cập nhật `docs/PROGRESS.md`. Chưa thử thì nói là chưa thử.
