# Cat-a-pult 2

A small neon bubble shooter for the browser: aim the cannon, fire, and pop
groups of three or more bubbles of the same colour before the rows reach
the bottom. It runs on desktop and phone browsers as a static page.

<img src="docs/screenshot.png" alt="A round of Cat-a-pult 2 on a phone: rows of neon bubbles, the score, the Next row bar, the Pause button and the cat cannon with its aiming line" width="360">

Play it at https://webcodingcat.github.io/cat-a-pult-2/

Press Play on the start screen to begin a round. The start screen lists the
controls of the device in use: touch on a phone or tablet, mouse and keyboard
otherwise.

## How to play

The cannon is a cat head drawn in outline; it turns to follow your aim. The
bubble in its mouth is the one you fire, and a dashed line shows the way. The
next bubble waits to the left. Both always have a colour that is still on
the field.

- A landed bubble that touches two or more bubbles of its colour pops
  together with them (a group of three or more).
- Bubbles that no longer hang, through other bubbles, from the top row fall
  and vanish too.
- Each popped bubble scores 10 points, each fallen bubble 20. The score
  shows in the top-left corner. A shot that pops nothing scores nothing.
- You cannot fire while a bubble is in flight.
- Every 20 seconds a new row of bubbles appears at the top and pushes the
  field down; the "Next row" bar counts down to it. The interval shrinks by
  half a second with every row, down to 8 seconds.
- The round is over when a bubble reaches the loss line above the cannon.
  The game-over screen shows your score and the high score, which the browser
  keeps between visits (or for the current page only if storage is blocked).
  "Play again" starts a new round.
- Clearing the whole field adds four fresh rows at once.
- The Pause button or the keys P and Escape pause the round; the timer stops
  until you resume.

| Device   | Control                      | Action           |
| -------- | ---------------------------- | ---------------- |
| Mouse    | Move the mouse               | Aim the cannon   |
| Mouse    | Click                        | Fire             |
| Keyboard | Left and Right arrow keys    | Aim the cannon   |
| Keyboard | Space                        | Fire             |
| Keyboard | P or Escape                  | Pause and resume |
| Touch    | Drag a finger over the field | Aim the cannon   |
| Touch    | Lift the finger              | Fire             |
| Touch    | Pause button                 | Pause and resume |

Popped bubbles swell and fade, fallen bubbles drop and fade, and a new row
slides in from above. If your system asks for reduced motion
(`prefers-reduced-motion`), bubbles only fade and nothing moves or scales.

Holding an arrow key turns the cannon at a steady speed. On a phone the page
does not scroll or zoom while you play.

For developers: see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Licence

[MIT](LICENSE)
