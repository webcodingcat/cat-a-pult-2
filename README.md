# Cat-a-pult 2

A small neon bubble shooter for the browser: aim the cannon, fire, and pop
groups of three or more bubbles of the same colour before the rows reach
the bottom. It runs on desktop and phone browsers as a static page.

The game is under construction. Today you can aim the cannon with the mouse
and click to fire a bubble; it flies, bounces off the side walls and sticks to
the field. There is no start screen yet, so there is no in-game list of
controls.

## How to play

The bubble in the cannon is the one you fire; the next one waits to its left.
Both always have a colour that is still on the field.

- A landed bubble that touches two or more bubbles of its colour pops
  together with them (a group of three or more).
- Bubbles that no longer hang, through other bubbles, from the top row fall
  and vanish too.
- Each popped bubble scores 10 points, each fallen bubble 20. The score
  shows in the top-left corner. A shot that pops nothing scores nothing.
- You cannot fire while a bubble is in flight.
- Losing and refilling the field are not built yet.

| Control        | Action         |
| -------------- | -------------- |
| Move the mouse | Aim the cannon |
| Click          | Fire           |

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

## Structure

- `src/core/` the game rules (grid, shot flight, landing, popping and falling in `rules.ts`) without any browser code
- `src/input/` mouse input and the list of controls (`controls.ts`)
- `src/render/` canvas drawing and the colour palette
- `src/screens/` the score display
- `src/config.ts` the tunable game settings
- `src/main.ts` wires the parts and runs the frame loop; `src/style.css` the page layout
- `e2e/` the browser tests; unit tests sit next to the code (`*.test.ts`)
- `.project/` the planning documents

## Licence

[MIT](LICENSE)
