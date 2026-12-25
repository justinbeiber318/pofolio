import type { Localized } from './types';

/** Ghi nguồn tài nguyên bên ngoài (giấy phép yêu cầu). Hiện ở bảng Cách điều khiển trong menu. */
export type Credit = { text: Localized; links: readonly { label: string; url: string }[] };

export const credits: readonly Credit[] = [
  {
    text: {
      vi: 'Tiếng sân trường: “Niños argentinos en una plaza”, Ariel Buttini (đã cắt và nối vòng).',
      en: 'Schoolyard sound: “Niños argentinos en una plaza” by Ariel Buttini (trimmed and looped).',
    },
    links: [
      { label: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Ni%C3%B1os_argentinos_en_una_plaza.ogg' },
      { label: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    ],
  },
];
