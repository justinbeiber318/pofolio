// Chạy Vitest với chữ ổ đĩa viết hoa.
// Terminal VS Code trên Windows hay mở bằng "c:\" viết thường. Khi đó Vitest nạp module
// "vitest" hai lần (c:/ và C:/) và mọi test hỏng với lỗi "Cannot read properties of undefined
// (reading 'config')". Sửa trong vite.config không được vì lỗi xảy ra trước khi config chạy.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const upperDrive = (path) => path.replace(/^[a-z]:/, (drive) => drive.toUpperCase());

const cwd = upperDrive(process.cwd());
const bin = join(cwd, 'node_modules', 'vitest', 'vitest.mjs');

const result = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
process.exit(result.status ?? 1);
