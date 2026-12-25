import { projects } from '../content/projects';
import type { Project } from '../content/types';
import { visibleItems } from '../content/visibility';

/** Dự án hiện trên màn hình lớn (bản production chỉ có dự án đã duyệt). */
export const slideProjects: Project[] = visibleItems(projects);

/** Slide theo số đếm trong store (chia lấy dư theo số dự án đang hiện). */
export function currentSlide(index: number): { project: Project | undefined; position: number; count: number } {
  const count = slideProjects.length;
  const position = count ? ((index % count) + count) % count : 0;
  return { project: slideProjects[position], position, count };
}
