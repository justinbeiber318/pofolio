import { AXIS_X, AXIS_Z, box, cyl, part, robot, studs, type Vec3 } from './robotKit';

/**
 * Robot lắp gạch bánh xích, dựng theo ảnh reference/robot-photos/brick-rover/front-group.png (con đứng trước).
 * Nhìn thấy trong ảnh: hai dải xích đen, thân xám nhạt có dải cam, mảng đỏ cam trong suốt bên trái,
 * cổ đen, đầu hai mắt tròn xanh, tay phải kẹp đen, tay trái khối trắng, chốt xanh, ăng-ten.
 * Đoán (ảnh không thấy): mặt sau thân, mặt trong dải xích.
 * Không dựng logo hay chữ in trên robot.
 * Cao khoảng 0.52m (phóng to so với thật để nhìn rõ trên bàn).
 */
const C = {
  light: '#c9ccd0',
  mid: '#8e949a',
  dark: '#4a4f55',
  black: '#1f2225',
  orange: '#f07a2a',
  clearRed: '#d9542b',
  white: '#eceeef',
  eye: '#3aa7ff',
  eyeCore: '#9fe0ff',
  pin: '#2f6fd6',
};

function track(side: -1 | 1) {
  const x = side * 0.165;
  // Dải xích cao, mặt trên vát xuống ở đầu và đuôi như trong ảnh
  const ridges = Array.from({ length: 9 }, (_, i) => box([0.094, 0.014, 0.022], C.black, [0, 0.192, -0.1 + i * 0.025]));
  const wheels = [-0.12, -0.04, 0.04, 0.12].map((z) => cyl(0.042, 0.042, 0.012, C.mid, [side * 0.049, 0.07, z], AXIS_X, 10));
  return part(side < 0 ? 'track_right' : 'track_left', 'main', [
    box([0.088, 0.16, 0.22], C.black, [0, 0.105, 0]),
    box([0.088, 0.13, 0.08], C.black, [0, 0.105, 0.135], [-0.55, 0, 0]),
    box([0.088, 0.13, 0.08], C.black, [0, 0.105, -0.135], [0.55, 0, 0]),
    cyl(0.06, 0.06, 0.088, C.black, [0, 0.062, 0.15], AXIS_X, 12),
    cyl(0.06, 0.06, 0.088, C.black, [0, 0.062, -0.15], AXIS_X, 12),
    ...ridges,
    ...wheels,
    cyl(0.03, 0.03, 0.014, C.dark, [side * 0.05, 0.15, 0.0], AXIS_X, 8),
  ], [x, 0, 0]);
}

function body() {
  return part('body', 'main', [
    box([0.24, 0.22, 0.22], C.light, [0, 0.235, 0]),
    box([0.22, 0.085, 0.012], C.light, [0, 0.175, 0.116]),
    ...studs(([-0.07, -0.025, 0.025, 0.07] as const).map((x): Vec3 => [x, 0.19, 0.123]), 0.008, 0.006, C.dark, AXIS_Z),
    box([0.2, 0.012, 0.01], C.mid, [0, 0.215, 0.12]),
  ]);
}

function frontPanels() {
  return part('front_panels', 'minor', [
    box([0.06, 0.07, 0.02], C.clearRed, [-0.075, 0.275, 0.118]),
    box([0.03, 0.03, 0.022], C.orange, [-0.075, 0.3, 0.12]),
    box([0.065, 0.085, 0.012], C.white, [0.072, 0.272, 0.117]),
    box([0.012, 0.06, 0.004], C.mid, [0.06, 0.272, 0.124]),
    box([0.075, 0.028, 0.012], C.dark, [0, 0.29, 0.117]),
  ]);
}

function stripe() {
  return part('orange_stripe', 'minor', [box([0.252, 0.026, 0.232], C.orange, [0, 0.135, 0])]);
}

function topRim() {
  return part('top_rim', 'minor', [
    box([0.252, 0.03, 0.232], C.dark, [0, 0.335, 0]),
    ...studs([[-0.1, 0.356, 0.09], [0.1, 0.356, 0.09], [-0.1, 0.356, -0.09], [0.1, 0.356, -0.09]], 0.01, 0.016, C.pin),
  ]);
}

function neck() {
  return part('neck', 'minor', [
    box([0.085, 0.03, 0.065], C.dark, [0, 0.365, 0.01]),
    box([0.05, 0.075, 0.05], C.black, [0, 0.415, 0.015]),
    cyl(0.012, 0.012, 0.01, C.pin, [0, 0.39, 0.042], AXIS_Z, 8),
  ]);
}

function head() {
  const eye = (side: -1 | 1) => [
    cyl(0.062, 0.062, 0.07, C.dark, [side * 0.062, 0.48, 0.05], AXIS_Z, 16),
    cyl(0.05, 0.05, 0.006, C.eye, [side * 0.062, 0.48, 0.087], AXIS_Z, 16),
    cyl(0.024, 0.024, 0.008, C.eyeCore, [side * 0.062, 0.48, 0.09], AXIS_Z, 12),
    // Vỏ trắng ôm phía ngoài mỗi mắt
    box([0.04, 0.12, 0.08], C.white, [side * 0.135, 0.485, 0.04], [0, side * -0.3, side * -0.12]),
    box([0.07, 0.03, 0.07], C.white, [side * 0.1, 0.548, 0.035], [0, 0, side * -0.25]),
  ];
  return part('head', 'main', [
    box([0.12, 0.1, 0.06], C.black, [0, 0.475, 0.015]),
    ...eye(-1),
    ...eye(1),
    box([0.07, 0.018, 0.045], C.orange, [0, 0.545, 0.035]),
    box([0.05, 0.012, 0.012], C.dark, [-0.03, 0.42, 0.075], [0, 0, 0.45]),
    box([0.05, 0.012, 0.012], C.dark, [0.03, 0.42, 0.075], [0, 0, -0.45]),
    cyl(0.004, 0.004, 0.06, C.black, [0.035, 0.585, 0.0], [0, 0, 0], 6),
  ]);
}

/** Tay phải (bên trái ảnh): vai trắng, cẳng tay trắng chĩa ra ngoài, kẹp hai ngón đen. */
function armRight() {
  return part('arm_right', 'main', [
    box([0.07, 0.065, 0.1], C.white, [-0.16, 0.27, 0.02]),
    box([0.1, 0.045, 0.065], C.white, [-0.225, 0.24, 0.06], [0, 0.3, -0.35]),
    box([0.04, 0.04, 0.04], C.dark, [-0.27, 0.21, 0.09]),
    box([0.055, 0.028, 0.075], C.black, [-0.29, 0.2, 0.135], [0, 0.25, 0]),
    box([0.055, 0.028, 0.075], C.black, [-0.29, 0.165, 0.135], [0, 0.25, 0]),
    cyl(0.01, 0.01, 0.012, C.pin, [-0.205, 0.265, 0.085], AXIS_Z, 8),
  ]);
}

/** Tay trái (bên phải ảnh): khối trắng gập, bàn tay xám. */
function armLeft() {
  return part('arm_left', 'main', [
    box([0.06, 0.08, 0.09], C.white, [0.158, 0.275, 0.02]),
    box([0.07, 0.03, 0.08], C.white, [0.2, 0.32, 0.03]),
    cyl(0.015, 0.015, 0.05, C.black, [0.195, 0.255, 0.04], AXIS_X, 8),
    box([0.05, 0.045, 0.065], C.light, [0.215, 0.23, 0.075]),
    cyl(0.01, 0.01, 0.012, C.pin, [0.215, 0.255, 0.112], AXIS_Z, 8),
  ]);
}

export function buildBrickRover() {
  return robot('brick_rover', [track(-1), track(1), body(), stripe(), frontPanels(), topRim(), neck(), head(), armRight(), armLeft()]);
}
