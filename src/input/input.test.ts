import { describe, expect, test } from 'vitest';
import { defaultConfig } from '../config.ts';
import { angleFromPoint } from './angle.ts';

// cannon pivot at (168, 552), angles from straight up, positive to the right
describe('input', () => {
  describe('CTRL_01_AngleFromPoint', () => {
    const max = defaultConfig.maxAngle;
    test.for([
      { name: 'straight up', x: 168, y: 100, expected: 0 },
      { name: 'upper left', x: 68, y: 452, expected: -Math.PI / 4 },
      { name: 'upper right', x: 268, y: 452, expected: Math.PI / 4 },
      { name: 'below left', x: 100, y: 580, expected: -max },
      { name: 'below right', x: 300, y: 580, expected: max },
    ])('$name', ({ x, y, expected }) => {
      expect(angleFromPoint(x, y)).toBeCloseTo(expected, 6);
    });
  });
});
