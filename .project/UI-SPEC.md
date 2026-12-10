# UI-SPEC: Cat-a-pult 2

Binding rules for everything the user sees. Whoever builds user interface
follows them and invents nothing on top. What is missing here is added before
it is built.

## Foundation

- Component library or design system: own components, plain CSS in
  `src/style.css`, no CSS framework
- Reference: none named by the user; the look is "loud and neon-like" on a
  dark background, with a light cat touch

## Colours

- Background: `#0b0b1a`; field background slightly lighter: `#11112a`
- Text: `#f4f4ff`; muted text: `#9a9ac0`
- Accent (buttons, title glow, aiming line, loss line): `#00e5ff`
- Bubble colours (five): pink `#ff2d95`, cyan `#00e5ff`, yellow `#ffe600`,
  orange `#ff7a00`, violet `#b026ff`
- Rule for bubble colours (UI-09): every pair has an OKLab distance of at
  least 0.20, and every colour a WCAG contrast ratio of at least 4:1 to the
  background `#0b0b1a`. The values above pass (smallest distance 0.212,
  smallest contrast 4.2). Phase 05 may tune the values within this rule.
- Light and dark mode: dark only

## Typography

- System font stack (`system-ui, -apple-system, "Segoe UI", Roboto,
  sans-serif`), no web fonts
- Title 40 px bold with glow, headings 24 px, body 16 px, HUD numbers 20 px
  tabular, small print 13 px

## Spacing and grid

- Base unit: 4 px; steps used: 8, 16, 24, 32
- The game area is the HUD strip (64 px) above the playing field; the field
  keeps the proportions 336:600 and is scaled to the largest size that,
  together with the strip, fits the viewport (`100dvh`, with safe-area insets) and centred; the
  rest of the page is background
- No breakpoints: the same layout at every size

## Building blocks

- Button: outlined pill in the accent colour with glow, at least 48 px
  high; states default, hover (filled), focus (visible 2 px ring), pressed
- Overlay: centred panel over the dimmed field (start, pause, game over)
- HUD item: label in small print above a number
- Bubble: filled circle with a lighter core and an outer glow in its colour
- Cannon: a cat's head in outline (two ears, whiskers) in the accent colour
  that turns with the aim; the current bubble sits in its mouth

## Views

- Start: overlay with the title "Cat-a-pult 2" and a cat motif (ears on the
  title), the controls of the device in use (mouse and keys on a desktop,
  finger on a touch device), the high score, and the button "Play"
- Round: HUD bar in a strip of its own at the top of the game area, above
  the bubbles (no bubble is ever drawn under it), with score (left), timer
  as a shrinking bar with seconds (centre), pause button (right); the next
  bubble is shown beside the cannon; the loss line is a thin dashed line
- Pause: overlay "Paused" with the button "Resume"
- Game over: overlay with "Game over", score, high score ("New high score!"
  when beaten) and the button "Play again"

## Behaviour

- Loading, empty states and errors: the page shows the start screen at once;
  there is nothing to load and no error view
- Animations: popping 150 ms (scale up and fade), falling 400 ms (drop and
  fade), new row slides in over 200 ms; with `prefers-reduced-motion` the
  animations are cut to fades
- Keyboard and accessibility: every button reachable and operable by
  keyboard with a visible focus ring; the canvas has an `aria-label`; text
  contrast at least 4.5:1
- Touch: no scrolling, zooming, text selection or pull-to-refresh on the
  game area

## Language of the interface

- English, short and playful, no form of address needed
