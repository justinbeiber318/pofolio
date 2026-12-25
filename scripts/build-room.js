// Dựng phòng bằng Blender: xuất layout.ts ra JSON, chạy script Blender, ra public/models/room.glb.
// Đường dẫn Blender: biến môi trường BLENDER, không có thì dùng chỗ cài mặc định trên Windows.
// Chạy: npm run room            (nướng ánh sáng đầy đủ)
//       npm run room -- --quick (ít mẫu, để thử nhanh)
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { register } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Code trong src/ import không ghi đuôi (kiểu Vite). Node cần đuôi .ts, nên thử thêm khi không tìm thấy.
const resolveHook = `export async function resolve(specifier, context, next) {
  try { return await next(specifier, context); }
  catch (error) {
    if (specifier.startsWith('.') && !specifier.endsWith('.ts')) return next(specifier + '.ts', context);
    throw error;
  }
}`;
register(`data:text/javascript,${encodeURIComponent(resolveHook)}`);

const layout = await import('../src/world/layout.ts');
const campus = await import('../src/world/campusLayout.ts');
const { palette } = await import('../src/world/theme.ts');

const data = {
  room: layout.ROOM,
  door: layout.DOOR,
  table: layout.TABLE,
  screen: layout.SCREEN,
  robotSpots: layout.ROBOT_SPOTS,
  plate: layout.PLATE,
  rug: layout.RUG,
  blocks: layout.blocks,
  campus: {
    blockIds: campus.campusBlocks.map((b) => b.id),
    yard: campus.YARD,
    tree: campus.TREE,
    mat: campus.STUDY_MAT,
    benches: campus.BENCHES,
    bench: campus.BENCH,
    scenery: campus.SCENERY,
  },
  palette,
};
mkdirSync(join(root, 'blender', 'build'), { recursive: true });
const jsonPath = join(root, 'blender', 'build', 'layout.json');
writeFileSync(jsonPath, JSON.stringify(data, null, 2));
console.log(`Đã ghi ${jsonPath} (${data.blocks.length} khối)`);

const blender = process.env.BLENDER ?? 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe';
if (!existsSync(blender)) {
  console.error(`Không thấy Blender ở "${blender}". Đặt biến BLENDER trỏ tới blender.exe.`);
  process.exit(1);
}

const args = [
  '--background',
  '--factory-startup',
  '--python-exit-code',
  '1',
  '--python',
  join(root, 'blender', 'build_room.py'),
  '--',
  ...process.argv.slice(2),
];
const result = spawnSync(blender, args, { cwd: root, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);

// Ghi dấu của layout vào meta. Test so dấu này để biết phòng Blender còn khớp layout.ts không.
const metaPath = join(root, 'src', 'world', 'room', 'room-meta.json');
const meta = JSON.parse(readFileSync(metaPath, 'utf-8'));
meta.layoutHash = createHash('sha1').update(layout.sceneSignature()).digest('hex');
writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
console.log(`Đã ghi dấu layout ${meta.layoutHash.slice(0, 8)} vào room-meta.json`);
