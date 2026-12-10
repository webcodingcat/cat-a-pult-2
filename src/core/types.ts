export type Phase = 'ready' | 'playing' | 'paused' | 'over';

export interface Bubble {
  kind: 'normal';
  colour: string;
}

export interface Grid {
  shift: 0 | 1;
  rows: (Bubble | null)[][]; // rows[0] is the top row, each of length cols
}

export interface Flying {
  bubble: Bubble;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface GameState {
  phase: Phase;
  grid: Grid;
  angle: number;
  current: Bubble;
  next: Bubble;
  flying: Flying | null;
  score: number;
  rowIntervalMs: number;
  rowTimerMs: number;
  elapsedMs: number;
}

export interface CellRef {
  row: number;
  col: number;
  colour: string;
}

export type GameEvent =
  | { type: 'fired' }
  | { type: 'landed'; row: number; col: number }
  | { type: 'popped'; cells: CellRef[] }
  | { type: 'fell'; cells: CellRef[] }
  | { type: 'rowAdded' }
  | { type: 'over' };

export interface Game {
  readonly state: Readonly<GameState>;
  start(): void;
  aim(angle: number): void;
  fire(): boolean;
  pause(): void;
  resume(): void;
  update(dtMs: number): GameEvent[];
}
