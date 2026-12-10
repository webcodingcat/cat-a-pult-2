import type { GameConfig } from '../config.ts';
import { createGrid, randomBubble } from './grid.ts';
import { createRandom } from './random.ts';
import type { Game, GameEvent, GameState } from './types.ts';

export { cellCentre, createGrid, FIELD, GRID_ROWS, offset, ROW_HEIGHT } from './grid.ts';
export { createRandom } from './random.ts';
export type * from './types.ts';

export function createGame(config: GameConfig, seed: number): Game {
  const random = createRandom(seed);
  const state: GameState = {
    phase: 'ready',
    grid: { shift: 0, rows: [] },
    angle: 0,
    current: randomBubble(config, random),
    next: randomBubble(config, random),
    flying: null,
    score: 0,
    rowIntervalMs: config.rowIntervalStartMs,
    rowTimerMs: config.rowIntervalStartMs,
    elapsedMs: 0,
  };

  return {
    state,
    start() {
      state.grid = createGrid(config, random);
      state.current = randomBubble(config, random);
      state.next = randomBubble(config, random);
      state.angle = 0;
      state.flying = null;
      state.score = 0;
      state.rowIntervalMs = config.rowIntervalStartMs;
      state.rowTimerMs = config.rowIntervalStartMs;
      state.elapsedMs = 0;
      state.phase = 'playing';
    },
    // filled by 01-02
    aim() {},
    fire() {
      return false;
    },
    pause() {},
    resume() {},
    update(): GameEvent[] {
      return [];
    },
  };
}
