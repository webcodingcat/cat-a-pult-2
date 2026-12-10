# DECISIONS

Every decision Claude takes without asking, and every assumption, is recorded
here, as long as it holds. Newest entries first.

Format:

```
## 2026-12-10 Field fitting measured on the game area

- Type: decision
- Phase: phase F1
- What: The shared browser check for GRID-02 and PLAT-02 measures the 336:600 proportions on the canvas and the fitting and centring on the game area (strip plus canvas).
- Why: The game area now includes the HUD strip, and the promise of both requirements stays the same.
- Cost of change: low

## 2026-12-10 HUD strip above the playing field

- Type: decision
- Phase: phase F1
- What: The game area is the 336:600 playing field plus a 64 px HUD strip above it, fitted and centred together; the field keeps its proportions, coordinates and game rules, and in height-limited windows it shrinks by the strip's share.
- Why: UI-SPEC asked both for a 336:600 game area and a HUD strip with no bubble under it; a strip above the field satisfies GRID-02 and the finding without changing play or the field coordinates.
- Cost of change: medium

## 2026-12-10 HUD strip looks and behaviour

- Type: assumption
- Phase: phase F1
- What: The strip is 64 px at every size, in the field's background colour without border, empty behind the start overlay, covered by all overlays, ignores aiming and firing except the Pause button, and the top row of bubbles sits fully visible directly below it.
- Why: The finding and UI-SPEC name the strip but not its size or looks; 64 px fits the 48 px Pause button with 8 px around it.
- Cost of change: low

## 2026-12-10 Top row visibility checked by eye

- Type: assumption
- Phase: phase F1
- What: That the top row is no longer cut off gets no automated test; it goes to the manual checks, and `docs/screenshot.png` is renewed with `npm run screenshot`.
- Why: It is a matter of looks that a browser test cannot judge reliably.
- Cost of change: low

## 2026-12-10 README for players, developer documentation in a file of its own

- Type: change
- Phase: change
- What: README.md addresses players only and shows a screenshot of the game; everything for developers moves to `docs/DEVELOPMENT.md`; players still get the controls on the start screen; phase 07 builds it before the first release.
- Why: The user did not like the README: it should be for players only, with a screenshot, and developers should get documentation of their own.
- Cost of change: low

## 2026-12-10 README stays English and links once to the developer documentation

- Type: assumption
- Phase: change
- What: The player README is written in English like the rest of the repository and ends with one link to `docs/DEVELOPMENT.md` and one to the licence; the screenshot is `docs/screenshot.png`.
- Why: The project rules keep the repository in English, and a contributor has to find the developer documentation from the front page; the user named neither a language nor file names.
- Cost of change: low

## <date> <short title>

- Type: decision | assumption | change | approval
- Phase: idea | spec | phase <id> | change | feedback | upgrade
- What: <one sentence>
- Why: <one sentence>
- Cost of change: low | medium | high
- Replaces: <date> <title of the earlier entry>   (only if it replaces one)
```

The cost is high when a later change needs a migration or breaks something
others already use: data schema, file and save formats, public URLs and
interfaces, authentication. Claude never takes such decisions alone. They are
taken with the approval of the spec or by an answer from the user.

An entry that revokes or changes an earlier one states in full what holds
now, names the earlier entry under `Replaces:`, and the earlier entry is
deleted, so this file holds only what is valid.

Keep entries short and their titles telling: phases find the entries
they need by their titles and do not read this file in full. Details belong
in ARCHITECTURE.md or the plan.

<!-- Entries follow below this line, newest first. -->

## 2026-12-10 Documentation tests follow the player README split

- Type: decision
- Phase: phase 07
- What: The DOC-01 and DOC-02 tests now read `docs/DEVELOPMENT.md` and both documents, a new DOC-04 test checks the README shows a real PNG and names no npm script, and the DOC-03 browser test stays as it is.
- Why: The phase-07 wording of DOC-01 and DOC-02 moved the developer content out of the README.
- Cost of change: low

## 2026-12-10 Screenshot made by a rerunnable script

- Type: assumption
- Phase: phase 07
- What: `npm run screenshot` builds the game and takes `docs/screenshot.png` at the start of a round with seed 1, phone size 420x720 at double density; the README shows it about 360 pixels wide.
- Why: The picture must come from the game itself and should be easy to renew when the look changes.
- Cost of change: low

## 2026-12-10 README play link without the release note

- Type: assumption
- Phase: phase 07
- What: The README states the play link plainly, without the note that it works only after the first release tag.
- Why: The release with v1.0.0 follows directly after phase 07.
- Cost of change: low

## 2026-12-10 All developer detail moves to DEVELOPMENT.md

- Type: assumption
- Phase: phase 07
- What: The README keeps description, how to play and the controls; setup, scripts, tests, phone preview, releases, structure, tuning and renewing the screenshot go to `docs/DEVELOPMENT.md`.
- Why: The user wants the README for players only.
- Cost of change: low

## 2026-12-10 Deploy only on strict version tags

- Type: decision
- Phase: phase 06
- What: The deploy workflow runs on tags matching `v[0-9]+.[0-9]+.[0-9]+` and on a manual trigger that redeploys an existing tag; the `github-pages` environment allows only tags `v*`, no branch.
- Why: Only real version tags publish, as SPEC "Release" says; a branch can never publish.
- Cost of change: low

## 2026-12-10 Deploy workflow builds only

- Type: decision
- Phase: phase 06
- What: `deploy.yml` runs `npm ci` and `npm run build` (type check included), without lint or unit tests.
- Why: CI must already be green on `main` before a tag is set.
- Cost of change: low

## 2026-12-10 Action versions of the deploy workflow

- Type: decision
- Phase: phase 06
- What: `deploy.yml` uses `actions/checkout@v7` and `actions/setup-node@v7` like `ci.yml`, and `upload-pages-artifact@v5` with `path: dist` and `deploy-pages@v5`.
- Why: Same majors as the CI; the Pages actions at their current majors.
- Cost of change: low

## 2026-12-10 Pages turned on through gh api

- Type: decision
- Phase: phase 06
- What: Pages with source GitHub Actions and the environment tag policy are set with `gh api` during phase 06.
- Why: They are repository settings, not files, and `gh` holds the needed scopes.
- Cost of change: low

## 2026-12-10 No tag or deploy before the release

- Type: decision
- Phase: phase 06
- What: Phase 06 pushes no tag and deploys nothing; the first tag `v1.0.0` is set at the milestone release, which proves success criterion 1.
- Why: Publishing waits for the user's release of the milestone.
- Cost of change: low

## 2026-12-10 Q1: WebKit test browser reinstalled on the user's approval

- Type: approval
- Phase: change
- What: The user approved `npx playwright install webkit`; it ran and found the browser already installed, and the full browser run at the close of phase 04 passes in WebKit, the mouse test CTRL_01 included, so Q1 is closed without further action.
- Why: The user answered Q1 with yes; the earlier failure of simulated mouse moves in WebKit no longer shows.
- Cost of change: low

## 2026-12-10 Cat head faces the aim

- Type: decision
- Phase: phase 05
- What: The cannon's cat head turns so its mouth, holding the current bubble and starting the aiming line, faces the aim and its ears point away from it.
- Why: The bubble must sit in the mouth without covering the ears (UI-SPEC "Cannon").
- Cost of change: low

## 2026-12-10 UI-09 test checks the colour formulas too

- Type: decision
- Phase: phase 05
- What: The UI-09 test also checks contrast and colour distance against known values (black and white, equal colours).
- Why: A wrong formula could otherwise pass the palette check.
- Cost of change: low

## 2026-12-10 Animations in a pure module driven from draw

- Type: decision
- Phase: phase 05
- What: The animations live in a pure module src/render/animations.ts that the renderer drives from draw, with the Renderer interface unchanged and main.ts passing the real frame time and all events of the frame.
- Why: Keeps the renderer interface stable and the timeline testable.
- Cost of change: low

## 2026-12-10 Animation sizes

- Type: decision
- Phase: phase 05
- What: The pop grows to about 1.4 times its size, the fall drops about 120 field units with acceleration, and the row slide eases from one row height to 0.
- Why: UI-SPEC sets only the lengths; these are the simplest fit.
- Cost of change: low

## 2026-12-10 Pop in the frame of a new row may start one row off

- Type: decision
- Phase: phase 05
- What: A pop in the same frame as a new row may start one row off.
- Why: Invisible at 60 frames per second.
- Cost of change: low

## 2026-12-10 No automated tests for animations and new rendering

- Type: decision
- Phase: phase 05
- What: The animation module and the new rendering get no automated tests.
- Why: UI-06 and UI-07 are manual requirements.
- Cost of change: low

## 2026-12-10 Bubble colours unchanged

- Type: assumption
- Phase: phase 05
- What: The five bubble colours keep their current values.
- Why: They already pass the colour-distance and contrast rule.
- Cost of change: low

## 2026-12-10 Pop and fall animations do not block play

- Type: assumption
- Phase: phase 05
- What: A popped bubble grows and fades in place, a fallen one drops with acceleration and fades, and the next shot can fire at once.
- Why: The simplest reading of UI-SPEC's animation lengths that keeps the game responsive.
- Cost of change: low
- Replaces: 2026-12-10 Popped and fallen bubbles vanish until phase 05

## 2026-12-10 New row slides the field down

- Type: assumption
- Phase: phase 05
- What: When a new row arrives, the whole field slides down one row over 200 ms instead of jumping.
- Why: UI-SPEC names a row slide-in of 200 ms.
- Cost of change: low

## 2026-12-10 Animations freeze while paused

- Type: assumption
- Phase: phase 05
- What: Running animations freeze while paused and play to the end behind the game-over screen.
- Why: Pause stops all game time; the end screen should not cut animations off.
- Cost of change: low

## 2026-12-10 Cat-head cannon turns with the aim

- Type: assumption
- Phase: phase 05
- What: The cannon's cat head turns with the aim and its aiming line starts at the mouth, about 90 field units long, with no features beyond UI-SPEC.
- Why: Keeps today's aiming help and the look UI-SPEC describes.
- Cost of change: low

## 2026-12-10 Title look kept

- Type: assumption
- Phase: phase 05
- What: The title keeps its current cat ears and glow and is only checked against UI-SPEC.
- Why: It already follows UI-SPEC.
- Cost of change: low

## 2026-12-10 Pixel density capped at two

- Type: assumption
- Phase: phase 05
- What: The field is drawn at no more than twice the normal pixel density.
- Why: Keeps very sharp phone screens smooth without a visible difference.
- Cost of change: low

## 2026-12-10 Phone check guide over home network

- Type: assumption
- Phase: phase 05
- What: The manual checks UI-04 to UI-07 get a guide for opening the game on the user's phone over the home network.
- Why: The user checks the look on a real phone.
- Cost of change: low

## 2026-12-10 attachInput takes the key turn speed as an optional parameter

- Type: decision
- Phase: phase 04
- What: attachInput gets an optional sixth parameter keyTurnSpeed, defaulting to the config value.
- Why: main.ts can pass the test-mode value while the existing signature still works.
- Cost of change: low

## 2026-12-10 Key handler uses key names directly

- Type: decision
- Phase: phase 04
- What: The controls list carries no key names; the key handler uses ArrowLeft, ArrowRight and Space directly.
- Why: One display entry covers two keys, so reading key names from the list is not practical.
- Cost of change: low

## 2026-12-10 Start screen lines for keyboard and touch

- Type: decision
- Phase: phase 04
- What: The start screen adds "Left and Right arrow keys: Aim the cannon", "Space: Fire" on desktop and "Drag a finger over the field: Aim the cannon", "Lift the finger: Fire", "Pause button: Pause and resume" on phones.
- Why: DOC-03 asks for the controls the game reacts to, and no device's line appears on another device.
- Cost of change: low
- Replaces: 2026-12-10 Start screen lists no touch aiming before phase 04

## 2026-12-10 Keyboard turning runs its own animation loop

- Type: decision
- Phase: phase 04
- What: Arrow-key turning runs on its own requestAnimationFrame loop inside input, with each frame's time capped at 100 ms.
- Why: The core interface stays unchanged.
- Cost of change: low

## 2026-12-10 No tests for cancelled touches or touches outside the field

- Type: decision
- Phase: phase 04
- What: Touch cancel and touches starting outside the field get no test rows.
- Why: No requirement names them and they are rare with touch-action none.
- Cost of change: low

## 2026-12-10 Arrow keys turn the cannon at 90 degrees per second

- Type: assumption
- Phase: phase 04
- What: Holding an arrow key turns the cannon smoothly at about 90 degrees per second, both keys together or a lost window focus stop it.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Space fires once per press

- Type: assumption
- Phase: phase 04
- What: Space fires one bubble per press, holding it does not repeat, and a press during flight does nothing.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Game keys do nothing else during a round

- Type: assumption
- Phase: phase 04
- What: While a round runs, arrow keys and Space do not scroll the page or press a focused button; Enter still presses buttons.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Touch aims while dragging and fires on lift

- Type: assumption
- Phase: phase 04
- What: Touching the field aims at the finger, dragging keeps aiming even off the field, lifting fires, a cancelled touch fires nothing, and a touch starting outside the field does nothing.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Only the first finger counts, a pen acts like a finger

- Type: assumption
- Phase: phase 04
- What: A second finger is ignored, and pen input behaves like touch.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Start screen lists the controls of the device

- Type: assumption
- Phase: phase 04
- What: The start screen lists mouse, arrow keys, Space and P/Escape on a desktop, and drag, lift and the Pause button on a phone.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 No selection, callout or scrolling on phones

- Type: assumption
- Phase: phase 04
- What: Nothing on the game page can be text-selected or long-pressed for a callout, and the page never scrolls.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Complete-round browser test uses the device's controls

- Type: assumption
- Phase: phase 04
- What: The full-round browser test plays with the keyboard on desktop browsers and with touch dragging on the two phone profiles.
- Why: Simplest reading of CTRL-02, CTRL-03, PLAT-01 and PLAT-02; nobody confirmed it.
- Cost of change: low

## 2026-12-10 Loss when a bubble passes the loss line

- Type: decision
- Phase: phase 03
- What: The round ends when a bubble's lower edge goes below the loss line (row 15 and lower), checked after every added row and after every landing once pops and falls are settled.
- Why: It is the simplest reading of "crosses".
- Cost of change: low
- Replaces: 2026-12-10 Landing below the loss line ends nothing yet

## 2026-12-10 New rows are full random rows

- Type: decision
- Phase: phase 03
- What: A pushed-in row is a full row of 10 bubbles in random colours drawn from all five colours.
- Why: It is the simplest reading of ROUND-01.
- Cost of change: low

## 2026-12-10 Refill with four random rows

- Type: decision
- Phase: phase 03
- What: A cleared field gets 4 full random rows at once, the row timer and interval stay as they were, and the cannon reloads from the new colours.
- Why: ROUND-05 only asks for the rows.
- Cost of change: low
- Replaces: 2026-12-10 Empty field loads any colour

## 2026-12-10 Row timer runs during a shot

- Type: decision
- Phase: phase 03
- What: The row timer keeps running while a bubble flies, so a row can arrive mid-flight.
- Why: It is simplest and the core already handles hits on new bubbles.
- Cost of change: low

## 2026-12-10 P and Escape pause

- Type: decision
- Phase: phase 03
- What: P and Escape pause and resume, and the start screen lists them on desktop.
- Why: ARCHITECTURE.md already settles the keys.
- Cost of change: low

## 2026-12-10 High score saved at game over

- Type: decision
- Phase: phase 03
- What: The high score is saved at game over only when the score beats it, and the game-over screen then shows "New high score!" through an optional third parameter of the screens update.
- Why: UI-SPEC asks for the text and the existing interface could not tell it.
- Cost of change: low

## 2026-12-10 Screens: HUD, timer and focus

- Type: decision
- Phase: phase 03
- What: The HUD is shown in every view but the start screen, the timer shows whole seconds rounded up beside a shrinking bar, an overlay's button gets focus when it opens, and "Play again" starts a new round directly.
- Why: These fit UI-SPEC.
- Cost of change: low
- Replaces: 2026-12-10 Screens module starts with the score only; 2026-12-10 Score shown top-left until the HUD of phase 03

## 2026-12-10 Browser tests avoid the mouse

- Type: decision
- Phase: phase 03
- What: Browser tests press buttons with focus and Enter and fire with synthetic pointer events on the canvas, never with the mouse.
- Why: The installed WebKit build drops simulated mouse input (E5, Q1).
- Cost of change: low

## 2026-12-10 Canvas wrapped in a field box for the HUD

- Type: decision
- Phase: phase 02
- What: The canvas sits in a `.field` box that carries the layout size, so HUD items are placed in the corner of the game area and not of the window.
- Why: The score must sit in the top-left corner of the game area.
- Cost of change: low

## 2026-12-10 Game rules in a pure core module

- Type: decision
- Phase: phase 02
- What: Finding groups, finding floating bubbles, picking colours, settling a landing and reloading the cannon live in a new pure module src/core/rules.ts.
- Why: Tests can check each rule on hand-built grids without a test hook into the game state.
- Cost of change: low

## 2026-12-10 Score display not unit tested before phase 03

- Type: decision
- Phase: phase 02
- What: That the score appears on screen (RULE-03) gets no unit test; the HUD browser test of phase 03 (UI-03) covers it.
- Why: Unit tests run in Node without a page, and screens has only this one element so far.
- Cost of change: low

## 2026-12-10 Groups are hex neighbours including the landed bubble

- Type: assumption
- Phase: phase 02
- What: A group is the bubbles of one colour touching on the hex grid (up to six neighbours) that includes the bubble just landed; three or more pop at once.
- Why: Unconfirmed reading of RULE-01 for phase 02.
- Cost of change: low

## 2026-12-10 Bubbles fall without a chain to the top row

- Type: assumption
- Phase: phase 02
- What: After a pop, every bubble of any colour without a chain of bubbles up to the top row falls.
- Why: Unconfirmed reading of RULE-02 for phase 02.
- Cost of change: low

## 2026-12-10 Points: 10 per popped, 20 per fallen bubble

- Type: assumption
- Phase: phase 02
- What: Each popped bubble scores 10 and each fallen bubble 20; landing without a pop scores nothing; no combo bonuses.
- Why: The simplest scoring that rewards fallen bubbles more, as RULE-03 asks.
- Cost of change: low

## 2026-12-10 Next bubble drawn left of the cannon

- Type: assumption
- Phase: phase 02
- What: The next bubble is drawn the same size as the others, left of the cannon, in the plain look of phase 01.
- Why: Simplest placement fitting SHOT-04 until phase 05 restyles it.
- Cost of change: low

## 2026-12-10 Colours picked evenly from those on the field

- Type: assumption
- Phase: phase 02
- What: Cannon and next bubble colours are picked at random from colours still on the field, each equally likely; a loaded colour that vanishes from the field is replaced at once.
- Why: Unconfirmed reading of SHOT-04.
- Cost of change: low

## 2026-12-10 README describes popping, falling and points

- Type: assumption
- Phase: phase 02
- What: The how-to-play section of the README explains popping, falling and points.
- Why: The documentation follows what is built.
- Cost of change: low

## 2026-12-10 Bounce test allows several wall hits

- Type: decision
- Phase: phase 01
- What: The SHOT-02 bounce test skips every step that touches a wall and checks that each straight part mirrors the one before, instead of allowing only one reflection.
- Why: A correct shot at the tested angle hits a wall twice, so the old test contradicted SHOT-02.
- Cost of change: low

## 2026-12-10 Landing cell searched next to the hit bubble first

- Type: decision
- Phase: phase 01
- What: A landing bubble takes the nearest free cell touching the bubble it hit, and any nearest free cell only when none touches.
- Why: Keeps landed bubbles attached to what they hit.
- Cost of change: low

## 2026-12-10 Small interface additions in phase 01

- Type: decision
- Phase: phase 01
- What: Phase 01 adds createRandom(seed), GRID_ROWS, ROW_HEIGHT, an optional maxAngle for angleFromPoint, the Control type and controls list, and src/testHook.ts with the window.__catapult type.
- Why: Tests and several plans need them, and they only extend the architecture.
- Cost of change: low

## 2026-12-10 Core tests use config overrides

- Type: decision
- Phase: phase 01
- What: The core tests drive createGame with config overrides, for example startRows 0 for an empty field.
- Why: Uses only the public interface and needs no extra test hook.
- Cost of change: low

## 2026-12-10 Scaling tested in the browser only

- Type: decision
- Phase: phase 01
- What: The renderer gets no unit tests; GRID-02 scaling is proven by the browser test and colour contrast waits for UI-09 in phase 05.
- Why: One test per promise at the cheapest level that proves it.
- Cost of change: low

## 2026-12-10 Page layout belongs to the app

- Type: decision
- Phase: phase 01
- What: index.html and src/style.css belong to the app component, not the renderer.
- Why: Keeps parallel plans on separate files.
- Cost of change: low

## 2026-12-10 Starting field of six full rows

- Type: assumption
- Phase: phase 01
- What: A round starts with six full rows of ten bubbles, each in a random one of the five palette colours.
- Why: The requirements name no starting layout and full rows are the simplest that fits.
- Cost of change: low

## 2026-12-10 Touch distance of a flying bubble

- Type: assumption
- Phase: phase 01
- What: A flying bubble touches another when their centres are one diameter (32) apart or closer, without extra leeway.
- Why: The simplest rule that keeps bubbles from slipping through gaps.
- Cost of change: low

## 2026-12-10 Landing snaps to nearest free cell

- Type: assumption
- Phase: phase 01
- What: A stopping bubble snaps to the nearest free grid cell, else to the nearest free neighbour of the bubble it hit.
- Why: The simplest snapping rule that always finds a cell.
- Cost of change: low

## 2026-12-10 Phase 01 bubbles only land

- Type: assumption
- Phase: phase 01
- What: Until phase 02 and 03 landed bubbles only stay: nothing pops, falls or scores, and nothing ends the round.
- Why: Popping, falling and losing belong to later phases.
- Cost of change: low

## 2026-12-10 Cannon loads any colour until phase 02

- Type: assumption
- Phase: phase 01
- What: After each shot the cannon loads a random colour of all five; the preview and the on-field colour rule come in phase 02.
- Why: SHOT-04 belongs to phase 02.
- Cost of change: low

## 2026-12-10 Cannon angle clamped

- Type: assumption
- Phase: phase 01
- What: When the mouse is level with or below the cannon, the cannon stays at its furthest angle on that side.
- Why: The cannon must never point sideways or down.
- Cost of change: low

## 2026-12-10 Mouse acts only over the field

- Type: assumption
- Phase: phase 01
- What: Moving or clicking in the margins around the field neither aims nor fires.
- Why: The simplest mapping that avoids surprising shots outside the game.
- Cost of change: low

## 2026-12-10 Click during flight ignored

- Type: assumption
- Phase: phase 01
- What: A click while a bubble is flying does nothing.
- Why: The interface requires one bubble in flight; its test comes with SHOT-05.
- Cost of change: low

## 2026-12-10 Plain look until phase 05

- Type: assumption
- Phase: phase 01
- What: Until phase 05 bubbles are plain filled circles, the cannon a simple barrel with a short aiming line, without loss line, HUD or cat.
- Why: The neon look and cat touch belong to phase 05.
- Cost of change: low

## 2026-12-10 Sharp drawing and refit on resize

- Type: assumption
- Phase: phase 01
- What: The field is drawn at the screen's pixel density and refitted when the window is resized or the phone turned.
- Why: Keeps the scaled field sharp and fitting on every screen.
- Cost of change: low

## 2026-12-10 README gets how to play in phase 01

- Type: assumption
- Phase: phase 01
- What: The README gains a short how-to-play section and lists the new source folders.
- Why: DOC-01 asks the README to explain the game; the in-game help waits for phase 03.
- Cost of change: low

## 2026-12-10 Repository created public, Node.js 24 instead of 26

- Type: change
- Phase: spec
- What: The repository webcodingcat/cat-a-pult-2 was created public from the start, and the project uses Node.js 24 LTS (24.6 or newer) instead of 26.
- Why: The user said "create the repo public directly" and "we use Node 24, that is fine": it is the default on their machine and satisfies every tool of the stack.
- Cost of change: low

## 2026-12-10 Approval of the spec for milestone 1

- Type: approval
- Phase: spec
- What: The user approved the planning as presented: stack, components, 35 requirements with their test levels, six phases, the public address https://webcodingcat.github.io/cat-a-pult-2/, the high score storage format, version tags `vX.Y.Z` and the palette pink, cyan, yellow, orange, violet.
- Why: The user answered "Freigeben" to the summary.
- Cost of change: high

## 2026-12-10 High score storage format and version tags

- Type: decision
- Phase: spec
- What: The high score is stored in localStorage under the key `cat-a-pult-2.highscore` as a decimal integer; versions are tagged `vX.Y.Z`, starting with `v1.0.0`.
- Why: The simplest format that survives a reload; changing key or format later drops the players' high scores.
- Cost of change: high

## 2026-12-10 Bubble colours must contrast with each other

- Type: decision
- Phase: spec
- What: The palette is checked by a test: every pair of bubble colours keeps a minimum perceived colour distance and every colour a minimum contrast to the background; the number of colours (planned: five) is limited to what passes.
- Why: The user said enough contrast between the colours is important to them; colour is the only way to tell bubbles apart.
- Cost of change: low

## 2026-12-10 Published under the organization webcodingcat

- Type: decision
- Phase: spec
- What: The repository is `webcodingcat/cat-a-pult-2` and the game's public address is https://webcodingcat.github.io/cat-a-pult-2/; `gh` acts as the account `SaijSaij`, an admin of that organization.
- Why: The user said the whole thing should run under WebCodingCat; the first part of the game already lives there.
- Cost of change: high

## 2026-12-10 Stack: TypeScript, Vite, Canvas 2D without an engine

- Type: decision
- Phase: spec
- What: TypeScript 7.0.2, Vite 8.4.2, Node.js 26 LTS, plain Canvas 2D for the field with DOM overlays for screens and HUD, Vitest 5.1.2, Playwright 1.65.2, Biome 2.6.10; no PixiJS or Phaser.
- Why: About a hundred bubbles need no engine; an engine adds bundle weight and upgrade churn. Biome instead of ESLint because typescript-eslint does not accept TypeScript 7. Versions from the researcher's report of 2026-12-10 (npm registry, GitHub releases). Verified together in E1.
- Cost of change: medium

## 2026-12-10 Fixed field, scaled to fit

- Type: assumption
- Phase: spec
- What: The field has fixed portrait proportions and the same columns and rows on every device, scaled to fit and centred; a sideways phone shows the same field smaller.
- Why: The game plays the same everywhere and scores stay comparable; a page cannot force portrait.
- Cost of change: medium

## 2026-12-10 Room for "possible later" only where it is free

- Type: decision
- Phase: spec
- What: A bubble carries a kind besides its colour and all tuning values sit in one config; no further extension points for power-ups, difficulty modes or offline play.
- Why: The target vision is a small game; these two cost nothing and keep special bubbles and difficulty settings possible.
- Cost of change: low

## 2026-12-10 Light cat touch, colour alone

- Type: decision
- Phase: idea
- What: The cannon is cat-shaped and the title has a cat motif, drawn in code; bubbles are told apart by colour alone, without symbols for colour-blind players.
- Why: The user chose both; Claude had recommended symbols per colour, the user preferred the clean look.
- Cost of change: medium

## 2026-12-10 Game rules and screens confirmed as proposed

- Type: assumption
- Phase: idea
- What: Wall bounce, falling of unconnected bubbles with extra points, a visible loss line above the cannon, preview of the next bubble, a visible timer that gets shorter, cannon colours only from those on the field, start, pause and game-over screens.
- Why: Claude proposed these details of the genre; the user confirmed the list ("Passt so").
- Cost of change: low

## 2026-12-10 Controls on desktop and phone

- Type: assumption
- Phase: idea
- What: Desktop: mouse aims, click fires, alternatively arrow keys and space bar, with a short aiming line. Phone: drag to aim, lift to fire, portrait, full screen, in the browser; home-screen install, offline play and tablet or landscape layouts are "possible later".
- Why: Proposed by Claude, confirmed by the user.
- Cost of change: low

## 2026-12-10 Local high score, no sound, English texts

- Type: assumption
- Phase: idea
- What: The high score is stored only in the player's browser (per device), the first version has no sound, and the texts in the game are English.
- Why: Proposed by Claude to keep the game small and fit a public project; confirmed by the user.
- Cost of change: low

## 2026-12-10 Browser game for desktop and phone

- Type: change
- Phase: idea
- What: The game is played in the browser, on a desktop with mouse and keyboard and on a phone by touch; it is not a native app.
- Why: The user first chose desktop only and then said the game should also run on phones.
- Cost of change: medium

## 2026-12-10 Name, repository and publication

- Type: decision
- Phase: idea
- What: The game is called "Cat-a-pult 2" (slug `cat-a-pult-2`), public on GitHub under MIT, published as a web page on GitHub Pages.
- Why: The user chose a public open-source project with a playable link; the name matches the folder.
- Cost of change: high

## 2026-12-10 No stack requirements

- Type: decision
- Phase: idea
- What: The user sets no requirements for stack or tools; Claude proposes a lean one in Design.
- Why: The user's answer to the stack question.
- Cost of change: low

## 2026-12-10 Endless mode with high score, stays a small game

- Type: decision
- Phase: idea
- What: One endless mode that ends when the bubbles reach the cannon, with score and high score; no levels, no online features, no growth beyond polish.
- Why: The user chose it; it fits the timer that adds rows.
- Cost of change: medium
