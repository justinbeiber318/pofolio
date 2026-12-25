import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { QUALITY } from '../quality';
import { doorState, poseDoors } from './door';
import { prepareRoom } from './roomMaterials';

const MODEL_URL = '/models/room.glb';
const LIGHTMAP_URLS = QUALITY.lightMaps;

/** Phòng dựng bằng Blender, ánh sáng đã nướng sẵn. File nén meshopt, drei tự giải nén. */
export function RoomModel() {
  const { scene } = useGLTF(MODEL_URL, false);
  const lightMaps = useTexture(LIGHTMAP_URLS);
  const room = useMemo(() => prepareRoom(scene, lightMaps), [scene, lightMaps]);

  // Tiến độ cửa do DoorDriver chạy; ở đây chỉ xoay hai cánh trong mô hình
  useFrame(() => poseDoors(room, doorState.progress));

  return <primitive object={room} />;
}

// Bắt đầu tải ngay khi gói 3D được nạp, không đợi tới lúc vẽ
useGLTF.preload(MODEL_URL, false);
useTexture.preload(Object.values(LIGHTMAP_URLS));
