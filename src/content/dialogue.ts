import type { DialogueLine } from './types';

// Lời thoại của NPC Huy, hiện trong khung chat ở đáy màn hình.
// Câu trung tính, chưa nói về kỹ năng hay dự án cụ thể. Viết đầy đủ ở M5.
// TODO(Huy): duyệt từng câu rồi chuyển sang 'published'. Bản production chỉ hiện câu đã duyệt.
export const dialogue: DialogueLine[] = [
  {
    id: 'greet',
    text: {
      vi: 'Chào bạn, mình là Huy. Mời bạn vào phòng lab của mình.',
      en: "Hi, I'm Huy. Welcome to my lab.",
    },
    status: 'draft',
  },
  {
    id: 'controls_pointer',
    text: {
      vi: 'Bạn đi bằng WASD hoặc phím mũi tên, nhấn vào cảnh để nhìn bằng chuột nhé.',
      en: 'Move with WASD or the arrow keys, and click the scene to look around with your mouse.',
    },
    status: 'draft',
  },
  {
    id: 'controls_touch',
    text: {
      vi: 'Bạn dùng cần xoay bên trái để đi, vuốt bên phải màn hình để nhìn nhé.',
      en: 'Use the stick on the left to move, and swipe on the right side to look around.',
    },
    status: 'draft',
  },
  {
    id: 'robot_intro',
    text: {
      vi: 'Đây là bàn robotics của mình.',
      en: 'This is my robotics table.',
    },
    status: 'draft',
  },
  {
    id: 'screen_intro',
    text: {
      vi: 'Đây là màn hình dự án web của mình.',
      en: 'This is the screen for my web projects.',
    },
    status: 'draft',
  },
  {
    id: 'follow_screen',
    text: {
      vi: 'Bạn muốn xem màn hình trước à? Được thôi, đây là màn hình dự án web của mình.',
      en: 'Want to see the screen first? Sure, this is the screen for my web projects.',
    },
    status: 'draft',
  },
  {
    id: 'lead_robot_back',
    text: {
      vi: 'Xem xong rồi thì qua bàn robotics với mình nhé.',
      en: "When you're done here, come over to the robotics table with me.",
    },
    status: 'draft',
  },
  {
    id: 'lead_robot',
    text: {
      vi: 'Đi theo mình tới bàn robotics nhé.',
      en: 'Follow me to the robotics table.',
    },
    status: 'draft',
  },
  {
    id: 'robots_done',
    text: {
      vi: 'Bạn xem đủ ba robot rồi. Bấm Quay lại, mình dẫn bạn sang màn hình dự án nhé.',
      en: "You've seen all three robots. Press Back and I'll take you to the project screen.",
    },
    status: 'draft',
  },
  {
    id: 'lead_screen',
    text: {
      vi: 'Giờ mình sang màn hình dự án web nhé. Đi theo mình!',
      en: "Now let's go to the web project screen. Follow me!",
    },
    status: 'draft',
  },
];
