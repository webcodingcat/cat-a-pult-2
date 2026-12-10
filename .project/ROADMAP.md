# ROADMAP: Cat-a-pult 2

<!-- A milestone is a version: it ends with all end-to-end tests and a tag.
     A phase is a slice of it that runs and can be checked.
     /wcc:project inserts feedback phases (F1, ...) for reported bugs,
     backlog phases (B1, ...) for backlog items the user takes in, and further milestones before "Later".
     A finished phase shrinks to one line. -->

## Milestone 1: first playable version

- [x] 01 Field and first shot (GRID-01, GRID-02, SHOT-01, SHOT-02, SHOT-03, CTRL-01, PLAT-03)
- [x] 02 Popping, falling, points (RULE-01, RULE-02, RULE-03, SHOT-04, SHOT-05)
- [x] 03 The round (ROUND-01, ROUND-02, ROUND-03, ROUND-04, ROUND-05, ROUND-06, UI-01, UI-02, UI-03)
- [x] 04 Keyboard, touch and all browsers (CTRL-02, CTRL-03, PLAT-01, PLAT-02)
- [x] 05 Neon look and cat touch (UI-04, UI-05, UI-06, UI-07, UI-09)
- [x] 06 Publication on GitHub Pages (REL-01, REL-02)
- [ ] 07 Player README and developer documentation. Requirements: DOC-01,
      DOC-02, DOC-04. Depends on: 06.
      Success criteria:
      1. README.md speaks to players only: what the game is, a screenshot
         of a running round, the link to play, how to play and the
         controls, then one link to the developer documentation and one to
         the licence.
      2. `docs/DEVELOPMENT.md` holds everything for developers that the
         README held before: setup, the npm scripts, tests, the phone
         preview, releases and the structure.
      3. `docs/screenshot.png` is a picture of the built game during a
         round, taken from the game itself and not drawn by hand.

## Later

- Sound with a mute switch
- Richer effects
