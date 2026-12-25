# STEM Lab: tổng quan dự án

Cập nhật: 23/12/2026

## 1. Dự án là gì
Portfolio cá nhân của Huy, sinh viên Quản trị công nghệ giáo dục, dưới dạng một phòng STEM 3D nhỏ. Người xem tự đi trong phòng, NPC Huy dẫn đường. Hai điểm chính:

1. **Bàn robotics và EdTech:** nhấn vào robot, nó bay lên rồi nổ tung. Mỗi mảnh chính có một bảng kỹ năng robotics của Huy.
2. **Màn hình lớn:** xem các dự án web dạng slide. Nhấn "Xem kỹ hơn" để mở ảnh chụp sản phẩm thật. Nhấn "Rã dự án", slide vỡ ra thành các khối kỹ năng web kèm bảng thông tin.

Người xem chính là nhà tuyển dụng, trường học, tổ chức giáo dục và người muốn hợp tác. Xem xong họ phải trả lời được: Huy làm được gì, bằng chứng đâu, liên hệ thế nào.

> Tên ngành "Quản trị công nghệ giáo dục" dịch từ "Education Technology Management" trong brief. Huy cần xác nhận tên chính thức.

## 2. Quyết định đã chốt, thay cho brief gốc

| Chủ đề | Brief gốc | Hiện tại |
|---|---|---|
| Rã robot | Tách theo vị trí thiết kế sẵn | Nổ tung lộn xộn, có bảng kỹ năng |
| Người dẫn | Bảng chào mừng | NPC tên Huy, nói qua khung chat ở đáy màn hình |
| Điện thoại | Bản 2D | Chơi được bằng cần xoay ảo. Bản 2D để dự phòng |
| Phím | WASD | WASD và phím mũi tên |
| Xem dự án web | Danh sách thẻ | Slide trên màn hình lớn, có "Xem kỹ hơn" và "Rã dự án" |
| Mô hình robot | Robot tạm có nhãn | Ba robot dựng theo ảnh Huy gửi, đứng trên ba bệ. Mỗi lần nhấn rã thì rã một con, luân phiên |
| Thứ tự đi | Một tuyến rõ ràng | Có gợi ý nhưng đi tự do |
| Phím Tab | Mở trợ giúp | Để dành cho điều hướng bàn phím. Trợ giúp dùng H |
| Ngôn ngữ | Chưa nói | Song ngữ Việt và Anh. Lần nào vào cũng phải chọn ngôn ngữ trước, đổi được sau đó |

## 3. Luồng trải nghiệm

0. **Chọn ngôn ngữ.** Màn đầu tiên hiện cả hai thứ tiếng, chọn xong mới vào. Không lưu lại lựa chọn, lần sau vào vẫn hỏi.
1. **Ngoài cửa.** Biển STEM LAB, nút "Mở cửa". Chưa khóa chuột.
2. **Vào phòng.** Cửa mở, Huy chào và chỉ cách di chuyển theo đúng thiết bị đang dùng.
3. **Đi tự do.** Huy đi trước tới bàn robotics, tới nơi quay lại đợi.
4. **Bàn robotics.** Tới gần thì hiện gợi ý tương tác. Nhấn vào robot: bay lên, rung, nổ tung, hiện 6 bảng kỹ năng. Nhấn một bảng để mở chi tiết và bằng chứng.
5. **Hủy rã.** Robot ráp lại, trả camera và quyền điều khiển.
6. **Màn hình lớn.** Mỗi slide có ba lựa chọn:
   - **Xem kỹ hơn:** mở bộ ảnh Huy chụp từ sản phẩm thật.
   - **Rã dự án:** slide vỡ ra thành các khối kỹ năng web, có nút hủy rã.
   - **Slide trước / Slide tiếp.**
7. **Kết.** Sau khi xem cả hai khu, Huy mời xem CV và liên hệ. Nút "CV và liên hệ" luôn có trong menu, không bắt xem hết mới được mở.

**Nếu người xem đi thẳng tới màn hình lớn:** Huy đi theo, giới thiệu màn hình trước, sau đó mới rủ quay lại bàn robotics (đã dựng 24/12/2026: `follow.ts`, `FollowWatcher.tsx`).

### Xem kỹ hơn
- Mở lớp phủ gần kín màn hình, ảnh hiện to, rõ chữ. Phòng phía sau tối đi.
- Có chú thích ngắn cho từng ảnh: đây là màn nào, Huy làm phần gì.
- Chuyển ảnh bằng nút, phím trái/phải, vuốt trên điện thoại. Nhấn vào ảnh để phóng to.
- Đóng bằng nút hoặc Esc, quay về đúng slide đang xem.
- Dự án chưa có ảnh thì không hiện nút.
- Ảnh phải che thông tin riêng tư: tên và điểm học sinh, email, tài khoản.

### Máy trạng thái

| Trạng thái | Di chuyển | Đi tới |
|---|---|---|
| `outside` | Khóa | `explore` |
| `explore` | Có | `robotView`, `screenView`, `menu` |
| `robotView` | Khóa | `explore`, `menu` |
| `screenView` | Khóa | `projectGallery`, `webBurst` (M4), `explore`, `menu` |
| `projectGallery` | Khóa | `screenView` |
| `webBurst` | Khóa | `screenView` |
| `menu` | Khóa | trạng thái ngay trước đó |

Store còn giữ `focus` (vật đang nhìn) và `visited: { robot, screen }` để Huy biết nên nói gì. Vị trí người xem (`playerPose`) giữ nguyên trong lúc xem nên camera bay về đúng chỗ cũ, không cần `returnPose`. Camera bay bằng `cameraState.blend` (0 là mắt người xem, 1 là chế độ xem), người xem chỉ đi lại được khi blend về 0. Khung chat chạy song song với bảng này nhưng **đang có câu thì khóa mọi hành động** (Huy yêu cầu 24/12/2026, như hội thoại trong game): không đi, không nhìn, không bấm nút khác; nhấn chuột, chạm hoặc Space/Enter/E để sang câu, câu cuối xong thì khóa chuột lại. Esc vẫn mở tạm dừng. Store còn giữ `burstSeen` (robot đã rã), `guideTo` (Huy đang dẫn tới `robot` hay `screen`) và `webBlock` (khối kỹ năng web đang zoom).

## 4. Điều khiển

| Việc | Máy tính | Điện thoại, máy tính bảng |
|---|---|---|
| Đi | WASD, mũi tên lên/xuống | Cần xoay tròn, góc trái dưới |
| Đi ngang | A, D | Cần xoay |
| Nhìn | Chuột, mũi tên trái/phải để xoay người | Vuốt nửa phải màn hình |
| Tương tác | E hoặc click | Nút tròn góc phải, hoặc chạm vào vật |
| Đóng, tạm dừng | Esc | Nút trên màn hình |
| Trợ giúp | H | Nút trên màn hình |

- Không khóa chuột khi vừa tải trang. Khóa sau khi nhấn "Mở cửa".
- Nếu trình duyệt từ chối khóa chuột, cho giữ chuột và kéo để nhìn.
- Khóa chuột xin dữ liệu thô (`unadjustedMovement`, không bị Windows tăng tốc). Mỗi sự kiện chuột bị giới hạn, cú nhảy lỗi của trình duyệt (trên 250px một lần) bị bỏ qua (`input/mouseDelta.ts`). Độ nhạy 0.0018 rad/px.
- Khi đang rã robot hoặc xem màn hình: nhả chuột, ẩn cần xoay.
- Chọn điều khiển theo lần chạm hoặc phím gần nhất, không đoán theo tên thiết bị.
- Thêm `?2d` vào địa chỉ để mở trang 2D. Máy không có WebGL tự sang 2D.
- Bản dev có `window.__lab`: `setPose(x, z, yaw, pitch)`, `getPose()`, `renderInfo()`. Script chụp ảnh và test trình duyệt dùng nó.

## 5. NPC Huy
- Dáng low-poly dạng người, đầu to thân nhỏ, áo blouse trắng, kính bảo hộ trên tóc. Mẫu nền ở `reference/prototype/npc.js`, nhân vật "An".
- Xưng "mình", gọi người xem là "bạn". Mỗi câu tối đa khoảng 2 dòng.
- Hành vi: `greet`, `lead` (đi trước), `wait`, `follow` (khi người xem tự đi hướng khác), `present` (đứng cạnh vật và chỉ tay), `farewell`.
- Không đứng chắn robot, màn hình hay đường đi.
- Khung chat mặc định là kiểu điện ảnh: tên và chữ giữa đáy màn hình, nền tối dần.
- Đã dựng (24/12/2026): `src/world/npc/huyModel.ts` (hình, 4 draw call: đầu, thân, hai tay và hai chân là InstancedMesh), `guide.ts` (logic dẫn đường, có test), `Huy.tsx` (cử động, mũi tên vàng trên sàn chỉ chỗ cần tới). Mặt cử động bằng hai morph target trên mesh đầu: `talk` (miệng cười thu lại, miệng tròn mở ra) khi chữ trong khung chat đang chạy, `blink` chớp mắt 2.5 tới 5 giây một lần. Chỉ tay (`point.ts`) về bàn robotics hoặc màn hình khi nói câu dẫn đường và khi đã tới nơi đợi người xem. Đường đi và chỗ đứng ở `GUIDE` trong `layout.ts`, đặt ngoài khung hình lúc xem robot và màn hình.
- Luồng dẫn: mở cửa thì chào, chỉ cách đi, rủ tới bàn robotics rồi đi trước. Rã đủ ba robot thì nhắc bấm Quay lại; rời bàn thì dẫn sang màn hình dự án (`guideTo: 'screen'`). Người xem tụt lại phía sau quá 3.5m thì đợi, đi trước thì Huy vẫn đi tới, đứng chắn trong 0.8m thì nhường. Camera sát dưới 0.5m thì ẩn Huy. Câu giới thiệu từng khu chỉ nói lần đầu.

## 6. Techstack

| Phần | Dùng | Ghi chú |
|---|---|---|
| Nền | React 19, TypeScript 6.0, Vite 8 | TypeScript 6.0 vì typescript-eslint chưa hỗ trợ bản 7 |
| 3D | three, @react-three/fiber 9, @react-three/drei 10 | R3F 9 cần React 19 |
| Trạng thái | zustand | Đọc bằng `getState()` trong `useFrame` |
| Va chạm | Tự viết: hình tròn với hộp chữ nhật | Phòng phẳng, chưa cần Rapier |
| Mô hình phòng | Blender 5.3, dựng bằng script `blender/*.py` | `npm run room`. Ánh sáng nướng vào lightmap, xem mục 7b |
| Ảnh dự án | WebP trong `public/media/` | Chỉ tải khi mở "Xem kỹ hơn" |
| Chuyển động | `useFrame` và hàm easing | Chưa cần GSAP |
| Cần xoay | Tự viết bằng Pointer Events | |
| Giao diện | CSS Modules, chữ là DOM | Be Vietnam Pro và Baloo 2, đủ dấu tiếng Việt |
| Test | Vitest, Playwright | Playwright để chụp cảnh. `npm run test` chạy qua `scripts/run-vitest.js` để tránh lỗi chữ ổ đĩa `c:`/`C:` trên Windows |
| Lint | ESLint 10, typescript-eslint, react-hooks | |
| Deploy | Vercel | Không cần backend. Liên hệ bằng email |

Phiên bản mới nhất trên npm ngày 23/12/2026: react 19.3.1, three 0.188.0, fiber 9.8.2, drei 10.7.9, zustand 5.1.1, vite 8.4.5, typescript 7.1.2, vitest 5.1.2, playwright 1.66.1. Vite này cần Node 20.19 trở lên, hoặc từ 22.12. Nếu công cụ lint chưa hỗ trợ TypeScript 7 thì hạ TypeScript xuống bản nó hỗ trợ.

Nếu repo đã có sẵn cấu hình chạy tốt thì giữ, không thay chỉ để khớp bảng này.

## 7. Tổ chức folder

```text
stem-lab/
├─ CLAUDE.md                     luật cho Claude
├─ docs/
│  ├─ PROJECT_OVERVIEW.md        file này
│  ├─ PROGRESS.md                tiến độ, chia việc
│  └─ CODE_REVIEW.md             cách review
├─ .claude/skills/stem-lab-3d/
│  └─ SKILL.md                   kỹ năng dựng 3D
├─ reference/
│  ├─ prototype/                 bản thử HTML, chỉ để tham khảo
│  └─ robot-photos/              ảnh robot thật Huy gửi, không đưa lên web
├─ public/
│  ├─ models/                    file GLB
│  ├─ media/
│  │  ├─ projects/<id-dự-án>/    ảnh chụp sản phẩm cho "Xem kỹ hơn"
│  │  └─ robots/<id-robot>/      ảnh, video bằng chứng robotics
│  └─ cv/
├─ blender/                      script dựng phòng, room.blend để mở chỉnh tay
├─ tests/                        test Playwright và script chụp cảnh
├─ scripts/                      script phụ cho các lệnh npm
└─ src/
   ├─ main.tsx
   ├─ App.tsx                    chọn bản 3D hay 2D
   ├─ content/                   MỌI nội dung sửa ở đây
   │  ├─ types.ts
   │  ├─ ui.ts                   chữ trên nút, tiêu đề, hai thứ tiếng
   │  ├─ visibility.ts           lọc nháp, bỏ link rỗng
   │  ├─ profile.ts
   │  ├─ robots.ts
   │  ├─ projects.ts
   │  └─ dialogue.ts
   ├─ state/
   │  ├─ settings.ts             ngôn ngữ, cách điều khiển
   │  ├─ dialogue.ts             hàng đợi câu thoại
   │  └─ experience.ts           máy trạng thái (zustand)
   ├─ input/
   │  ├─ input.ts                object input chung
   │  ├─ pointerLock.ts          khóa, nhả chuột (khóa trên body)
   │  ├─ useControlScheme.ts     chuột hay cảm ứng, theo lần dùng gần nhất
   │  ├─ useKeyboard.ts
   │  ├─ useMouseLook.ts
   │  └─ TouchControls.tsx       cần xoay và vùng vuốt
   ├─ world/
   │  ├─ LabCanvas.tsx
   │  ├─ Lighting.tsx
   │  ├─ theme.ts                bảng màu, vật liệu dùng chung
   │  ├─ layout.ts               vị trí đồ vật, hộp va chạm, điểm camera
   │  ├─ camera.ts               góc nhìn theo tỉ lệ màn hình
   │  ├─ Controls.tsx            gắn bàn phím, chuột vào input
   │  ├─ DevHooks.tsx            window.__lab, chỉ bản dev
   │  ├─ hasWebGL.ts
   │  ├─ quality.ts              bản nhẹ cho màn cảm ứng
   │  ├─ dimensions.ts           kích thước phòng, cửa, kiểu Block
   │  ├─ campusLayout.ts         sân trường, mốc cảnh xa
   │  ├─ campus/                 học sinh (Students, studentPlan, studentMotion, studentRig)
   │  ├─ room/                   RoomModel (GLB), Room (khối xám dự phòng), roomMaterials
   │  ├─ player/                 Player.tsx, movement.ts, collision.ts, pose.ts
   │  ├─ npc/                    Huy.tsx, useGuide.ts
   │  ├─ burst/                  burst.ts, RobotBurst.tsx, WebBurst.tsx
   │  └─ interaction/            targets, FocusTracker, cameraViews, cameraState, CameraRig
   ├─ ui/                        LanguageGate, StartScreen, Hud, Menu, LabOverlay, useHotkeys,
   │                             StatsOverlay (?stats), DialogueBox, InteractPrompt, ViewHud,
   │                             useDialogueTriggers. Sau: SkillCards, SlideControls,
   │                             ProjectGallery (Xem kỹ hơn),
   │                             InteractPrompt, Menu, StartScreen
   ├─ fallback/                  trang 2D, dùng chung src/content
   └─ styles/
```

Quy tắc phụ thuộc: `content` không import gì ngoài `types`. `ui` và `world` đọc `content` và `state`, không import lẫn nhau. `world/burst/burst.ts` và `world/player/collision.ts` là logic thuần, có test riêng.

## 7b. Phòng Blender

- `src/world/layout.ts` là nguồn vị trí duy nhất. `npm run room` xuất layout ra JSON, Blender đọc rồi dựng phòng có màu, đồ trang trí, nướng ánh sáng bằng Cycles, xuất `public/models/room.glb` và `room-lightmap.webp`.
- Phần tĩnh gộp thành một mesh `room_static`: màu từng mặt × lightmap, vật liệu không tính đèn. Cửa (`door_left`, `door_right`, gốc ở bản lề), mặt màn hình (`screen_surface`) và cảnh xa (`backdrop`) là object riêng.
- Không có bóng đổ thời gian thực. Đèn trong cảnh chỉ để chiếu vật chuyển động.
- Màn cảm ứng dùng lightmap 1024 và dpr tối đa 1.5.
- Sửa `layout.ts` thì phải chạy lại `npm run room`. Test báo lỗi nếu quên (so dấu layout trong `room-meta.json`).
- Đang tải hoặc GLB hỏng thì hiện phòng khối xám dựng bằng code.
- Màu riêng của bản Blender nằm ở `blender/lab_room.py`. Đồ trang trí chỉ là đồ chung chung của phòng lab, không có robot hay linh kiện cụ thể.

## 7c. Khuôn viên trường

- Vị trí ở `src/world/campusLayout.ts`: sân đi lại được (`YARD`), cây, thảm, ghế, cột đèn, rào có va chạm. Mốc cảnh xa (`SCENERY`) dùng chung cho Blender và học sinh.
- Blender: `blender/lab_campus.py` dựng sân và nướng vào lightmap riêng (`campus-lightmap.webp`). `blender/lab_scenery.py` dựng cảnh xa, tô sáng tối giả, không nướng.
- Học sinh: `src/world/campus/`. Dữ liệu ở `studentPlan.ts`, logic thuần ở `studentMotion.ts` (có test), dáng ở `studentRig.ts`, vẽ ở `Students.tsx` bằng InstancedMesh (mỗi bộ phận một draw call cho cả trường).
- Học sinh là nhân vật nền: không nói, không có chữ trên đầu, đồng phục chung chung. Trường không có tên hay biểu tượng của trường thật.
- Học sinh trong sân có hộp va chạm (`studentColliders`). Nhóm đi dạo dừng khi người xem chắn trước mặt.
- Ai bật giảm chuyển động thì học sinh đứng yên.
- Trạng thái chạy mỗi khung hình đặt ở cấp module (như `playerPose`, `doorState`), vì lint React Compiler không cho sửa giá trị lấy từ hook.

## 7d. Robot trên bàn

- Ba con, dựng bằng code ở `src/world/robots/`: `brickRover.ts` (lắp gạch bánh xích), `sensorCar.ts` (xe cảm biến bốn bánh), `legBot.ts` (khung nhôm có hai càng để kẹp, leo). Bộ dựng chung ở `robotKit.ts`.
- Mỗi linh kiện là một group có tên, gắn `userData.piece = 'main' | 'minor'`. Mỗi con có sáu mảnh chính (sẽ có bảng kỹ năng) và vài mảnh phụ.
- Vị trí ba bệ: `ROBOT_SPOTS` và `PLATE` trong `layout.ts`. Blender dựng bệ theo đó.
- Khi chưa rã, mỗi con gộp thành một mesh (`bakeRobot`) để chỉ tốn một draw call.
- Dev: `/?robot=<id>&yaw=&pitch=&distance=` xem riêng một con. `tests/robots.spec.ts` chụp và ghép cạnh ảnh thật ra `shots/compare-*.png`.
- Không dựng logo, chữ thương hiệu trên robot.
- Rã: `src/world/burst/`. `burst.ts` (công thức SKILL.md), `robotPieces.ts` tách robot thành mảnh (mảnh chính gộp một mesh, gốc ở giữa mảnh), `RobotBurst.tsx` chạy tiến độ. Store giữ `burstRobot` (con đang rã) và `burstCycle` (con kế tiếp), thứ tự `ROBOT_ORDER`.
- Lúc rã camera chuyển sang `burstPose` (đứng thấp trước bàn, ngẩng lên khoảng không phía trên bàn, `cameraState.burstBlend`). Mảnh bay tới 1.35 tới 1.68m trước camera đó, tấm tối ở 1.75m (trước đèn thả trần). Tấm tối mờ dần khi camera rời chế độ xem.
- Tên robot, tên linh kiện và kỹ năng ở `src/content/robots.ts`. Bảng kỹ năng (`ui/SkillCards.tsx`) hiện khi rã quá 0.92: đặt ngay cạnh mảnh (`ui/skillCardLayout.ts`, có test). Màn ngang: so le trên dưới, lệch nhẹ ngẫu nhiên cố định. Màn dọc: mảnh xếp cột giữa, bảng luân phiên phải trái. Có đường kẻ trắng nối tới mảnh, không đè lên mảnh, không đè nhau. Vị trí tính theo lúc đóng, bảng phía trên mảnh thì nở lên trên. Bảng là nút mở ra "mình đã làm gì" và bằng chứng (ẩn nếu chưa có link). Mảnh chính dồn vào giữa màn hình (`SLOTS_WIDE`, `SLOTS_TALL`).

## 7e. Màn hình lớn (M4)

- Slide: `src/world/screen/`. `slideTexture.ts` vẽ slide lên canvas 1280×720 làm texture cho mặt màn hình (chữ 3D chỉ để nhìn từ xa). Dự án hiện theo `visibleItems` (production chỉ có `published`).
- Nội dung đọc được là DOM (`ui/SlidePanel.tsx`). `ScreenRectWatcher` chiếu mặt màn hình ra pixel khi camera đã tới, 10 lần mỗi giây, ngoài `useFrame`. Chỗ đặt ở `ui/slidePanelPlacement.ts` (có test): máy tính đè đúng lên mặt màn hình; điện thoại dọc đặt ngay dưới; điện thoại ngang đè lên màn hình và dừng trên thanh nút. Khung ngoài `overflow: hidden`, phần cuộn nằm trong div con (khung cố định tự cuộn đè lên canvas WebGL làm Chromium vẽ lệch).
- Chuyển slide: store `slideIndex`, `changeSlide(step)`, nút ở `ui/SlideControls.tsx`, phím ←/→ ở `useHotkeys.ts`.
- Nhấn vào khối (3D, qua sự kiện R3F) hoặc bảng tên của khối: `openWebBlock(id)`, camera zoom vào khối theo `interaction/zoomPose.ts` (`cameraState.zoomBlend`), khối quay mặt về camera, các mảnh khác thu nhỏ lại. Bảng chi tiết DOM `ui/WebSkillDetail.tsx`: màn ngang bên phải, màn dọc phía dưới. Esc hoặc nút Quay lại thì lùi ra, Esc lần nữa mới ráp lại.
- Rã dự án: `burst/WebBurst.tsx`. Slide vỡ thành lưới 9×5 ô (mỗi ô một phần texture, thu nhỏ khi bay), sáu khối biểu tượng (`burst/webBlocks.ts`) ẩn khi chưa rã và bay ra làm mảnh chính. Dùng chung công thức `burst.ts` với robot. Khoảng 65 draw call lúc rã. `closeTop()` ở `webBurst` về `screenView` và ráp lại.
- Kỹ năng của sáu khối dùng chung cho mọi dự án: `src/content/webSkills.ts` (id trùng tên khối, khóa bảng `web:<khối>`). Đang là nháp theo danh sách gợi ý, chờ Huy chốt.
- "Xem kỹ hơn" chưa làm: chờ ảnh thật (M4.2, M4.3). Không có ảnh thì không có nút.

## 8. Dữ liệu

Kiểu đầy đủ nằm ở `src/content/types.ts`. Những điểm chính:

- Mọi chữ người xem đọc là `Localized = { vi: string; en: string }`. Test bắt lỗi khi thiếu một trong hai thứ tiếng.
- `Status = 'draft' | 'published'` gắn trên dự án, robot, mảnh kỹ năng, liên hệ, câu thoại. Giá trị lẻ cần duyệt riêng (như dòng giới thiệu ngành) dùng `Drafted<T> = { value, status }`.
- `Project.progress` không bắt buộc. Chưa rõ thì bỏ trống, không đoán.
- `Profile`: `name`, `headline`, `intro?`, `contacts: Contact[]`.
- `Robot.pieces`, `Project.pieces`: tối đa 6 mảnh để bảng không đè nhau.
- `Project.screenshots` rỗng thì ẩn nút "Xem kỹ hơn". Ảnh phải nằm trong `/media/projects/<id>/`.
- Chữ trên nút và tiêu đề nằm ở `src/content/ui.ts`, không viết trong component.

Dự án ứng viên, tất cả đang là `draft`: **UniLearn** (tự học lập trình), **EaseMark** (quản lý điểm), **web đánh giá học sinh** (tên thật chưa rõ). Không gộp chúng lại với nhau khi Huy chưa xác nhận.

## 9. Mốc

Việc chi tiết và trạng thái từng việc nằm ở `docs/PROGRESS.md`.

| Mốc | Làm gì | Xong khi |
|---|---|---|
| M0 | Kiểm tra repo, dựng khung, các lệnh npm, dữ liệu, trang 2D tối giản | Build qua, trang 2D đọc được nội dung |
| M1 | Phòng khối xám, đi, nhìn, va chạm, cần xoay | Đi hết phòng trên máy tính và điện thoại thật, không xuyên tường |
| M2 | Máy trạng thái, gợi ý tương tác, khung chat | Vào ra liên tục không kẹt chuột hay camera |
| M3 | **Xin ảnh robot**, dựng theo ảnh, rã và bảng kỹ năng | Huy duyệt hình dáng. Rã, hủy giữa chừng, ráp lại đúng chỗ |
| M4 | Màn hình lớn, slide, "Xem kỹ hơn", rã dự án | Chạy đủ 3 dự án, link thiếu thì ẩn |
| M5 | NPC Huy dẫn đường | Dẫn đúng cả khi người xem đi ngược thứ tự |
| M6 | Đồ họa, ánh sáng, âm thanh tùy chọn | Đẹp hơn mà vẫn đạt ngưỡng hiệu năng |
| M7 | CV, liên hệ, lỗi, trợ năng, deploy | Checklist review qua, 3 đến 5 người dùng thử |

Bản thử có sẵn phòng, robot, nhân vật, hiệu ứng nổ và khung chat, nhưng **đi bằng nút bấm**. Dùng nó để tham khảo hình và công thức, không chép nguyên cấu trúc.

## 10. Ngưỡng hiệu năng (chốt ở M1.6)

| Chỉ số | Ngưỡng | Đo được 23/12/2026 | Kiểm tra tự động |
|---|---|---|---|
| Draw call khi đi | ≤ 24 (20 ở M1.6, nâng khi thêm NPC Huy 24/12/2026) | mức cao tối đa 24, mức thấp khoảng 15 (24/12/2026) | `npm run shots`, `quality.spec.ts` |
| Draw call khi rã (M3, M4) | ≤ 150 | rã robot khoảng 25, rã dự án khoảng 65 (24/12/2026) | `burst.spec.ts`, `screen.spec.ts` |
| Tam giác cả cảnh | ≤ 50 nghìn | khoảng 19 nghìn | |
| room.glb | ≤ 400 KB (nâng từ 300 khi thêm khuôn viên) | 337 KB | `assets.test.ts` |
| Mỗi lightmap (phòng, sân) máy tính / điện thoại | ≤ 600 KB / ≤ 250 KB | phòng 417 / 96 KB, sân 428 / 194 KB | `assets.test.ts` |
| JS và CSS tải lần đầu (nén) | ≤ 400 KB | 354 KB | |
| FPS laptop | ≥ 60 | 24/12/2026 (đủ đồ phòng, NPC): giữ 60, khung chậm nhất 18 ms. Có khuôn viên: giữ 60 (bị khóa theo màn 60Hz), khung chậm nhất 18 ms. Trước khuôn viên Huy thử máy thật: khoảng 144 | `npm run perf` |
| FPS điện thoại tầm trung | ≥ 30 | 24/12/2026 giả lập CPU ÷4: giữ 60, khung chậm nhất 20 ms (mức thấp 19 ms, 14 lần vẽ). Có khuôn viên, giả lập CPU ÷4: giữ 60, khung chậm nhất 22 ms. Trước khuôn viên Huy thử máy thật: khoảng 60. Cần thử lại máy thật | `npm run perf`, `?stats` |

- Không có bóng đổ thời gian thực. Màn cảm ứng: lightmap 1024, dpr tối đa 1.5.
- Mức đồ họa (M6.4): menu Tự động / Cao / Thấp. Thấp: dpr 1, không vẽ học sinh. Tự động hạ khi dưới 30 FPS liền 4 giây (`slowDevice.ts`, `QualityWatcher.tsx`).
- Âm thanh (M6.3): `src/audio/`, Web Audio tự tạo tiếng. Bật sẵn (Huy quyết định 24/12/2026), AudioContext tạo ở cú nhấn hoặc phím đầu tiên (thường là chọn ngôn ngữ). `SoundDirector` gắn ở `App` từ màn chọn ngôn ngữ. Tắt được trong menu. Tiếng sân trường là bản ghi âm CC BY-SA (`public/audio/`, ghi nguồn ở `src/content/credits.ts`).
- Thử trên máy thật: `npm run dev -- --host`, mở địa chỉ mạng trên điện thoại, thêm `?stats`.

## 11. Còn chờ Huy
- [ ] **Ảnh robot thật**, cần trước M3: trước, bên, sau, góc chéo, cận linh kiện. Kèm tên linh kiện và phần Huy tự làm.
- [ ] 4 đến 6 kỹ năng robotics, mỗi cái một dòng "mình đã làm gì".
- [ ] Từng dự án web: tên thật, vai trò, tính năng đã xong, công nghệ, link, phần nào được công khai.
- [ ] **Ảnh chụp sản phẩm thật** của từng dự án web cho "Xem kỹ hơn", cần trước M4. Khoảng 4 đến 8 ảnh mỗi dự án, kèm chú thích.
- [ ] Ngoại hình NPC: kiểu tóc, trang phục, có đeo kính không.
- [ ] Chốt khung chat. Đang mặc định kiểu điện ảnh.
- [ ] CV, email và link liên hệ muốn công khai.
- [x] Ngôn ngữ: song ngữ Việt và Anh, chọn trước khi vào. Huy chốt ngày 23/12/2026.
