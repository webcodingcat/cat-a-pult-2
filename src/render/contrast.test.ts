import { describe, expect, test } from 'vitest';
import { colourDistance, contrastRatio, MIN_COLOUR_DISTANCE, MIN_CONTRAST } from './contrast.ts';
import { background, palette } from './palette.ts';

const BLACK = '#000000';
const WHITE = '#ffffff';

describe('contrast', () => {
  test('UI_09_ColourDistance', () => {
    expect(MIN_COLOUR_DISTANCE).toBe(0.2);
    expect(colourDistance('#ff2d95', '#ff2d95')).toBeCloseTo(0, 6);
    expect(colourDistance(BLACK, WHITE)).toBeCloseTo(1, 2);

    const entries = Object.entries(palette);
    expect(entries.length).toBeGreaterThan(1);
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const [nameA, a] = entries[i];
        const [nameB, b] = entries[j];
        const distance = colourDistance(a, b);
        expect(distance, `${nameA} vs ${nameB}`).toBeGreaterThanOrEqual(MIN_COLOUR_DISTANCE);
      }
    }
  });

  test('UI_09_BackgroundContrast', () => {
    expect(MIN_CONTRAST).toBe(4);
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 6);
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(21, 6);
    expect(contrastRatio('#00e5ff', '#00e5ff')).toBeCloseTo(1, 6);

    const entries = Object.entries(palette);
    expect(entries.length).toBeGreaterThan(0);
    for (const [name, colour] of entries) {
      expect(contrastRatio(colour, background), `${name} on background`).toBeGreaterThanOrEqual(
        MIN_CONTRAST,
      );
    }
  });
});
