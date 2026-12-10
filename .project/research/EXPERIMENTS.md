# EXPERIMENTS: Cat-a-pult 2

What the feasibility check tried and what came out of it. The code of the
experiments is deleted; every entry contains what is needed to understand and
repeat the result.

The planning of every phase reads this file, so nothing is found out
twice.

## E1 TypeScript 7.0.2 works with Vite 8.4.2, Vitest 5.1.2, Playwright 1.65.2 and Biome 2.6.10

- Result: confirmed
- Checked on: 2026-12-10, with Node v26.14.0, npm 11.21.3, macOS arm64
- By: experiment
- Status: valid

How it was checked:

```
npm install -D --save-exact typescript@7.0.2 vite@8.4.2 vitest@5.1.2 \
  @playwright/test@1.65.2 @biomejs/biome@2.6.10 @types/node@26.6.11
npx tsc --noEmit -p .      # exit 0; a file with a type error gives TS2322, exit 1
npx vite build && npx vitest run && npx playwright test && npx biome check .
```

Observed: no peer-dependency warnings; type check, build, unit tests, five
Playwright projects and Biome all pass. TypeScript 6.0.3 passes the same
type check.

Consequence: the stack uses TypeScript 7.0.2. Pitfalls for the setup:

- The binary is `tsc` from the package `typescript`; `tsgo` and
  `@typescript/native-preview` are the old preview and not needed.
- `typescript@7` has no JS API any more, so no tool may be added that loads
  it (typescript-eslint, ts-node, ts-jest, possibly `vitest --typecheck`).
- `"types": ["vite/client", "node"]` needs `@types/node` as a dev
  dependency.
- tsconfig that worked: target and lib `es2023` plus `dom`, `dom.iterable`;
  `module esnext`, `moduleResolution bundler`, `strict`, `noEmit`,
  `isolatedModules`, `verbatimModuleSyntax`, `skipLibCheck`,
  `allowImportingTsExtensions`; include `src`, `e2e`, `vite.config.ts`,
  `playwright.config.ts`.
- Vitest is configured in `vite.config.ts` with `defineConfig` from
  `vitest/config`, environment `node`.
- Biome 2.6: use `"rules": { "preset": "recommended" }` (the form
  `"recommended": true` is deprecated); `files.includes` must exclude
  `dist`, `test-results` and `playwright-report`.
- npm prints a note about `fsevents` and `allowScripts`; it is harmless.

## E2 Playwright can test a touch drag on a canvas that listens to Pointer Events

- Result: confirmed, with limits on WebKit
- Checked on: 2026-12-10, with Playwright 1.65.2, profiles iPhone 15 (WebKit) and Pixel 7 (Chromium)
- By: experiment
- Status: valid

How it was checked:

```ts
// Chromium only: real touch input, touch-action and scrolling apply
const cdp = await page.context().newCDPSession(page);
await cdp.send('Input.dispatchTouchEvent',
  { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); // touchMove, touchEnd
// every browser: synthetic events, bypass the browser's gesture handling
await canvas.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch',
  isPrimary: true, clientX, clientY, buttons: 1 }); // pointermove, pointerup
```

Observed: with CDP on Pixel 7 the canvas gets pointerdown, pointermove,
pointerup with `pointerType: 'touch'`, no pointercancel, `scrollY === 0` and
`visualViewport.scale === 1` after a drag and after a pinch; a control page
without the CSS scrolled (`scrollY = 784`) and zoomed (`scale = 4.63`).
Synthetic events arrive in all five projects. `page.touchscreen` only has
`tap`.

Consequence:

- CTRL-03 on Pixel/Chromium: CDP drag, then assert aim change, one shot,
  `scrollY === 0`, `visualViewport.scale === 1`.
- CTRL-03 on iPhone/WebKit: synthetic drag (aim, fire) plus computed CSS
  (`touch-action: none`, `overscroll-behavior: none`, `overflow: hidden`,
  viewport meta). Real scrolling of iOS Safari cannot be tested in
  emulation; it is part of the manual check UI-07.
- `setPointerCapture` throws `NotFoundError` for synthetic pointers in every
  browser and aborts the handler: wrap it in try/catch.
- For `scrollY` to mean anything only `html` may be the scroll container.
- iOS Safari ignores `user-scalable=no`: put `touch-action: none` on the
  page root, not only on the canvas.
- A pinch also sends pointerdown and pointerup for the first finger, so it
  fires a shot.

## E3 The end-to-end tests run against the built game under the sub-path

- Result: confirmed
- Checked on: 2026-12-10, with Vite 8.4.2 and Playwright 1.65.2
- By: experiment
- Status: valid

How it was checked:

```ts
use: { baseURL: 'http://localhost:4173/cat-a-pult-2/' },
webServer: {
  command: 'npm run build && npm run preview -- --port 4173 --strictPort',
  url: 'http://localhost:4173/cat-a-pult-2/',
  reuseExistingServer: !process.env.CI,
  timeout: 60_000,
},
```

Observed: `page.goto('./')` answers 200 under `/cat-a-pult-2/` and the app
runs; Playwright stops the server after the run.

Consequence: tests navigate with relative URLs (`./?test&seed=1`).
`goto('/')` only works because `vite preview` redirects to the base.

## E4 Node.js 26 is available on the user's machine

- Result: confirmed, with a PATH pitfall; the user then chose Node 24
- Checked on: 2026-12-10
- By: experiment
- Status: valid

How it was checked:

```
node --version                     # v24.6.0 (nvm, first on PATH)
/opt/homebrew/bin/node --version   # v26.14.0
```

Observed: Node 26.14.0 is installed by Homebrew, but nvm's v24.6.0 comes
first on PATH. The Playwright 1.65.2 browsers are already installed.

Consequence: on 2026-12-10 the user decided to use Node 24, the nvm default
(v24.6.0), which satisfies Vite 8, Vitest 5 and Playwright 1.65. The
project gets `.nvmrc` with `24` and `engines.node >= 24`; CI uses
`node-version: 24`; `@types/node` is 24.x.

## E5 Buttons and keys in the installed WebKit build

- Result: partly confirmed
- Checked on: 2026-12-10, with @playwright/test 1.65.2, WebKit 27.2, macOS arm64
- By: experiment
- Status: valid

How it was checked: a scratch Playwright config spreading `playwright.config.ts`
(same five projects and web server); each test opens the built game, adds a
probe `<button>` with `page.evaluate`, logs `click`, `pointerdown` and window
`keydown` into `window.__log`, with 4-5 s deadlines per action.

Observed: `keyboard.press('Escape')` and `press('p')` reach the page in all
five projects. `locator.click()` works in chromium, firefox and pixel but
times out in webkit and iphone ("<html> intercepts pointer events");
`click({force:true})` and `page.mouse.click` pass silently there without any
event. `locator.dispatchEvent('click')` and `locator.focus()` followed by
`keyboard.press('Enter')` work in all five. `locator.tap()` works only in
iphone and pixel.

Consequence: until the WebKit build is repaired (open decision Q1), browser
tests press buttons by focus and Enter (or dispatchEvent), never by mouse.

## E6 Coarse pointer and localStorage in the five Playwright projects

- Result: confirmed
- Checked on: 2026-12-10, same setup as E5
- By: experiment
- Status: valid

Observed: `matchMedia('(pointer: coarse)').matches` is false in chromium,
firefox and webkit and true in iphone and pixel (`(hover: none)` and
`(any-pointer: coarse)` split the same way); `navigator.maxTouchPoints` is 0
in iphone, so touch detection uses the media query. localStorage survives
`page.reload()` in all five; each test has a fresh context. Storage is made
unusable in all five with
`page.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } }))`;
patching `Storage.prototype` methods leaves property access working.

## E7 A screenshot of a running round with the project's own tools

- Assumption: `docs/screenshot.png` can be taken from the built game during
  a round without a new dependency, and GitHub renders it from a relative
  link in README.md
- Result: confirmed
- Checked on: 2026-12-10, Playwright 1.65.2 (chromium), Vite 8.4.2, Node 24
- By: experiment (the screenshot), reading the GitHub documentation (the
  relative image link)
- Status: valid

Observed: after `npm run build`, a Node script inside the repository (the
import of `@playwright/test` does not resolve from outside it) started
`npx vite preview --port <free> --strictPort` on a port the system handed
out, opened `/cat-a-pult-2/?test&seed=1` in chromium with a viewport of
420 x 720 at device scale 2, pressed Enter on the start button, waited for
`window.__catapult.state().phase === 'playing'` plus 30 animation frames and
called `page.screenshot`. The picture shows a real round (bubble rows, score,
"Next row" timer, Pause button, aiming line, cat cannon), 840 x 1440 pixels,
about 340 KB. `?test` only fixes the seed and exposes the state, it does not
change the picture. Score and Pause are page elements above the canvas, so
the whole page or the field box is shot, not the canvas alone. The fixed
port 4173 of `playwright.config.ts` is not used, because a server may
already run there. `![...](docs/screenshot.png)` in the root README.md is
rendered by GitHub; links in `docs/DEVELOPMENT.md` resolve relative to
`docs/`, a leading `/` means the repository root. A npm script added for
the screenshot has to be described in `docs/DEVELOPMENT.md` (DOC-01).
