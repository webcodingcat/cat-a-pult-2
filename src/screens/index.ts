import type { GameState } from '../core/index.ts';

export interface ScreenHandlers {
  onStart(): void;
  onPause(): void;
  onResume(): void;
}

export interface Screens {
  update(state: GameState, highScore: number): void;
}

export function createScreens(root: HTMLElement, _handlers: ScreenHandlers): Screens {
  const item = document.createElement('div');
  item.className = 'hud-item hud-score-item';
  const label = document.createElement('span');
  label.className = 'hud-label';
  label.textContent = 'Score';
  const value = document.createElement('span');
  value.className = 'hud-value';
  value.dataset.testid = 'hud-score';
  value.textContent = '0';
  item.append(label, value);
  root.append(item);

  let shown = 0;
  return {
    update(state) {
      if (state.score === shown) return;
      shown = state.score;
      value.textContent = String(shown);
    },
  };
}
