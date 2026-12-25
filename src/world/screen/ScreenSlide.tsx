import { useEffect } from 'react';
import type { Locale } from '../../content/types';
import { useExperience } from '../../state/experience';
import { drawSlide, slideMesh } from './slideTexture';

/** Slide trên màn hình lớn. Vẽ lại khi đổi slide, đổi ngôn ngữ, và một lần nữa khi font tải xong. */
export function ScreenSlide({ locale }: { locale: Locale }) {
  const index = useExperience((s) => s.slideIndex);

  useEffect(() => {
    drawSlide(index, locale);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) drawSlide(index, locale);
    });
    return () => {
      cancelled = true;
    };
  }, [index, locale]);

  return <primitive object={slideMesh} />;
}
