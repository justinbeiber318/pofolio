import { MeshStandardMaterial } from 'three';

export const palette = {
  wall: '#f4dfae',
  teal: '#2a9d8f',
  deep: '#1c5f63',
  wood: '#c98f5e',
  ink: '#18303a',
  cream: '#fff1d6',
  coral: '#ff7b54',
  sun: '#ffc94d',
  // Khối xám cho giai đoạn dựng thô (M1). Thay bằng màu thật ở M6.
  greyLight: '#dcdad4',
  grey: '#b4b6b2',
  greyDark: '#8c9091',
  sky: '#9fd6dc',
} as const;

export type ColorName = keyof typeof palette;

const cache = new Map<ColorName, MeshStandardMaterial>();

/** Vật liệu dùng chung, mỗi màu chỉ tạo một lần. */
export function material(name: ColorName): MeshStandardMaterial {
  let found = cache.get(name);
  if (!found) {
    found = new MeshStandardMaterial({ color: palette[name], flatShading: true, roughness: 0.8 });
    cache.set(name, found);
  }
  return found;
}
