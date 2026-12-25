export type Locale = 'vi' | 'en';

/** Chữ hiện cho người xem, luôn có đủ hai ngôn ngữ. */
export type Localized = Record<Locale, string>;

export type Status = 'draft' | 'published';

/** Một giá trị đơn lẻ cần Huy xác nhận riêng. */
export type Drafted<T> = { value: T; status: Status };

export type Evidence = {
  kind: 'image' | 'video' | 'code' | 'demo' | 'doc';
  label: Localized;
  url: string;
};

export type Screenshot = {
  src: string; // ảnh thật, ví dụ /media/projects/unilearn/01.webp
  alt: Localized;
  caption: Localized; // màn này là gì, Huy làm phần nào
  width: number;
  height: number;
};

export type SkillPiece = {
  id: string;
  pieceName: Localized; // tên mảnh, ví dụ "Bánh xe"
  skill: Localized; // tên kỹ năng hiện to trên bảng
  whatIDid: Localized; // Huy đã làm gì, ngôi thứ nhất
  evidence: Evidence[];
  status: Status;
};

export type Robot = {
  id: string;
  name: Localized;
  summary: Localized;
  photos: string[]; // ảnh thật dùng làm mẫu dựng 3D
  modelUrl?: string; // thiếu thì dùng robot dựng bằng code theo ảnh
  pieces: SkillPiece[]; // tối đa 6 để bảng không đè nhau
  status: Status;
};

export type ProjectProgress = 'concept' | 'in-progress' | 'completed' | 'deployed';

export type Project = {
  id: string;
  title: Localized;
  category: Localized;
  summary: Localized;
  problem?: Localized;
  myRole?: Localized;
  features: Localized[];
  stack: string[];
  cover?: string;
  screenshots: Screenshot[]; // rỗng thì ẩn nút "Xem kỹ hơn"
  evidence: Evidence[];
  progress?: ProjectProgress; // chưa rõ thì để trống, không hiện
  status: Status;
};

export type Contact = {
  kind: 'email' | 'cv' | 'link';
  label: Localized;
  url: string;
  status: Status;
};

export type Profile = {
  name: string;
  headline: Drafted<Localized>;
  intro?: Drafted<Localized>;
  contacts: Contact[];
};

export type DialogueLine = {
  id: string;
  text: Localized;
  status: Status;
};
