import { expect, test, type Page } from '@playwright/test';

// Đi một vòng trong phòng và lấy FPS mỗi nửa giây (bảng ?stats).
// Bản production không có window.__lab nên đọc từ bảng số đo.

type Sample = { fps: number; worst: number; calls: number };

async function enter(page: Page, touch: boolean, quality = 'auto') {
  await page.goto(`/?stats&quality=${quality}`);
  const vi = page.getByRole('button', { name: 'Tiếng Việt' });
  await (touch ? vi.tap() : vi.click());
  await page.waitForLoadState('networkidle');
  const open = page.getByRole('button', { name: 'Mở cửa' });
  await (touch ? open.tap() : open.click());
  await page.waitForTimeout(1500);
}

async function sampleWhileWalking(page: Page, seconds: number): Promise<Sample[]> {
  const samples: Sample[] = [];
  await page.keyboard.down('KeyW');
  for (let i = 0; i < seconds * 2; i++) {
    await page.waitForTimeout(500);
    if (i === seconds) {
      await page.keyboard.up('KeyW');
      await page.keyboard.down('ArrowLeft');
    }
    const text = (await page.locator('output').textContent()) ?? '';
    const m = /(\d+) fps · max (\d+) ms · (\d+) draw/.exec(text);
    if (m) samples.push({ fps: Number(m[1]), worst: Number(m[2]), calls: Number(m[3]) });
  }
  await page.keyboard.up('ArrowLeft');
  return samples.slice(2); // bỏ nửa giây đầu còn tải
}

const tier = async (page: Page) => / (high|low)$/.exec((await page.locator('output').textContent()) ?? '')?.[1] ?? '?';

function report(name: string, renderer: string, samples: Sample[]) {
  const fps = samples.map((s) => s.fps).sort((a, b) => a - b);
  const avg = Math.round(fps.reduce((a, b) => a + b, 0) / fps.length);
  const worst = Math.max(...samples.map((s) => s.worst));
  const calls = Math.max(...samples.map((s) => s.calls));
  console.log(`[perf] ${name} | ${renderer}\n[perf]   FPS trung bình ${avg}, thấp nhất ${fps[0]}, khung chậm nhất ${worst} ms, draw call tối đa ${calls}`);
  return { avg, min: fps[0] ?? 0 };
}

const renderer = (page: Page) =>
  page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'không rõ';
  });

test('máy tính 1280×720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await enter(page, false);
  const r = report('máy tính 1280×720', await renderer(page), await sampleWhileWalking(page, 4));
  console.log(`[perf]   mức đồ họa lúc đo xong: ${await tier(page)}`);
  expect(r.min).toBeGreaterThanOrEqual(30);
});

test.describe('điện thoại giả lập', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

  test('390×844, dpr 3, CPU chậm 4 lần', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await enter(page, true);
    const r = report('điện thoại giả lập (CPU ÷4, GPU vẫn là GPU máy này)', await renderer(page), await sampleWhileWalking(page, 4));
    console.log(`[perf]   mức đồ họa lúc đo xong: ${await tier(page)}`);
    expect(r.min).toBeGreaterThanOrEqual(25);
  });

  test('390×844, dpr 3, CPU chậm 4 lần, mức thấp (M6.4)', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await enter(page, true, 'low');
    const r = report('điện thoại giả lập, mức thấp', await renderer(page), await sampleWhileWalking(page, 4));
    expect(r.min).toBeGreaterThanOrEqual(25);
  });
});
