export interface GameConfig {
  cols: number;
  startRows: number;
  colours: readonly string[]; // ids; hex values live in render
  maxAngle: number; // radians
  keyTurnSpeed: number; // radians per second while an arrow key is held
  shotSpeed: number; // logical units per second
  rowIntervalStartMs: number;
  rowIntervalStepMs: number;
  rowIntervalMinMs: number;
  refillRows: number;
  pointsPopped: number;
  pointsFallen: number;
}

export const defaultConfig: GameConfig = {
  cols: 10,
  startRows: 6,
  colours: ['pink', 'cyan', 'yellow', 'orange', 'violet'],
  maxAngle: (75 * Math.PI) / 180,
  keyTurnSpeed: Math.PI / 2,
  shotSpeed: 900,
  rowIntervalStartMs: 20000,
  rowIntervalStepMs: 500,
  rowIntervalMinMs: 8000,
  refillRows: 4,
  pointsPopped: 10,
  pointsFallen: 20,
};
