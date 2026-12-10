import { defaultConfig, type GameConfig } from './config.ts';
import { createGame } from './core/index.ts';
import { attachInput } from './input/index.ts';
import { createRenderer } from './render/index.ts';
import { createScreens } from './screens/index.ts';
import { loadHighScore, saveHighScore } from './storage.ts';
import './style.css';
import './testHook.ts';
import { GAME_TITLE } from './title.ts';

document.title = GAME_TITLE;

const STEP_MS = 1000 / 60;
const MAX_FRAME_MS = 250;
const RATIO = 336 / 600;

const params = new URLSearchParams(location.search);
const testMode = params.has('test');

const config: GameConfig = { ...defaultConfig };
let seed = Date.now() % 2147483647;
if (testMode) {
  const s = Number(params.get('seed'));
  if (params.has('seed') && Number.isInteger(s)) seed = s;
  for (const key of Object.keys(defaultConfig) as (keyof GameConfig)[]) {
    const raw = params.get(key);
    if (raw !== null && raw !== '' && typeof defaultConfig[key] === 'number') {
      const value = Number(raw);
      if (Number.isFinite(value)) (config[key] as number) = value;
    }
  }
}

const app = document.getElementById('app') as HTMLElement;
const area = document.createElement('div');
area.className = 'area';
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-label', 'Cat-a-pult 2 playing field');
canvas.setAttribute('role', 'img');
const field = document.createElement('div');
field.className = 'field';
field.append(canvas);
area.append(field);
app.append(area);

const game = createGame(config, seed);
const renderer = createRenderer(canvas);
let highScore = loadHighScore();
let newHighScore = false;

function start() {
  newHighScore = false;
  game.start();
  screens.update(game.state, highScore, newHighScore);
}
function pause() {
  if (game.state.phase === 'playing') game.pause();
}
function resume() {
  if (game.state.phase === 'paused') game.resume();
}
function togglePause() {
  if (game.state.phase === 'playing') game.pause();
  else if (game.state.phase === 'paused') game.resume();
}

const screens = createScreens(field, { onStart: start, onPause: pause, onResume: resume });

function layout() {
  const w = area.clientWidth;
  const h = area.clientHeight;
  const width = Math.max(1, Math.floor(Math.min(w, h * RATIO)));
  field.style.width = `${width}px`;
  field.style.height = `${Math.round(width / RATIO)}px`;
  renderer.resize();
}
window.addEventListener('resize', layout);
layout();

attachInput(canvas, game, renderer, { onPauseToggle: togglePause }, config.maxAngle);
if (testMode) window.__catapult = { state: () => game.state };

let last = performance.now();
let acc = 0;
function frame(now: number) {
  acc += Math.min(now - last, MAX_FRAME_MS);
  last = now;
  while (acc >= STEP_MS) {
    const events = game.update(STEP_MS);
    if (events.some((e) => e.type === 'over') && game.state.score > highScore) {
      highScore = game.state.score;
      newHighScore = true;
      saveHighScore(highScore);
    }
    renderer.draw(game.state, events, STEP_MS);
    acc -= STEP_MS;
  }
  screens.update(game.state, highScore, newHighScore);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
