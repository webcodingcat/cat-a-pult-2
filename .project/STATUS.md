STATUS: IN_PROGRESS

<!-- Allowed values: IDEA, IDEA_DONE, SPEC_REVIEW, READY, IN_PROGRESS, MANUAL_CHECK, BLOCKED, DONE -->

## Current state

<!-- One or two sentences per line; details belong in the phase folder. -->

- Milestone: 1
- Phase: -
- Base branch: wcc/milestone-1
- Last done: 03 The round: start screen with the controls, a row timer that speeds up, loss at the line with a game-over screen and "Play again", pause with P, Escape or the button, and a high score kept across reloads.
- Next: 04 Keyboard, touch and all browsers.

## Open manual checks

<!-- Requirements verified as "manual" that the user still has to look at,
     one line each: "- UI-04 (03): <requirement>". The guide is in
     phases/<id>/CHECKS.md. /wcc:project walks through them at the end of the
     milestone. -->

- none

## Open decisions

<!-- Questions only the user can answer: findings that would change
     REQUIREMENTS.md, SPEC.md or ARCHITECTURE.md, and wishes not yet taken
     up. One question each, with context, options and a recommendation.
     /wcc:project asks them before it builds and takes answers any
     time. -->

- Q1 (phase 02 close): Should the WebKit browser of the test tools be reinstalled to repair the failing desktop-Safari mouse test?
  - Context: The browser test for mouse aiming (CTRL_01) fails only in WebKit, because the installed WebKit build ignores simulated mouse moves even on a blank page.
  - Context: It fails the same way on the code of phase 01, which passed earlier today, so the game code is not the cause; all other browsers pass.
  - Context: Phase 03 confirmed it (EXPERIMENTS.md E5): simulated clicks on buttons do not arrive either in WebKit and the iPhone profile, so the new tests press buttons with the keyboard.
  - Options: 1. Reinstall WebKit with `npx playwright install webkit` and rerun the test 2. Leave it until phase 04, which checks all browsers
  - Recommendation: 1, because phase 04 and the milestone's full run need a working WebKit.
  - Affects: CTRL-01, PLAT-01

## If BLOCKED

- Reason: -
- Decision needed: -
