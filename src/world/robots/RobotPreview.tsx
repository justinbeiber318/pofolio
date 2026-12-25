import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import type { RobotId } from '../layout';
import { ROBOT_BUILDERS } from './robotModels';

type Props = { id: RobotId; yaw: number; pitch: number; distance: number };

/**
 * Chỉ dùng khi chạy dev: một robot trên nền trơn, xoay theo góc chụp của ảnh thật,
 * để chụp đặt cạnh ảnh cho Huy duyệt hình dáng. Mở: /?robot=brick_rover&yaw=0.3&pitch=0.25
 */
export function RobotPreview({ id, yaw, pitch, distance }: Props) {
  const model = useMemo(() => ROBOT_BUILDERS[id](), [id]);
  const target: [number, number, number] = [0, 0.15, 0];
  const camera: [number, number, number] = [0, target[1] + Math.sin(pitch) * distance, Math.cos(pitch) * distance];

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#eef0f2' }}>
      <Canvas flat dpr={[1, 2]} camera={{ fov: 32, position: camera, near: 0.05, far: 20 }} onCreated={({ camera: c }) => c.lookAt(...target)}>
        <color attach="background" args={['#eef0f2']} />
        <hemisphereLight args={['#ffffff', '#b9b2a6', 1.9]} />
        <directionalLight position={[-2, 4, 3]} intensity={2.2} />
        <directionalLight position={[3, 1.5, -2]} intensity={0.6} />
        <primitive object={model} rotation={[0, yaw, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
          <circleGeometry args={[0.45, 32]} />
          <meshStandardMaterial color="#d6d9dc" />
        </mesh>
      </Canvas>
    </div>
  );
}
