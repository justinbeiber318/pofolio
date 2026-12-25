import type { SkillPiece } from './types';

// Kỹ năng web gắn vào sáu khối biểu tượng bay ra khi rã slide dự án (id trùng tên khối trong
// src/world/burst/webBlocks.ts). Dùng chung cho mọi dự án web.
// Bản nháp theo danh sách Claude gợi ý, Huy đồng ý dùng làm nháp ngày 24/12/2026.
// Dòng "mình đã làm gì" chỉ nói lại tên kỹ năng, chưa nói chi tiết việc cụ thể.
// TODO(Huy): chọn hoặc sửa kỹ năng cho từng khối, viết "mình đã làm gì" bằng lời của Huy,
// thêm link bằng chứng nếu có, rồi chuyển sang 'published'.
export const webSkills: SkillPiece[] = [
  {
    id: 'web_window',
    pieceName: { vi: 'Cửa sổ web', en: 'Web window' },
    skill: { vi: 'Làm giao diện web', en: 'Building web interfaces' },
    whatIDid: {
      vi: 'Mình làm phần giao diện mà người dùng nhìn thấy và thao tác trên trang web.',
      en: 'I build the part of a website that people see and use.',
    },
    evidence: [],
    status: 'draft',
  },
  {
    id: 'source_code',
    pieceName: { vi: 'Mã nguồn', en: 'Source code' },
    skill: { vi: 'Lập trình máy chủ, viết API', en: 'Server-side code and APIs' },
    whatIDid: {
      vi: 'Mình viết phần chạy phía máy chủ và API để giao diện gửi, lấy dữ liệu.',
      en: 'I write the server side and the APIs the interface uses to send and fetch data.',
    },
    evidence: [],
    status: 'draft',
  },
  {
    id: 'database',
    pieceName: { vi: 'Cơ sở dữ liệu', en: 'Database' },
    skill: { vi: 'Thiết kế và quản lý dữ liệu', en: 'Designing and managing data' },
    whatIDid: {
      vi: 'Mình thiết kế cách lưu dữ liệu và quản lý cơ sở dữ liệu cho trang web.',
      en: "I design how the data is stored and look after the website's database.",
    },
    evidence: [],
    status: 'draft',
  },
  {
    id: 'book',
    pieceName: { vi: 'Quyển sách', en: 'Book' },
    skill: { vi: 'Thiết kế nội dung học tập', en: 'Designing learning content' },
    whatIDid: {
      vi: 'Mình soạn và sắp xếp nội dung học tập để đưa lên web.',
      en: 'I write and organise learning content for the web.',
    },
    evidence: [],
    status: 'draft',
  },
  {
    id: 'magnifier',
    pieceName: { vi: 'Kính lúp', en: 'Magnifier' },
    skill: { vi: 'Kiểm thử, sửa lỗi', en: 'Testing and debugging' },
    whatIDid: {
      vi: 'Mình kiểm tra trang web, tìm lỗi và sửa lỗi.',
      en: 'I test websites, find bugs and fix them.',
    },
    evidence: [],
    status: 'draft',
  },
  {
    id: 'rocket',
    pieceName: { vi: 'Tên lửa', en: 'Rocket' },
    skill: { vi: 'Đưa web lên mạng', en: 'Deploying websites' },
    whatIDid: {
      vi: 'Mình đưa trang web lên mạng để mọi người dùng được.',
      en: 'I put websites online so people can use them.',
    },
    evidence: [],
    status: 'draft',
  },
];
