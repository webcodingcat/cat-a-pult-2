import type { GameConfig } from '../config.ts';
import { addRows, cellCentre, FIELD, nearestFreeCell } from './grid.ts';
import { checkLoss, tickRowTimer } from './round.ts';
import { pickBubble, reloadColours, resolveLanding } from './rules.ts';
import type { GameEvent, GameState } from './types.ts';

const LEFT = FIELD.bubbleRadius;
const RIGHT = FIELD.width - FIELD.bubbleRadius;
const TOUCH = FIELD.bubbleRadius * 2;
const MAX_SUB_STEP = FIELD.bubbleRadius / 4;

export function aim(state: GameState, config: GameConfig, angle: number): void {
  if (state.phase !== 'playing') return;
  state.angle = Math.max(-config.maxAngle, Math.min(config.maxAngle, angle));
}

export function fire(state: GameState, config: GameConfig, random: () => number): boolean {
  if (state.phase !== 'playing' || state.flying) return false;
  state.flying = {
    bubble: state.current,
    x: FIELD.cannon.x,
    y: FIELD.cannon.y,
    vx: Math.sin(state.angle) * config.shotSpeed,
    vy: -Math.cos(state.angle) * config.shotSpeed,
  };
  state.current = state.next;
  state.next = pickBubble(state.grid, config, random);
  return true;
}

// Finds the closest field bubble centre within touching distance.
function touched(state: GameState, x: number, y: number): { x: number; y: number } | null {
  let hit: { x: number; y: number } | null = null;
  let best = TOUCH;
  const { grid } = state;
  for (let row = 0; row < grid.rows.length; row++) {
    for (let col = 0; col < grid.rows[row].length; col++) {
      if (!grid.rows[row][col]) continue;
      const c = cellCentre(grid, row, col);
      const d = Math.hypot(c.x - x, c.y - y);
      if (d <= best) {
        best = d;
        hit = c;
      }
    }
  }
  return hit;
}

export function step(
  state: GameState,
  config: GameConfig,
  random: () => number,
  dtMs: number,
  events: GameEvent[],
): void {
  if (state.phase !== 'playing') return;
  if (tickRowTimer(state, config, random, dtMs, events)) return;
  if (!state.flying) return;
  const flying = { ...state.flying }; // new object per step: earlier snapshots stay valid
  state.flying = flying;
  const dist = (Math.hypot(flying.vx, flying.vy) * dtMs) / 1000;
  const n = Math.max(1, Math.ceil(dist / MAX_SUB_STEP));
  const dt = dtMs / 1000 / n;
  for (let i = 0; i < n; i++) {
    flying.x += flying.vx * dt;
    flying.y += flying.vy * dt;
    if (flying.x < LEFT) {
      flying.x = 2 * LEFT - flying.x;
      flying.vx = -flying.vx;
    } else if (flying.x > RIGHT) {
      flying.x = 2 * RIGHT - flying.x;
      flying.vx = -flying.vx;
    }
    const hit = touched(state, flying.x, flying.y);
    if (!hit && flying.y > FIELD.bubbleRadius) continue;
    const cell = nearestFreeCell(state.grid, flying.x, flying.y, hit ?? undefined);
    state.flying = null;
    if (cell) {
      state.grid.rows[cell.row][cell.col] = flying.bubble;
      events.push({ type: 'landed', row: cell.row, col: cell.col });
      const res = resolveLanding(state.grid, cell.row, cell.col, config);
      state.score += res.points;
      if (res.popped.length > 0) events.push({ type: 'popped', cells: res.popped });
      if (res.fell.length > 0) events.push({ type: 'fell', cells: res.fell });
      if (!state.grid.rows.some((row) => row.some((cell) => cell !== null))) {
        addRows(state.grid, config.refillRows, config, random);
      }
      reloadColours(state, config, random);
      checkLoss(state, events);
    }
    return;
  }
}
