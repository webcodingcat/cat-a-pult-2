# Development

## Prerequisites and setup

- [Node.js](https://nodejs.org/) 24 or newer with npm (`.nvmrc` names the
  version for nvm users)
- For the browser tests and the screenshot: the Playwright browsers

```bash
npm install
npx playwright install
```

## Scripts

| Command              | What it does                                                             |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run dev`        | Starts the development server; the game is served under `/cat-a-pult-2/` |
| `npm run build`      | Checks the types and builds the static page into `dist/`                 |
| `npm run preview`    | Serves the built page from `dist/`                                       |
| `npm run typecheck`  | Checks the types without building                                        |
| `npm run lint`       | Checks code style and lint rules with Biome                              |
| `npm run format`     | Applies Biome's formatting and safe fixes                                |
| `npm test`           | Runs the unit tests with Vitest                                          |
| `npm run test:e2e`   | Builds the game and runs the browser tests with Playwright               |
| `npm run screenshot` | Builds the game and renews `docs/screenshot.png`                         |

## Tests

- Unit tests (seconds): `npm test`; one file or directory:
  `npx vitest run src/core`; by name: `npx vitest run -t "<name>"`. They sit
  next to the code as `*.test.ts`.
- End-to-end tests: `npm run test:e2e`. They build the game, serve it with
  `vite preview` on port 4173 and run in five profiles: chromium, firefox,
  webkit, iphone and pixel. Filter by test name with `-- -g "<regexp>"`, pick
  one profile with `-- --project=pixel`. They take a few minutes and run
  only locally, not in the CI.

## Test mode

Adding `?test` to the game's URL (for example `./?test&seed=1`) switches on
a mode used by the browser tests and the screenshot script:

- `seed=<integer>` fixes the random seed, so the field and the bubble colours
  are the same every time.
- A query parameter named after a numeric field of `GameConfig` in
  [`src/config.ts`](../src/config.ts) overrides that setting, for example
  `rowIntervalStartMs=2000`.
- `window.__catapult.state()` returns the current game state (see
  `src/testHook.ts`).

Without `?test` all three are ignored.

## Trying the game on a phone

In the same Wi-Fi, start the server with `npm run dev -- --host` (or
`npm run preview -- --host` after a build) and open the "Network" address it
prints, followed by `/cat-a-pult-2/`, on the phone.

## Renewing the screenshot

`npm run screenshot` builds the game, serves it on a free port, starts a round
with the fixed seed 1 at phone size (420 x 720, double density) and writes
`docs/screenshot.png`. It needs only the Chromium browser of Playwright
(`npx playwright install chromium`). Commit the new picture.

## Releases

Pushing a tag of the form `vX.Y.Z` (for example `v1.0.0`) runs the Deploy
workflow (`.github/workflows/deploy.yml`): it installs, builds and publishes
`dist/` to GitHub Pages. To publish an existing version tag again, start the
workflow by hand on that tag: `gh workflow run deploy.yml --ref vX.Y.Z` (a
run on a branch is refused, because only tags may deploy). The repository
needs Pages enabled with the source "GitHub Actions"; the `github-pages`
environment must allow the tag pattern `v*`.

## Tuning

Holding an arrow key turns the cannon at `keyTurnSpeed` in
[`src/config.ts`](../src/config.ts), 90 degrees per second by default, up to
the same limit as the mouse.

## Structure

- `src/core/` the game rules (grid, shot flight, landing, popping and falling in `rules.ts`, the row timer and loss in `round.ts`) without any browser code
- `src/input/` mouse, keyboard and touch input (`turn.ts` for key turning) and the list of controls (`controls.ts`)
- `src/render/` canvas drawing (neon field, cat cannon), the colour palette with its contrast check (`contrast.ts`), and the pop, fall and row-slide animations (`animations.ts`, pure and independent of the canvas)
- `src/screens/` the HUD (score, next-row timer, pause button) and the start, pause and game-over screens
- `src/storage.ts` the high score in `localStorage`
- `src/config.ts` the tunable game settings
- `src/main.ts` wires the parts and runs the frame loop (fixed game steps, one draw per animation frame); `src/style.css` the page layout
- `src/testHook.ts` the type of `window.__catapult` for the test mode; `src/title.ts` the game title shared by the page and the screens
- `scripts/` `screenshot.mjs`, the script behind `npm run screenshot`
- `docs/` this file and the screenshot shown in the README
- `.github/workflows/deploy.yml` the release deployment to GitHub Pages
- `.github/workflows/ci.yml` the CI: lint, unit tests and build on pushes to `main` and `wcc/milestone-*` branches and on pull requests
- `e2e/` the browser tests

The game is licensed under the [MIT licence](../LICENSE).
