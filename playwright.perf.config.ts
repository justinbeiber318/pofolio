import { defineConfig } from '@playwright/test';

// Đo hiệu năng bằng GPU thật của máy (không dùng swiftshader). Chạy: npm run perf
// Dùng bản build production (vite preview) để số đo sát với bản thật.
const PORT = 5299;

export default defineConfig({
  testDir: 'tests/perf',
  outputDir: 'test-results/perf',
  reporter: 'list',
  timeout: 120_000,
  workers: 1,
  use: {
    baseURL: `http://localhost:${PORT}`,
    launchOptions: {
      args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
    },
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
