import { describe, expect, test } from 'vitest';
import { defaultConfig, type GameConfig } from '../config.ts';
import {
  cellCentre,
  createGame,
  type Game,
  type GameEvent,
  type Grid,
  ROW_HEIGHT,
} from './index.ts';

const SEED = 1;
const STEP_MS = 1000 / 60;
const MAX_STEPS = 2000;

function startedGame(overrides: Partial<GameConfig> = {}, seed = SEED): Game {
  const game = createGame({ ...defaultConfig, ...overrides }, seed);
  game.start();
  return game;
}

function countBubbles(grid: Grid): number {
  return grid.rows.flat().filter((cell) => cell !== null).length;
}

interface Sample {
  x: number;
  y: number;
}

// Advances the game until the flying bubble has landed, recording the flying
// bubble's position after every step and every event.
function flyUntilLanded(game: Game, dtMs = STEP_MS): { path: Sample[]; events: GameEvent[] } {
  const path: Sample[] = [];
  const events: GameEvent[] = [];
  for (let i = 0; i < MAX_STEPS && game.state.flying !== null; i++) {
    events.push(...game.update(dtMs));
    const flying = game.state.flying;
    if (flying) path.push({ x: flying.x, y: flying.y });
  }
  expect(game.state.flying).toBeNull();
  return { path, events };
}

function distance(a: Sample, b: Sample): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

describe('core', () => {
  test('GRID_01_StartRows', () => {
    const { cols, startRows, colours } = defaultConfig;
    expect(startRows).toBe(6);
    expect(cols).toBe(10);
    const grid = startedGame().state.grid;
    grid.rows.forEach((row, r) => {
      expect(row).toHaveLength(cols);
      for (const cell of row) {
        if (r < startRows) {
          expect(cell).not.toBeNull();
          expect(colours).toContain(cell?.colour);
        } else {
          expect(cell).toBeNull();
        }
      }
    });
    expect(grid.rows.length).toBeGreaterThan(startRows);

    const same = startedGame({}, SEED).state.grid;
    const other = startedGame({}, SEED + 1).state.grid;
    expect(same).toEqual(grid);
    expect(other).not.toEqual(grid);
  });

  describe('GRID_01_HexOffset', () => {
    test.for([0, 1] as const)('shift %i', (shift) => {
      const grid: Grid = {
        shift,
        rows: Array.from({ length: 6 }, () =>
          Array.from({ length: defaultConfig.cols }, () => null),
        ),
      };
      expect(ROW_HEIGHT).toBeCloseTo((32 * Math.sqrt(3)) / 2, 10);
      for (let row = 0; row < 6; row++) {
        const offset = (row + shift) % 2 === 1;
        for (const col of [0, 4, defaultConfig.cols - 1]) {
          const centre = cellCentre(grid, row, col);
          expect(centre.x).toBeCloseTo(16 + col * 32 + (offset ? 16 : 0), 6);
          expect(centre.y).toBeCloseTo(16 + row * ROW_HEIGHT, 6);
        }
      }
      // neighbouring rows are shifted against each other by half a bubble
      expect(Math.abs(cellCentre(grid, 1, 0).x - cellCentre(grid, 0, 0).x)).toBeCloseTo(16, 6);
    });
  });

  describe('SHOT_01_AimClamped', () => {
    const max = defaultConfig.maxAngle;
    test.for([
      { name: 'zero', angle: 0, expected: 0 },
      { name: 'inside', angle: max / 2, expected: max / 2 },
      { name: 'beyond left', angle: -max - 0.5, expected: -max },
      { name: 'beyond right', angle: max + 0.5, expected: max },
    ])('$name', ({ angle, expected }) => {
      const game = startedGame();
      game.aim(angle);
      expect(game.state.angle).toBeCloseTo(expected, 10);
    });
  });

  describe('SHOT_02_BounceWalls', () => {
    test.for([
      { name: 'aimed left', angle: -1, wallX: 16 },
      { name: 'aimed right', angle: 1, wallX: 320 },
    ])('$name', ({ angle, wallX }) => {
      const game = startedGame({ startRows: 0 });
      game.aim(angle);
      expect(game.fire()).toBe(true);
      const start = game.state.flying;
      expect(start).not.toBeNull();
      const { path } = flyUntilLanded(game);
      const samples: Sample[] = [{ x: start?.x ?? 0, y: start?.y ?? 0 }, ...path];
      const stepLength = (defaultConfig.shotSpeed * STEP_MS) / 1000;
      const side = Math.sign(angle);

      const bounce = samples.findIndex(
        (s, i) => i > 0 && Math.sign(s.x - samples[i - 1].x) === -side,
      );
      expect(bounce).toBeGreaterThan(1);

      // steps touching a wall contain a reflection and are folded; the ones
      // between them are straight lines along the angle, mirrored after each wall
      const nearWall = (x: number) => x < 16 + stepLength || x > 320 - stepLength;
      let dir = side;
      let reflected = false;
      for (let i = 1; i < samples.length; i++) {
        const dx = samples[i].x - samples[i - 1].x;
        const dy = samples[i].y - samples[i - 1].y;
        expect(dy).toBeLessThan(0); // always upward
        expect(samples[i].x).toBeGreaterThanOrEqual(16 - 1e-6);
        expect(samples[i].x).toBeLessThanOrEqual(320 + 1e-6);
        if (nearWall(samples[i - 1].x) || nearWall(samples[i].x)) {
          reflected = true;
          continue;
        }
        if (reflected) dir = -dir;
        reflected = false;
        expect(Math.hypot(dx, dy)).toBeCloseTo(stepLength, 3);
        expect(dx / stepLength).toBeCloseTo(dir * Math.abs(Math.sin(angle)), 3);
        expect(dy / stepLength).toBeCloseTo(-Math.cos(angle), 3);
      }
      // the turn happens at the wall
      const turnX = samples[bounce - 1].x;
      expect(Math.abs(turnX - wallX)).toBeLessThanOrEqual(stepLength);
    });
  });

  test('SHOT_03_LandsOnBubble', () => {
    const game = startedGame();
    const before = structuredClone(game.state.grid);
    game.aim(0);
    expect(game.fire()).toBe(true);
    // small steps so the last recorded position is close to the stop point
    const { path, events } = flyUntilLanded(game, 2);
    const grid = game.state.grid;

    const landed = events.filter((e) => e.type === 'landed');
    expect(landed).toHaveLength(1);
    const { row, col } = landed[0] as { row: number; col: number };
    expect(before.rows[row][col]).toBeNull();
    expect(grid.rows[row][col]).not.toBeNull();
    expect(countBubbles(grid)).toBe(countBubbles(before) + 1);

    const stop = path[path.length - 1];
    const tolerance = (defaultConfig.shotSpeed * 2) / 1000 + 1e-6;

    // the bubble it hit: the field bubble nearest to the stop point, in reach
    let hit: Sample | null = null;
    for (let r = 0; r < before.rows.length; r++) {
      for (let c = 0; c < before.rows[r].length; c++) {
        if (!before.rows[r][c]) continue;
        const centre = cellCentre(before, r, c);
        if (!hit || distance(centre, stop) < distance(hit, stop)) hit = centre;
      }
    }
    expect(hit).not.toBeNull();
    expect(distance(hit as Sample, stop)).toBeLessThanOrEqual(32 + tolerance);

    // the landing cell is the nearest free cell and adjacent to that bubble
    const landedCentre = cellCentre(grid, row, col);
    let nearestFree = Number.POSITIVE_INFINITY;
    for (let r = 0; r < before.rows.length; r++) {
      for (let c = 0; c < before.rows[r].length; c++) {
        if (before.rows[r][c]) continue;
        nearestFree = Math.min(nearestFree, distance(cellCentre(before, r, c), stop));
      }
    }
    expect(distance(landedCentre, stop)).toBeLessThanOrEqual(nearestFree + tolerance);
    expect(distance(landedCentre, hit as Sample)).toBeCloseTo(32, 3);
  });

  test('SHOT_03_LandsAtTop', () => {
    const game = startedGame({ startRows: 0 });
    expect(countBubbles(game.state.grid)).toBe(0);
    game.aim(0);
    expect(game.fire()).toBe(true);
    const { path, events } = flyUntilLanded(game, 2);
    const grid = game.state.grid;

    const landed = events.filter((e) => e.type === 'landed');
    expect(landed).toHaveLength(1);
    const { row, col } = landed[0] as { row: number; col: number };
    expect(row).toBe(0);
    expect(grid.rows[0][col]).not.toBeNull();
    expect(countBubbles(grid)).toBe(1);

    const stopX = path[path.length - 1].x;
    const distances = grid.rows[0].map((_, c) => Math.abs(cellCentre(grid, 0, c).x - stopX));
    expect(distances[col]).toBe(Math.min(...distances));
  });
  test('RULE_03_ScoreAfterShot', () => {
    const game = startedGame({ colours: ['pink'], startRows: 1 });
    expect(game.state.score).toBe(0);
    game.aim(0);
    expect(game.fire()).toBe(true);
    const { events } = flyUntilLanded(game);

    const landedAt = events.findIndex((e) => e.type === 'landed');
    const poppedAt = events.findIndex((e) => e.type === 'popped');
    expect(landedAt).toBeGreaterThanOrEqual(0);
    expect(poppedAt).toBeGreaterThan(landedAt);
    const popped = events[poppedAt] as { type: 'popped'; cells: unknown[] };
    expect(popped.cells.length).toBeGreaterThanOrEqual(3);
    expect(game.state.score).toBe(popped.cells.length * defaultConfig.pointsPopped);
  });

  describe('SHOT_04_LoadedFromField', () => {
    const coloursOf = (grid: Grid) =>
      new Set(grid.rows.flat().flatMap((cell) => (cell ? [cell.colour] : [])));
    const angles = [-0.5, 0.3, 0, 0.6, -0.2];

    test.for([1, 2, 3, 4, 5])('seed %i', (seed) => {
      // one row so some colours are missing from the start
      const game = startedGame({ startRows: 1 }, seed);
      let onField = coloursOf(game.state.grid);
      expect(onField.has(game.state.current.colour)).toBe(true);
      expect(onField.has(game.state.next.colour)).toBe(true);

      for (const angle of angles) {
        const formerNext = game.state.next.colour;
        game.aim(angle);
        expect(game.fire()).toBe(true);
        flyUntilLanded(game);
        onField = coloursOf(game.state.grid);
        if (onField.size === 0) break; // a cleared field may load any colour
        expect(onField.has(game.state.current.colour)).toBe(true);
        expect(onField.has(game.state.next.colour)).toBe(true);
        if (onField.has(formerNext)) expect(game.state.current.colour).toBe(formerNext);
      }
    });
  });

  test('SHOT_05_OneInFlight', () => {
    const game = startedGame();
    game.aim(0.2);
    expect(game.fire()).toBe(true);
    game.update(STEP_MS);
    expect(game.state.flying).not.toBeNull();
    const before = structuredClone({
      flying: game.state.flying,
      current: game.state.current,
      next: game.state.next,
    });

    expect(game.fire()).toBe(false);
    expect({
      flying: game.state.flying,
      current: game.state.current,
      next: game.state.next,
    }).toEqual(before);

    flyUntilLanded(game);
    expect(game.fire()).toBe(true);
    expect(game.state.flying).not.toBeNull();
  });
});
