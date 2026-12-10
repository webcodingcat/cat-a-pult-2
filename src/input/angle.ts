import { defaultConfig } from '../config.ts';
import { FIELD } from '../core/index.ts';

// Cannon angle for a field point: 0 is straight up, positive to the right.
// Points level with or below the pivot give the limit on their side.
export function angleFromPoint(x: number, y: number, maxAngle = defaultConfig.maxAngle): number {
  const dx = x - FIELD.cannon.x;
  const dy = FIELD.cannon.y - y;
  if (dy <= 0) return dx < 0 ? -maxAngle : maxAngle;
  return Math.max(-maxAngle, Math.min(maxAngle, Math.atan2(dx, dy)));
}
