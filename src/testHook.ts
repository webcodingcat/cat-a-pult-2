import type { GameState } from './core/index.ts';

export interface CatapultTestHook {
  state(): GameState;
}

declare global {
  interface Window {
    __catapult?: CatapultTestHook;
  }
}
