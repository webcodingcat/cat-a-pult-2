import { describe, expect, test } from 'vitest';
import { defaultConfig, type GameConfig } from '../config.ts';
import {
  cellCentre,
  createGame,
  FIELD,
  type Game,
  type GameEvent,
  type GameState,
  type Grid,
  ROW_HEIGHT,
} from './index.ts';

const SEED = 1;
const STEP_MS = 1000 / 60;
const MAX_STEPS = 2000;

// So many colours that a shot into a full field practically never pops.
const MANY_COLOURS = Array.from({ length: 1000 }, (_, i) => `c${i}`);

// Short, constant intervals for tests that add rows.
const FAST_ROWS: Partial<GameConfig> = {
  rowIntervalStartMs: 1000,
  rowIntervalStepMs: 0,
  rowIntervalMinMs: 100,
};

function startedGame(overrides: Partial<GameConfig> = {}, seed = SEED): Game {
  const game = createGame({ ...defaultConfig, ...overrides }, seed);
  game.start();
  return game;
}

function snapshot(game: Game): GameState {
  return structuredClone(game.state) as GameState;
}

function fullRows(grid: Grid): number {
  return grid.rows.filter((row) => row.every((cell) => cell !== null)).length;
}

function countBubbles(grid: Grid): number {
  return grid.rows.flat().filter((cell) => cell !== null).length;
}

function coloursOf(grid: Grid): Set<string> {
  return new Set(grid.rows.flat().flatMap((cell) => (cell ? [cell.colour] : [])));
}

function types(events: GameEvent[]): string[] {
  return events.map((e) => e.type);
}

// Advances until the flying bubble has landed and returns all events.
function flyUntilLanded(game: Game, dtMs = STEP_MS): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < MAX_STEPS && game.state.flying !== null; i++) {
    events.push(...game.update(dtMs));
  }
  expect(game.state.flying).toBeNull();
  return events;
}

// Lets the row timer run out exactly once.
function addRow(game: Game): GameEvent[] {
  return game.update(game.state.rowTimerMs);
}

describe('core', () => {
  test('ROUND_01_TimerCountsDown', () => {
    const game = startedGame();
    const start = game.state.rowTimerMs;
    expect(start).toBe(defaultConfig.rowIntervalStartMs);

    let passed = 0;
    for (const dt of [100, 250, STEP_MS, 1234]) {
      game.update(dt);
      passed += dt;
      expect(game.state.rowTimerMs).toBeCloseTo(start - passed, 6);
    }

    // also while a bubble flies
    game.aim(0.2);
    expect(game.fire()).toBe(true);
    game.update(STEP_MS);
    passed += STEP_MS;
    expect(game.state.flying).not.toBeNull();
    expect(game.state.rowTimerMs).toBeCloseTo(start - passed, 6);
  });

  test('ROUND_01_RowAdded', () => {
    const { cols, colours } = defaultConfig;
    const game = startedGame({ ...FAST_ROWS, startRows: 3 });
    const before = structuredClone(game.state.grid) as Grid;

    expect(types(game.update(400))).not.toContain('rowAdded');
    expect(game.state.grid).toEqual(before);

    const events = game.update(600);
    expect(types(events).filter((t) => t === 'rowAdded')).toHaveLength(1);
    const grid = game.state.grid;

    // a full new row at the top
    expect(grid.rows[0]).toHaveLength(cols);
    for (const cell of grid.rows[0]) {
      expect(cell).not.toBeNull();
      expect(colours).toContain(cell?.colour);
    }
    expect(grid.rows).toHaveLength(before.rows.length);
    expect(grid.shift).toBe(1 - before.shift);

    // every bubble one row down, same horizontal position
    for (let r = 0; r < before.rows.length - 1; r++) {
      for (let c = 0; c < cols; c++) {
        expect(grid.rows[r + 1][c]).toEqual(before.rows[r][c]);
        const old = cellCentre(before, r, c);
        const moved = cellCentre(grid, r + 1, c);
        expect(moved.x).toBeCloseTo(old.x, 6);
        expect(moved.y).toBeCloseTo(old.y + ROW_HEIGHT, 6);
      }
    }

    // the timer restarts
    expect(game.state.rowTimerMs).toBeCloseTo(game.state.rowIntervalMs, 6);
    expect(game.state.phase).toBe('playing');
  });

  describe('ROUND_02_IntervalShrinks', () => {
    const config: Partial<GameConfig> = {
      startRows: 1,
      rowIntervalStartMs: 3000,
      rowIntervalStepMs: 600,
      rowIntervalMinMs: 1500,
    };
    test.for([
      { rows: 0, interval: 3000 },
      { rows: 1, interval: 2400 },
      { rows: 2, interval: 1800 },
      { rows: 3, interval: 1500 },
      { rows: 4, interval: 1500 },
      { rows: 5, interval: 1500 },
    ])('after $rows rows: $interval ms', ({ rows, interval }) => {
      const game = startedGame(config);
      for (let i = 0; i < rows; i++) {
        expect(types(addRow(game))).toContain('rowAdded');
      }
      expect(game.state.phase).toBe('playing');
      expect(game.state.rowTimerMs).toBeCloseTo(interval, 6);
    });
  });

  test('ROUND_03_OverByRow', () => {
    const lowerEdge = (grid: Grid) => {
      let lowest = Number.NEGATIVE_INFINITY;
      grid.rows.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell) lowest = Math.max(lowest, cellCentre(grid, r, c).y + FIELD.bubbleRadius);
        });
      });
      return lowest;
    };
    // 14 rows: the next row stays above the loss line, the one after crosses it
    const game = startedGame({ ...FAST_ROWS, startRows: 14 });
    expect(lowerEdge(game.state.grid)).toBeLessThan(FIELD.lossLineY);

    const first = addRow(game);
    expect(types(first)).toContain('rowAdded');
    expect(types(first)).not.toContain('over');
    expect(lowerEdge(game.state.grid)).toBeLessThan(FIELD.lossLineY);
    expect(game.state.phase).toBe('playing');

    const second = addRow(game);
    expect(types(second)).toContain('rowAdded');
    expect(types(second)).toContain('over');
    expect(lowerEdge(game.state.grid)).toBeGreaterThan(FIELD.lossLineY);
    expect(game.state.phase).toBe('over');
    expect(game.state.flying).toBeNull();

    const after = snapshot(game);
    expect(game.update(5000)).toEqual([]);
    expect(game.update(STEP_MS)).toEqual([]);
    expect(game.state).toEqual(after);
  });

  describe('ROUND_03_OverByLanding', () => {
    test.for([
      // the shot lands below 14 full rows, its lower edge below the line
      { name: 'below the line', startRows: 15, over: true },
      // the shot lands below 13 full rows, above the line
      { name: 'above the line', startRows: 14, over: false },
    ])('$name', ({ startRows, over }) => {
      const game = startedGame({ colours: MANY_COLOURS, startRows });
      const bubbles = countBubbles(game.state.grid);
      game.aim(0);
      expect(game.fire()).toBe(true);
      const events = flyUntilLanded(game, 2);
      const grid = game.state.grid;

      const landed = events.find((e) => e.type === 'landed') as
        | { type: 'landed'; row: number; col: number }
        | undefined;
      expect(landed).toBeDefined();
      expect(types(events)).not.toContain('popped');
      expect(countBubbles(grid)).toBe(bubbles + 1);
      const edge = cellCentre(grid, landed?.row ?? 0, landed?.col ?? 0).y + FIELD.bubbleRadius;

      if (over) {
        expect(edge).toBeGreaterThan(FIELD.lossLineY);
        expect(types(events).indexOf('over')).toBeGreaterThan(types(events).indexOf('landed'));
        expect(game.state.phase).toBe('over');
        expect(game.state.flying).toBeNull();
      } else {
        expect(edge).toBeLessThan(FIELD.lossLineY);
        expect(types(events)).not.toContain('over');
        expect(game.state.phase).toBe('playing');
      }
    });
  });

  test('ROUND_04_PauseFreezes', () => {
    const game = startedGame();
    game.aim(0.1);
    game.update(500);

    // paused without a bubble in flight: aim and fire do nothing
    game.pause();
    expect(game.state.phase).toBe('paused');
    let frozen = snapshot(game);
    game.aim(0.6);
    expect(game.fire()).toBe(false);
    expect(game.update(1000)).toEqual([]);
    expect(game.state).toEqual(frozen);

    // paused with a bubble in flight: nothing moves
    game.resume();
    expect(game.fire()).toBe(true);
    game.update(STEP_MS);
    expect(game.state.flying).not.toBeNull();
    game.pause();
    frozen = snapshot(game);
    for (let i = 0; i < 10; i++) expect(game.update(500)).toEqual([]);
    game.aim(-0.6);
    expect(game.fire()).toBe(false);
    expect(game.state).toEqual(frozen);
    expect(game.state.flying).toEqual(frozen.flying);
    expect(game.state.rowTimerMs).toBe(frozen.rowTimerMs);
    expect(game.state.elapsedMs).toBe(frozen.elapsedMs);
  });

  test('ROUND_04_ResumeContinues', () => {
    const paused = startedGame();
    const reference = startedGame();
    for (const game of [paused, reference]) {
      game.aim(0.3);
      game.update(700);
      expect(game.fire()).toBe(true);
      game.update(STEP_MS);
      game.update(STEP_MS);
    }

    paused.pause();
    const stood = snapshot(paused);
    for (let i = 0; i < 5; i++) paused.update(1000);
    paused.resume();
    expect(paused.state.phase).toBe('playing');
    expect(paused.state.flying).toEqual(stood.flying);
    expect(paused.state.rowTimerMs).toBe(stood.rowTimerMs);

    // from here both games run the same way, as if there had been no pause
    for (let i = 0; i < 3; i++) {
      expect(paused.update(STEP_MS)).toEqual(reference.update(STEP_MS));
      expect(paused.state).toEqual(reference.state);
    }
    expect(paused.state.flying).not.toEqual(stood.flying);
    expect(paused.state.rowTimerMs).toBeCloseTo(stood.rowTimerMs - 3 * STEP_MS, 6);
  });

  test('ROUND_05_RefillWhenCleared', () => {
    const refillRows = 3;
    const game = startedGame({ colours: ['pink'], startRows: 1, refillRows });
    game.aim(0);
    expect(game.fire()).toBe(true);
    const events = flyUntilLanded(game);

    // the whole field popped and the refill came in the same landing
    expect(types(events)).toContain('popped');
    expect(game.state.phase).toBe('playing');
    const grid = game.state.grid;
    expect(fullRows(grid)).toBe(refillRows);
    grid.rows.forEach((row, r) => {
      for (const cell of row) {
        if (r < refillRows) expect(cell).not.toBeNull();
        else expect(cell).toBeNull();
      }
    });

    const onField = coloursOf(grid);
    expect(onField.has(game.state.current.colour)).toBe(true);
    expect(onField.has(game.state.next.colour)).toBe(true);
    expect(game.fire()).toBe(true);
  });
});
