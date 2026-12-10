# Cat-a-pult 2

A small neon bubble shooter for the browser: aim the cannon, fire, and pop
groups of three or more bubbles of the same colour before the rows reach
the bottom. It runs on desktop and phone browsers as a static page.

Play it at https://webcodingcat.github.io/cat-a-pult-2/ (available once the
first release tag has been deployed).

Press Play on the start screen to begin a round. The start screen lists the
controls of the device in use: touch on a phone or tablet, mouse and keyboard
otherwise.

## How to play

The cannon is a cat head drawn in outline; it turns to follow your aim. The
bubble in its mouth is the one you fire, and a dashed line shows the way. The
next bubble waits to the left. Both always have a colour that is still on
the field.

- A landed bubble that touches two or more bubbles of its colour pops
  together with them (a group of three or more).
- Bubbles that no longer hang, through other bubbles, from the top row fall
  and vanish too.
- Each popped bubble scores 10 points, each fallen bubble 20. The score
  shows in the top-left corner. A shot that pops nothing scores nothing.
- You cannot fire while a bubble is in flight.
- Every 20 seconds a new row of bubbles appears at the top and pushes the
  field down; the "Next row" bar counts down to it. The interval shrinks by
  half a second with every row, down to 8 seconds.
- The round is over when a bubble reaches the loss line above the cannon.
  The game-over screen shows your score and the high score, which the browser
  keeps between visits (or for the current page only if storage is blocked).
  "Play again" starts a new round.
- Clearing the whole field adds four fresh rows at once.
- The Pause button or the keys P and Escape pause the round; the timer stops
  until you resume.

| Device   | Control                      | Action           |
| -------- | ---------------------------- | ---------------- |
| Mouse    | Move the mouse               | Aim the cannon   |
| Mouse    | Click                        | Fire             |
| Keyboard | Left and Right arrow keys    | Aim the cannon   |
| Keyboard | Space                        | Fire             |
| Keyboard | P or Escape                  | Pause and resume |
| Touch    | Drag a finger over the field | Aim the cannon   |
| Touch    | Lift the finger              | Fire             |
| Touch    | Pause button                 | Pause and resume |

Popped bubbles swell and fade, fallen bubbles drop and fade, and a new row
slides in from above. If your system asks for reduced motion
(`prefers-reduced-motion`), bubbles only fade and nothing moves or scales.

Holding an arrow key turns the cannon at a steady speed (90 degrees per
second, `keyTurnSpeed` in `src/config.ts`) up to the same limit as the mouse.
On a phone the page does not scroll or zoom while you play.

## Prerequisites and setup

- [Node.js](https://nodejs.org/) 24 or newer with npm (`.nvmrc` names the
  version for nvm users)
- For the browser tests: the Playwright browsers

```bash
npm install
npx playwright install
```

## Scripts

| Command             | What it does                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Starts the development server; the game is served under `/cat-a-pult-2/`                                                  |
| `npm run build`     | Checks the types and builds the static page into `dist/`                                                                  |
| `npm run preview`   | Serves the built page from `dist/`                                                                                        |
| `npm run typecheck` | Checks the types without building                                                                                         |
| `npm run lint`      | Checks code style and lint rules with Biome                                                                               |
| `npm run format`    | Applies Biome's formatting and safe fixes                                                                                 |
| `npm test`          | Runs the unit tests with Vitest                                                                                           |
| `npm run test:e2e`  | Builds the game and runs the browser tests with Playwright in Chromium, Firefox and WebKit, on desktop and phone profiles |

To try the game on a phone in the same Wi-Fi, start the server with
`npm run dev -- --host` (or `npm run preview -- --host` after a build) and
open the "Network" address it prints, followed by `/cat-a-pult-2/`, on the
phone.

## Releases

Pushing a tag of the form `vX.Y.Z` (for example `v1.0.0`) runs the Deploy
workflow (`.github/workflows/deploy.yml`): it installs, builds and publishes
`dist/` to GitHub Pages. To publish an existing version tag again, start
the workflow by hand on that tag: `gh workflow run deploy.yml --ref vX.Y.Z`
(a run on a branch is refused, because only tags may deploy). The repository needs Pages enabled with the source "GitHub
Actions"; the `github-pages` environment must allow the tag pattern `v*`.

## Structure

- `src/core/` the game rules (grid, shot flight, landing, popping and falling in `rules.ts`, the row timer and loss in `round.ts`) without any browser code
- `src/input/` mouse, keyboard and touch input (`turn.ts` for key turning) and the list of controls (`controls.ts`)
- `src/render/` canvas drawing (neon field, cat cannon), the colour palette with its contrast check (`contrast.ts`), and the pop, fall and row-slide animations (`animations.ts`, pure and independent of the canvas)
- `src/screens/` the HUD (score, next-row timer, pause button) and the start, pause and game-over screens
- `src/storage.ts` the high score in `localStorage`
- `src/config.ts` the tunable game settings
- `src/main.ts` wires the parts and runs the frame loop (fixed game steps, one draw per animation frame); `src/style.css` the page layout
- `.github/workflows/deploy.yml` the release deployment to GitHub Pages
- `e2e/` the browser tests; unit tests sit next to the code (`*.test.ts`)

## Licence

[MIT](LICENSE)
