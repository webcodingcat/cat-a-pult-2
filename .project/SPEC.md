# SPEC: Cat-a-pult 2

Goals and non-goals are in IDEA.md, the requirements in REQUIREMENTS.md.

## Stack

- TypeScript 7.0.2; type check with `tsc --noEmit` (the binary comes with
  the npm package `typescript`); `@types/node` 24.x (E1)
- No tool that loads the TypeScript JS API (ESLint with typescript-eslint,
  ts-node, ts-jest): TypeScript 7 no longer provides it
- Node.js 24 LTS (24.6 or newer), npm; `.nvmrc` with `24` and `"engines":
  { "node": ">=24" }` in package.json; chosen by the user over the newer
  LTS line 26 because it is the default on their machine (E4)
- Vite 8.4.2 as dev server and build, `base: '/cat-a-pult-2/'`
- Rendering: Canvas 2D API without an engine for the field; DOM elements
  over the canvas for the screens and the HUD
- Vitest 5.1.2 for unit tests (environment `node`)
- Playwright 1.65.2 for end-to-end tests: Chromium, Firefox and WebKit on a
  desktop viewport, WebKit with an iPhone profile and Chromium with a Pixel
  profile for touch
- Biome 2.6.10 for linting and formatting
- (reasoning and sources in DECISIONS.md)
- Module or package name: `cat-a-pult-2`

## References

- none

## Accounts and secrets

- GitHub: login of `gh`, account `SaijSaij` (admin of the organization
  `webcodingcat`, scopes repo and workflow), for creating the repository,
  pushing and enabling GitHub Pages

## Machine prerequisites

- Elevated rights (administrator, root): none
- Node.js 24 with npm as the `node` on PATH (on the user's machine: nvm
  default v24.6.0)
- The Playwright browsers (`npx playwright install`)

## Repository

- Host: https://github.com/webcodingcat/cat-a-pult-2, public; the user makes it
  public themselves
- Tool: `gh` logged in with the scopes repo and workflow
- Licence: MIT
- CI: `.github/workflows/ci.yml`, on pushes to `main` and `wcc/milestone-*`
  and on pull requests: `npm run lint`, `npm test`, `npm run build`;
  end-to-end tests stay local

## Release

- Version tag: `vX.Y.Z`; next version: minor per milestone, starting with
  `v1.0.0`, the user confirms
- Remote: `origin`, https://github.com/webcodingcat/cat-a-pult-2
- Tools: `gh` logged in with the scopes repo and workflow
- Before the tag: CI green on the pushed commit of `main`
  (`gh run list --branch main --limit 1`)
- The tag starts: the workflow `.github/workflows/deploy.yml`, which builds
  the game and deploys it to GitHub Pages
- Notes: the message of the annotated tag (`gh release create
  --notes-from-tag`)
- Done when: https://webcodingcat.github.io/cat-a-pult-2/ answers with the game
  in the tagged version

## Documentation

- D1 User documentation, for players: the start screen inside the game
  names every control; `README.md` covers what the game is, a screenshot
  of the running game (`docs/screenshot.png`), the link to play, how to
  play and the controls. It holds nothing for developers except one link
  to the developer documentation and one to the licence
- D2 Developer documentation: `docs/DEVELOPMENT.md`, for the user and
  outside contributors, covers setup, the npm scripts, tests, releases
  and an overview of the structure
