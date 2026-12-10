import { describe, expect, test } from 'vitest';
import { defaultConfig } from '../config.ts';
import { angleFromPoint } from './angle.ts';
import { turnAngle } from './turn.ts';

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

  describe('CTRL_02_TurnAngle', () => {
    const max = defaultConfig.maxAngle;
    const speed = Math.PI / 2;
    test.for([
      { name: 'left turns down', angle: 0, direction: -1, dtMs: 500, expected: -Math.PI / 4 },
      { name: 'right turns up', angle: 0, direction: 1, dtMs: 500, expected: Math.PI / 4 },
      {
        name: 'right from the left',
        angle: -0.5,
        direction: 1,
        dtMs: 100,
        expected: -0.5 + speed / 10,
      },
      { name: 'none or both keep it', angle: 0.3, direction: 0, dtMs: 500, expected: 0.3 },
      { name: 'left stops at the range', angle: -1.2, direction: -1, dtMs: 1000, expected: -max },
      { name: 'right stops at the range', angle: 1.2, direction: 1, dtMs: 1000, expected: max },
      { name: 'a given range', angle: 0, direction: 1, dtMs: 1000, maxAngle: 0.5, expected: 0.5 },
    ] as {
      name: string;
      angle: number;
      direction: -1 | 0 | 1;
      dtMs: number;
      maxAngle?: number;
      expected: number;
    }[])('$name', ({ angle, direction, dtMs, maxAngle, expected }) => {
      expect(turnAngle(angle, direction, dtMs, speed, maxAngle)).toBeCloseTo(expected, 6);
    });
  });
});
