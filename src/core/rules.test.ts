import { describe, expect, test } from 'vitest';
import { defaultConfig, type GameConfig } from '../config.ts';
import {
  type Bubble,
  type CellRef,
  createRandom,
  type GameState,
  GRID_ROWS,
  type Grid,
  pickBubble,
  reloadColours,
  resolveLanding,
} from './index.ts';

type Placed = [row: number, col: number, colour: string];

function buildGrid(shift: 0 | 1, cells: Placed[]): Grid {
  const grid: Grid = {
    shift,
    rows: Array.from({ length: GRID_ROWS }, () =>
      Array.from({ length: defaultConfig.cols }, () => null),
    ),
  };
  for (const [row, col, colour] of cells) grid.rows[row][col] = { kind: 'normal', colour };
  return grid;
}

function sorted(cells: readonly CellRef[] | readonly Placed[]): CellRef[] {
  return cells
    .map((c) => (Array.isArray(c) ? { row: c[0], col: c[1], colour: c[2] } : { ...c }))
    .sort((a, b) => a.row - b.row || a.col - b.col);
}

function bubblesOf(grid: Grid): CellRef[] {
  const out: CellRef[] = [];
  grid.rows.forEach((cells, row) => {
    cells.forEach((cell, col) => {
      if (cell) out.push({ row, col, colour: cell.colour });
    });
  });
  return out;
}

function stateWith(grid: Grid, current: string, next: string): GameState {
  const bubble = (colour: string): Bubble => ({ kind: 'normal', colour });
  return {
    phase: 'playing',
    grid,
    angle: 0,
    current: bubble(current),
    next: bubble(next),
    flying: null,
    score: 0,
    rowIntervalMs: defaultConfig.rowIntervalStartMs,
    rowTimerMs: defaultConfig.rowIntervalStartMs,
    elapsedMs: 0,
  };
}

// A pop of three pinks with a cyan and a yellow hanging below them, and a
// cyan anchored at the top elsewhere.
const POP_WITH_FALLS = {
  shift: 0 as const,
  cells: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [0, 2, 'pink'],
    [1, 1, 'cyan'],
    [2, 1, 'yellow'],
    [0, 5, 'cyan'],
  ] as Placed[],
  landed: [0, 2] as const,
  popped: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [0, 2, 'pink'],
  ] as Placed[],
  fell: [
    [1, 1, 'cyan'],
    [2, 1, 'yellow'],
  ] as Placed[],
  stay: [[0, 5, 'cyan']] as Placed[],
};

// Three pinks in a row with other colours anchored at the top beside them.
const POP_WITHOUT_FALLS = {
  shift: 0 as const,
  cells: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [0, 2, 'pink'],
    [0, 3, 'cyan'],
    [0, 4, 'cyan'],
  ] as Placed[],
  landed: [0, 2] as const,
  popped: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [0, 2, 'pink'],
  ] as Placed[],
  fell: [] as Placed[],
  stay: [
    [0, 3, 'cyan'],
    [0, 4, 'cyan'],
  ] as Placed[],
};

// Two pinks only, and a bubble already without a chain to the top.
const NO_POP = {
  shift: 0 as const,
  cells: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [5, 5, 'cyan'],
  ] as Placed[],
  landed: [0, 1] as const,
  popped: [] as Placed[],
  fell: [] as Placed[],
  stay: [
    [0, 0, 'pink'],
    [0, 1, 'pink'],
    [5, 5, 'cyan'],
  ] as Placed[],
};

describe('core', () => {
  describe('RULE_01_GroupPops', () => {
    test.for([
      {
        name: 'three in a row',
        shift: 0 as const,
        cells: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
        ] as Placed[],
        landed: [0, 2] as const,
        popped: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
        ] as Placed[],
        stay: [] as Placed[],
      },
      {
        // shift 0: row 1 is offset, (1,3) touches (0,3) and (0,4), not (0,2)
        name: 'group over two rows with shift 0',
        shift: 0 as const,
        cells: [
          [0, 2, 'pink'],
          [0, 4, 'pink'],
          [0, 5, 'pink'],
          [1, 3, 'pink'],
        ] as Placed[],
        landed: [1, 3] as const,
        popped: [
          [0, 4, 'pink'],
          [0, 5, 'pink'],
          [1, 3, 'pink'],
        ] as Placed[],
        stay: [[0, 2, 'pink']] as Placed[],
      },
      {
        // shift 1: row 0 is offset, (1,3) touches (0,2) and (0,3), not (0,4)
        name: 'group over two rows with shift 1',
        shift: 1 as const,
        cells: [
          [0, 1, 'pink'],
          [0, 2, 'pink'],
          [0, 4, 'pink'],
          [1, 3, 'pink'],
        ] as Placed[],
        landed: [1, 3] as const,
        popped: [
          [0, 1, 'pink'],
          [0, 2, 'pink'],
          [1, 3, 'pink'],
        ] as Placed[],
        stay: [[0, 4, 'pink']] as Placed[],
      },
      {
        name: 'only two of a colour pop nothing',
        shift: 0 as const,
        cells: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'cyan'],
        ] as Placed[],
        landed: [0, 1] as const,
        popped: [] as Placed[],
        stay: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'cyan'],
        ] as Placed[],
      },
      {
        name: 'touching bubble of another colour stays',
        shift: 0 as const,
        cells: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
          [0, 3, 'cyan'],
          [0, 4, 'cyan'],
        ] as Placed[],
        landed: [0, 2] as const,
        popped: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
        ] as Placed[],
        stay: [
          [0, 3, 'cyan'],
          [0, 4, 'cyan'],
        ] as Placed[],
      },
    ])('$name', ({ shift, cells, landed, popped, stay }) => {
      const grid = buildGrid(shift, cells);
      const result = resolveLanding(grid, landed[0], landed[1], defaultConfig);
      expect(sorted(result.popped)).toEqual(sorted(popped));
      for (const [row, col] of popped) expect(grid.rows[row][col]).toBeNull();
      expect(sorted(bubblesOf(grid))).toEqual(sorted(stay));
    });
  });

  describe('RULE_02_FloatingFall', () => {
    test.for([
      { name: 'hanging below the group', ...POP_WITH_FALLS },
      {
        // the yellows hang under the pinks and are held sideways by a cyan
        // that touches the top row
        name: 'linked sideways',
        shift: 0 as const,
        cells: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
          [0, 4, 'cyan'],
          [1, 1, 'yellow'],
          [1, 2, 'yellow'],
          [1, 3, 'cyan'],
        ] as Placed[],
        landed: [0, 2] as const,
        popped: [
          [0, 0, 'pink'],
          [0, 1, 'pink'],
          [0, 2, 'pink'],
        ] as Placed[],
        fell: [] as Placed[],
        stay: [
          [0, 4, 'cyan'],
          [1, 1, 'yellow'],
          [1, 2, 'yellow'],
          [1, 3, 'cyan'],
        ] as Placed[],
      },
      { name: 'no pop', ...NO_POP },
    ])('$name', ({ shift, cells, landed, popped, fell, stay }) => {
      const grid = buildGrid(shift, cells);
      const result = resolveLanding(grid, landed[0], landed[1], defaultConfig);
      expect(sorted(result.popped)).toEqual(sorted(popped));
      expect(sorted(result.fell)).toEqual(sorted(fell));
      expect(sorted(bubblesOf(grid))).toEqual(sorted(stay));
    });
  });

  describe('RULE_03_Points', () => {
    const config: GameConfig = { ...defaultConfig, pointsPopped: 7, pointsFallen: 13 };
    test.for([
      { name: 'pop with falls', ...POP_WITH_FALLS, points: 3 * 7 + 2 * 13 },
      { name: 'pop without falls', ...POP_WITHOUT_FALLS, points: 3 * 7 },
      { name: 'no pop gives 0', ...NO_POP, points: 0 },
    ])('$name', ({ shift, cells, landed, popped, fell, points }) => {
      const grid = buildGrid(shift, cells);
      const result = resolveLanding(grid, landed[0], landed[1], config);
      expect(result.popped).toHaveLength(popped.length);
      expect(result.fell).toHaveLength(fell.length);
      expect(result.points).toBe(points);
    });
  });

  test('SHOT_04_PickOnField', () => {
    const random = createRandom(1);
    const grid = buildGrid(0, [
      [0, 0, 'pink'],
      [0, 1, 'cyan'],
      [0, 2, 'cyan'],
      [1, 4, 'cyan'],
    ]);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const bubble = pickBubble(grid, defaultConfig, random);
      expect(bubble.kind).toBe('normal');
      seen.add(bubble.colour);
    }
    expect([...seen].sort()).toEqual(['cyan', 'pink']);

    const empty = buildGrid(0, []);
    const seenEmpty = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const bubble = pickBubble(empty, defaultConfig, random);
      expect(defaultConfig.colours).toContain(bubble.colour);
      seenEmpty.add(bubble.colour);
    }
    expect([...seenEmpty].sort()).toEqual([...defaultConfig.colours].sort());
  });

  test('SHOT_04_ReloadAfterPop', () => {
    const grid = () =>
      buildGrid(0, [
        [0, 0, 'pink'],
        [0, 1, 'cyan'],
      ]);
    for (let seed = 1; seed <= 20; seed++) {
      const random = createRandom(seed);

      const gone = stateWith(grid(), 'yellow', 'cyan');
      reloadColours(gone, defaultConfig, random);
      expect(['pink', 'cyan']).toContain(gone.current.colour);
      expect(gone.next.colour).toBe('cyan');

      const goneNext = stateWith(grid(), 'pink', 'violet');
      reloadColours(goneNext, defaultConfig, random);
      expect(goneNext.current.colour).toBe('pink');
      expect(['pink', 'cyan']).toContain(goneNext.next.colour);
    }
  });
});
