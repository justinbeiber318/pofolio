import { AXIS_X, AXIS_Z, beam, box, cyl, part, robot, studs, type Vec3 } from './robotKit';

/**
 * Robot khung nhôm xanh có hai càng, dựng theo ảnh reference/robot-photos/leg-bot/three-quarter.png.
 * Nhìn thấy trong ảnh: thân nhôm xanh, bo mạch đen có cổng vàng và xanh đặt trên cột đỡ,
 * cảm biến siêu âm hai mắt bạc ở mặt trước, hai càng bằng thanh nhôm có lỗ và ốc bạc gắn hai bên hông
 * (đĩa trục tròn ở hông, thanh ngang chìa ra trước, ngạnh thả xuống), bánh xe lốp đen phía sau bên phải,
 * bo dò line nhỏ màu xanh dưới bụng. Càng dùng để kẹp, leo hoặc gắp (Huy mô tả 23/12/2026).
 * Tư thế giữ như ảnh: càng trái giơ cao, càng phải ngang hông.
 * Đoán (ảnh không thấy): bánh sau bên trái (đối xứng bánh phải), bánh bi dưới mũi, mặt sau thân.
 * Không dựng logo hay chữ trên bo mạch.
 * Dài khoảng 0.45m kể cả càng (phóng to so với thật để nhìn rõ trên bàn).
 */
const C = {
  blue: '#2f8fe0',
  blueDark: '#2272bd',
  pcb: '#1c1f22',
  silver: '#c8cdd2',
  hole: '#173a5e',
  yellow: '#f2c230',
  port: '#3c8be0',
  white: '#e6e8ea',
  tire: '#25282b',
};

const SIDE_X = 0.115;

function chassis() {
  return part('chassis', 'main', [
    box([0.19, 0.075, 0.24], C.blue, [0, 0.1, 0]),
    box([0.17, 0.012, 0.22], C.blueDark, [0, 0.142, -0.005]),
    box([0.19, 0.03, 0.012], C.blueDark, [0, 0.075, 0.122]),
    box([0.05, 0.008, 0.004], C.pcb, [0, 0.105, 0.123], [0, 0, 0]),
    ...studs([[-0.07, 0.12, 0.123], [0.07, 0.12, 0.123], [-0.07, 0.08, 0.123], [0.07, 0.08, 0.123]], 0.007, 0.006, C.silver, AXIS_Z),
  ]);
}

function mcoreBoard() {
  const posts: Vec3[] = [
    [-0.06, 0.17, 0.05],
    [0.06, 0.17, 0.05],
    [-0.06, 0.17, -0.05],
    [0.06, 0.17, -0.05],
  ];
  return part('mcore_board', 'main', [
    ...studs(posts, 0.006, 0.05, C.silver),
    box([0.17, 0.008, 0.15], C.pcb, [0, 0.198, 0]),
    box([0.034, 0.03, 0.03], C.pcb, [-0.065, 0.217, 0.055]),
    box([0.03, 0.012, 0.026], C.yellow, [-0.065, 0.238, 0.055]),
    box([0.034, 0.03, 0.03], C.pcb, [0.065, 0.217, 0.055]),
    box([0.03, 0.012, 0.026], C.yellow, [0.065, 0.238, 0.055]),
    box([0.034, 0.03, 0.03], C.pcb, [-0.065, 0.217, -0.055]),
    box([0.03, 0.012, 0.026], C.port, [-0.065, 0.238, -0.055]),
    box([0.034, 0.03, 0.03], C.pcb, [0.065, 0.217, -0.055]),
    box([0.03, 0.012, 0.026], C.port, [0.065, 0.238, -0.055]),
    box([0.03, 0.02, 0.03], C.silver, [0.0, 0.212, -0.06]),
    box([0.03, 0.006, 0.03], C.pcb, [0, 0.205, 0]),
    cyl(0.006, 0.006, 0.01, C.white, [0.02, 0.207, 0.05], [0, 0, 0], 8),
  ]);
}

function ultrasonic() {
  return part('ultrasonic_sensor', 'main', [
    box([0.04, 0.03, 0.02], C.blueDark, [0, 0.147, 0.128]),
    box([0.12, 0.055, 0.007], C.pcb, [0, 0.172, 0.138]),
    cyl(0.023, 0.023, 0.026, C.silver, [-0.032, 0.172, 0.154], AXIS_Z, 14),
    cyl(0.023, 0.023, 0.026, C.silver, [0.032, 0.172, 0.154], AXIS_Z, 14),
    box([0.016, 0.012, 0.01], C.port, [0, 0.2, 0.138]),
  ]);
}

/**
 * Một càng: đĩa trục ở hông, thanh ngang chìa ra trước ở độ cao `armY`,
 * hai ngạnh thả xuống, đầu ngạnh gập về trước rồi quặp vào trong như càng cua.
 */
function claw(side: -1 | 1, armY: number) {
  const x = side * SIDE_X;
  const out = side;
  const prong = (z: number) => [
    ...beam([x, armY + 0.012, z], [x, 0.075, z - 0.005], C.blue, C.hole, out),
    ...beam([x, 0.075, z - 0.005], [x, 0.03, z + 0.04], C.blue, C.hole, out),
    box([0.05, 0.012, 0.026], C.blue, [x - side * 0.022, 0.03, z + 0.045], [0, 0, 0]),
  ];
  return part(side < 0 ? 'claw_left' : 'claw_right', 'main', [
    cyl(0.04, 0.04, 0.012, C.blueDark, [side * 0.102, 0.13, 0.02], AXIS_X, 14),
    ...studs([[side * 0.11, 0.13, 0.02], [side * 0.11, 0.155, 0.02], [side * 0.11, 0.105, 0.02]], 0.007, 0.012, C.silver, AXIS_X),
    ...beam([x, 0.13, 0.02], [x, armY, 0.06], C.blue, C.hole, out),
    ...beam([x + side * 0.014, armY, -0.04], [x + side * 0.014, armY, 0.29], C.blue, C.hole, out),
    ...prong(0.27),
    ...prong(0.16),
    ...studs([[x + side * 0.022, armY, 0.27], [x + side * 0.022, armY, 0.16], [x + side * 0.022, armY, -0.03], [x + side * 0.008, 0.075, 0.265], [x + side * 0.008, 0.075, 0.155]], 0.008, 0.01, C.silver, AXIS_X),
  ]);
}

/** Hai bánh sau và động cơ. Bánh trái bị chân che trong ảnh: đoán đối xứng bánh phải. */
function wheels() {
  const wheel = (side: -1 | 1) => [
    cyl(0.07, 0.07, 0.032, C.tire, [side * 0.128, 0.07, -0.08], AXIS_X, 18),
    cyl(0.05, 0.05, 0.034, C.white, [side * 0.128, 0.07, -0.08], AXIS_X, 12),
    cyl(0.012, 0.012, 0.036, C.silver, [side * 0.128, 0.07, -0.08], AXIS_X, 8),
  ];
  return part('wheel_motor', 'main', [
    ...wheel(1),
    ...wheel(-1),
    box([0.16, 0.04, 0.05], C.yellow, [0, 0.075, -0.08]),
    // Bánh bi dưới mũi (đoán): robot đứng trên hai bánh sau và bánh bi, càng không chạm đất
    box([0.04, 0.02, 0.04], C.blueDark, [0, 0.052, 0.085]),
    cyl(0.022, 0.022, 0.03, C.silver, [0, 0.022, 0.085], [0, 0, 0], 10),
  ]);
}

function lineSensor() {
  return part('line_sensor', 'minor', [box([0.05, 0.006, 0.035], C.port, [0, 0.045, 0.1]), box([0.012, 0.006, 0.01], C.pcb, [0, 0.042, 0.112])]);
}

export function buildLegBot() {
  return robot('leg_bot', [chassis(), mcoreBoard(), ultrasonic(), claw(-1, 0.255), claw(1, 0.15), wheels(), lineSensor()]);
}
