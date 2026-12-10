import type { GameConfig } from '../config.ts';
import { offset } from './grid.ts';
import type { Bubble, CellRef, GameState, Grid } from './types.ts';

export interface Cell {
  row: number;
  col: number;
}

export interface Resolution {
  popped: CellRef[];
  fell: CellRef[];
  points: number;
}

export function neighbours(grid: Grid, row: number, col: number): Cell[] {
  const side = offset(grid, row) ? 1 : -1; // the diagonal column on adjacent rows
  const candidates: Cell[] = [
    { row, col: col - 1 },
    { row, col: col + 1 },
    { row: row - 1, col },
    { row: row - 1, col: col + side },
    { row: row + 1, col },
    { row: row + 1, col: col + side },
  ];
  return candidates.filter(
    (c) => c.row >= 0 && c.row < grid.rows.length && c.col >= 0 && c.col < grid.rows[c.row].length,
  );
}

export function findGroup(grid: Grid, row: number, col: number): Cell[] {
  const start = grid.rows[row]?.[col];
  if (!start) return [];
  const seen = new Set<number>([row * 1000 + col]);
  const group: Cell[] = [{ row, col }];
  for (let i = 0; i < group.length; i++) {
    for (const n of neighbours(grid, group[i].row, group[i].col)) {
      const key = n.row * 1000 + n.col;
      if (seen.has(key) || grid.rows[n.row][n.col]?.colour !== start.colour) continue;
      seen.add(key);
      group.push(n);
    }
  }
  return group;
}

export function findFloating(grid: Grid): Cell[] {
  const linked = new Set<number>();
  const queue: Cell[] = [];
  grid.rows[0]?.forEach((cell, col) => {
    if (cell) {
      linked.add(col);
      queue.push({ row: 0, col });
    }
  });
  for (let i = 0; i < queue.length; i++) {
    for (const n of neighbours(grid, queue[i].row, queue[i].col)) {
      const key = n.row * 1000 + n.col;
      if (linked.has(key) || !grid.rows[n.row][n.col]) continue;
      linked.add(key);
      queue.push(n);
    }
  }
  const floating: Cell[] = [];
  grid.rows.forEach((cells, row) => {
    cells.forEach((cell, col) => {
      if (cell && !linked.has(row * 1000 + col)) floating.push({ row, col });
    });
  });
  return floating;
}

export function coloursOnField(grid: Grid): string[] {
  const colours = new Set<string>();
  for (const cells of grid.rows) for (const cell of cells) if (cell) colours.add(cell.colour);
  return [...colours];
}

export function pickBubble(grid: Grid, config: GameConfig, random: () => number): Bubble {
  const present = coloursOnField(grid);
  const pool = present.length > 0 ? present : config.colours;
  return { kind: 'normal', colour: pool[Math.floor(random() * pool.length)] };
}

function take(grid: Grid, cells: Cell[]): CellRef[] {
  return cells.map(({ row, col }) => {
    const colour = (grid.rows[row][col] as Bubble).colour;
    grid.rows[row][col] = null;
    return { row, col, colour };
  });
}

export function resolveLanding(
  grid: Grid,
  row: number,
  col: number,
  config: GameConfig,
): Resolution {
  const group = findGroup(grid, row, col);
  if (group.length < 3) return { popped: [], fell: [], points: 0 };
  const popped = take(grid, group);
  const fell = take(grid, findFloating(grid));
  return {
    popped,
    fell,
    points: popped.length * config.pointsPopped + fell.length * config.pointsFallen,
  };
}

export function reloadColours(state: GameState, config: GameConfig, random: () => number): void {
  const present = coloursOnField(state.grid);
  if (present.length === 0) return;
  if (!present.includes(state.current.colour))
    state.current = pickBubble(state.grid, config, random);
  if (!present.includes(state.next.colour)) state.next = pickBubble(state.grid, config, random);
}
