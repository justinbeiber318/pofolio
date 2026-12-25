import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Box3, BufferAttribute, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { visibleItems } from '../../content/visibility';
import { webSkills } from '../../content/webSkills';
import type { BurstLabel } from '../../state/burstLabels';
import { useExperience } from '../../state/experience';
import { cameraState, easeInOut } from '../interaction/cameraState';
import { viewPose } from '../interaction/cameraViews';
import { zoomPose } from '../interaction/zoomPose';
import { SCREEN } from '../layout';
import { prefersReducedMotion } from '../room/door';
import { bakeRobot } from '../robots/robotKit';
import { slideMesh, slideTexture } from '../screen/slideTexture';
import { layoutBurst, poseBurst, seeded, SLOTS_TALL, SLOTS_WIDE, type Piece } from './burst';
import { isWebBlockId, type WebBlockId } from './webBlockIds';
import { buildWebBlocks } from './webBlocks';

/**
 * Rã dự án (SKILL.md mục 4): mặt slide cắt thành lưới 9×5, mỗi ô giữ đúng phần ảnh của mình nên lúc chưa nổ
 * trông như một slide liền. Khi nổ, ô vỡ bay ra và sáu khối biểu tượng web chui ra từ trong slide.
 * Rã xong thì nhấn (hoặc chạm) vào một khối để camera zoom vào khối đó, bảng chi tiết là DOM (ui/WebSkillDetail).
 */
const COLS = 9;
const ROWS = 5;
const REDUCED = prefersReducedMotion();
const BURST_SECONDS = 2.0;
const ASSEMBLE_SECONDS = 1.5;
const KEY_DEPTH = 1.4;
const FAR_DEPTH = 2.3;
const SHADE_DEPTH = 2.45;
export const WEB_LABEL_AT = 0.92;
/** Khi zoom: khối chiếm chừng này chiều cao khung hình (màn ngang) hoặc chiều rộng (màn dọc). */
const ZOOM_FILL_WIDE = 0.42;
const ZOOM_FILL_TALL = 0.55;
/** Khi zoom: khối lệch sang trái (màn ngang) hoặc lên trên (màn dọc) để chừa chỗ cho bảng chi tiết. */
const ZOOM_SHIFT = 0.45;

const container = new Group();
container.name = 'web_burst';
container.visible = false;
const pieces: Piece[] = [];
const random = seeded(19);
const tileMaterial = new MeshBasicMaterial({ map: slideTexture, toneMapped: false });
const surfaceZ = slideMesh.position.z;
/** Sáu khối biểu tượng theo thứ tự WEB_BLOCK_IDS. */
const blockPieces = new Map<WebBlockId, Piece>();
const shownSkills = new Set(visibleItems(webSkills).map((s) => s.id));

function addPiece(object: Mesh, radius: number, slot?: { u: number; v: number }, hiddenAtHome = false, minorScale = 1) {
  container.add(object);
  object.updateMatrixWorld(true);
  pieces.push({
    object,
    home: { position: object.position.clone(), quaternion: object.quaternion.clone(), scale: object.scale.clone() },
    target: { position: object.position.clone(), quaternion: object.quaternion.clone(), scale: 1 },
    spinAxis: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    delay: random() * 0.16,
    radius,
    slot,
    hiddenAtHome,
    minorScale,
  });
}

// Lưới ô slide: mỗi ô dùng đúng phần UV của mình trên texture slide
const tileW = SCREEN.width / COLS;
const tileH = SCREEN.height / ROWS;
for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    const geometry = new PlaneGeometry(tileW, tileH);
    const uv = geometry.getAttribute('uv') as BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (col + uv.getX(i)) / COLS, (row + uv.getY(i)) / ROWS);
    const tile = new Mesh(geometry, tileMaterial);
    tile.position.set(SCREEN.x - SCREEN.width / 2 + tileW * (col + 0.5), SCREEN.y - SCREEN.height / 2 + tileH * (row + 0.5), surfaceZ);
    // Ô vỡ to gần nửa mét: thu nhỏ khi bay để không che sáu khối biểu tượng
    addPiece(tile, Math.hypot(tileW, tileH) / 2, undefined, false, 0.4);
  }
}

// Sáu khối biểu tượng, nằm giấu trong slide lúc chưa nổ
const box = new Box3();
const size = new Vector3();
buildWebBlocks().forEach((group, i) => {
  const mesh = bakeRobot(group);
  mesh.name = group.name;
  mesh.geometry.computeBoundingBox();
  box.copy(mesh.geometry.boundingBox ?? box.makeEmpty()).getSize(size);
  mesh.position.set(SCREEN.x + (i - 2.5) * 0.5, SCREEN.y, surfaceZ - 0.05);
  const [u = 0, v = 0] = SLOTS_WIDE[i] ?? [];
  addPiece(mesh, size.length() / 2, { u, v }, true);
  const piece = pieces[pieces.length - 1];
  if (piece && isWebBlockId(group.name)) blockPieces.set(group.name, piece);
});

const shade = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: '#08191d', transparent: true, opacity: 0, depthWrite: false }));
shade.renderOrder = 1;

export const webBurst = { progress: 0, labels: [] as BurstLabel[], pieces };
const viewCam = new PerspectiveCamera();
const viewPos = new Vector3();
const viewLook = new Vector3();
const projected = new Vector3();
const zoomDir = new Vector3();
const zoomShift = new Vector3();
const axisRight = new Vector3();
const axisUp = new Vector3();
const lookMatrix = new Matrix4();
const sway = new Quaternion();
const swayAxis = new Vector3(0, 1, 0);
const UP = new Vector3(0, 1, 0);
const shadeHome = { position: new Vector3(), quaternion: new Quaternion(), scale: new Vector3() };
const shadeZoom = { position: new Vector3(), scale: new Vector3() };
const shadeBack = new Vector3();
let laidOutAspect = 0;
let aimed: WebBlockId | null = null;
let time = 0;

/** Chỗ camera zoom vào một khối (đặt khối lệch sang một bên để chừa chỗ cho bảng chi tiết DOM). */
function aimZoom(id: WebBlockId, fov: number, aspect: number): void {
  const piece = blockPieces.get(id);
  if (!piece) return;
  const at = piece.target.position;
  const extent = piece.radius * 2 * piece.target.scale;
  const tanV = Math.tan((fov * Math.PI) / 360);
  const tanH = tanV * aspect;
  const wide = aspect >= 1;
  const distance = wide ? extent / (ZOOM_FILL_WIDE * 2 * tanV) : extent / (ZOOM_FILL_TALL * 2 * tanH);
  zoomDir.copy(viewCam.position).sub(at).normalize();
  axisRight.setFromMatrixColumn(viewCam.matrixWorld, 0);
  axisUp.setFromMatrixColumn(viewCam.matrixWorld, 1);
  // Dời cả camera và điểm nhìn: màn ngang khối nằm bên trái, màn dọc khối nằm phía trên
  if (wide) zoomShift.copy(axisRight).multiplyScalar(distance * tanH * ZOOM_SHIFT);
  else zoomShift.copy(axisUp).multiplyScalar(-distance * tanV * ZOOM_SHIFT);
  zoomPose.look.copy(at).add(zoomShift);
  zoomPose.position.copy(at).addScaledVector(zoomDir, distance).add(zoomShift);
  zoomPose.facing.setFromRotationMatrix(lookMatrix.lookAt(zoomPose.position, zoomPose.look, UP));
  // Tấm tối lúc zoom: ngay sau khối, phủ cả phần tường gần camera (tấm ở chỗ cũ thì lộ mép)
  const depth = distance + extent;
  const h = 2 * depth * tanV * 4;
  shadeZoom.scale.set(h * Math.max(1, aspect), h, 1);
  shadeZoom.position.copy(zoomPose.position).add(shadeBack.set(0, 0, -depth).applyQuaternion(zoomPose.facing));
}

/** Khối được nhấn có bảng chi tiết để xem không (bản production chỉ có kỹ năng đã duyệt). */
function clickable(name: string): WebBlockId | null {
  if (!isWebBlockId(name) || !shownSkills.has(name)) return null;
  return useExperience.getState().mode === 'webBurst' && webBurst.progress >= WEB_LABEL_AT ? name : null;
}

function onBlockClick(event: ThreeEvent<MouseEvent>): void {
  const id = clickable(event.object.name);
  if (!id) return;
  event.stopPropagation();
  document.body.style.cursor = '';
  useExperience.getState().openWebBlock(id);
}

function onBlockOver(event: ThreeEvent<PointerEvent>): void {
  if (!clickable(event.object.name)) return;
  event.stopPropagation();
  document.body.style.cursor = 'pointer';
}

function onBlockOut(): void {
  document.body.style.cursor = '';
}

function layout(fov: number, aspect: number): void {
  viewPose('screen', fov, aspect, viewPos, viewLook);
  viewCam.fov = fov;
  viewCam.aspect = aspect;
  viewCam.position.copy(viewPos);
  viewCam.lookAt(viewLook);
  viewCam.updateProjectionMatrix();
  viewCam.updateMatrixWorld();
  const slots = aspect < 1 ? SLOTS_TALL : SLOTS_WIDE;
  let k = 0;
  for (const p of pieces) {
    if (!p.slot) continue;
    const [u = 0, v = 0] = slots[k] ?? [];
    p.slot.u = u;
    p.slot.v = v;
    k += 1;
  }
  layoutBurst(pieces, viewCam, KEY_DEPTH, FAR_DEPTH, 11, aspect < 1 ? 0.1 : aspect < 1.4 ? 0.15 : 0.19);

  // Bảng kỹ năng chỉ cho khối có nội dung hiện được (content/webSkills.ts, id trùng tên khối)
  const tanV = Math.tan((fov * Math.PI) / 360);
  webBurst.labels = [];
  for (const [id, p] of blockPieces) {
    if (!shownSkills.has(id)) continue;
    projected.copy(p.target.position).project(viewCam);
    webBurst.labels.push({ key: `web:${id}`, x: projected.x, y: projected.y, r: (p.radius * p.target.scale) / (KEY_DEPTH * tanV) });
  }

  // Rộng gấp 6 khung hình: lúc zoom camera dịch sang một bên, tấm nhỏ hơn thì lộ mép
  const h = 2 * SHADE_DEPTH * tanV * 6;
  shade.scale.set(h * aspect, h, 1);
  shade.position.set(0, 0, -SHADE_DEPTH).applyMatrix4(viewCam.matrixWorld);
  shade.quaternion.copy(viewCam.quaternion);
  shadeHome.position.copy(shade.position);
  shadeHome.quaternion.copy(shade.quaternion);
  shadeHome.scale.copy(shade.scale);
  laidOutAspect = aspect;
}

/** Rã slide dự án đang xem. Ráp lại khi rời chế độ rã. Không tạo object, không setState trong useFrame. */
export function WebBurst() {
  useFrame(({ camera, size: viewport }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    time += dt;
    const { mode, previous, webBlock } = useExperience.getState();
    const resting = mode === 'menu' ? previous : mode;
    const want = resting === 'webBurst';
    const aspect = viewport.width / Math.max(1, viewport.height);
    const fov = camera instanceof PerspectiveCamera ? camera.fov : 55;
    const before = webBurst.progress;
    const relaid = want && (before === 0 || Math.abs(laidOutAspect - aspect) > 0.01);
    if (relaid) layout(fov, aspect);
    // Chọn khối mới (hoặc đổi cỡ màn hình) thì tính lại chỗ camera zoom
    if (want && webBlock && (webBlock !== aimed || relaid)) aimZoom(webBlock, fov, aspect);
    if (webBlock) aimed = webBlock;
    const step = REDUCED ? 1 : dt / (want ? BURST_SECONDS : ASSEMBLE_SECONDS);
    const now = want ? Math.min(1, before + step) : Math.max(0, before - step);
    webBurst.progress = now;
    slideMesh.visible = now === 0;
    container.visible = now > 0;
    if (now > 0 || before > 0) poseBurst(pieces, now, time, REDUCED);
    // Khối đang zoom quay mặt về camera, đung đưa nhẹ; các mảnh khác thu nhỏ lại cho khỏi rối
    const focused = aimed ? blockPieces.get(aimed) : undefined;
    if (focused && cameraState.zoomBlend > 0) {
      const z = easeInOut(cameraState.zoomBlend);
      sway.setFromAxisAngle(swayAxis, REDUCED ? 0 : Math.sin(time * 0.9) * 0.25);
      focused.object.quaternion.slerp(sway.premultiply(zoomPose.facing), z);
      const shrink = Math.max(0.001, 1 - 0.9 * z);
      for (const piece of pieces) if (piece !== focused) piece.object.scale.multiplyScalar(shrink);
      shade.position.lerpVectors(shadeHome.position, shadeZoom.position, z);
      shade.quaternion.slerpQuaternions(shadeHome.quaternion, zoomPose.facing, z);
      shade.scale.lerpVectors(shadeHome.scale, shadeZoom.scale, z);
    } else {
      if (!webBlock) aimed = null;
      shade.position.copy(shadeHome.position);
      shade.quaternion.copy(shadeHome.quaternion);
      shade.scale.copy(shadeHome.scale);
    }
    const inView = cameraState.target === 'screen' ? cameraState.blend : 0;
    const level = Math.min(1, now / 0.6) * inView;
    (shade.material as MeshBasicMaterial).opacity = 0.62 * level;
    shade.visible = level > 0;
  });

  return (
    <group name="web_burst_root">
      <primitive object={container} onClick={onBlockClick} onPointerOver={onBlockOver} onPointerOut={onBlockOut} />
      <primitive object={shade} />
    </group>
  );
}
