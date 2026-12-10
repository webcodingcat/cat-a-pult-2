import type { GameConfig } from '../config.ts';
import { createGrid, randomBubble } from './grid.ts';
import { createRandom } from './random.ts';
import { pickBubble } from './rules.ts';
import { aim, fire, step } from './shot.ts';
import type { Game, GameEvent, GameState } from './types.ts';

export { cellCentre, createGrid, FIELD, GRID_ROWS, offset, ROW_HEIGHT } from './grid.ts';
export { createRandom } from './random.ts';
export * from './rules.ts';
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

  const pending: GameEvent[] = [];

  return {
    state,
    start() {
      if (state.phase !== 'ready' && state.phase !== 'over') return;
      state.grid = createGrid(config, random);
      state.current = pickBubble(state.grid, config, random);
      state.next = pickBubble(state.grid, config, random);
      state.angle = 0;
      state.flying = null;
      state.score = 0;
      state.rowIntervalMs = config.rowIntervalStartMs;
      state.rowTimerMs = config.rowIntervalStartMs;
      state.elapsedMs = 0;
      state.phase = 'playing';
    },
    aim: (angle) => aim(state, config, angle),
    fire() {
      const fired = fire(state, config, random);
      if (fired) pending.push({ type: 'fired' });
      return fired;
    },
    pause() {
      if (state.phase === 'playing') state.phase = 'paused';
    },
    resume() {
      if (state.phase === 'paused') state.phase = 'playing';
    },
    update(dtMs): GameEvent[] {
      const events = pending.splice(0);
      step(state, config, random, dtMs, events);
      return events;
    },
  };
}
