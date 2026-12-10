# Cat-a-pult 2

A small neon bubble shooter for the browser: aim the cannon, fire, and pop
groups of three or more bubbles of the same colour before the rows reach
the bottom. It runs on desktop and phone browsers as a static page.

The game is under construction; this README describes what is built so far.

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

- `src/` the game (TypeScript)
- `e2e/` the browser tests
- `.project/` the planning documents

## Licence

[MIT](LICENSE)
