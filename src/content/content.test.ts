import { describe, expect, it } from 'vitest';
import { dialogue } from './dialogue';
import { profile } from './profile';
import { projects } from './projects';
import { robots } from './robots';
import { locales, ui } from './ui';
import { webSkills } from './webSkills';
import type { SkillPiece, Status } from './types';

/** Tìm mọi chữ hai thứ tiếng { vi, en } trong một object, kèm đường dẫn để báo lỗi dễ đọc. */
function findLocalized(value: unknown, path: string, out: { path: string; value: object }[]): void {
  if (value === null || typeof value !== 'object') return;
  const keys = Object.keys(value);
  if (keys.length > 0 && keys.every((k) => (locales as readonly string[]).includes(k))) {
    out.push({ path, value });
    return;
  }
  for (const [key, child] of Object.entries(value)) findLocalized(child, `${path}.${key}`, out);
}

function collectStatuses(value: unknown, path: string, out: { path: string; status: Status }[]): void {
  if (value === null || typeof value !== 'object') return;
  if ('status' in value && (value.status === 'draft' || value.status === 'published')) {
    out.push({ path, status: value.status });
  }
  for (const [key, child] of Object.entries(value)) collectStatuses(child, `${path}.${key}`, out);
}

const allContent = { profile, projects, robots, dialogue, ui, webSkills };

describe('content', () => {
  it('mọi chữ có đủ cả tiếng Việt và tiếng Anh', () => {
    const found: { path: string; value: object }[] = [];
    findLocalized(allContent, 'content', found);
    expect(found.length).toBeGreaterThan(0);
    for (const { path, value } of found) {
      for (const locale of locales) {
        const text: unknown = (value as Record<string, unknown>)[locale];
        expect(typeof text === 'string' && text.trim() !== '', `${path}.${locale} bị thiếu`).toBe(true);
      }
    }
  });

  it('id dự án và robot không trùng', () => {
    const ids = [...projects.map((p) => p.id), ...robots.map((r) => r.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('mỗi robot và bộ kỹ năng web có tối đa 6 mảnh kỹ năng, id mảnh không trùng', () => {
    const groups: SkillPiece[][] = [...robots.map((r) => r.pieces), webSkills];
    for (const pieces of groups) {
      expect(pieces.length).toBeLessThanOrEqual(6);
      expect(new Set(pieces.map((p) => p.id)).size).toBe(pieces.length);
    }
  });

  it('ảnh "Xem kỹ hơn" nằm đúng folder của dự án và có kích thước', () => {
    for (const project of projects) {
      for (const shot of project.screenshots) {
        expect(shot.src.startsWith(`/media/projects/${project.id}/`), shot.src).toBe(true);
        expect(shot.width).toBeGreaterThan(0);
        expect(shot.height).toBeGreaterThan(0);
      }
    }
  });

  it('robot chỉ được published khi đã có ảnh thật', () => {
    for (const robot of robots) {
      if (robot.status === 'published') expect(robot.photos.length, robot.id).toBeGreaterThan(0);
    }
  });

  it('mục published không nằm trong mục cha còn nháp', () => {
    for (const parent of [...projects, ...robots]) {
      if (parent.status === 'published') continue;
      const inner: { path: string; status: Status }[] = [];
      collectStatuses('pieces' in parent ? parent.pieces : [], parent.id, inner);
      for (const { path, status } of inner) expect(status, `${path} published trong mục nháp`).toBe('draft');
    }
  });
});

describe('webSkills', () => {
  it('mỗi khối biểu tượng khi rã dự án có đúng một kỹ năng, id trùng tên khối', async () => {
    const { WEB_BLOCK_IDS } = await import('../world/burst/webBlockIds');
    expect(webSkills.map((s) => s.id).sort()).toEqual([...WEB_BLOCK_IDS].sort());
  });
});
