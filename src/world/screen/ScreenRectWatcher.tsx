import { useEffect } from 'react';
import { PerspectiveCamera, Vector3 } from 'three';
import { useExperience } from '../../state/experience';
import { useScreenRect } from '../../state/screenRect';
import { cameraState } from '../interaction/cameraState';
import { viewPose } from '../interaction/cameraViews';
import { SCREEN } from '../layout';

const cam = new PerspectiveCamera();
const pos = new Vector3();
const look = new Vector3();
const corner = new Vector3();
const SURFACE_Z = SCREEN.z + 0.085;

/** Tính chỗ của mặt màn hình trên màn hình máy theo camera chế độ xem (pixel). */
function screenRect(width: number, height: number) {
  viewPose('screen', cameraState.fov, cameraState.aspect, pos, look);
  cam.fov = cameraState.fov;
  cam.aspect = cameraState.aspect;
  cam.position.copy(pos);
  cam.lookAt(look);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    corner.set(SCREEN.x + (sx * SCREEN.width) / 2, SCREEN.y + (sy * SCREEN.height) / 2, SURFACE_Z).project(cam);
    const x = ((corner.x + 1) / 2) * width;
    const y = ((1 - corner.y) / 2) * height;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return { left: Math.round(minX), top: Math.round(minY), width: Math.round(maxX - minX), height: Math.round(maxY - minY) };
}

/** Báo chỗ mặt màn hình cho lớp DOM khi camera đã tới hẳn chế độ xem màn hình. 10 lần mỗi giây, ngoài useFrame. */
export function ScreenRectWatcher() {
  useEffect(() => {
    const id = window.setInterval(() => {
      const { mode } = useExperience.getState();
      const arrived = mode === 'screenView' && cameraState.target === 'screen' && cameraState.blend === 1;
      useScreenRect.getState().setRect(arrived ? screenRect(window.innerWidth, window.innerHeight) : null);
    }, 100);
    return () => {
      window.clearInterval(id);
      useScreenRect.getState().setRect(null);
    };
  }, []);
  return null;
}
