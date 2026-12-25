import type { Localized, Robot, SkillPiece } from './types';

// Ba robot trên bàn robotics. Hình dáng dựng ở src/world/robots/ theo ảnh Huy gửi (23/12/2026).
// Sáu kỹ năng do Huy chọn (23/12/2026). Mỗi robot hiện đủ sáu, mỗi kỹ năng gắn với một mảnh chính.
// Dòng "mình đã làm gì" chỉ viết lại đúng mô tả kỹ năng Huy đã chọn, chưa có chi tiết riêng từng robot.
// TODO(Huy): xác nhận để chuyển sang 'published'; nếu muốn, viết riêng "mình đã làm gì" cho từng robot.
// TODO(Huy): link bằng chứng (video, code, ảnh) nếu có. Không có link thì phần bằng chứng bị ẩn.
// TODO(Huy): tên thật của từng robot nếu có.

type SkillId = 'assembly' | 'electronics' | 'programming' | 'debugging' | 'teaching' | 'teamwork';

const SKILLS: Record<SkillId, { skill: Localized; whatIDid: Localized }> = {
  assembly: {
    skill: { vi: 'Lắp ráp cơ khí', en: 'Mechanical assembly' },
    whatIDid: { vi: 'Mình lắp khung, bánh, xích, khớp nối và ốc vít.', en: 'I assemble frames, wheels, tracks, joints and screws.' },
  },
  electronics: {
    skill: { vi: 'Điện tử và đấu dây', en: 'Electronics and wiring' },
    whatIDid: { vi: 'Mình nối cảm biến, động cơ và nguồn pin.', en: 'I wire up sensors, motors and battery power.' },
  },
  programming: {
    skill: { vi: 'Lập trình bo mạch', en: 'Board programming' },
    whatIDid: {
      vi: 'Mình lập trình Raspberry Pi bằng Python, Arduino hoặc mCore bằng C++, mBlock hay Scratch.',
      en: 'I program Raspberry Pi with Python, and Arduino or mCore with C++, mBlock or Scratch.',
    },
  },
  debugging: {
    skill: { vi: 'Gỡ lỗi và thử nghiệm', en: 'Debugging and testing' },
    whatIDid: { vi: 'Mình kiểm tra, sửa lỗi và cân chỉnh robot.', en: 'I test, fix problems and fine-tune robots.' },
  },
  teaching: {
    skill: { vi: 'Dạy STEM', en: 'Teaching STEM' },
    whatIDid: { vi: 'Mình hướng dẫn học sinh lắp và lập trình robot.', en: 'I guide students to build and program robots.' },
  },
  teamwork: {
    skill: { vi: 'Thi đấu, làm việc nhóm', en: 'Competitions and teamwork' },
    whatIDid: { vi: 'Mình tham gia cuộc thi robotics và dự án nhóm.', en: 'I take part in robotics competitions and team projects.' },
  },
};

/** Một mảnh chính: id khớp tên group trong src/world/robots/, tên linh kiện, kỹ năng gắn vào. */
const piece = (id: string, pieceName: Localized, skill: SkillId): SkillPiece => ({
  id,
  pieceName,
  ...SKILLS[skill],
  evidence: [],
  status: 'draft',
});

export const robots: Robot[] = [
  {
    id: 'sensor_car',
    name: { vi: 'Xe cảm biến bốn bánh', en: 'Four-wheel sensor car' },
    summary: { vi: 'Xe bốn bánh có cảm biến siêu âm và thanh dò line.', en: 'A four-wheel car with an ultrasonic sensor and a line sensor.' },
    photos: ['reference/robot-photos/sensor-car/three-quarter.png'],
    pieces: [
      piece('controller_board', { vi: 'Bo mạch điều khiển', en: 'Controller boards' }, 'programming'),
      piece('ultrasonic_sensor', { vi: 'Cảm biến siêu âm', en: 'Ultrasonic sensor' }, 'electronics'),
      piece('line_sensor', { vi: 'Thanh dò line', en: 'Line-following sensor' }, 'debugging'),
      piece('chassis', { vi: 'Khung xe', en: 'Chassis' }, 'assembly'),
      piece('wheel_front', { vi: 'Cụm bánh trước (lái)', en: 'Front wheels (steering)' }, 'teaching'),
      piece('wheel_rear', { vi: 'Cụm bánh sau', en: 'Rear wheels' }, 'teamwork'),
    ],
    status: 'draft',
  },
  {
    id: 'brick_rover',
    name: { vi: 'Robot lắp gạch bánh xích', en: 'Tracked brick robot' },
    summary: { vi: 'Robot lắp gạch chạy bánh xích, có hai tay.', en: 'A brick-built robot on tracks, with two arms.' },
    photos: ['reference/robot-photos/brick-rover/front-group.png'],
    pieces: [
      piece('head', { vi: 'Đầu và hai mắt', en: 'Head and eyes' }, 'programming'),
      piece('body', { vi: 'Thân', en: 'Body' }, 'assembly'),
      piece('track_left', { vi: 'Xích trái', en: 'Left track' }, 'electronics'),
      piece('track_right', { vi: 'Xích phải', en: 'Right track' }, 'debugging'),
      piece('arm_left', { vi: 'Tay trái', en: 'Left arm' }, 'teaching'),
      piece('arm_right', { vi: 'Tay phải (kẹp)', en: 'Right arm (gripper)' }, 'teamwork'),
    ],
    status: 'draft',
  },
  {
    id: 'leg_bot',
    name: { vi: 'Robot khung nhôm có càng', en: 'Aluminium robot with claws' },
    summary: { vi: 'Robot khung nhôm có hai càng để kẹp và leo.', en: 'An aluminium robot with two claws for gripping and climbing.' },
    photos: ['reference/robot-photos/leg-bot/three-quarter.png'],
    pieces: [
      piece('mcore_board', { vi: 'Bo mạch điều khiển', en: 'Controller board' }, 'programming'),
      piece('ultrasonic_sensor', { vi: 'Cảm biến siêu âm', en: 'Ultrasonic sensor' }, 'debugging'),
      piece('chassis', { vi: 'Thân nhôm', en: 'Aluminium body' }, 'assembly'),
      piece('claw_left', { vi: 'Càng trái', en: 'Left claw' }, 'teaching'),
      piece('claw_right', { vi: 'Càng phải', en: 'Right claw' }, 'teamwork'),
      piece('wheel_motor', { vi: 'Bánh và động cơ', en: 'Wheels and motors' }, 'electronics'),
    ],
    status: 'draft',
  },
];
