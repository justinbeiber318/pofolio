import type { Profile } from './types';

export const profile: Profile = {
  // TODO(Huy): họ tên đầy đủ muốn hiện trên trang.
  name: 'Huy',
  headline: {
    // TODO(Huy): xác nhận tên ngành chính thức. Đang dịch từ "Education Technology Management" trong brief.
    value: {
      vi: 'Sinh viên Quản trị công nghệ giáo dục',
      en: 'Education Technology Management student',
    },
    status: 'draft',
  },
  // TODO(Huy): đoạn giới thiệu ngắn về bản thân, 2 đến 3 câu.
  // TODO(Huy): email, link CV và các link liên hệ muốn công khai.
  contacts: [],
};
