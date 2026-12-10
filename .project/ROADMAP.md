# ROADMAP: Cat-a-pult 2

<!-- A milestone is a version: it ends with all end-to-end tests and a tag.
     A phase is a slice of it that runs and can be checked.
     /wcc:project inserts feedback phases (F1, ...) for reported bugs,
     backlog phases (B1, ...) for backlog items the user takes in, and further milestones before "Later".
     A finished phase shrinks to one line. -->

## Milestone 1: first playable version

- [ ] 01 Field and first shot: walking skeleton including the test harness
      against a real browser (desktop and phone-sized viewport, served under
      the sub-path).
      Requirements: GRID-01, GRID-02, SHOT-01, SHOT-02, SHOT-03, CTRL-01,
      PLAT-03.
      Success criteria:
      1. Opening the page shows a field of coloured bubbles in offset rows
         and a cannon, scaled to the window.
      2. The cannon follows the mouse; a click fires a bubble that bounces
         off the side walls and stays where it hits.
      3. Unit tests and a browser test run with one command each.
      4. A README explains what the game is and how to start, test and
         build it.
      Until the start screen exists (phase 03) the app starts the round
      on load.
- [ ] 02 Popping, falling, points. Requirements: RULE-01, RULE-02, RULE-03,
      SHOT-04, SHOT-05. Depends on: 01.
      Success criteria:
      1. A shot that completes three or more of one colour makes the group
         disappear.
      2. Bubbles hanging only on that group fall away.
      3. The score rises, more for fallen bubbles; the next bubble is shown
         and only has colours still on the field.
- [ ] 03 The round: timer, loss, pause, high score, screens. Requirements:
      ROUND-01, ROUND-02, ROUND-03, ROUND-04, ROUND-05, ROUND-06, UI-01,
      UI-02, UI-03. Depends on: 02.
      Success criteria:
      1. The game opens with a start screen that explains the controls.
      2. A timer counts down and pushes a new row in from the top, faster as
         the round goes on.
      3. When a bubble crosses the line above the cannon, the game-over
         screen shows score and high score and offers "play again".
      4. The high score is still there after reloading the page.
      5. Pause stops everything, resume continues.
- [ ] 04 Keyboard, touch and all browsers. Requirements: CTRL-02, CTRL-03,
      PLAT-01, PLAT-02. Depends on: 03.
      Success criteria:
      1. Arrow keys and space bar play the game on a desktop.
      2. On a phone-sized touch screen, dragging aims and lifting fires,
         without the page scrolling or zooming.
      3. A complete round passes in Chrome, Firefox and Safari (WebKit) on a
         desktop and in two phone-sized touch browsers.
- [ ] 05 Neon look and cat touch. Requirements: UI-04, UI-05, UI-06, UI-07,
      UI-09.
      Depends on: 03.
      Success criteria:
      1. The bubbles glow in neon colours on a dark background, and no two
         colours can be mistaken for each other.
      2. The cannon is a cat and the title has a cat motif.
      3. Popping and falling are animated.
      4. The game stays smooth on a phone.
- [ ] 06 Publication on GitHub Pages. Requirements: REL-01, REL-02.
      Depends on: 04, 05.
      Success criteria:
      1. Pushing a version tag builds the game and publishes it under the
         GitHub Pages address.
      2. The repository shows the MIT licence, and the README links to the
         game.

## Later

- Sound with a mute switch
- Richer effects
