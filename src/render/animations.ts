import { cellCentre, type GameEvent, type Grid, ROW_HEIGHT } from '../core/index.ts';

export const POP_MS = 150;
export const FALL_MS = 400;
export const SLIDE_MS = 200;

const POP_SCALE = 1.4;
const FALL_DISTANCE = 120;

export interface AnimatedBubble {
  colour: string;
  x: number;
  y: number;
  scale: number;
  alpha: number;
}

export interface Animations {
  add(events: readonly GameEvent[], grid: Readonly<Grid>): void;
  advance(dtMs: number): void;
  frame(reducedMotion: boolean): { bubbles: AnimatedBubble[]; slideOffset: number };
}

interface Running {
  kind: 'pop' | 'fall';
  colour: string;
  x: number;
  y: number;
  age: number;
}

export function createAnimations(): Animations {
  let running: Running[] = [];
  let slideAge = SLIDE_MS; // finished

  return {
    add(events, grid) {
      for (const event of events) {
        if (event.type === 'popped' || event.type === 'fell') {
          const kind = event.type === 'popped' ? 'pop' : 'fall';
          for (const cell of event.cells) {
            const { x, y } = cellCentre(grid, cell.row, cell.col);
            running.push({ kind, colour: cell.colour, x, y, age: 0 });
          }
        } else if (event.type === 'rowAdded') {
          slideAge = 0;
        }
      }
    },
    advance(dtMs) {
      for (const a of running) a.age += dtMs;
      running = running.filter((a) => a.age < (a.kind === 'pop' ? POP_MS : FALL_MS));
      slideAge = Math.min(SLIDE_MS, slideAge + dtMs);
    },
    frame(reducedMotion) {
      const bubbles = running.map((a) => {
        const t = Math.min(1, a.age / (a.kind === 'pop' ? POP_MS : FALL_MS));
        const alpha = 1 - t;
        if (reducedMotion) return { colour: a.colour, x: a.x, y: a.y, scale: 1, alpha };
        if (a.kind === 'pop') {
          return { colour: a.colour, x: a.x, y: a.y, scale: 1 + (POP_SCALE - 1) * t, alpha };
        }
        return { colour: a.colour, x: a.x, y: a.y + FALL_DISTANCE * t * t, scale: 1, alpha };
      });
      const k = 1 - slideAge / SLIDE_MS;
      const slideOffset = reducedMotion ? 0 : ROW_HEIGHT * k * k * k; // ease out
      return { bubbles, slideOffset };
    },
  };
}
