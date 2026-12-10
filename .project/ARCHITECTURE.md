# ARCHITECTURE: Cat-a-pult 2

<!-- What other components build on: components, interfaces and their
     meaning, data schema, formats, flows. How a component works inside
     (timeouts, step orders, retries, workarounds) goes into code comments.
     Every phase reads this file. -->

## Overview

The game is a static page without a server. A pure game core holds the whole
state of a round and advances it in fixed time steps; it knows neither the
browser nor the canvas and gets its randomness from a seeded generator.
Around it sit thin adapters: the renderer draws the state onto a canvas, the
input adapter turns mouse, keyboard and touch into the commands aim and
fire, the screens show start, HUD, pause and game over as DOM elements, and
the storage keeps the high score. The app wires them together and runs the
loop.

## Coordinates

All game logic uses one logical field, independent of the screen:

- Field: 336 wide, 600 high, origin top left, y downward.
- Bubble diameter `d` = 32, radius 16. Row height `d * sqrt(3) / 2`.
- 10 columns. The centre of cell (row, col) is
  `x = 16 + col * 32 + (offset(row) ? 16 : 0)`, `y = 16 + row * rowHeight`.
- `offset(row)` is `(row + grid.shift) % 2 === 1`. Adding a row at the top
  moves every bubble one row down and flips `grid.shift`, so every bubble
  keeps its horizontal position and the half-bubble offset holds.
- Loss line at `y = 432`; cannon pivot at `(168, 552)`.
- Angles are radians measured from straight up, positive to the right,
  clamped to `[-maxAngle, +maxAngle]`.

## Components

### config (`src/config.ts`)

- Purpose: every tuning value in one place.
- Interface: `export const defaultConfig: GameConfig` and the type

  ```ts
  interface GameConfig {
    cols: number;              // 10
    startRows: number;         // 6
    colours: readonly string[];// ids, e.g. 'pink'; hex values live in render
    maxAngle: number;          // 75 degrees in radians
    shotSpeed: number;         // 900 logical units per second
    rowIntervalStartMs: number;// 20000
    rowIntervalStepMs: number; // 500 shorter after every added row
    rowIntervalMinMs: number;  // 8000
    refillRows: number;        // 4 rows when the field is cleared
    pointsPopped: number;      // 10 per popped bubble
    pointsFallen: number;      // 20 per fallen bubble
    keyTurnSpeed: number;      // 90 degrees per second in radians, arrow keys
  }
  ```

- Depends on: nothing

### core (`src/core/`)

- Purpose: rules and state of a round. No DOM, no canvas, no timers, no
  `Math.random`.
- Interface (`src/core/index.ts`):

  ```ts
  type Phase = 'ready' | 'playing' | 'paused' | 'over';
  interface Bubble { kind: 'normal'; colour: string }
  interface Grid {
    shift: 0 | 1;
    rows: (Bubble | null)[][];   // rows[0] is the top row, each of length cols
  }
  interface Flying { bubble: Bubble; x: number; y: number; vx: number; vy: number }
  interface GameState {
    phase: Phase;
    grid: Grid;
    angle: number;
    current: Bubble;
    next: Bubble;
    flying: Flying | null;
    score: number;
    rowIntervalMs: number;       // length of the running interval
    rowTimerMs: number;          // time left until the next row
    elapsedMs: number;
  }
  type GameEvent =
    | { type: 'fired' }
    | { type: 'landed'; row: number; col: number }
    | { type: 'popped'; cells: { row: number; col: number; colour: string }[] }
    | { type: 'fell'; cells: { row: number; col: number; colour: string }[] }
    | { type: 'rowAdded' }
    | { type: 'over' };

  interface Game {
    readonly state: Readonly<GameState>;
    start(): void;               // ready | over -> playing, new round
    aim(angle: number): void;    // clamped; ignored unless playing
    fire(): boolean;             // false while a bubble flies or not playing
    pause(): void;
    resume(): void;
    update(dtMs: number): GameEvent[]; // advances only while playing
  }
  function createGame(config: GameConfig, seed: number): Game;
  ```

  Helpers exported for render and input: `cellCentre(grid, row, col)`,
  `FIELD` (`{ width: 336, height: 600, lossLineY: 432, cannon: {x, y},
  bubbleRadius: 16 }`), `ROW_HEIGHT`, and `GRID_ROWS` (22: the grid holds
  enough rows to reach the bottom of the field from the start).
  `src/core/random.ts` exports `createRandom(seed): () => number`
  (mulberry32), the only source of randomness in core.
  `src/core/rules.ts` (re-exported from the index) holds the pure rules on
  a grid: `neighbours`, `findGroup`, `findFloating`, `coloursOnField`,
  `pickBubble`, `resolveLanding` (returns a `Resolution` of popped and
  fallen `Cell`s and points) and `reloadColours`.
- `update` moves the flying bubble in sub-steps small enough not to skip a
  cell, so the result does not depend on the frame rate.
- Depends on: config

### render (`src/render/`)

- Purpose: draws state and animations onto the canvas.
- Interface: `createRenderer(canvas: HTMLCanvasElement): Renderer` with
  `resize()` (reads the canvas' CSS size and `devicePixelRatio`, rebuilds
  the bubble sprites), `draw(state: GameState, events: GameEvent[], dtMs:
  number)`, and `toField(clientX, clientY): { x: number; y: number }`.
  `src/render/palette.ts` exports `palette: Record<string, string>` (colour
  id to hex) and `background: string`; `src/render/contrast.ts` exports the
  pure functions `contrastRatio(a, b)` and `colourDistance(a, b)` (OKLab) and the
  thresholds `MIN_COLOUR_DISTANCE` (0.2) and `MIN_CONTRAST` (4).
  `src/render/animations.ts` is internal to the renderer: `createAnimations()`
  returns `add(events, grid)`, `advance(dtMs)` and `frame(reducedMotion)` with
  the running pops, falls and the row-slide offset (`POP_MS`, `FALL_MS`,
  `SLIDE_MS`).
- Bubbles with their glow are pre-rendered once per colour on an offscreen
  canvas; no `shadowBlur` in the frame loop.
- The renderer draws the current bubble in the cannon and the next bubble
  beside it; the next bubble is not a DOM element.
- Depends on: core (types, `FIELD`, `cellCentre`), config

### input (`src/input/`)

- Purpose: turns Pointer Events and keys into `aim` and `fire`.
- Interface: `attachInput(canvas, game, renderer, handlers: {
  onPauseToggle(): void }, maxAngle?: number, keyTurnSpeed?: number): () => void`
  (returns the detach function; `maxAngle` and `keyTurnSpeed` default to the
  config values).
  `src/input/controls.ts` exports `controls`, the list of all controls
  with device (`mouse | keyboard | touch`), input and action; the start
  screen reads it. The pure function `angleFromPoint(x, y, maxAngle?): number` maps a
  field point to the clamped cannon angle (`src/input/angle.ts`); the pure
  function `turnAngle` (`src/input/turn.ts`) gives the angle after a frame of
  held arrow keys, clamped to `maxAngle`.
- Mouse: move aims, click fires. Touch: pointer down and move aim, pointer
  up fires. Keys: ArrowLeft and ArrowRight turn, Space fires, `P` or Escape
  calls `onPauseToggle`. Input never changes the phase itself.
- `setPointerCapture` must not break the handler when it throws: it does
  for the synthetic pointer events of the tests (E2).
- `touch-action: none` and `overscroll-behavior: none` apply to the whole
  page root, not only to the canvas, because the field is centred with
  margins.
- Depends on: core, render (`toField`)

### screens (`src/screens/`)

- Purpose: start screen, HUD, pause and game-over screen as DOM elements
  in the game area: the HUD in its strip above the canvas, the overlays over
  strip and canvas, by the rules of UI-SPEC.md.
- Interface: `createScreens(root: HTMLElement, handlers: { onStart(): void;
  onPause(): void; onResume(): void })` with `update(state: GameState,
  highScore: number, newHighScore?: boolean)`; `newHighScore` shows
  "New high score!" on the game-over screen. Elements carry stable `data-testid` attributes:
  `start-screen`, `start-button`, `hud-score`, `hud-timer`,
  `pause-button`, `pause-screen`, `resume-button`, `gameover-screen`,
  `gameover-score`, `gameover-highscore`, `again-button`.
- The screens only show what `state.phase` says; the app owns the phase
  changes (`onStart` calls `game.start()`, pause button and pause key
  toggle `game.pause()` and `game.resume()`).
- The start screen shows the touch controls when
  `matchMedia('(pointer: coarse)')` matches, otherwise mouse and keyboard.
- Depends on: core (types), input (`controls`)

### storage (`src/storage.ts`)

- Purpose: keeps the high score.
- Interface: `loadHighScore(): number`, `saveHighScore(score: number):
  void`. Stored in localStorage under the key `cat-a-pult-2.highscore` as a
  decimal integer; an unreadable or missing value counts as 0; without
  usable storage the value lives in memory for the session.
- Depends on: nothing

### app (`src/main.ts`, `index.html`)

- Purpose: wires the components and runs the loop: `requestAnimationFrame`
  with an accumulator that calls `game.update(1000 / 60)` in fixed steps.
- A round starts only from the start or game-over screen, through
  `onStart`; on load the game waits in `ready`.
- The `.field` box is the game area and carries the layout size: a HUD
  strip of `HUD_STRIP_PX` (64 px, mirrored as `--hud-strip` in the CSS) on
  top and the 336:600 canvas below it; the screens get this box as `root`.
  The browser tests find the game area by `.field` and the playing field by
  `canvas`.
- Test mode: with `?test` in the URL the seed comes from `seed=<int>`,
  config values may be overridden by query parameters of the same name
  (for example `rowIntervalStartMs=500`), and `window.__catapult = {
  state(): GameState }` is exposed for end-to-end tests (its type and the
  global declaration live in `src/testHook.ts`). Without `?test`
  the seed is taken from the clock and nothing is exposed.
- Depends on: all

## Extension to the target vision

- Sound with a mute switch: a further adapter `src/sound/` that receives the
  `GameEvent[]` of every update, like the renderer does; the mute setting
  goes through `storage` under a second key. The core does not change.
- Richer effects: more drawing in `render` from the same events.

Kept cheap, though not part of the target vision: `Bubble.kind` allows
special bubbles, and `GameConfig` allows difficulty settings.

## Verified assumptions

Details and how to repeat each check: `research/EXPERIMENTS.md`.

- TypeScript 7.0.2 works with Vite 8.4.2, Vitest 5.1.2, Playwright 1.65.2
  and Biome 2.6.10: confirmed (E1, on Node 26; repeated on Node 24 by
  the setup). None of them loads the
  TypeScript JS API.
- A touch drag can be tested end to end: confirmed with limits (E2). On
  Chromium with a Pixel profile, real touch input through CDP
  `Input.dispatchTouchEvent` proves aim, shot, no scroll and no zoom. On
  WebKit with an iPhone profile only synthetic Pointer Events and the
  computed CSS can be checked; `page.touchscreen` can only tap. Real
  scrolling behaviour of iOS Safari is part of the manual check UI-07.
- The end-to-end tests run against `vite build && vite preview` under
  `/cat-a-pult-2/`: confirmed (E3). Tests navigate with relative URLs
  (`./?test&seed=1`).
- The project runs on Node.js 24, the default on the user's machine (E4).
