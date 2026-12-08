import { Euler, MathUtils, Quaternion } from 'three';
import { bound } from './spline.ts';

const keys = [
  [-3, -31, -12, 10], [-2, -34, -15, 14], [-1, -30, -16, 20],
  [0, -24, -30, 23], [1, -21, -53, 24], [2, -23, -55, 25],
] as const;
const quaternions = keys.map(([, x, y, z]) => new Quaternion().setFromEuler(new Euler(
  MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z), 'YXZ',
)));
export function faceDisc(relative: number, out: Quaternion) {
  const index = bound(Math.floor(relative) + 3, 0, 4);
  return out.slerpQuaternions(quaternions[index], quaternions[index + 1], bound(relative - keys[index][0], 0, 1));
}
