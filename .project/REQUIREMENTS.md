# REQUIREMENTS: Cat-a-pult 2

One line per requirement: one checkable capability, its goal in IDEA.md, its
test level. IDs are a category prefix and a number; they never change and
are not reused.

Test levels: `unit` (checked in code), `e2e` (against the real environment
or a browser), `none` (wiring or configuration the tests around it cover),
`manual` (only what no test can judge; the user checks it).

## Milestone 1

### Playing field (`GRID`)

- GRID-01 A round starts with several rows of bubbles in random colours on a
  hexagonal grid in which neighbouring rows are offset by half a bubble
  (goal 1) [unit]
- GRID-02 The field keeps its portrait proportions and its number of columns
  and rows on every screen; it is scaled to fit the window and centred
  (goal 4) [e2e]

### Cannon and shot (`SHOT`)

- SHOT-01 The player can turn the cannon within a range that always points
  upward (goal 1) [unit]
- SHOT-02 A fired bubble flies in a straight line and bounces off the left
  and right wall (goal 1) [unit]
- SHOT-03 A flying bubble stops in the nearest free grid cell when it touches
  a bubble or the top edge (goal 1) [unit]
- SHOT-04 The player sees the bubble in the cannon and the next one; both
  only have colours that are still on the field (goal 1) [unit]
- SHOT-05 Only one bubble flies at a time; firing again has no effect until
  it has landed (goal 1) [unit]

### Popping and points (`RULE`)

- RULE-01 When a landed bubble forms a group of three or more connected
  bubbles of the same colour, the whole group pops (goal 1) [unit]
- RULE-02 Bubbles that are no longer connected to the top edge after a pop
  fall down and disappear (goal 1) [unit]
- RULE-03 Popped bubbles give points and fallen bubbles give more points
  each; the score is shown during the round (goal 3) [unit]

### Round (`ROUND`)

- ROUND-01 A visible timer runs down; when it ends, a new row appears at the
  top and all bubbles move down one row, keeping the half-bubble offset
  (goal 1) [unit]
- ROUND-02 The time between new rows gets shorter the longer the round
  lasts, down to a lower limit (goal 3) [unit]
- ROUND-03 The round ends as soon as a bubble crosses the visible line above
  the cannon (goal 3) [unit]
- ROUND-04 The player can pause and resume; while paused nothing moves and
  the timer stands still (goal 3) [unit]
- ROUND-05 When the field is cleared completely, new rows appear at once and
  the round goes on (goal 3) [unit]
- ROUND-06 The high score is kept in the browser and is still there after
  reloading the page; without available storage the game still runs
  (goal 3) [e2e]

### Controls (`CTRL`)

- CTRL-01 On a desktop the player aims with the mouse and fires with a click
  (goal 1) [e2e]
- CTRL-02 On a desktop the player can also aim with the arrow keys and fire
  with the space bar (goal 1) [e2e]
- CTRL-03 On a phone the player aims by dragging a finger over the field and
  fires by lifting it; the page neither scrolls nor zooms while doing so
  (goal 4) [e2e]

### Screens and look (`UI`)

- UI-01 A start screen shows the title, explains the controls of the device
  in use and starts the round (goal 3) [e2e]
- UI-02 A game-over screen shows the score and the high score and offers
  "play again" (goal 3) [e2e]
- UI-03 During the round the score, the timer and a pause button are
  visible (goal 3) [e2e]
- UI-04 The bubbles glow in loud neon colours on a dark background and can be
  told apart at a glance (goal 2) [manual]
- UI-05 The cannon is cat-shaped and the title carries a cat motif, drawn in
  the neon style; a short aiming line shows the direction (goal 2) [manual]
- UI-06 Popping and falling are shown by short animations (goal 2) [manual]
- UI-07 On a real phone the game runs smoothly, aiming by finger feels
  precise and the page neither scrolls nor zooms while playing (goal 4)
  [manual]
- UI-09 Every two bubble colours differ from each other by at least a fixed
  minimum of perceived colour distance, and every bubble colour stands out
  from the background by a fixed minimum contrast (goal 2) [unit]

### Platforms (`PLAT`)

- PLAT-01 A complete round can be played in Chrome, Firefox and Safari on a
  desktop (goal 4) [e2e]
- PLAT-02 A complete round can be played upright in a phone-sized touch
  browser, with the field filling the screen (goal 4) [e2e]
- PLAT-03 The game runs as a static page under the sub-path
  `/cat-a-pult-2/` without a server (goal 4) [none]

### Publication (`REL`)

- REL-01 A workflow builds the game and deploys it to GitHub Pages when a
  version tag is pushed (goal 4) [none]
- REL-02 The repository carries the MIT licence (goal 4) [none]

### Documentation (`DOC`)

They hold at the close of every phase, measured against what is built so
far, and have no line under "Coverage". Phase 07 moves the developer
documentation out of README.md and adds the screenshot; DOC-01, DOC-02 and
DOC-04 hold in the wording below from its close on.

- DOC-01 Every npm script in package.json is described in
  `docs/DEVELOPMENT.md` [unit]
- DOC-02 Every relative link in README.md and in `docs/DEVELOPMENT.md`
  resolves to a file in the repository [unit]
- DOC-03 Once the start screen exists, it names every control the game
  reacts to at that point; game and test take the controls from the one
  list in `src/input/controls.ts` [e2e]
- DOC-04 README.md shows a screenshot of the running game from an image
  file in the repository and names no npm script [unit]

## Later

What the target vision in IDEA.md will need, not built yet. No test level
until a milestone takes it in.

- SND-01 Sounds for firing, popping, falling and game over, with a mute
  switch
- UI-08 Richer effects (particles, screen shake)

## Out of scope

| What | Why |
|------|-----|
| Native app | Non-goal; the phone version runs in the browser |
| Levels with predefined fields | Non-goal; one endless mode |
| Accounts, online leaderboard, multiplayer | Non-goal; no server |
| Symbols on bubbles for colour-blind players | Non-goal; the user chose colour alone |
| Cat graphics as image assets | Non-goal; the cat touch is drawn in code |
| Home-screen install, offline play, tablet and landscape layouts | "Possible later" in IDEA.md |
| Special bubbles, power-ups, difficulty settings | "Possible later" in IDEA.md |

## Coverage

| Requirement | Phase | Done |
|-------------|-------|------|
| GRID-01 | 01 | x |
| GRID-02 | 01 | x |
| SHOT-01 | 01 | x |
| SHOT-02 | 01 | x |
| SHOT-03 | 01 | x |
| CTRL-01 | 01 | x |
| PLAT-03 | 01 | x |
| RULE-01 | 02 | x |
| RULE-02 | 02 | x |
| RULE-03 | 02 | x |
| SHOT-04 | 02 | x |
| SHOT-05 | 02 | x |
| ROUND-01 | 03 | x |
| ROUND-02 | 03 | x |
| ROUND-03 | 03 | x |
| ROUND-04 | 03 | x |
| ROUND-05 | 03 | x |
| ROUND-06 | 03 | x |
| UI-01 | 03 | x |
| UI-02 | 03 | x |
| UI-03 | 03 | x |
| CTRL-02 | 04 | x |
| CTRL-03 | 04 | x |
| PLAT-01 | 04 | x |
| PLAT-02 | 04 | x |
| UI-04 | 05 | x |
| UI-05 | 05 | x |
| UI-06 | 05 | x |
| UI-07 | 05 | x |
| UI-09 | 05 | x |
| REL-01 | 06 | x |
| REL-02 | 06 | x |
