import { useFrame } from '@react-three/fiber';
import { Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Vector3 } from 'three';
import { ROBOT_ORDER, useExperience, type RobotKey } from '../../state/experience';
import type { BurstLabel } from '../../state/burstLabels';
import { cameraState } from '../interaction/cameraState';
import { burstPose } from '../interaction/cameraViews';
import { prefersReducedMotion } from '../room/door';
import { layoutBurst, poseBurst, SLOTS_TALL, SLOTS_WIDE } from './burst';
import { assignSlots, buildRobotRig, type RobotRig } from './robotPieces';

const REDUCED = prefersReducedMotion();
const BURST_SECONDS = 2.0;
const ASSEMBLE_SECONDS = 1.5;
// Camera lúc rã ngẩng lên khoảng không phía trên bàn: mảnh bay lên cao, cách camera 1.35 tới 1.68m,
// tấm tối ngay sau mảnh xa nhất làm mảnh và bảng kỹ năng nổi lên. Đèn thả trần trên bàn cách camera
// từ 1.8m trở ra, nằm sau tấm tối nên không chói sau các mảnh.
const KEY_DEPTH = 1.35;
const FAR_DEPTH = 1.68;
const SHADE_DEPTH = 1.75;
/** Bảng tên mảnh hiện khi rã quá mức này (SKILL.md: sau 0.92). */
export const LABEL_AT = 0.92;

// Dựng một lần khi nạp gói 3D. Trạng thái rã sửa thẳng, không qua React (như playerPose, doorState).
export const rigs: Record<RobotKey, RobotRig> = Object.fromEntries(ROBOT_ORDER.map((id) => [id, buildRobotRig(id)])) as Record<RobotKey, RobotRig>;
export const burstProgress: Record<RobotKey, number> = { sensor_car: 0, brick_rover: 0, leg_bot: 0 };
const laidOutAspect: Record<RobotKey, number> = { sensor_car: 0, brick_rover: 0, leg_bot: 0 };
export const labelCache: Record<RobotKey, BurstLabel[]> = { sensor_car: [], brick_rover: [], leg_bot: [] };

const viewCam = new PerspectiveCamera();
const viewPos = new Vector3();
const viewLook = new Vector3();
const projected = new Vector3();
const shade = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: '#08191d', transparent: true, opacity: 0, depthWrite: false }));
shade.name = 'burst_shade';
shade.renderOrder = 1;
let time = 0;

/** Tính đích các mảnh theo camera lúc đang rã (vị trí cuối, không theo camera đang bay). */
function layout(rig: RobotRig, fov: number, aspect: number): void {
  burstPose(viewPos, viewLook);
  viewCam.fov = fov;
  viewCam.aspect = aspect;
  viewCam.position.copy(viewPos);
  viewCam.lookAt(viewLook);
  viewCam.updateProjectionMatrix();
  viewCam.updateMatrixWorld();
  assignSlots(rig, aspect < 1 ? SLOTS_TALL : SLOTS_WIDE);
  // Mảnh vừa phải để còn chỗ đặt bảng kỹ năng ngay cạnh mỗi mảnh; màn hẹp thì nhỏ hơn
  layoutBurst(rig.pieces, viewCam, KEY_DEPTH, FAR_DEPTH, 7, aspect < 1 ? 0.08 : aspect < 1.4 ? 0.12 : 0.16);
  labelCache[rig.id] = rig.pieces
    .filter((p) => p.slot)
    .map((p, i) => {
      projected.copy(p.target.position).project(viewCam);
      const r = (p.radius * p.target.scale) / (KEY_DEPTH * Math.tan((fov * Math.PI) / 360));
      return { key: `${rig.id}.${rig.mainNames[i] ?? ''}`, x: projected.x, y: projected.y, r };
    });
  // Tấm tối sau đám mảnh để mảnh và nhãn nổi lên
  const tanV = Math.tan((fov * Math.PI) / 360);
  // Rộng gấp ba khung hình: phủ kín cả khi màn hình đổi cỡ hoặc camera còn đang bay
  const h = 2 * SHADE_DEPTH * tanV * 3;
  shade.scale.set(h * aspect, h, 1);
  shade.position.set(0, 0, -SHADE_DEPTH).applyMatrix4(viewCam.matrixWorld);
  shade.quaternion.copy(viewCam.quaternion);
  laidOutAspect[rig.id] = aspect;
}

/** Ba robot trên bàn. Đứng yên: mỗi con một mesh gộp. Đang rã: các mảnh rời bay ra trước camera. */
export function RobotBurst() {
  useFrame(({ camera, size }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    time += dt;
    const active = useExperience.getState().burstRobot;
    const aspect = size.width / Math.max(1, size.height);
    const fov = camera instanceof PerspectiveCamera ? camera.fov : 55;
    let shadeLevel = 0;
    for (const id of ROBOT_ORDER) {
      const rig = rigs[id];
      const want = active === id;
      const before = burstProgress[id];
      if (want && (before === 0 || Math.abs(laidOutAspect[id] - aspect) > 0.01)) layout(rig, fov, aspect);
      const step = REDUCED ? 1 : dt / (want ? BURST_SECONDS : ASSEMBLE_SECONDS);
      const now = want ? Math.min(1, before + step) : Math.max(0, before - step);
      burstProgress[id] = now;
      rig.baked.visible = now === 0;
      rig.container.visible = now > 0;
      // Về 0 thì đặt mảnh lần cuối đúng chỗ nhà rồi thôi tính
      if (now > 0 || before > 0) poseBurst(rig.pieces, now, time, REDUCED);
      shadeLevel = Math.max(shadeLevel, Math.min(1, now / 0.6));
    }
    // Tấm tối chỉ hiện khi camera đang ở chế độ xem bàn: rời đi thì mờ dần, không lơ lửng giữa phòng
    const inView = cameraState.target === 'robot' ? cameraState.blend : 0;
    shadeLevel *= inView;
    (shade.material as MeshBasicMaterial).opacity = 0.62 * shadeLevel;
    shade.visible = shadeLevel > 0;
  });

  return (
    <group name="robots">
      {ROBOT_ORDER.map((id) => (
        <group key={id}>
          <primitive object={rigs[id].baked} />
          <primitive object={rigs[id].container} />
        </group>
      ))}
      <primitive object={shade} />
    </group>
  );
}
