import type { GameState } from '../core/index.ts';
import { controls } from '../input/controls.ts';
import { GAME_TITLE } from '../title.ts';

export interface ScreenHandlers {
  onStart(): void;
  onPause(): void;
  onResume(): void;
}

export interface Screens {
  update(state: GameState, highScore: number, newHighScore?: boolean): void;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  testid?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (testid) node.dataset.testid = testid;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(testid: string, text: string, onClick: () => void): HTMLButtonElement {
  const b = el('button', 'pill', testid, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

function overlay(testid: string, ...children: HTMLElement[]): HTMLElement {
  const box = el('div', 'overlay', testid);
  box.hidden = true;
  const panel = el('div', 'panel');
  panel.append(...children);
  box.append(panel);
  return box;
}

function controlList(): HTMLElement {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const list = el('ul', 'controls');
  for (const c of controls) {
    if ((c.device === 'touch') !== coarse) continue;
    list.append(el('li', '', undefined, `${c.input}: ${c.action}`));
  }
  return list;
}

export function createScreens(root: HTMLElement, handlers: ScreenHandlers): Screens {
  // HUD bar
  const hud = el('div', 'hud');
  hud.hidden = true;
  const scoreItem = el('div', 'hud-item');
  const scoreValue = el('span', 'hud-value', 'hud-score', '0');
  scoreItem.append(el('span', 'hud-label', undefined, 'Score'), scoreValue);
  const timerItem = el('div', 'hud-item hud-timer-item');
  const timerValue = el('span', 'hud-value', 'hud-timer', '0');
  const timerBar = el('div', 'hud-bar');
  const timerFill = el('div', 'hud-bar-fill');
  timerBar.append(timerFill);
  timerItem.append(el('span', 'hud-label', undefined, 'Next row'), timerValue, timerBar);
  const pauseButton = button('pause-button', 'Pause', handlers.onPause);
  pauseButton.classList.add('hud-pause');
  hud.append(scoreItem, timerItem, pauseButton);

  // Overlays
  const title = el('h1', 'title', undefined, GAME_TITLE);
  const startHigh = el('p', 'muted', undefined, '');
  const startButton = button('start-button', 'Play', handlers.onStart);
  const start = overlay('start-screen', title, controlList(), startHigh, startButton);

  const resumeButton = button('resume-button', 'Resume', handlers.onResume);
  const pause = overlay('pause-screen', el('h2', '', undefined, 'Paused'), resumeButton);

  const overScore = el('p', '', 'gameover-score');
  const overHigh = el('p', 'muted', 'gameover-highscore');
  const overNew = el('p', 'new-high', undefined, 'New high score!');
  overNew.hidden = true;
  const againButton = button('again-button', 'Play again', handlers.onStart);
  const over = overlay(
    'gameover-screen',
    el('h2', '', undefined, 'Game over'),
    overScore,
    overHigh,
    overNew,
    againButton,
  );

  root.append(hud, start, pause, over);

  const shown = {
    phase: '',
    score: -1,
    seconds: -1,
    fill: -1,
    high: -1,
    newHigh: false,
  };

  function show(box: HTMLElement, visible: boolean, focus: HTMLElement) {
    if (box.hidden === !visible) return;
    box.hidden = !visible;
    if (visible) focus.focus();
  }

  return {
    update(state, highScore, newHighScore = false) {
      if (state.phase !== shown.phase) {
        shown.phase = state.phase;
        hud.hidden = state.phase === 'ready';
        show(start, state.phase === 'ready', startButton);
        show(pause, state.phase === 'paused', resumeButton);
        show(over, state.phase === 'over', againButton);
      }
      if (state.score !== shown.score) {
        shown.score = state.score;
        scoreValue.textContent = String(state.score);
        overScore.textContent = `Score: ${state.score}`;
      }
      if (highScore !== shown.high) {
        shown.high = highScore;
        startHigh.textContent = `High score: ${highScore}`;
        overHigh.textContent = `High score: ${highScore}`;
      }
      if (newHighScore !== shown.newHigh) {
        shown.newHigh = newHighScore;
        overNew.hidden = !newHighScore;
      }
      const seconds = Math.max(0, Math.ceil(state.rowTimerMs / 1000));
      if (seconds !== shown.seconds) {
        shown.seconds = seconds;
        timerValue.textContent = `${seconds}s`;
      }
      const fill = Math.round(
        Math.min(1, Math.max(0, state.rowTimerMs / state.rowIntervalMs)) * 100,
      );
      if (fill !== shown.fill) {
        shown.fill = fill;
        timerFill.style.width = `${fill}%`;
      }
    },
  };
}
