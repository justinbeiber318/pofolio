import { MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, type Mesh, type Object3D, type Texture } from 'three';
import meta from './room-meta.json';

export type LightMaps = { room: Texture; campus: Texture };

/** Phần tĩnh có lightmap riêng, theo tên mesh xuất từ Blender. */
const BAKED = { room_static: 'room', campus_static: 'campus' } as const;

function setupLightMap(texture: Texture): void {
  texture.flipY = false; // UV của glTF không lật
  texture.colorSpace = SRGBColorSpace;
  texture.channel = 0;
}

/**
 * Gắn vật liệu cho cảnh xuất từ Blender (xem blender/build_room.py).
 * - room_static, campus_static: màu mặt × lightmap đã nướng, không tính đèn. Mỗi phần một draw call.
 * - backdrop, screen_surface: chỉ màu mặt.
 * - cửa: vật liệu có đèn vì chuyển động.
 * Gọi nhiều lần vẫn an toàn.
 */
export function prepareRoom(scene: Object3D, lightMaps: LightMaps): Object3D {
  if (scene.userData.prepared === true) return scene;

  setupLightMap(lightMaps.room);
  setupLightMap(lightMaps.campus);
  // Lightmap lưu sau khi nhân `lightMapScale` để vừa 0..1. three chia π trong vật liệu Basic.
  const baked = {
    room: new MeshBasicMaterial({ vertexColors: true, lightMap: lightMaps.room, lightMapIntensity: Math.PI / meta.room.lightMapScale }),
    campus: new MeshBasicMaterial({ vertexColors: true, lightMap: lightMaps.campus, lightMapIntensity: Math.PI / meta.campus.lightMapScale }),
  };
  const unlit = new MeshBasicMaterial({ vertexColors: true });
  const lit = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8 });

  scene.traverse((object) => {
    if (!(object as Mesh).isMesh) return;
    const mesh = object as Mesh;
    const bakedKey = BAKED[mesh.name as keyof typeof BAKED] as keyof typeof baked | undefined;
    if (bakedKey) mesh.material = baked[bakedKey];
    else if (mesh.name === 'backdrop' || mesh.name === 'screen_surface') mesh.material = unlit;
    else mesh.material = lit;
  });

  scene.userData.prepared = true;
  return scene;
}
