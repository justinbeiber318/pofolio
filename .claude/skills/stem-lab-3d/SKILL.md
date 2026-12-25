---
name: stem-lab-3d
description: Dựng và chỉnh cảnh 3D của STEM Lab bằng React Three Fiber - phòng low-poly, robot, NPC Huy, hiệu ứng nổ tung, điều khiển WASD và cần xoay cảm ứng, khung chat, chụp ảnh kiểm tra. Dùng trước mọi thay đổi trong src/world, src/input hoặc giao diện phủ trên cảnh 3D.
---

# Kỹ năng dựng 3D cho STEM Lab

## Quy trình
1. Đọc phần liên quan ở `docs/PROJECT_OVERVIEW.md`. Xem bản thử ở `reference/prototype/` nếu cảnh đó đã có mẫu.
2. Dựng khối thô trước, chốt tỉ lệ và camera, rồi mới thêm chi tiết.
3. Chụp ảnh, **mở ảnh ra xem**, sửa, chụp lại.
4. Đo draw call và FPS.
5. Chạy checklist trong `docs/CODE_REVIEW.md`.

Không kết luận "đẹp rồi" khi mới chỉ đọc code.

## 1. Phong cách

| Tên | Mã màu | Dùng cho |
|---|---|---|
| wall | `#f4dfae` | Tường |
| teal | `#2a9d8f` | Chân tường, thân robot |
| deep | `#1c5f63` | Mảng tối, slide |
| wood | `#c98f5e` | Sàn |
| ink | `#18303a` | Chi tiết tối, chữ |
| cream | `#fff1d6` | Mặt robot, bảng |
| coral | `#ff7b54` | Nhấn cho robotics |
| sun | `#ffc94d` | Nút chính, tên NPC |

- Hình khối to, rõ, ít chi tiết. Đồ vật dùng `flatShading`, mặt và đầu nhân vật để mượt.
- Mỗi vật ghép từ 3 đến 10 khối cơ bản là đủ. Nhận ra được khi thu nhỏ mới đạt.
- Đơn vị là mét. Mắt người xem cao 1.6, NPC cao khoảng 1.6, bàn 0.85, cửa rộng 2.3.
- Ánh sáng: một `hemisphereLight`, một `directionalLight` có bóng từ phía cửa sổ, một đèn phụ nhẹ không bóng. Chỉ một đèn được đổ bóng.
- Không post-processing ở bản đầu.

Vật liệu tạo một lần, dùng chung:

```ts
// src/world/theme.ts
import { MeshStandardMaterial } from 'three';

export const palette = {
  wall: '#f4dfae', teal: '#2a9d8f', deep: '#1c5f63', wood: '#c98f5e',
  ink: '#18303a', cream: '#fff1d6', coral: '#ff7b54', sun: '#ffc94d',
} as const;

type ColorName = keyof typeof palette;
const cache = new Map<ColorName, MeshStandardMaterial>();

export function material(name: ColorName): MeshStandardMaterial {
  let found = cache.get(name);
  if (!found) {
    found = new MeshStandardMaterial({ color: palette[name], flatShading: true, roughness: 0.8 });
    cache.set(name, found);
  }
  return found;
}
```

### Phòng dựng bằng Blender
- Phòng, sân, cửa, đồ trang trí dựng bằng script `blender/build_room.py` (+ `lab_mesh.py`, `lab_room.py`, `lab_props.py`, `lab_bake.py`). Chạy `npm run room`, thêm `-- --quick` để thử nhanh.
- Vị trí lấy từ `src/world/layout.ts`. Đổi vị trí thì sửa layout rồi dựng lại, không sửa tay trong Blender rồi để layout lệch.
- Ánh sáng nướng vào lightmap. Phần tĩnh không dùng đèn three và không có bóng đổ thời gian thực. Đèn `Lighting.tsx` chỉ cho vật chuyển động.
- Robot (M3) và NPC (M5) chuyển động nên dùng vật liệu có đèn, không nướng. Thêm vật tĩnh mới thì cho vào `room_static` (trong phòng) hoặc `campus_static` (ngoài sân) để vẫn chỉ một draw call.
- Cảnh xa (`backdrop`) không nướng, tô sáng tối giả bằng `fake_light()`.
- Mặt khối nằm khuất trong tường (ví dụ mặt cạnh của tường ở mép cửa, bị khung cửa che) phải bỏ qua `skip`. Để lại thì nướng ra màu đen và lem thành vạch mảnh trên mặt bên cạnh (vạch trên cửa đã gặp 23/12/2026, sửa 24/12/2026).
- Đồ mới có thể va vào thì thêm khối `collide: true` trong `layout.ts` rồi dựng chi tiết trong `lab_props.py`. Đồ treo tường mỏng (đồng hồ, tranh, chậu trên bậu cửa sổ) chỉ cần prop. `room.glb` sát ngưỡng 400 KB: đồ nhiều mặt (kệ sách) thì bỏ các mặt áp tường và mặt đáy.

### Nhân vật nền (học sinh)
- Nhiều nhân vật giống nhau thì dùng InstancedMesh theo bộ phận, không dựng từng người một: 20 học sinh chỉ khoảng 11 draw call.
- Gốc của mỗi bộ phận đặt ở khớp xoay. Tô màu riêng từng người bằng `setColorAt`, phần tối (mắt, giày) giữ màu đỉnh.
- Hình, vật liệu, trạng thái mỗi khung hình đặt ở cấp module. Lint React Compiler báo lỗi nếu sửa giá trị lấy từ `useMemo`, hoặc viết `ref={obj.prop}`: dùng một callback ref trên group rồi tìm con theo tên.
- InstancedMesh di chuyển thì đặt `frustumCulled={false}`, vì khối bao không tự cập nhật.

Bản thử dùng three r128 nên có gọi `convertSRGBToLinear()`. three mới tự quản lý màu, **đừng chép dòng đó sang**. Cường độ đèn cũng khác, phải chỉnh lại bằng mắt.

## 2. Input chung

```ts
// src/input/input.ts
export const input = {
  moveX: 0,  // -1 trái, 1 phải
  moveY: 0,  // -1 lùi, 1 tiến
  turn: 0,   // -1 xoay trái, 1 xoay phải (phím mũi tên)
  lookX: 0,  // radian cộng dồn, bộ di chuyển đọc xong thì đặt về 0
  lookY: 0,
};

export function resetInput(): void {
  input.moveX = input.moveY = input.turn = input.lookX = input.lookY = 0;
}
```

Gọi `resetInput()` khi khóa di chuyển, khi cửa sổ mất focus và khi tab bị ẩn.

```ts
// src/input/useKeyboard.ts
import { useEffect } from 'react';
import { input, resetInput } from './input';

const MOVE_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
]);

export function useKeyboard(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    const held = new Set<string>();
    const axis = (plus: string[], minus: string[]) =>
      Number(plus.some((k) => held.has(k))) - Number(minus.some((k) => held.has(k)));
    const apply = () => {
      input.moveY = axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']);
      input.moveX = axis(['KeyD'], ['KeyA']);
      input.turn = axis(['ArrowRight'], ['ArrowLeft']);
    };
    const down = (e: KeyboardEvent) => {
      if (!MOVE_KEYS.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      held.add(e.code);
      apply();
    };
    const up = (e: KeyboardEvent) => {
      if (held.delete(e.code)) apply();
    };
    const clear = () => {
      held.clear();
      resetInput();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
      clear();
    };
  }, [enabled]);
}
```

### Cần xoay cảm ứng
Mỗi vùng nhớ `pointerId` riêng để vừa đi vừa nhìn được. CSS bắt buộc: `touch-action: none; user-select: none`. Tâm cần xoay rộng khoảng 120px, cách mép tối thiểu 24px cộng `env(safe-area-inset-*)`.

```tsx
// src/input/TouchControls.tsx
import { useEffect, useRef, type PointerEvent } from 'react';
import { input, resetInput } from './input';

const RADIUS = 52;
const DEAD_ZONE = 0.12;
const LOOK_SPEED = 0.005;

export function TouchControls() {
  const knob = useRef<HTMLDivElement>(null);
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const look = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => resetInput, []);

  const moveStick = (e: PointerEvent) => {
    const start = stick.current;
    if (!start || start.id !== e.pointerId) return;
    let dx = (e.clientX - start.x) / RADIUS;
    let dy = (e.clientY - start.y) / RADIUS;
    const length = Math.hypot(dx, dy);
    if (length > 1) {
      dx /= length;
      dy /= length;
    }
    const live = length > DEAD_ZONE;
    input.moveX = live ? dx : 0;
    input.moveY = live ? -dy : 0;
    if (knob.current) knob.current.style.transform = `translate(${dx * RADIUS}px, ${dy * RADIUS}px)`;
  };

  const endStick = (e: PointerEvent) => {
    if (stick.current?.id !== e.pointerId) return;
    stick.current = null;
    input.moveX = input.moveY = 0;
    if (knob.current) knob.current.style.transform = '';
  };

  const moveLook = (e: PointerEvent) => {
    const last = look.current;
    if (!last || last.id !== e.pointerId) return;
    input.lookX += (e.clientX - last.x) * LOOK_SPEED;
    input.lookY += (e.clientY - last.y) * LOOK_SPEED;
    last.x = e.clientX;
    last.y = e.clientY;
  };

  const endLook = (e: PointerEvent) => {
    if (look.current?.id === e.pointerId) look.current = null;
  };

  return (
    <div className="touch">
      <div
        className="touch-look"
        onPointerDown={(e) => {
          if (look.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          look.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={moveLook}
        onPointerUp={endLook}
        onPointerCancel={endLook}
      />
      <div
        className="touch-stick"
        onPointerDown={(e) => {
          if (stick.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const box = e.currentTarget.getBoundingClientRect();
          stick.current = { id: e.pointerId, x: box.left + box.width / 2, y: box.top + box.height / 2 };
          moveStick(e);
        }}
        onPointerMove={moveStick}
        onPointerUp={endStick}
        onPointerCancel={endStick}
      >
        <div ref={knob} className="touch-knob" />
      </div>
    </div>
  );
}
```

`touch-look` phủ nửa phải màn hình nên sẽ chặn chạm vào robot. Vì vậy trên điện thoại luôn phải có nút tương tác riêng nằm trên lớp này. Muốn cho chạm thẳng vào vật thì coi lần chạm ngắn, xê dịch dưới 8px, là một cú nhấn và tự raycast.

## 3. Di chuyển và va chạm

```ts
// src/world/player/collision.ts
export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Point = { x: number; z: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Đẩy một hình tròn ra khỏi các hộp. Sửa trực tiếp `p`. */
export function resolveCollisions(p: Point, radius: number, boxes: readonly Box[]): void {
  for (const b of boxes) {
    const nearX = clamp(p.x, b.minX, b.maxX);
    const nearZ = clamp(p.z, b.minZ, b.maxZ);
    const dx = p.x - nearX;
    const dz = p.z - nearZ;
    const distance = Math.hypot(dx, dz);
    if (distance >= radius) continue;
    if (distance > 0) {
      p.x = nearX + (dx / distance) * radius;
      p.z = nearZ + (dz / distance) * radius;
      continue;
    }
    // Tâm nằm trong hộp: thoát ra cạnh gần nhất
    const left = p.x - b.minX;
    const right = b.maxX - p.x;
    const back = p.z - b.minZ;
    const front = b.maxZ - p.z;
    const least = Math.min(left, right, back, front);
    if (least === left) p.x = b.minX - radius;
    else if (least === right) p.x = b.maxX + radius;
    else if (least === back) p.z = b.minZ - radius;
    else p.z = b.maxZ + radius;
  }
}
```

```tsx
// src/world/player/Player.tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { input } from '../../input/input';
import { resolveCollisions, type Box } from './collision';

const SPEED = 2.6;
const TURN_SPEED = 1.9;
const EYE = 1.6;
const RADIUS = 0.35;
const MAX_PITCH = 1.2;

type Props = { enabled: boolean; boxes: readonly Box[]; start: [number, number] };

export function Player({ enabled, boxes, start }: Props) {
  const pose = useRef({ x: start[0], z: start[1], yaw: 0, pitch: 0, vx: 0, vz: 0 });

  useFrame(({ camera }, rawDelta) => {
    if (!enabled) return;
    const dt = Math.min(rawDelta, 0.05);
    const p = pose.current;

    p.yaw -= input.lookX + input.turn * TURN_SPEED * dt;
    p.pitch = MathUtils.clamp(p.pitch - input.lookY, -MAX_PITCH, MAX_PITCH);
    input.lookX = input.lookY = 0;

    const length = Math.max(1, Math.hypot(input.moveX, input.moveY));
    const mx = input.moveX / length;
    const my = input.moveY / length;
    const sin = Math.sin(p.yaw);
    const cos = Math.cos(p.yaw);
    p.vx = MathUtils.damp(p.vx, (mx * cos - my * sin) * SPEED, 12, dt);
    p.vz = MathUtils.damp(p.vz, (-mx * sin - my * cos) * SPEED, 12, dt);
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    resolveCollisions(p, RADIUS, boxes);

    camera.position.set(p.x, EYE, p.z);
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ');
  });

  return null;
}
```

- Mỗi khung hình đi tối đa 0.13m, nên tường dày từ 0.2m là không bị xuyên.
- Va chạm chạy hai lượt nếu góc hẹp giữa hai hộp bị rung.
- Khi `enabled` là false, `pose` vẫn giữ nguyên. Ra khỏi chế độ xem thì đưa camera về đúng `pose` rồi mới bật lại.

### Khóa chuột
- Chỉ gọi `requestPointerLock()` trong sự kiện nhấn, và bắt lỗi khi bị từ chối.
- Vào chế độ xem robot hoặc màn hình: gọi `document.exitPointerLock()`, đồng thời đánh dấu đây là chủ động nhả để không bật menu tạm dừng.
- Người xem bấm Esc thì trình duyệt tự nhả chuột. Khóa lại ngay sau đó có thể bị từ chối, nên hiện "Nhấn để tiếp tục".
- Nhạy chuột khoảng `0.0022` radian mỗi pixel, cho chỉnh trong menu.

## 4. Hiệu ứng nổ tung

Dùng chung cho robot và slide web. Mỗi mảnh có **vị trí nhà** và **đích trước camera**. Mọi thứ tính từ một số `progress` chạy 0 tới 1, nên hủy lúc nào cũng quay về đúng chỗ.

Trình tự khi `progress` tăng:
1. 0 tới 0.3: cả robot nhấc lên và rung nhẹ.
2. 0.28 tới 1: các mảnh bung ra, mỗi mảnh lệch nhau một chút.
3. Sau 0.92: hiện bảng kỹ năng.

```ts
// src/world/burst/burst.ts
import { Euler, MathUtils, Quaternion, Vector3, type Object3D, type PerspectiveCamera } from 'three';

export type Piece = {
  object: Object3D;
  home: { position: Vector3; quaternion: Quaternion; scale: Vector3 };
  target: { position: Vector3; quaternion: Quaternion; scale: number };
  spinAxis: Vector3;
  delay: number;             // 0 tới 0.16
  hiddenAtHome: boolean;     // ốc vít chỉ hiện khi nổ
  slot?: { u: number; v: number };  // mảnh chính: chỗ đứng trên màn hình, -1 tới 1
};

const spin = new Quaternion();
const easeOut = (x: number) => 1 - (1 - x) ** 4;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Số ngẫu nhiên có hạt giống, để lần nào rã cũng ra bố cục đã kiểm tra. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Tính đích của từng mảnh theo camera xem. Gọi lại khi đổi cỡ màn hình. */
export function layoutBurst(pieces: Piece[], camera: PerspectiveCamera, keyDepth: number, farDepth: number): void {
  camera.updateMatrixWorld();
  const random = seeded(7);
  const tanV = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const tanH = tanV * camera.aspect;
  const facing = camera.getWorldQuaternion(new Quaternion());
  for (const piece of pieces) {
    const key = piece.slot;
    const depth = key ? keyDepth : farDepth * (0.82 + random() * 0.16);
    const u = key ? key.u : random() * 2 - 1;
    const v = key ? key.v : random() * 1.65 - 0.72;
    piece.target.position.set(u * depth * tanH, v * depth * tanV, -depth).applyMatrix4(camera.matrixWorld);
    const range = key ? 0.9 : Math.PI * 2; // mảnh chính nghiêng nhẹ, mảnh phụ xoay tự do
    const tilt = new Euler((random() - 0.5) * range, (random() - 0.5) * range, (random() - 0.5) * range);
    piece.target.quaternion.setFromEuler(tilt).premultiply(facing);
  }
}

/** Đặt mọi mảnh theo progress. `reduced` bỏ rung và xoay. */
export function poseBurst(pieces: Piece[], progress: number, time: number, reduced: boolean): void {
  const lift = smooth(MathUtils.clamp(progress / 0.3, 0, 1));
  const shake = !reduced && progress > 0.05 && progress < 0.32 ? Math.sin(time * 70) * 0.012 : 0;
  for (const { object, home, target, spinAxis, delay, hiddenAtHome } of pieces) {
    const e = easeOut(MathUtils.clamp((progress - 0.28 - delay) / 0.56, 0, 1));
    object.position.lerpVectors(home.position, target.position, e);
    object.position.x += shake * (1 - e);
    object.position.y += lift * 0.32 * (1 - e) + Math.sin(e * Math.PI) * 0.12;
    object.quaternion.copy(home.quaternion).slerp(target.quaternion, e);
    if (!reduced) object.quaternion.multiply(spin.setFromAxisAngle(spinAxis, (1 - e) * e * 14));
    const visible = hiddenAtHome ? e : 1;
    object.visible = visible > 0.001;
    object.scale.copy(home.scale).multiplyScalar(Math.max(0.001, visible * MathUtils.lerp(1, target.scale, e)));
  }
}
```

Khi gọi: `progress` tiến về đích với thời gian khoảng 2 giây lúc nổ, 1.5 giây lúc ráp. Vị trí nhà lấy bằng `object.matrixWorld.decompose(...)`, và các mảnh phải nằm trong group không có biến đổi riêng.

### Số đã thử thấy đẹp
- 6 mảnh chính, khoảng 14 mảnh vỏ và khớp, thêm khoảng 30 ốc vít, đai ốc, khối nhỏ.
- Mảnh chính cách camera 1.35, mảnh phụ tối đa 1.75 với robot, 2.3 với slide.
- Vị trí ngang màn hình rộng: `[-.55,.58] [.02,.68] [.58,.52] [-.7,-.02] [-.12,.1] [.44,-.02]`.
- Vị trí màn hình dọc: `[-.5,.62] [.5,.55] [-.45,.24] [.5,.14] [-.5,-.12] [.48,-.24]`.
- Phần dưới `v = -0.5` để cho khung chat.
- Đặt một tấm tối trong suốt sau đám mảnh, độ mờ 0.62, để bảng và mảnh nổi lên.

### Slide web vỡ ra
Cắt mặt slide thành lưới 9×5, mỗi ô giữ đúng phần UV của mình. Lúc chưa nổ trông như một slide liền, lúc nổ thì vỡ thành mảnh. Sáu khối chính (cửa sổ web, mã nguồn, kho dữ liệu, quyển sách, kính lúp, tên lửa) xuất hiện từ trong slide.

### Xem kỹ hơn
Ảnh sản phẩm hiện bằng lớp phủ DOM (`<dialog>`), **không dán lên mặt phẳng 3D**, vì chữ trong ảnh sẽ mờ và không phóng to được.
- `object-fit: contain`, khai báo `width` và `height` để không nhảy bố cục.
- Chỉ tải ảnh khi mở. Tải trước ảnh kế tiếp.
- Dừng vẽ 3D khi lớp phủ che kín: `frameloop="never"`, đóng thì bật lại.
- Mặt slide trong phòng có thể dùng ảnh `cover` làm hình xem trước.

### Bảng kỹ năng
Là `<button>` DOM, có `aria-expanded`. Lấy vị trí bằng `target.position.clone().project(camera)` lúc bố trí xong, không tính lại mỗi khung hình. Kẹp trong màn hình với lề 8px. Hai bảng đè nhau thì sửa `slot`, đừng thu nhỏ chữ.

## 5. NPC Huy
- Ghép từ khối cơ bản, các khớp là `<group>` riêng: đầu, tay trái, tay phải, thân.
- Đứng yên: thở nhẹ `sin(t*2) * 0.012`, chớp mắt khoảng 4 giây một lần.
- Nói: miệng mở theo `abs(sin(t*11))`, tay đưa lên. Hết chữ thì ngậm miệng và cười.
- Đi: nhún `abs(sin)`, xoay người theo hướng đi. Phòng nhỏ nên đi theo điểm định sẵn trong `layout.ts`, chưa cần tìm đường.
- Lúc `lead`: đi tới điểm kế tiếp. Người xem cách quá 3m thì dừng, quay lại đợi.
- Người xem đi về phía màn hình trước: chuyển sang `follow` và đổi câu thoại. Đã dựng: `follow.ts` (có ngưỡng bật lại, khỏi bật tắt liên tục khi người xem đứng yên ở màn hình), `FollowWatcher` chạy 10 lần mỗi giây ngoài useFrame.
- Dừng cách người xem ít nhất 1.2m, lệch sang bên. Huy không va chạm với người xem để tránh kẹt.

- Đã dựng ở `src/world/npc/`: gộp theo khớp thành 4 draw call (đầu, thân, InstancedMesh hai tay, InstancedMesh hai chân). Miệng cười là nửa vòng xuyến (`TorusGeometry` cung π), vòng kín trông như đang hét.
- Đứng chắn trong 0.8m phía trước thì dừng nhường; camera sát dưới 0.5m thì ẩn.
- Chớp mắt và miệng dùng morph target trên mesh đầu (`face()` trong `huyModel.ts`), không tách mesh riêng để khỏi thêm draw call. Mảnh cần ẩn lúc thường (miệng tròn) thì đặt mọi đỉnh gốc vào một điểm nằm trong đầu, morph đưa ra đủ cỡ. Mọi mảnh gộp chung phải có cùng số morph target (mảnh đứng yên để độ dời bằng 0).
- Chỉ tay (`point.ts`): tay quay bằng quaternion từ (0,-1,0) tới hướng chỉ, trộn với dáng thường theo `huyPoint.amount`. Chọn tay theo bên của chỗ cần tới, đổi tay chỉ khi đã buông, không thì tay chỉ xuyên qua người. Chỗ cần tới nằm thẳng sau lưng Huy (nhìn từ người xem) thì tay bị đầu che: chọn chỗ đứng sao cho người xem đi theo thấy chỗ cần tới ở bên cạnh Huy, rồi kiểm tra chỗ đứng không lọt vào khung các chế độ xem.
- Kiểm tra chỗ đứng bằng phép chiếu (`viewPose` + `Vector3.project`) ở cả 4 tỉ lệ, bán kính 0.6m vì tay giơ lên khi nói. Chụp ảnh lúc Huy đang nói trong chế độ xem.

Lông mày xếch vào trong làm mặt trông giận, để hơi cong lên. Kính bảo hộ phải nhô hẳn ra trước tóc, không thì bị tóc nuốt.

## 6. Khung chat
- DOM, nằm dưới đáy, kiểu điện ảnh: tên màu `sun` cỡ 26px, chữ trắng 16 đến 20px, nền tối dần.
- Chữ chạy khoảng 42 ký tự mỗi giây. Nhấn một lần để hiện hết, nhấn lần nữa sang câu kế. Không tự sang câu.
- Đang có câu thì một lớp trong suốt phủ cả màn hình: không đi, không nhìn, không bấm nút khác (`isTalking` trong `state/dialogue.ts`). Câu cuối xong thì khóa chuột lại ngay trong cú nhấn đó. Đang nói thì nhả chuột, kể cả lệnh khóa tới muộn.
- Trình đọc màn hình đọc cả câu một lần: phần chữ chạy để `aria-hidden`, câu đủ nằm trong vùng `aria-live="polite"` riêng.
- Đang nói thì ẩn cần xoay.
- Test trình duyệt: `enterLab` tự nhấn qua câu chào; vào khu nào lần đầu thì gọi `dismissDialogue` trước khi bấm nút.

### Khung cuộn đè lên canvas
Khung `position: fixed` tự cuộn (`overflow: auto`) đè lên canvas WebGL làm Chromium vẽ lệch một mảng nền. Khung ngoài để `overflow: hidden`, phần cuộn đặt trong div con (`.scroll` ở `Slides.module.css`).

## 7. Dựng robot theo ảnh của Huy

**Chưa có ảnh thì dừng và xin Huy.** Lời nhắn mẫu:

> Tới phần robotics rồi. M gửi t ảnh con robot thật nhé: mặt trước, bên cạnh, phía sau, góc chéo, và ảnh gần các linh kiện. M ghi thêm giúp tên linh kiện, kích thước gần đúng và phần nào m tự lắp hoặc lập trình.

Có ảnh rồi thì làm theo thứ tự:
1. Lưu ảnh vào `reference/robot-photos/<id-robot>/`. Mở từng ảnh ra xem.
2. Liệt kê những gì **nhìn thấy**: hình khối chính, tỉ lệ dài rộng cao, màu, số bánh, vị trí mạch, dây, cảm biến. Chỗ không chắc là gì thì hỏi, không đoán tên linh kiện.
3. Chọn 4 đến 6 mảnh chính gắn với kỹ năng thật của Huy. Gửi danh sách cho Huy xác nhận.
4. Dựng khối thô bằng hình cơ bản, đúng tỉ lệ. Lấy một chiều làm chuẩn, ví dụ đường kính bánh xe, rồi đo các phần khác theo nó.
5. Chụp cùng góc với ảnh thật, đặt hai hình cạnh nhau, sửa tới khi nhận ra đúng con robot đó.
6. **Cho Huy duyệt.** Duyệt xong mới thêm chi tiết: ốc, dây, màu, nhãn.
7. Mỗi linh kiện là một `<group>` riêng, đặt tên rõ như `wheel_left`, `controller_board`, để rã ra được.
8. Nối vào hiệu ứng nổ ở mục 4.

Giản lược theo kiểu low-poly thì được, nhưng giữ đúng dáng, màu chính, số lượng và vị trí linh kiện. Phần bị khuất trong ảnh thì hỏi Huy hoặc xin thêm ảnh.

### Nếu có file GLB
- Muốn rã được thì **mỗi linh kiện phải là một mesh tách riêng, có tên**. Kiểm tra tên node trước khi viết code.
- Vẫn đối chiếu với ảnh thật.
- Model dính liền một khối thì báo Huy, không cắt giả rồi gọi là linh kiện thật.
- Nén bằng `npx @gltf-transform/cli optimize in.glb out.glb --join false --flatten false`, rồi mở lại kiểm tra tên node còn đủ.
- Tải bằng `useGLTF`, bọc `Suspense` và error boundary, có robot dựng bằng code theo ảnh để thay.
- Kiểm tra giấy phép của model tải trên mạng và ghi nguồn vào `public/models/CREDITS.md`.

## 8. Hiệu năng
- `dpr={[1, 1.75]}`, bóng đổ 2048 trên máy tính, 1024 hoặc tắt trên điện thoại.
- Đồ lặp lại dùng `<Instances>`. Đồ tĩnh cùng vật liệu thì gộp geometry.
- Cảnh tĩnh không cần cập nhật bóng mỗi khung hình.
- Bản đồ slide 1280×720 là đủ. Chỉ vẽ lại khi đổi slide hoặc khi font tải xong.

- Mức đồ họa thấp (M6.4): dpr 1, bỏ hẳn `<Students />` (gỡ luôn hộp va chạm học sinh, khỏi vướng vô hình). Thêm vật nặng mới thì xem có nên ẩn ở mức thấp không.
- Trình duyệt test (Playwright) vẽ bằng phần mềm, khoảng 20 FPS: `reachDoor` mở `/?quality=high` để chế độ Tự động không hạ chất lượng giữa test.

### Âm thanh (M6.3)
- Tự tạo bằng Web Audio trong `src/audio/synth.ts`. Bật sẵn (Huy quyết định 24/12/2026): AudioContext tạo trong cú nhấn hoặc phím đầu tiên (trình duyệt chặn phát trước đó). `SoundDirector` gắn một chỗ cố định ở `App`, không để bị gỡ ra khi đổi màn (gỡ ra là tắt tiếng). Menu có nút tắt.
- Component khác không gọi âm thanh: `SoundDirector` nghe store (rã, ráp, chữ đang chạy) và mọi cú bấm nút.
- Các file: `audioCore.ts` (AudioContext, bộ nén, `tone`, `whoosh`), `synth.ts` (tiếng tương tác), `ambience.ts` (gió, chim), `schoolyard.ts` (bản ghi âm sân trường thật, phát vòng, bỏ đoạn lặng MP3 ở hai đầu). Tiếng giọng người tạo bằng code nghe như gió hoặc như máy: dùng bản ghi âm có giấy phép, ghi nguồn trong `src/content/credits.ts`. Máy không có ffmpeg: cắt và nén âm thanh bằng module `aud` của Blender. Bộ theo dõi file của Vite trên Windows có lúc giữ bản cũ sau khi tách file: báo "does not provide an export" thì `touch` lại file.

## 9. Chụp ảnh để tự kiểm tra
Script `tests/shots.ts` dùng Playwright, chụp các cảnh `outside`, `explore`, `robotView`, `screenView`, `projectGallery`, `webBurst` ở 1280×720 và 390×844.

- Chạy Chromium với `--use-gl=swiftshader --enable-unsafe-swiftshader` khi máy không có GPU.
- Bản dev có hàm `window.__lab.goto(state)` để nhảy thẳng tới cảnh và cho hiệu ứng chạy xong. Bọc trong `if (import.meta.env.DEV)`.
- Bắt sự kiện `pageerror` và `console` lỗi, có lỗi thì coi là hỏng.
- Ảnh chụp không thay được việc thử cảm giác điều khiển. Phải bấm thử thật, và nhờ Huy thử trên điện thoại.

Khi xem ảnh, tự hỏi: có gì bị cắt đầu không, bảng có đè nhau không, NPC có che vật chính không, chữ có đủ dấu không, nhìn 1 giây có biết phải làm gì không.

## 10. Lỗi đã gặp ở bản thử

| Lỗi | Cách tránh |
|---|---|
| Màu bạc trắng | Kiểm tra quản lý màu và cường độ đèn trước khi đổi bảng màu |
| Mảnh vỡ to quá, mất đầu robot | Tính cỡ mảnh theo khoảng cách camera, chụp lại sau khi đổi |
| Nút "Hủy rã" che bảng kỹ năng | Giữ sẵn chỗ cho nút khi xếp bảng |
| Vùng chứa nút trong suốt chặn click | `pointer-events: none` cho vùng chứa, `auto` cho nút |
| Màn hình dọc cắt mất slide | Lùi camera theo tỉ lệ khung hình |
| Thẻ chọn đè nhau ở khoảng 700px | Luôn chụp thêm cỡ 700×600 |
