import { lazy, Suspense, useEffect, useState } from 'react';
import { SoundDirector } from './audio/SoundDirector';
import { ui } from './content/ui';
import { useSettings } from './state/settings';
import { LanguageGate } from './ui/LanguageGate';
import { FallbackPage } from './fallback/FallbackPage';
import { LabOverlay } from './ui/LabOverlay';
import { hasWebGL } from './world/hasWebGL';

// Phần 3D tải sau, để màn chọn ngôn ngữ và trang 2D hiện ngay.
const LabCanvas = lazy(() => import('./world/LabCanvas').then((m) => ({ default: m.LabCanvas })));
const RobotPreview = lazy(() => import('./world/robots/RobotPreview').then((m) => ({ default: m.RobotPreview })));

/** Chỉ bản dev: ?robot=<id>&yaw=&pitch=&distance= để xem riêng một robot (chụp so với ảnh thật). */
function previewRequest() {
  if (!import.meta.env.DEV) return null;
  const q = new URLSearchParams(window.location.search);
  const id = q.get('robot');
  if (id !== 'brick_rover' && id !== 'sensor_car' && id !== 'leg_bot') return null;
  const num = (key: string, fallback: number) => Number(q.get(key) ?? fallback);
  return { id, yaw: num('yaw', 0), pitch: num('pitch', 0.25), distance: num('distance', 1.6) } as const;
}

type View = '3d' | '2d';

/** Thêm ?2d vào địa chỉ để xem trang 2D. Máy không có WebGL thì tự sang 2D. */
function chooseView(): View {
  if (new URLSearchParams(window.location.search).has('2d')) return '2d';
  return hasWebGL() ? '3d' : '2d';
}

/** Luôn bắt chọn ngôn ngữ trước khi vào, rồi chọn bản 3D hay 2D. */
export function App() {
  const locale = useSettings((s) => s.locale);
  const [view] = useState(chooseView);
  const [preview] = useState(previewRequest);

  useEffect(() => {
    if (locale) document.documentElement.lang = locale;
  }, [locale]);

  if (preview) {
    return (
      <Suspense fallback={null}>
        <RobotPreview {...preview} />
      </Suspense>
    );
  }
  let content;
  if (!locale) content = <LanguageGate />;
  else if (view === '2d') content = <FallbackPage locale={locale} />;
  else {
    content = (
      <Suspense fallback={<p role="status">{ui.loading[locale]}</p>}>
        <LabCanvas locale={locale} />
        <LabOverlay locale={locale} />
      </Suspense>
    );
  }
  // Âm thanh chỉ cho bản 3D. Gắn một chỗ cố định từ màn chọn ngôn ngữ, để cú nhấn chọn ngôn ngữ mở được tiếng
  // và qua màn khác không bị gỡ ra (gỡ ra là tắt tiếng)
  return (
    <>
      {view === '3d' && <SoundDirector />}
      {content}
    </>
  );
}
