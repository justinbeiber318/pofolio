import { describe, expect, it } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Texture } from 'three';
import { prepareRoom } from './roomMaterials';
import meta from './room-meta.json';

function fakeRoom() {
  const scene = new Group();
  for (const name of ['room_static', 'campus_static', 'backdrop', 'screen_surface', 'door_left', 'door_right']) {
    const mesh = new Mesh(new BoxGeometry());
    mesh.name = name;
    scene.add(mesh);
  }
  return scene;
}

const material = (scene: Group, name: string) => (scene.getObjectByName(name) as Mesh).material;

describe('prepareRoom', () => {
  it('phòng tĩnh dùng lightmap, không tính đèn; cửa dùng vật liệu có đèn', () => {
    const scene = fakeRoom();
    const lightMaps = { room: new Texture(), campus: new Texture() };
    prepareRoom(scene, lightMaps);

    const baked = material(scene, 'room_static') as MeshBasicMaterial;
    expect(baked).toBeInstanceOf(MeshBasicMaterial);
    expect(baked.lightMap).toBe(lightMaps.room);
    expect(baked.lightMapIntensity).toBeCloseTo(Math.PI / meta.room.lightMapScale);
    expect((material(scene, 'campus_static') as MeshBasicMaterial).lightMap).toBe(lightMaps.campus);
    expect(lightMaps.room.flipY).toBe(false);
    expect(material(scene, 'backdrop')).toBeInstanceOf(MeshBasicMaterial);
    expect(material(scene, 'door_left')).toBeInstanceOf(MeshStandardMaterial);
  });

  it('gọi hai lần không tạo vật liệu mới', () => {
    const scene = fakeRoom();
    const lightMaps = { room: new Texture(), campus: new Texture() };
    prepareRoom(scene, lightMaps);
    const first = material(scene, 'room_static');
    prepareRoom(scene, lightMaps);
    expect(material(scene, 'room_static')).toBe(first);
  });
});
