# IDEA: Cat-a-pult 2

## Idea

A small bubble shooter game. The playing field is vertical: at the bottom a
"cannon" shoots bubbles, at the top there are rows of bubbles. Neighbouring
rows are shifted by half a bubble (internally each bubble is a hexagon). The
player controls the angle of the cannon and decides when to fire. There are
several colours; whenever three or more bubbles of the same colour are
connected, they pop. After a timer a new row is added from the top. The
bubble colours are loud and neon-like.

## Problem

The user wants a small game of this kind of their own, playable in the
browser on PC and phone and shareable by a link. No further problem was named.

## Goals

1. A playable endless bubble shooter with the rules described under "Idea".
2. A loud, neon-like look for the bubbles, with colours that contrast
   clearly with each other.
3. A round has a clear end and a score, so that beating the own high score
   is the reason to play again.
4. Anyone can play it through a public link, and the code is open source.

## Scope of the first version

- Vertical playing field with a hexagonal bubble grid (rows offset by half a
  bubble)
- Cannon at the bottom: the player sets the angle and fires
- Several bubble colours in neon look; groups of three or more connected
  bubbles of the same colour pop
- A timer adds a new row at the top
- Endless mode: the round ends when the bubbles reach the cannon; points for
  popping; high score
- Played in the browser, on a desktop with mouse and keyboard and on a
  phone by touch
- Short explanation of the controls on the start screen

Details proposed by Claude and confirmed by the user on 2026-12-10:

- Shots bounce off the left and right wall.
- Bubbles that lose their connection to the top fall down and give extra
  points.
- The round is lost when a bubble crosses a visible line just above the
  cannon.
- The player sees the bubble in the cannon and the next one.
- Desktop: aiming with the mouse, firing with a click; alternatively arrow
  keys and space bar. A short aiming line shows the direction.
- Phone: drag a finger over the field to aim, lift it to fire. The game is
  played upright (portrait) and fills the screen; it runs in the phone's
  browser, not as an app from a store.
- The timer until the next row is visible and gets shorter the longer the
  round lasts.
- The cannon only gets colours that are still on the field.
- Start screen with controls, pause, and a game-over screen with score, high
  score and "play again".
- The high score is stored only in the player's own browser.
- No sound in the first version; popping is shown by a short animation.
- A light cat touch: the cannon is cat-shaped and the title carries a cat
  motif, both drawn in code in the neon style; no image assets.
- The bubbles are told apart by colour alone, without symbols. The colours
  must have enough contrast to each other (stated by the user); the number
  of colours is limited to what stays clearly distinguishable.
- The field has fixed portrait proportions and the same number of columns
  and rows on every device; it is scaled to fit the window or screen and
  centred. A phone held sideways shows the same field, smaller.
- Texts in the game are English.

## Target vision (final scope)

The architecture is designed for this target vision; only the first version
is built for now.

- It stays a small game for in between. At most polish is added (sound,
  effects).
- The items under "Possible later" are not part of the target vision. The
  architecture only keeps them cheap where that costs nothing: a bubble has
  a kind besides its colour, and all tuning values sit in one place.

## Non-goals

- A native app (the phone version runs in the browser)
- Levels with predefined fields
- Drawn or animated cat graphics as image assets
- Symbols or patterns on the bubbles for colour-blind players (the user
  chose colour alone)
- Online features: accounts, online leaderboard, multiplayer

## Possible later (neither goal nor ruled out)

- Sound and richer effects
- Special bubbles, power-ups, difficulty settings
- Installing the game on the phone's home screen, playing offline
- A layout of its own for tablets and landscape orientation

## Constraints

- Runs in current desktop browsers (Chrome, Firefox, Safari) and in the
  browsers of current phones (Safari on iOS, Chrome on Android), no
  installation
- No requirements for stack or tools from the user; Claude chooses something
  lean
- No server: the game is a static web page

## Repository and publication

- Repository: public on GitHub in the organization `webcodingcat` under the
  MIT licence, name `cat-a-pult-2`
- Publication: deployment of the playable game as a web page on GitHub Pages

## Documentation

- End users: players; a short explanation of the controls on the start
  screen inside the game, and the README of the repository (what the game
  is, a screenshot, the link to play, how to play)
- Developers: the user and possible outside contributors; a concise
  document of its own, apart from the README (how to start, test, build
  and release, rough structure)

## Success criterion

The game is reachable under its public GitHub Pages address in a desktop
browser and in a phone browser, and a complete round can be played in both: aim, fire, groups of
three or more pop, the timer adds rows, the round ends when a bubble
crosses the line above the cannon, the score is shown, and the high score is still there
after reloading the page. This holds in Chrome, Firefox and Safari on a
desktop and in Safari on iOS and Chrome on Android.

## In clarification

(none)

## Open for the SPEC

- Number of colours, field size, timer lengths, shot speed, scoring formula
- Exact neon palette and visual effects
- Stack and build
