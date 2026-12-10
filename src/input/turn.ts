import { defaultConfig } from '../config.ts';

// Angle after holding a direction (-1 left, +1 right, 0 none) for dtMs.
export function turnAngle(
  angle: number,
  direction: -1 | 0 | 1,
  dtMs: number,
  speed: number,
  maxAngle = defaultConfig.maxAngle,
): number {
  const next = angle + (direction * speed * dtMs) / 1000;
  return Math.max(-maxAngle, Math.min(maxAngle, next));
}
