import { defineConfig, devices } from '@playwright/test';

const PORT = 5199;
// Đang có server dev chạy sẵn (Vite 8 không cho mở server thứ hai): BASE_URL=http://localhost:5174 npm run shots
const EXISTING = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests',
  testIgnore: '**/perf/**',
  outputDir: 'test-results',
  reporter: 'list',
  // Lần chạy đầu Vite còn gom thư viện, chậm hơn hẳn.
  timeout: 90_000,
  // WebGL vẽ bằng CPU (swiftshader) rất nặng: nhiều trình duyệt cùng lúc thì chụp ảnh đôi khi lỗi
  // "Unable to capture screenshot". Giới hạn 2 và cho chạy lại 1 lần. Lỗi thật vẫn bị bắt.
  workers: 2,
  retries: 1,
  use: {
    baseURL: EXISTING ?? `http://localhost:${PORT}`,
    ...devices['Desktop Chrome'],
    launchOptions: {
      // Chạy được cả trên máy không có GPU.
      args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
    },
  },
  webServer: EXISTING
    ? undefined
    : {
        command: `npm run dev -- --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
