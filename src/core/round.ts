import type { GameConfig } from '../config.ts';
import { addRows, crossesLossLine } from './grid.ts';
import type { GameEvent, GameState } from './types.ts';

// Counts the row timer down; when it ends a new row is added and the interval
// shrinks. Returns true when the new row ended the round.
export function tickRowTimer(
  state: GameState,
  config: GameConfig,
  random: () => number,
  dtMs: number,
  events: GameEvent[],
): boolean {
  state.elapsedMs += dtMs;
  state.rowTimerMs -= dtMs;
  if (state.rowTimerMs > 0) return false;
  addRows(state.grid, 1, config, random);
  events.push({ type: 'rowAdded' });
  state.rowIntervalMs = Math.max(
    config.rowIntervalMinMs,
    state.rowIntervalMs - config.rowIntervalStepMs,
  );
  state.rowTimerMs += state.rowIntervalMs;
  return checkLoss(state, events);
}

export function checkLoss(state: GameState, events: GameEvent[]): boolean {
  if (!crossesLossLine(state.grid)) return false;
  state.phase = 'over';
  state.flying = null;
  events.push({ type: 'over' });
  return true;
}
