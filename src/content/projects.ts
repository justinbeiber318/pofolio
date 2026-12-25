import type { Project } from './types';

// Ba dự án ứng viên lấy từ brief. Không gộp chúng với nhau khi Huy chưa xác nhận.
// TODO(Huy): với từng dự án, cho biết tên thật, vai trò, tính năng đã xong, công nghệ, link,
// tình trạng (ý tưởng / đang làm / đã xong / đã chạy thật) và phần nào được công khai.
// TODO(Huy): 4 đến 8 ảnh chụp sản phẩm thật mỗi dự án cho "Xem kỹ hơn", đã che thông tin riêng tư.
export const projects: Project[] = [
  {
    id: 'unilearn',
    title: { vi: 'UniLearn', en: 'UniLearn' },
    category: { vi: 'Tự học lập trình', en: 'Self-study programming' },
    // TODO(Huy): xác nhận câu tóm tắt và đối tượng người dùng.
    summary: {
      vi: 'Hệ thống tự học lập trình trực tuyến cho sinh viên UEd.',
      en: 'An online self-study programming platform for UEd students.',
    },
    features: [],
    stack: [],
    screenshots: [],
    evidence: [],
    status: 'draft',
  },
  {
    id: 'easemark',
    title: { vi: 'EaseMark', en: 'EaseMark' },
    category: { vi: 'Quản lý điểm', en: 'Grade management' },
    // TODO(Huy): xác nhận câu tóm tắt.
    summary: {
      vi: 'Ứng dụng quản lý điểm cho nhà trường.',
      en: 'A grade management app for schools.',
    },
    features: [],
    stack: [],
    screenshots: [],
    evidence: [],
    status: 'draft',
  },
  {
    id: 'student-assessment',
    // TODO(Huy): tên thật của dự án này.
    title: { vi: 'Web đánh giá học sinh', en: 'Student assessment web app' },
    category: { vi: 'Quy trình trường học', en: 'School workflow' },
    // TODO(Huy): xác nhận câu tóm tắt.
    summary: {
      vi: 'Ứng dụng web hỗ trợ chấm và theo dõi điểm học sinh.',
      en: 'A web app that helps grade and track student scores.',
    },
    features: [],
    stack: [],
    screenshots: [],
    evidence: [],
    status: 'draft',
  },
];
