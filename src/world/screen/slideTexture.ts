import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import { projects } from '../../content/projects';
import type { Locale, Project } from '../../content/types';
import { ui } from '../../content/ui';
import { visibleItems } from '../../content/visibility';
import { SCREEN } from '../layout';
import { palette } from '../theme';

/**
 * Slide dự án trên màn hình lớn: vẽ bằng canvas 1280×720, chỉ vẽ lại khi đổi slide, ngôn ngữ hoặc khi font tải xong.
 * Chữ trên slide chỉ để xem từ xa; khi đứng xem màn hình, nội dung đọc được hiện bằng DOM (ui/SlidePanel).
 */
export const SLIDE_W = 1280;
export const SLIDE_H = 720;
export const shownProjects: Project[] = visibleItems(projects);

const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (canvas) {
  canvas.width = SLIDE_W;
  canvas.height = SLIDE_H;
}
export const slideTexture = new CanvasTexture(canvas ?? undefined);
slideTexture.colorSpace = SRGBColorSpace;
slideTexture.anisotropy = 4;

/** Mặt slide đặt ngay trước mặt màn hình Blender. WebBurst ẩn nó khi rã thành mảnh. */
export const slideMesh = new Mesh(new PlaneGeometry(SCREEN.width, SCREEN.height), new MeshBasicMaterial({ map: slideTexture, toneMapped: false }));
slideMesh.name = 'slide_surface';
slideMesh.position.set(SCREEN.x, SCREEN.y, SCREEN.z + 0.085);

const BACKGROUNDS = [palette.deep, palette.ink, '#2a6f62'] as const;

/** Lấy slide theo số đếm (chia lấy dư theo số dự án đang hiện). */
export function slideAt(index: number): { project: Project | undefined; position: number; count: number } {
  const count = shownProjects.length;
  const position = count ? ((index % count) + count) % count : 0;
  return { project: shownProjects[position], position, count };
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else line = test;
  }
  if (lines.length < maxLines && line) lines.push(line);
  return lines;
}

/** Vẽ slide số `index`. Không có dự án nào được duyệt thì chỉ vẽ nền trơn. */
export function drawSlide(index: number, locale: Locale): void {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const { project, position, count } = slideAt(index);
  ctx.fillStyle = BACKGROUNDS[position % BACKGROUNDS.length] ?? palette.deep;
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
  // Hình trang trí low-poly
  ctx.fillStyle = 'rgba(255, 201, 77, 0.9)';
  ctx.beginPath();
  ctx.arc(SLIDE_W - 150, 150, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 123, 84, 0.85)';
  ctx.beginPath();
  ctx.moveTo(0, SLIDE_H);
  ctx.lineTo(260, SLIDE_H);
  ctx.lineTo(0, SLIDE_H - 200);
  ctx.closePath();
  ctx.fill();

  if (project) {
    ctx.fillStyle = palette.sun;
    ctx.font = '600 34px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(project.category[locale].toUpperCase(), 96, 170);
    ctx.fillStyle = palette.cream;
    ctx.font = '700 104px "Baloo 2", "Be Vietnam Pro", sans-serif';
    const title = wrapLines(ctx, project.title[locale], SLIDE_W - 360, 2);
    title.forEach((line, i) => ctx.fillText(line, 90, 285 + i * 108));
    ctx.font = '400 40px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255, 241, 214, 0.92)';
    const top = 285 + title.length * 108 + 10;
    wrapLines(ctx, project.summary[locale], SLIDE_W - 260, 3).forEach((line, i) => ctx.fillText(line, 96, top + i * 54));
    if (project.status === 'draft') {
      ctx.fillStyle = palette.coral;
      ctx.fillRect(SLIDE_W - 270, 270, 190, 54);
      ctx.fillStyle = '#2b0d03';
      ctx.font = '600 28px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(ui.draftBadge[locale], SLIDE_W - 250, 307);
    }
    // Chấm chỉ số slide
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i === position ? palette.sun : 'rgba(255, 241, 214, 0.4)';
      ctx.beginPath();
      ctx.arc(SLIDE_W - 96 - (count - 1 - i) * 36, SLIDE_H - 70, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  slideTexture.needsUpdate = true;
}
