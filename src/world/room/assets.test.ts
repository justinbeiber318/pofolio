import { statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Ngưỡng dung lượng chốt ở M1.6, nâng GLB lên 400 KB khi thêm khuôn viên trường (23/12/2026).
// Để mô hình không phình to mà không ai để ý.
const BUDGET_KB: Record<string, number> = {
  'public/models/room.glb': 400,
  // Bản ghi âm sân trường (M6.3), tải sau cú nhấn đầu tiên
  'public/audio/schoolyard.mp3': 250,
  'public/models/room-lightmap.webp': 600,
  'public/models/room-lightmap-small.webp': 250,
  'public/models/campus-lightmap.webp': 600,
  'public/models/campus-lightmap-small.webp': 250,
};

describe('dung lượng mô hình phòng', () => {
  for (const [file, kb] of Object.entries(BUDGET_KB)) {
    it(`${file} dưới ${kb} KB`, () => {
      expect(statSync(file).size / 1024).toBeLessThan(kb);
    });
  }
});
