import type { GameConfig } from '../config.ts';
import type { Bubble, Grid } from './types.ts';

export const GRID_ROWS = 22;
export const ROW_HEIGHT = (32 * Math.sqrt(3)) / 2;
export const FIELD = {
  width: 336,
  height: 600,
  lossLineY: 432,
  cannon: { x: 168, y: 552 },
  bubbleRadius: 16,
} as const;

export function offset(grid: Grid, row: number): boolean {
  return (row + grid.shift) % 2 === 1;
}

export function cellCentre(grid: Grid, row: number, col: number): { x: number; y: number } {
  return {
    x: 16 + col * 32 + (offset(grid, row) ? 16 : 0),
    y: 16 + row * ROW_HEIGHT,
  };
}

export function randomBubble(config: GameConfig, random: () => number): Bubble {
  const colour = config.colours[Math.floor(random() * config.colours.length)];
  return { kind: 'normal', colour };
}

export function createGrid(config: GameConfig, random: () => number): Grid {
  const rows: (Bubble | null)[][] = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    rows.push(
      Array.from({ length: config.cols }, () =>
        r < config.startRows ? randomBubble(config, random) : null,
      ),
    );
  }
  return { shift: 0, rows };
}

// Nearest free cell to a point. With `around` (the bubble that was hit) only
// free cells touching that bubble count; falls back to all free cells.
export function nearestFreeCell(
  grid: Grid,
  x: number,
  y: number,
  around?: { x: number; y: number },
): { row: number; col: number } | null {
  let best: { row: number; col: number } | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const restrict of around ? [true, false] : [false]) {
    for (let row = 0; row < grid.rows.length; row++) {
      for (let col = 0; col < grid.rows[row].length; col++) {
        if (grid.rows[row][col]) continue;
        const c = cellCentre(grid, row, col);
        if (restrict && around && Math.hypot(c.x - around.x, c.y - around.y) > 32 + 1e-6) continue;
        const d = Math.hypot(c.x - x, c.y - y);
        if (d < bestDist) {
          bestDist = d;
          best = { row, col };
        }
      }
    }
    if (best) return best;
  }
  return best;
}
