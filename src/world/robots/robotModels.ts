import type { Group } from 'three';
import type { RobotId } from '../layout';
import { buildBrickRover } from './brickRover';
import { buildLegBot } from './legBot';
import { buildSensorCar } from './sensorCar';

/** Ba robot trên bàn robotics, dựng theo ảnh trong reference/robot-photos/. */
export const ROBOT_BUILDERS: Record<RobotId, () => Group> = {
  sensor_car: buildSensorCar,
  brick_rover: buildBrickRover,
  leg_bot: buildLegBot,
};
