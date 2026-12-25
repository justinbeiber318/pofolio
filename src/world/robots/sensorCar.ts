import { AXIS_X, AXIS_Z, box, cyl, part, robot, studs, type Vec3 } from './robotKit';

/**
 * Xe cảm biến bốn bánh, dựng theo ảnh reference/robot-photos/sensor-car/three-quarter.png.
 * Nhìn thấy trong ảnh: khung mica đen hai tầng, bốn bánh vành đỏ lốp đen, bo mạch xanh lá và hai bo đỏ
 * xếp chồng phía trên có đầu cắm trắng, cảm biến siêu âm hai mắt bạc ở đầu xe,
 * thanh cảm biến dò line màu đỏ chìa ra phía trước sát mặt đất, dây cáp đen vòng qua nóc.
 * Đoán (ảnh không thấy): mặt dưới khung, hộp pin, động cơ bánh sau.
 * Không dựng logo hay chữ trên hộp.
 * Dài khoảng 0.42m (phóng to so với thật để nhìn rõ trên bàn).
 */
const C = {
  acrylic: '#1b1d20',
  tire: '#2b2b2d',
  rim: '#e8442e',
  pcbGreen: '#2f7d4f',
  pcbRed: '#d9443a',
  silver: '#b9bec4',
  white: '#f2f2f2',
  gold: '#caa54a',
  sensorBoard: '#22346b',
  pot: '#3d7bd9',
  brass: '#c9a25a',
};

const WHEEL_R = 0.085;
/** Nâng toàn bộ khung và bo mạch lên cho cân với bánh to. */
const LIFT = 0.03;

const lift = (p: Vec3): Vec3 => [p[0], p[1] + LIFT, p[2]];

function wheel(x: number, z: number) {
  return [
    cyl(WHEEL_R, WHEEL_R, 0.062, C.tire, [x, WHEEL_R, z], AXIS_X, 18),
    cyl(0.06, 0.06, 0.064, C.acrylic, [x, WHEEL_R, z], AXIS_X, 12),
    ...[0, 1, 2, 3, 4].map((k) => box([0.066, 0.1, 0.024], C.rim, [x, WHEEL_R, z], [(k * 2 * Math.PI) / 5, 0, 0])),
    cyl(0.02, 0.02, 0.068, C.rim, [x, WHEEL_R, z], AXIS_X, 10),
  ];
}

function chassis() {
  const posts: Vec3[] = [
    [-0.06, 0.095, 0.06],
    [0.06, 0.095, 0.06],
    [-0.06, 0.095, -0.1],
    [0.06, 0.095, -0.1],
  ];
  return part('chassis', 'main', [
    box([0.17, 0.012, 0.36], C.acrylic, lift([0, 0.07, 0])),
    box([0.15, 0.01, 0.25], C.acrylic, lift([0, 0.12, -0.03])),
    ...studs(posts.map(lift), 0.006, 0.05, C.brass),
    box([0.1, 0.03, 0.12], C.acrylic, lift([0, 0.048, -0.04])),
  ]);
}

function frontWheels() {
  return part('wheel_front', 'main', [
    ...wheel(-0.14, 0.12),
    ...wheel(0.14, 0.12),
    box([0.2, 0.012, 0.02], C.acrylic, [0, WHEEL_R, 0.12]),
    box([0.05, 0.03, 0.04], C.acrylic, [0, 0.09, 0.13]),
  ]);
}

function rearWheels() {
  return part('wheel_rear', 'main', [
    ...wheel(-0.14, -0.125),
    ...wheel(0.14, -0.125),
    box([0.05, 0.03, 0.07], C.acrylic, [-0.06, 0.055, -0.125]),
    box([0.05, 0.03, 0.07], C.acrylic, [0.06, 0.055, -0.125]),
  ]);
}

function controllerBoard() {
  const connectors = ([-0.045, -0.015, 0.015, 0.045] as const).map((x) => box([0.022, 0.014, 0.012], C.white, [x, 0.176, 0.03]));
  return part('controller_board', 'main', [
    box([0.12, 0.008, 0.085], C.pcbGreen, [0, 0.135, -0.04]),
    box([0.03, 0.025, 0.028], C.silver, [-0.035, 0.152, -0.085]),
    box([0.03, 0.025, 0.028], C.silver, [0, 0.152, -0.085]),
    box([0.032, 0.025, 0.03], C.silver, [0.038, 0.152, -0.085]),
    box([0.12, 0.008, 0.085], C.pcbRed, [0, 0.165, -0.035]),
    box([0.09, 0.01, 0.01], C.acrylic, [0, 0.172, -0.07]),
    ...connectors,
    box([0.11, 0.008, 0.06], C.pcbRed, [0, 0.188, 0.045]),
    box([0.022, 0.014, 0.012], C.white, [-0.035, 0.198, 0.07]),
    box([0.022, 0.014, 0.012], C.white, [0.035, 0.198, 0.07]),
    box([0.04, 0.006, 0.02], C.gold, [0, 0.195, 0.03]),
  ], [0, LIFT, 0]);
}

function ultrasonic() {
  return part('ultrasonic_sensor', 'main', [
    box([0.03, 0.08, 0.03], C.acrylic, [0, 0.11, 0.175]),
    box([0.09, 0.045, 0.008], C.sensorBoard, [0, 0.14, 0.19]),
    cyl(0.02, 0.02, 0.026, C.silver, [-0.026, 0.14, 0.205], AXIS_Z, 12),
    cyl(0.02, 0.02, 0.026, C.silver, [0.026, 0.14, 0.205], AXIS_Z, 12),
  ], [0, LIFT + 0.01, 0]);
}

/** Thanh dò line: bo đỏ dài sát mặt đất, chìa ra trước, lệch sang trái như trong ảnh. */
function lineSensor() {
  return part('line_sensor', 'main', [
    box([0.02, 0.012, 0.1], C.acrylic, [-0.02, 0.05, 0.21]),
    box([0.26, 0.007, 0.05], C.pcbRed, [-0.05, 0.03, 0.27]),
    ...([-0.14, -0.05, 0.04] as const).map((x) => cyl(0.008, 0.008, 0.012, C.pot, [x, 0.038, 0.275], [0, 0, 0], 8)),
    box([0.03, 0.012, 0.014], C.white, [0.05, 0.038, 0.26]),
  ], [0, 0, 0], [0, 0.12, 0]);
}

/** Dây cáp đen vòng từ cảm biến qua nóc xe: nhiều đoạn ngắn nối liền theo một cung. */
function cable() {
  const segments = 12;
  const pieces = Array.from({ length: segments }, (_, i) => {
    const a0 = (i / segments) * Math.PI;
    const a1 = ((i + 1) / segments) * Math.PI;
    const p0: Vec3 = [0.035, 0.2 + Math.sin(a0) * 0.1, 0.17 - (1 - Math.cos(a0)) * 0.1];
    const p1: Vec3 = [0.035, 0.2 + Math.sin(a1) * 0.1, 0.17 - (1 - Math.cos(a1)) * 0.1];
    const len = Math.hypot(p1[1] - p0[1], p1[2] - p0[2]) + 0.006;
    const mid: Vec3 = [p0[0], (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2];
    return box([0.009, len, 0.009], C.acrylic, mid, [Math.atan2(p1[2] - p0[2], p1[1] - p0[1]), 0, 0]);
  });
  return part('cable', 'minor', pieces);
}

export function buildSensorCar() {
  return robot('sensor_car', [chassis(), frontWheels(), rearWheels(), controllerBoard(), ultrasonic(), lineSensor(), cable()]);
}
